import { spawnSync } from "node:child_process";
import { createHash, randomUUID } from "node:crypto";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { getAllScripts } from "../../src/templates/memerig/index.js";

const python = ["python3", "python"].find(
  (cmd) => spawnSync(cmd, ["--version"]).status === 0,
);
const session = { MEMERIG_AGENT_ID: "builder", MEMERIG_CONTEXT_ID: "window1" };
let repo: string;
const hostFreeEnv = Object.fromEntries(
  Object.entries(process.env).filter(
    ([key]) =>
      !/(?:_SESSION_?ID|_THREAD_ID|_CONVERSATION_?ID|_TRANSCRIPT_PATH|_SUBAGENT_CHILD|PI_BLOCKED_AGENT|MEMERIG_(?:CONTEXT|RUN|AGENT)_ID)$/i.test(
        key,
      ),
  ),
);

function run(env: NodeJS.ProcessEnv, ...args: string[]) {
  return spawnSync(python ?? "python", [".memerig/scripts/task.py", ...args], {
    cwd: repo,
    env: { ...hostFreeEnv, ...env },
    encoding: "utf8",
  });
}

interface View {
  inboxRevision: number;
  focus: { taskId: string } | null;
  pending: { taskId: string; runIds: string[] }[];
  awareness: { taskId: string; status: string }[];
  followUps: { taskId: string; runId: string; action: string }[];
  problems: unknown[];
  agentId: string | null;
}

function status(env: NodeJS.ProcessEnv = session): View {
  const result = run(env, "execution", "status");
  expect(result.status, result.stderr).toBe(0);
  return JSON.parse(result.stdout) as View;
}

function save(file: string, data: unknown): void {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(data));
}

// Persist known interleavings without relying on scheduler timing or Git clocks.
function task(id: string, title = id): string {
  const dir = join(repo, ".memerig/tasks", title);
  save(join(dir, "task.json"), {
    id,
    name: title,
    title,
    status: "in_progress",
    extensions: { "memerig.execution": { candidateRunId: null } },
  });
  return dir;
}

function receipt(
  dir: string,
  taskId: string,
  agentId: string | null = "builder",
): string {
  const runId = randomUUID();
  save(join(dir, "runs", `${runId}.json`), {
    schemaVersion: 1,
    taskId,
    runId,
    agentId: agentId ?? undefined,
    outcome: "failed",
    sessions: [],
    checks: [],
    artifacts: [],
    finishedAt: "2026-01-01T00:00:00Z",
  });
  return runId;
}

const a = "00000000-0000-4000-8000-000000000001";
const b = "00000000-0000-4000-8000-000000000002";

