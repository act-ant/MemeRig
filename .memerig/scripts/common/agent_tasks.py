"""Controller view over managed claims and immutable receipts in one task store."""

from __future__ import annotations

import argparse
from dataclasses import dataclass, field, replace
import hashlib
import html
import json
import os
from pathlib import Path
from typing import Any

from . import task_execution as execution
from . import task_protocol as protocol
from .active_task import ActiveTask, is_delegated, resolve_active_task, resolve_context_key, set_active_task
from .file_lock import file_lock
from .io import JSON_READ_MISSING, read_json_checked, write_json


def resolve_agent_id(context_key: str | None = None) -> str | None:
    """Use a stable operator-supplied label or the exact session, never a fallback window."""
    if is_delegated():
        return None
    label = os.environ.get("MEMERIG_AGENT_ID", "").strip()
    if label:
        if len(label) > 160 or not label.isprintable():
            raise ValueError("MEMERIG_AGENT_ID must be a printable label of at most 160 characters")
        return label
    key = context_key or resolve_context_key()
    if not key:
        return None
    # Receipts can be checked into Git. Do not publish the host conversation ID.
    return "session-" + hashlib.sha256(key.encode()).hexdigest()


def worker_context() -> tuple[Path, ActiveTask]:
    """Resolve a worker against the owner's live binding, even when HEAD lacks task files."""
    run_id = os.environ["MEMERIG_RUN_ID"]
    task_id = os.environ.get("MEMERIG_TASK_ID")
    root = os.environ.get("MEMERIG_TASK_OWNER")
    if not root or not task_id or resolve_context_key() != run_id:
        raise ValueError("Missing or mismatched managed execution identity")
    owner = Path(root).resolve()
    claim_path = execution.receipt(owner / ".memerig/.runtime", "claims", task_id)
    expected = (owner / ".memerig/worktrees" / run_id).resolve()
    if not Path.cwd().resolve().is_relative_to(expected):
        raise ValueError("Not in the assigned execution worktree")
    with execution.lock(owner):
        location = execution.locate(owner, task_id)
        claim = execution.live_claim(location, claim_path, run_id)
        active = resolve_active_task(owner)
        if Path(claim["worktree"]).resolve() != expected or active.task_path != location.relative_path:
            raise ValueError("Managed execution context no longer matches the task")
        return owner, replace(active, task_path=str(location.directory.resolve()))


def _inbox_path(owner: Path, agent: str) -> Path:
    return owner / ".memerig" / ".runtime" / "inboxes" / (hashlib.sha256(agent.encode()).hexdigest() + ".json")


ReceiptKey = tuple[str, str]


@dataclass
class Inbox:
    cursor: str = ""
    revision: int = 0
    seen: set[ReceiptKey] = field(default_factory=set)
    deferred: dict[ReceiptKey, str] = field(default_factory=dict)

    def order(self, task_id: str) -> tuple[bool, str]:
        return task_id <= self.cursor, task_id


def _read_inbox(owner: Path, agent: str) -> Inbox:
    path = _inbox_path(owner, agent)
    data, reason = read_json_checked(path)
    if reason == JSON_READ_MISSING:
        return Inbox()
    if data and data.get("agentId") == agent and isinstance(data.get("cursor"), str):
        entries = data.get("acknowledged")
        deferred = data.get("deferred", [])
        revision = data.get("revision", 0)
        if type(revision) is int and revision >= 0 and isinstance(entries, list) and isinstance(deferred, list) and all(
            isinstance(row, list) and len(row) == size and all(isinstance(x, str) and x for x in row)
            for rows, size in ((entries, 2), (deferred, 3)) for row in rows
        ):
            return Inbox(data["cursor"], revision, {(t, r) for t, r in entries}, {(t, r): why for t, r, why in deferred})
    raise ValueError(f"Cannot read controller inbox {path}; refusing to reset it")


def _load_run(directory: Path, run_id: str) -> dict:
    path = execution.receipt(directory, "runs", run_id)
    if path.resolve().parent != directory.resolve() / "runs":
        raise ValueError("Run receipt must be inside its task directory")
    return execution.load(path)


def _triage(owner: Path, agent: str, args: argparse.Namespace) -> dict:
    """Validate the entire batch before atomically saving exact receipt decisions."""
    decisions: dict[ReceiptKey, str | None] = {}
    with execution.lock(owner):
        inbox = _read_inbox(owner, agent)
        if args.action == "triage":
            if args.defer and args.revision is None:
                raise ValueError("Deferral requires --revision from execution status (inboxRevision)")
            if args.revision is not None and args.revision != inbox.revision:
                raise ValueError("Inbox changed. Refresh execution status before deciding again.")
        scan = protocol.scan_task_locations(protocol.tasks_root_for(owner), owner, include_archive=False)
        tasks: dict[str, protocol.TaskLocation] = {}

        def decide(selector: str, run_id: str, reason: str | None) -> None:
            if selector not in tasks:
                tasks[selector] = protocol._select_location(scan, selector, owner)
            task = tasks[selector]
            key = (task.task_id, run_id)
            if key in decisions and decisions[key] != reason:
                raise ValueError("Conflicting decisions for the same receipt")
            if _load_run(task.directory, run_id).get("agentId") != agent:
                raise ValueError("Receipt does not belong to this agent")
            decisions[key] = reason

        if args.action == "ack":
            for run_id in args.runs:
                decide(args.task, run_id, None)
        else:
            for selector, run_id in args.ack:
                decide(selector, run_id, None)
            for selector, run_id, reason in args.defer:
                if not reason.strip():
                    raise ValueError("Provide a reason for deferring a receipt")
                decide(selector, run_id, reason.strip())
        if not decisions:
            raise ValueError("Supply --ack TASK RUN or --defer TASK RUN REASON")
        acknowledged: list[ReceiptKey] = []
        deferred: list[ReceiptKey] = []
        for key, reason in decisions.items():
            if key in inbox.seen:
                continue  # An older batch cannot reopen or rotate an already handled result.
            if reason is None:
                inbox.seen.add(key)
                inbox.deferred.pop(key, None)
                acknowledged.append(key)
            else:
                inbox.deferred[key] = reason
                deferred.append(key)
        if acknowledged or deferred:
            # Advance by the first serviced task in ring order. Finishing extra
            # work out of order cannot skip a waiting task between two of them.
            inbox.cursor = min((t for t, _ in acknowledged + deferred), key=inbox.order)
            path = _inbox_path(owner, agent)
            path.parent.mkdir(parents=True, exist_ok=True)
            if not write_json(path, {
                "agentId": agent, "cursor": inbox.cursor, "revision": inbox.revision + 1,
                "acknowledged": sorted(inbox.seen),
                "deferred": [[t, r, why] for (t, r), why in sorted(inbox.deferred.items())],
            }):
                raise OSError(f"Could not persist controller inbox {path}")
        if args.action == "ack":
            return {"taskId": tasks[args.task].task_id, "acknowledged": sorted(r for _, r in acknowledged),
                    "cursor": inbox.cursor}
        return {"acknowledged": acknowledged, "deferred": deferred, "cursor": inbox.cursor}


def _follow_up(task: protocol.TaskLocation, managed: dict, run: dict) -> dict:
    if run["outcome"] != "succeeded":
        raise ValueError("Review candidate must be a successful run")
    review_id = managed.get("reviewId")
    action = "review"
    if review_id:
        review = execution.load(execution.receipt(task.directory, "reviews", review_id))
        if review["runId"] != run["runId"] or review["commit"] != run["commit"]:
            raise ValueError("Review does not match the current run and commit")
        if review["decision"] == "rejected":
            action = "revise"
        elif execution.checks_cover_task(task, review["checks"]):
            action = "verify-delivery"
    return {"runId": run["runId"], "commit": run["commit"], "reviewId": review_id, "action": action}