describe.skipIf(!python)("managed agent view", () => {
  beforeEach(() => {
    repo = mkdtempSync(join(tmpdir(), "memerig-controller-"));
    for (const [file, source] of getAllScripts()) {
      const dest = join(repo, ".memerig/scripts", file);
      mkdirSync(dirname(dest), { recursive: true });
      writeFileSync(dest, source);
    }
  });
  afterEach(() => rmSync(repo, { recursive: true, force: true }));

  it("keeps focus independent, acknowledges a snapshot and rotates durably across sessions", () => {
    const first = task(a, "login");
    const second = task(b, "search");
    const a1 = receipt(first, a);
    const b1 = receipt(second, b);
    const original = readFileSync(join(first, "task.json"), "utf8");
    expect(run(session, "execution", "focus", "search").status).toBe(0);
    expect(status()).toMatchObject({
      focus: { taskId: b },
      pending: [
        { taskId: a, runIds: [a1] },
        { taskId: b, runIds: [b1] },
      ],
    });
    const a2 = receipt(first, a);
    expect(run(session, "execution", "ack", a, a1).status).toBe(0);
    expect(run(session, "finish").status).toBe(0);
    const next = { ...session, MEMERIG_CONTEXT_ID: "window2" };
    expect(status(next)).toMatchObject({
      focus: null,
      pending: [
        { taskId: b, runIds: [b1] },
        { taskId: a, runIds: [a2] },
      ],
    });
    const b2 = receipt(second, b);
    expect(run(next, "execution", "ack", b, b1).status).toBe(0);
    expect(run(session, "execution", "ack", a, a1).status).toBe(0);
    expect(status().pending).toMatchObject([
      { taskId: a, runIds: [a2] },
      { taskId: b, runIds: [b2] },
    ]);
    expect(readFileSync(join(first, "task.json"), "utf8")).toBe(original);
  });

  it("rejects mixed owners and task IDs atomically, even after task closure", () => {
    const dir = task(a);
    const mine = receipt(dir, a);
    const other = receipt(dir, a, "other");
    const wrong = receipt(task(b), b);
    save(join(dir, "task.json"), {
      id: a,
      title: "Closed",
      status: "completed",
    });
    for (const invalid of [other, wrong, "../bad"]) {
      expect(run(session, "execution", "ack", a, mine, invalid).status).toBe(1);
    }
    expect(status().pending).toMatchObject([
      { taskId: a, runIds: [mine] },
      { taskId: b, runIds: [wrong] },
    ]);
    expect(
      status({ ...session, MEMERIG_AGENT_ID: "other" }).pending,
    ).toMatchObject([{ taskId: a, runIds: [other] }]);
    expect(status({ MEMERIG_CONTEXT_ID: "unrelated" }).pending).toEqual([]);
    expect(run(session, "execution", "ack", a, mine).status).toBe(0);
    expect(status().pending).toMatchObject([{ taskId: b }]);
  });

  it("handles a batch across tasks and restarts without losing deferred or late results", () => {
    const first = task(a),
      second = task(b),
      c = "00000000-0000-4000-8000-000000000003",
      third = task(c);
    const blocked = receipt(first, a),
      handled = receipt(second, b),
      another = receipt(third, c);
    const foreign = receipt(second, b, "other");
    const batch = [
      "execution",
      "triage",
      "--revision",
      String(status().inboxRevision),
      "--defer",
      a,
      blocked,
      "waiting for CI",
      "--ack",
      b,
      handled,
      "--ack",
      c,
      another,
    ];
    expect(run(session, ...batch, "--ack", b, foreign).status).toBe(1);
    expect(status().pending).toHaveLength(3);
    const late = receipt(second, b);
    const result = run(session, ...batch);
    expect(result.status, result.stderr).toBe(0);
    const resumed = { ...session, MEMERIG_CONTEXT_ID: "after-restart" };
    expect(status(resumed).pending).toMatchObject([
      { taskId: b, runIds: [late] },
      {
        taskId: a,
        receipts: [{ runId: blocked, deferredReason: "waiting for CI" }],
      },
    ]);
    expect(run(resumed, "execution", "summary").stdout).toContain(
      "waiting for CI",
    );
    expect(
      run(
        resumed,
        "execution",
        "triage",
        "--revision",
        String(status().inboxRevision),
        "--defer",
        a,
        blocked,
        "hold",
        "--ack",
        a,
        blocked,
      ).status,
    ).toBe(1);
    expect(run(resumed, "execution", "ack", a, blocked).status).toBe(0);
    expect(status().pending).toMatchObject([{ taskId: b, runIds: [late] }]);
  });

  it("rejects stale deferrals after restart without skipping the next pending task", () => {
    const c = "00000000-0000-4000-8000-000000000003";
    const ra = receipt(task(a), a);
    const rb = receipt(task(b), b);
    const rc = receipt(task(c), c);
    const defer = ["--defer", a, ra, "blocked", "--defer", c, rc, "blocked"];
    const apply = (revision: number) =>
      run(
        { ...session, MEMERIG_CONTEXT_ID: "resumed" },
        "execution",
        "triage",
        "--revision",
        String(revision),
        ...defer,
      );
    const initial = status();
    expect(run(session, "execution", "triage", ...defer).status).toBe(1);
    expect(apply(initial.inboxRevision).status).toBe(0);
    const next = status();
    expect(next.pending[0]).toMatchObject({ taskId: b, runIds: [rb] });
    expect(apply(initial.inboxRevision).status).toBe(1);
    expect(status()).toEqual(next);
    expect(run(session, "execution", "ack", b, rb).status).toBe(0);
    expect(status().pending[0].taskId).toBe(c);
    expect(apply(status().inboxRevision).status).toBe(0);
    expect(status().pending[0].taskId).toBe(a);
  });

  it.each(["PI_SUBAGENT_CHILD", "MEMERIG_SUBAGENT_CHILD", "PI_BLOCKED_AGENT"])(
    "isolates %s from inherited session and explicit controller identities",
    (marker) => {
      const parent = { MEMERIG_CONTEXT_ID: "parent" };
      const dir = task(a);
      task(b);
      const runId = receipt(dir, a, status(parent).agentId);
      expect(run(parent, "execution", "focus", a).status).toBe(0);
      const child = { ...parent, [marker]: "1" };
      expect(status(child)).toMatchObject({ agentId: null, pending: [] });
      expect(
        status({ ...child, MEMERIG_AGENT_ID: "builder" }).agentId,
      ).toBeNull();
      expect(run(child, "execution", "ack", a, runId).status).toBe(1);
      expect(run(child, "execution", "focus", b).status).toBe(1);
      expect(run(child, "finish").status).toBe(1);
      expect(run(child, "current").stdout).toContain(a);
      expect(status(parent)).toMatchObject({
        focus: { taskId: a },
        pending: [{ runIds: [runId] }],
      });
    },
  );

  it("keeps actionable review and delivery work visible after reading a successful result", () => {
    const dir = task(a),
      runId = randomUUID(),
      reviewId = randomUUID();
    const record = {
      id: a,
      status: "review",
      priority: "P1",
      nextAction: "Check import",
      relatedFiles: ["parser.ts"],
    };
    const setCandidate = (
      candidateRunId: string,
      review?: string,
      requiredChecks = "test",
    ) =>
      save(join(dir, "task.json"), {
        ...record,
        meta: { requiredChecks },
        extensions: {
          "memerig.execution": { candidateRunId, reviewId: review },
        },
      });
    setCandidate(runId);
    save(join(dir, "runs", `${runId}.json`), {
      schemaVersion: 1,
      taskId: a,
      runId,
      agentId: "builder",
      outcome: "succeeded",
      commit: "abc",
      finishedAt: "2026-01-01",
      sessions: [],
      checks: [],
      artifacts: [],
    });
    expect(run(session, "execution", "ack", a, runId).status).toBe(0);
    expect(status()).toMatchObject({
      pending: [],
      followUps: [{ taskId: a, runId, action: "review" }],
      awareness: [
        {
          priority: "P1",
          nextAction: "Check import",
          relatedFiles: ["parser.ts"],
        },
      ],
    });
    expect(status({ ...session, MEMERIG_AGENT_ID: "other" }).followUps).toEqual(
      [],
    );
    setCandidate(runId, reviewId);
    for (const [decision, action] of [
      ["rejected", "revise"],
      ["approved", "verify-delivery"],
    ]) {
      save(join(dir, "reviews", `${reviewId}.json`), {
        schemaVersion: 1,
        taskId: a,
        runId,
        reviewId,
        decision,
        reviewedAt: "2026-01-02",
        reviewer: "R",
        checks: [{ name: "test", status: "passed" }],
        commit: "abc",
      });
      expect(status().followUps).toMatchObject([{ taskId: a, runId, action }]);
    }
    setCandidate(runId, reviewId, "test,lint");
    expect(status().followUps).toMatchObject([
      { taskId: a, runId, action: "review" },
    ]);
    expect(run(session, "execution", "deliver", a).stderr).toContain(
      "required checks",
    );
    setCandidate(randomUUID(), reviewId);
    expect(status().followUps).toEqual([]);
  });

  it("reports damaged records without adopting legacy results or resetting a damaged inbox", () => {
    const dir = task(a),
      legacy = receipt(dir, a, null),
      mine = receipt(dir, a);
    save(join(dir, "runs", `${randomUUID()}.json`), { taskId: b });
    expect(status()).toMatchObject({
      pending: [{ taskId: a, runIds: [mine] }],
      problems: [expect.anything()],
    });
    expect(run(session, "execution", "ack", a, legacy).status).toBe(1);
    const inbox = join(
      repo,
      ".memerig/.runtime/inboxes",
      `${createHash("sha256").update("builder").digest("hex")}.json`,
    );
    save(inbox, { agentId: "other" });
    expect(run(session, "execution", "ack", a, mine).stderr).toContain(
      "refusing to reset",
    );
    expect(readFileSync(inbox, "utf8")).toBe('{"agentId":"other"}');
  });

  it("prevents archive and forced recreation from destroying a managed task", () => {
    const create = [
      "create",
      "History",
      "--no-start",
      "--json",
      "--base-branch",
      "main",
    ];
    const created = run(session, ...create);
    expect(created.status, created.stderr).toBe(0);
    const { path, task: record } = JSON.parse(created.stdout) as {
      path: string;
      task: { id: string };
    };
    const file = join(repo, path, "task.json");
    save(file, {
      ...record,
      extensions: { "memerig.execution": { activeRunId: randomUUID() } },
    });
    const before = readFileSync(file, "utf8");
    expect(
      run(session, "archive", path, "--no-commit", "--skip-branch-validation")
        .stderr,
    ).toContain("execution deliver");
    expect(run(session, ...create, "--force").stderr).toContain(
      "Cannot overwrite a managed task",
    );
    expect(readFileSync(file, "utf8")).toBe(before);
  });

  it("never borrows an execution ticket from another window", () => {
    task(a);
    task(b);
    const hook = join(repo, ".cursor/hooks/inject-shell-session-context.py");
    mkdirSync(dirname(hook), { recursive: true });
    writeFileSync(
      hook,
      readFileSync(
        join(
          __dirname,
          "../../../templates/assets/shared-hooks/inject-shell-session-context.py",
        ),
      ),
    );
    for (const [sid, id] of [
      ["one", a],
      ["two", b],
    ]) {
      const result = spawnSync(python ?? "python", [hook], {
        cwd: repo,
        encoding: "utf8",
        input: JSON.stringify({
          cwd: repo,
          session_id: sid,
          command:
            id === a
              ? "python .memerig/scripts/task.py execution status"
              : `python .memerig/scripts/task.py execution focus ${id}`,
        }),
      });
      expect(result.status, result.stderr).toBe(0);
    }
    expect(run({}, "execution", "focus", b).status).toBe(1);
    expect(
      run({ MEMERIG_CONTEXT_ID: "cursor_one" }, "execution", "focus", a).status,
    ).toBe(0);
    expect(status({})).toMatchObject({ agentId: null, focus: null });
    const view = status({ MEMERIG_CONTEXT_ID: "cursor_one" });
    expect(view.focus?.taskId).toBe(a);
  });

  it("rejects old run approval and delivery when the task has a newer candidate", () => {
    const dir = task(a);
    const old = randomUUID(),
      current = randomUUID(),
      review = randomUUID();
    save(join(dir, "task.json"), {
      id: a,
      status: "review",
      extensions: {
        "memerig.execution": { candidateRunId: current, reviewId: review },
      },
    });
    save(join(dir, "reviews", `${review}.json`), {
      schemaVersion: 1,
      taskId: a,
      reviewId: review,
      runId: old,
      reviewer: "reviewer",
      commit: "old",
      decision: "approved",
      checks: [],
      reviewedAt: "2026-01-02",
    });
    expect(
      run(
        session,
        "execution",
        "review",
        a,
        old,
        "--reviewer",
        "r",
        "--evidence",
        "ev",
        "--decision",
        "approved",
        "--check",
        "test=passed",
      ).stderr,
    ).toContain("not the current review candidate");
    expect(run(session, "execution", "deliver", a).stderr).toContain(
      "not been approved",
    );
  });
});