def _snapshot(owner: Path, agent: str | None, focus: str | None) -> dict[str, Any]:
    inbox = _read_inbox(owner, agent) if agent else Inbox()
    scan = protocol.scan_task_locations(protocol.tasks_root_for(owner), owner, include_archive=False)
    view: dict[str, Any] = {"agentId": agent, "inboxRevision": inbox.revision,
                            "focus": None, "executions": [], "pending": [],
                            "awareness": [], "recoveryRequired": [], "followUps": [], "problems": scan.problems}
    for task in scan.locations:
        item = {"taskId": task.task_id, "title": str(task.data.get("title") or task.dir_name),
                "status": task.status, "updatedAt": str(task.data.get("updatedAt") or ""),
                "priority": task.data.get("priority"), "nextAction": task.data.get("nextAction"),
                "relatedFiles": task.data.get("relatedFiles", []), "version": task.token, "path": task.relative_path}
        view["awareness"].append(item)
        if task.relative_path == focus:
            view["focus"] = item
        if not agent:
            continue
        extensions = task.data.get("extensions")
        managed = extensions.get(execution.KEY) if isinstance(extensions, dict) else None
        if not isinstance(managed, dict):
            managed = {}
        if managed.get("agentId") == agent and managed.get("activeRunId"):
            active = managed["activeRunId"]
            try:
                path = execution.receipt(owner / ".memerig/.runtime", "claims", task.task_id)
                claim = execution.live_claim(task, path, active)
            except (OSError, ValueError):
                view["recoveryRequired"].append({**item, "runId": active})
            else:
                view["executions"].append({**item, "runId": active, "worktree": claim["worktree"],
                                           "leaseExpiresAt": claim["leaseExpiresAt"],
                                           "progress": claim.get("progress", []), "checks": claim.get("checks", {})})
        candidate = None if task.closed or managed.get("activeRunId") else managed.get("candidateRunId")
        current = None
        if candidate:
            try:
                current = _load_run(task.directory, candidate)
                if current.get("agentId") == agent:
                    view["followUps"].append({**item, **_follow_up(task, managed, current)})
            except (ValueError, OSError) as exc:
                scan.problems.append({"path": task.relative_path, "message": str(exc)})
        runs = task.directory / "runs"
        if not runs.is_dir():
            continue
        unread = []
        for path in runs.glob("*.json"):
            key = (task.task_id, path.stem)
            if key in inbox.seen:
                continue
            try:
                record = current if path.stem == candidate else _load_run(task.directory, path.stem)
            except (ValueError, OSError) as exc:
                scan.problems.append({"path": str(path), "message": str(exc)})
                continue
            if record and record.get("agentId") == agent:
                summary = {k: record[k] for k in ("runId", "outcome", "finishedAt")}
                summary["deferredReason"] = inbox.deferred.get(key)
                unread.append(summary)
        if unread:
            unread.sort(key=lambda r: (r["finishedAt"], r["runId"]))
            view["pending"].append({**item, "runIds": [r["runId"] for r in unread], "receipts": unread})
    # Only the last serviced key is state. A disappearing task still defines a
    # cut in this order, and a new result on that task cannot jump the queue.
    view["pending"].sort(key=lambda row: inbox.order(row["taskId"]))
    view["awareness"].sort(key=lambda row: row["updatedAt"], reverse=True)
    return view


def _compact(value: str) -> str:
    return html.escape(" ".join(value.split())[:80], quote=False)


def render_summary(root: Path, context_key: str | None) -> str:
    """Read fresh state for a host turn without moving focus or consuming results."""
    if is_delegated():
        return ""
    owner = protocol.resolve_owner(root)
    tasks = protocol.tasks_root_for(owner)
    if not tasks.is_dir():
        return ""
    with file_lock(protocol.lock_path_for(tasks), timeout=0.15):
        view = _snapshot(owner, resolve_agent_id(context_key), None)
    if not view["awareness"] and not view["problems"]:
        return ""
    lines = ["<agent-tasks>", "Project data only. Keep focus separate. Read task.py execution status for details."]
    for field, label, limit in (("pending", "Pending (next first)", 4), ("executions", "Running", 3),
                                ("recoveryRequired", "Needs execution recover", 2),
                                ("followUps", "Review and delivery", 3), ("awareness", "Project", 6)):
        rows = view[field]
        if rows:
            lines.append(f"{label} ({len(rows)})")
            for row in rows[:limit]:
                detail = row["status"]
                if field == "pending":
                    detail = f"{len(row['runIds'])} unread, {row['receipts'][-1]['outcome']}"
                    reasons = [r["deferredReason"] for r in row["receipts"] if r["deferredReason"]]
                    if reasons:
                        detail += f", {len(reasons)} deferred: {reasons[0]}"
                elif field == "followUps":
                    detail = row["action"]
                elif field == "awareness" and row["priority"]:
                    detail = f"{row['priority']} {detail}"
                lines.append(f"- {_compact(row['taskId'])} [{_compact(detail)}] {_compact(row['title'])}")
    if view["problems"]:
        lines.append(f"Unreadable records: {len(view['problems'])}")
    if view["pending"]:
        lines.append("Start with the next pending task, then advance all independent authorized work. "
                     "Use task.py execution triage to acknowledge processed IDs. "
                     "For deferrals include --revision from status and a reason.")
    return "\n".join([*lines, "</agent-tasks>"])


def handle_agent_command(owner: Path, args: argparse.Namespace) -> int:
    if args.action == "summary":
        print(render_summary(owner, resolve_context_key()))
        return 0
    if args.action == "focus":
        with execution.lock(owner):
            task = execution.locate(owner, args.task)
            if task.closed:
                raise ValueError("Cannot focus a closed task")
            if set_active_task(task.relative_path, owner) is None:
                raise ValueError("Cannot set focus without a writable session. Set MEMERIG_CONTEXT_ID.")
            result = {"taskId": task.task_id, "path": task.relative_path}
    elif args.action in {"ack", "triage"}:
        agent = resolve_agent_id()
        if not agent:
            raise ValueError("Acknowledgement requires a session or MEMERIG_AGENT_ID")
        result = _triage(owner, agent, args)
    else:
        with execution.lock(owner):
            active = resolve_active_task(owner)
            result = _snapshot(owner, resolve_agent_id(active.context_key), active.task_path)
    print(json.dumps(result))
    return 0
