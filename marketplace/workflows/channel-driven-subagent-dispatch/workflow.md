# Channel-Driven Sub-Agent Dispatch Workflow

---

## Core Principles

1. **Plan before code** — define the task, planning artifacts, and acceptance criteria before implementation.
2. **The main session coordinates** — the main session clarifies requirements, plans the task, dispatches workers, updates specs, commits, and finishes the work.
3. **Implementation and checking run in channel workers** — use `memerig channel spawn` for implement/check workers by default instead of host-native sub-agents.
4. **Pass context explicitly** — worker context order is `jsonl entries -> prd.md -> design.md -> implement.md`.
5. **Keep results auditable** — use `memerig channel messages --raw` for worker events; pretty output is an operator dashboard and may truncate progress.
6. **Persist decisions** — requirements, research, plans, and review conclusions belong in task files.

---

## MemeRig System

### Developer Identity

Initialize your identity on first use:

```bash
python3 ./.memerig/scripts/init_developer.py <your-name>
```

### Spec System

`.memerig/spec/` stores project engineering guidelines. Before writing code, load the package/layer specs relevant to the task:

```bash
python3 ./.memerig/scripts/get_context.py --mode packages
```

### Concurrent managed tasks

One agent can run several authorized, independent tasks at once. Keep one conversational focus per session. Dispatch each worker with its own task path, worktree and run identity. Serialize conflicting external resources. A visible project task does not grant permission to start it.

- Use a stable, non-secret `MEMERIG_AGENT_ID` to resume across sessions. Otherwise the exact session identifies the controller. If the shell lacks a native session identity, set `MEMERIG_CONTEXT_ID` for focus. Execution commands ignore shell tickets.
- Run `task.py execution run --background <task> -- <command> [args]` for each approved task. Keep the returned task and run IDs. The command must leave a clean delivery commit.
- Use `task.py execution focus <task>` to change topics. `task.py finish` clears the focus. Neither stops the worker.
- At each main turn or resume, read the summary and inspect `task.py execution status`. Reconcile expired claims with `task.py execution recover <task>`. Check changes in priority, next actions, shared files and reported progress. Read task records before acting on them.
- Start with the first pending task for fairness. In the same turn advance all other independent, authorized work that is ready. Do not wait for a slow worker or a blocked dependency while other work can proceed. Preserve the user's current topic.
- Record outcomes with `task.py execution triage --revision N --ack TASK RUN --defer OTHER_TASK OTHER_RUN "waiting for CI"`. Use the `inboxRevision` from status for N whenever deferring. If the revision changed, refresh and reassess. Repeat either option as needed. Revisit blocked receipts on later turns and acknowledge only those actually processed. For one task use `task.py execution ack <task> <run> [run ...]`.
- Inspect failures and interrupted work before retrying. Follow up current candidates even after acknowledgement. Review successful changes, revise rejected work and verify approved commits on the target branch before delivery. Re-read status after a batch so late results stay visible.
- For managed runs use `execution review` and `execution deliver` against the current candidate. Keep normal planning and validation gates for each task.

### Task System

Each task has its own directory under `.memerig/tasks/{MM-DD-name}/` with `task.json`, `prd.md`, optional `design.md`, optional `implement.md`, optional `research/`, and `implement.jsonl` / `check.jsonl`.

Common commands:

```bash
python3 ./.memerig/scripts/task.py create "<title>" --description "<summary>" [--slug <name>] [--parent <dir>]
python3 ./.memerig/scripts/task.py start <id>
python3 ./.memerig/scripts/task.py current --source
python3 ./.memerig/scripts/task.py finish
python3 ./.memerig/scripts/task.py complete <id>          # mark completed in place
python3 ./.memerig/scripts/task.py validate <name>
```

### Channel System

Channels are the worker collaboration and event-audit layer. Use `--ephemeral` for temporary implementation/check channels. Use `--type forum` for durable discussion boards; a `thread` is an item inside a forum.

Stable worker handles:

- `implement` — implementation worker
- `check` — default check worker
- `check-cc` — Claude check worker
- `check-cx` — Codex check worker

---

<!--
  WORKFLOW-STATE BREADCRUMB CONTRACT

  [workflow-state:STATUS] blocks are the single source for per-turn prompt injection.
  Do not delete tags or change tag syntax. The body can change; parsers should not.
-->

## Phase Index

```
Phase 1: Plan    -> triage, then create planning artifacts for substantive work
Phase 2: Execute -> implement/check through memerig channel workers
Phase 3: Finish  -> verify, update spec, commit, and wrap up
```

### Request Triage

- Handle questions, read-only checks, determinate local edits, and explicit requests to skip MemeRig directly without creating a task.
- For clear substantive work, create a planning task and draft the PRD without asking for separate permission. Derive its metadata from the request and repository.
- If the scope remains ambiguous after checking the context, ask one focused question about the intended outcome or scope.

### Planning Artifacts

- `prd.md` — requirements, constraints, and acceptance criteria.
- `design.md` — technical design for complex tasks.
- `implement.md` — execution plan, validation commands, review gates, and rollback points for complex tasks.
- `implement.jsonl` / `check.jsonl` — worker context manifests. Put spec and research files here, not code files.

Lightweight tasks may be PRD-only. Complex tasks must have `prd.md`, `design.md`, and `implement.md` before `task.py start`.

### Parent / Child Task Trees

Use a parent task when one request contains several independently verifiable deliverables. Child tasks own deliverables that can be planned, implemented, checked, and completed independently. Parent/child structure is not a dependency system; dependencies must be written in the child `prd.md` / `implement.md`.

[workflow-state:no_task]
No focused task. Background runs and unread receipts may still exist. Check the agent task summary or `task.py execution status`. Classify the request using its wording and the conversation.
Handle questions, read-only checks, determinate local edits, and explicit requests to skip MemeRig directly without creating a task.
For clear substantive work, create a planning task and draft the PRD without asking for separate permission. Derive its metadata from the request and repository.
If the scope remains ambiguous after checking the context, ask one focused question about the intended outcome or scope.
Use Phase 1.4 to decide when the user has authorized implementation.
[/workflow-state:no_task]

### Phase 1: Plan

- 1.0 Create task `[required · once]`
- 1.1 Requirement exploration `[required · repeatable]`
- 1.2 Research `[optional · repeatable]`
- 1.3 Configure context `[required · once]`  (sub-agent-dispatch platforms only)
- 1.4 Activate task `[required · once]`
- 1.5 Completion criteria

[workflow-state:planning]
Use `brainstorm` to finish planning, then apply the activation criteria in 1.4.
Lightweight: `prd.md` can be enough. Start when the request or prior context authorizes implementation. Complex: finish `prd.md`, `design.md`, and `implement.md` and obtain approval of the plan before `task.py start`.
Multi-deliverable scope: consider a parent task plus independently verifiable child tasks; dependencies must be written in child artifacts, not implied by tree position.
Channel-worker mode: curate `implement.jsonl` and `check.jsonl` as spec/research manifests before start.
[/workflow-state:planning]

[workflow-state:planning-inline]
Use `brainstorm` to finish planning, then apply the activation criteria in 1.4.
Lightweight: `prd.md` can be enough. Start when the request or prior context authorizes implementation. Complex: finish `prd.md`, `design.md`, and `implement.md` and obtain approval of the plan before `task.py start`.
Multi-deliverable scope: consider a parent task plus independently verifiable child tasks; dependencies must be written in child artifacts, not implied by tree position.
For inline implementation, read task context and project guidance in step 2.1.
[/workflow-state:planning-inline]

### Phase 2: Execute

- 2.1 Implement `[required · repeatable]`
- 2.2 Quality check `[required · repeatable]`
- 2.3 Rollback `[on demand]`

Channel-driven sub-agent dispatch is the default execution model for this workflow. The main session uses `memerig channel create`, `memerig channel spawn`, `memerig channel send`, and `memerig channel wait` to coordinate workers. Fall back to native host sub-agents only when the user explicitly asks for native dispatch or a host-only capability is required.

[workflow-state:in_progress]
Flow: channel-driven `implement` worker -> channel-driven `check` worker -> `update-spec` -> commit (Phase 3.4) -> `/memerig:finish-work`.
Main-session default: use `memerig channel spawn` with `.memerig/agents/implement.md` and `.memerig/agents/check.md`; do not use native Claude Task / Codex sub_agent unless explicitly requested or host-only tools require it.
Worker context order: jsonl entries -> `prd.md` -> `design.md if present` -> `implement.md if present`. Use stable worker handles such as `implement`, `check`, `check-cx`, `check-cc`; read results with `memerig channel messages --raw` when precision matters.
[/workflow-state:in_progress]

[workflow-state:in_progress-inline]
Flow: load context (2.1) -> edit -> channel-driven `check` worker or inline review (2.2) -> `update-spec` -> commit (Phase 3.4) -> `/memerig:finish-work`.
Inline implementation is allowed only when the user asked for it or the change is too small to justify a worker. After editing, prefer `memerig channel spawn --agent check` for independent review.
Read context before editing: `prd.md` -> `design.md if present` -> `implement.md if present`, plus relevant rules, specs, and research.
[/workflow-state:in_progress-inline]

### Phase 3: Finish

- 3.2 Debug retrospective `[on demand]`
- 3.3 Spec update `[required · once]`
- 3.4 Commit changes `[required · once]`
- 3.5 Wrap-up reminder

> Note: step 3.1 was folded into 2.2 (last-iteration full-scope check) and 3.4 (commit preamble). Numbering kept stable to avoid breaking external references.

[workflow-state:completed]
Code committed. Run `/memerig:finish-work`; if dirty, return to Phase 3.4 first.
[/workflow-state:completed]

---

## Rules

1. Identify the current Phase, then continue from the next step in that Phase.
2. Run steps in order inside each Phase; `[required]` steps cannot be skipped.
3. Phase 2 uses channel workers by default. Do not implement large changes directly in the main session unless the user asked for inline work or the task is small enough.
4. Worker briefs must state the active task, goal, editable scope, validation commands, and forbidden actions.
5. `memerig channel messages --raw` is the precise audit path; pretty output is only for quick status checks.
6. After a worker completes, the main session integrates the result and runs check workers when needed. Final judgment stays with the main session.

### Active Task Routing

[Claude Code, Cursor, OpenCode, codex-sub-agent, Kiro, Gemini, Qoder, CodeBuddy, Copilot, Droid, Pi]

- Planning or unclear requirements -> `brainstorm`.
- `in_progress` implementation -> `memerig channel spawn --agent implement`.
- `in_progress` quality check -> `memerig channel spawn --agent check`.
- Debug retrospective and spec updates -> `update-spec` (3.2 and 3.3).

[/Claude Code, Cursor, OpenCode, codex-sub-agent, Kiro, Gemini, Qoder, CodeBuddy, Copilot, Droid, Pi]

[codex-inline, Kilo, Antigravity, Devin]

- Planning or unclear requirements -> `brainstorm`.
- Before editing -> read project guidance in 2.1. After editing -> prefer a channel-driven `check` worker.
- Debug retrospective and spec updates -> `update-spec` (3.2 and 3.3).

[/codex-inline, Kilo, Antigravity, Devin]

---

## Phase 1: Plan

Goal: capture requirements and produce the planning artifacts before starting substantive development.

#### 1.0 Create task `[required · once]`

For clear substantive work, infer a concise title, a readable slug, and the applicable package from the request and repository. Create the planning task and update its `prd.md`. `--description` defaults to the title when omitted.

```bash
python3 ./.memerig/scripts/task.py create "<task title>" --slug <name>
```

Evaluate whether to run `start` in step 1.4 after preparing the planning artifacts.

#### 1.1 Requirement exploration `[required · repeatable]`

Load `brainstorm` and write user requirements into `prd.md`. Complex tasks also need `design.md` and `implement.md`.

Requirements:

- Ask one question at a time.
- Prefer researching over asking for information that can be discovered.
- Update task artifacts immediately when requirements change.
- Split broad work into parent task + child tasks.
- Keep `prd.md` focused on requirements and acceptance criteria, not implementation checklists.

#### 1.2 Research `[optional · repeatable]`

When research is needed, write results to `{TASK_DIR}/research/`. Research files must be usable by later workers.

#### 1.3 Configure context `[required · once]`

Review the baseline context seeded by `task.py create` in `implement.jsonl` and `check.jsonl`. Add relevant spec bodies, adopted rule bodies, and research needed for this task.

- `implement.jsonl` — specs and research needed by the implementation worker.
- `check.jsonl` — quality specs, test specs, and research needed by the check worker.

Do not put code files in jsonl. Workers read code during execution.

#### 1.4 Activate task `[required · once]`

Review the task artifacts and the user’s intent. Start a clear lightweight task when the request or prior context authorizes implementation. For complex work, obtain the user’s approval of the current plan. Keep exploratory requests and unresolved decisions in planning.

```bash
python3 ./.memerig/scripts/task.py start <task-dir>
```

#### 1.5 Completion criteria

| Condition | Required |
| --- | :---: |
| `prd.md` exists | yes |
| User intent authorizes implementation under step 1.4 | yes |
| `task.py start` has run | yes |
| `design.md` exists for complex tasks | yes |
| `implement.md` exists for complex tasks | yes |
| `implement.jsonl` and `check.jsonl` each contain at least one real curated entry (seed row does not count) | yes |

Runtime consumers tolerate missing or seed-only manifests for compatibility, but that tolerance is not a planning-ready state.

---

## Phase 2: Execute

Goal: the main session turns reviewed planning artifacts into checked code through channel workers.

#### 2.1 Implement `[required · repeatable]`

[Claude Code, Cursor, OpenCode, codex-sub-agent, Kiro, Gemini, Qoder, CodeBuddy, Copilot, Droid, Pi]

Use channel-driven implement dispatch:

```bash
TASK=.memerig/tasks/<active-task>
memerig channel create impl-<topic> --task "$TASK" --by main --ephemeral
memerig channel spawn impl-<topic> \
  --agent implement \
  --as implement \
  --jsonl "$TASK/implement.jsonl" \
  --file "$TASK/prd.md" \
  --file "$TASK/design.md" \
  --file "$TASK/implement.md" \
  --cwd "$PWD" \
  --timeout 60m
memerig channel send impl-<topic> --as main --to implement --text-file /tmp/implement-brief.md
memerig channel wait impl-<topic> --as main --kind done --from implement --timeout 60m
memerig channel messages impl-<topic> --raw --from implement --last 20
```

Omit the `design.md` or `implement.md` `--file` when the file does not exist. The brief must state the worker goal, forbidden actions, validation commands, and expected completion summary.

Native sub-agent fallback is allowed only when the user explicitly asks for it or a host-only capability is required.

[/Claude Code, Cursor, OpenCode, codex-sub-agent, Kiro, Gemini, Qoder, CodeBuddy, Copilot, Droid, Pi]

[codex-inline, Kilo, Antigravity, Devin]

1. Read `.memerig/rules/index.md` and each applicable rule body. Use `get_context.py --mode packages` to find the affected layers, then read their spec indexes and relevant guideline bodies.
2. Read `prd.md`, then `design.md` if present, then `implement.md` if present.
3. Read relevant research.
4. Small changes may be implemented inline; larger changes should still use a channel worker.
5. After implementation, enter channel-driven check.

[/codex-inline, Kilo, Antigravity, Devin]

#### 2.2 Quality check `[required · repeatable]`

[Claude Code, Cursor, OpenCode, codex-sub-agent, Kiro, Gemini, Qoder, CodeBuddy, Copilot, Droid, Pi]

Use channel-driven check dispatch:

```bash
TASK=.memerig/tasks/<active-task>
memerig channel create cr-<topic> --task "$TASK" --by main --ephemeral
memerig channel spawn cr-<topic> \
  --agent check \
  --as check \
  --jsonl "$TASK/check.jsonl" \
  --file "$TASK/prd.md" \
  --file "$TASK/design.md" \
  --file "$TASK/implement.md" \
  --cwd "$PWD" \
  --timeout 30m
memerig channel send cr-<topic> --as main --to check --text-file /tmp/check-brief.md
memerig channel wait cr-<topic> --as main --kind done --from check --timeout 30m
memerig channel messages cr-<topic> --raw --from check --last 40
```

For independent cross-provider review, spawn `check-cc` and `check-cx` in the same channel:

```bash
memerig channel spawn cr-<topic> --agent check --provider claude --as check-cc --cwd "$PWD" --timeout 30m
memerig channel spawn cr-<topic> --agent check --provider codex --as check-cx --cwd "$PWD" --timeout 30m
memerig channel send cr-<topic> --as main --to check-cc --text-file /tmp/check-brief.md
memerig channel send cr-<topic> --as main --to check-cx --text-file /tmp/check-brief.md
memerig channel wait cr-<topic> --as main --kind done --from check-cc,check-cx --all --timeout 30m
```

Check workers should directly fix clear issues. The main session reads raw events and makes the final judgment.

[/Claude Code, Cursor, OpenCode, codex-sub-agent, Kiro, Gemini, Qoder, CodeBuddy, Copilot, Droid, Pi]

[codex-inline, Kilo, Antigravity, Devin]

Prefer a channel-driven check worker. For inline review, check the changes against the task artifacts, applicable rules and specs. Run the relevant tests, lint, and type checks. Fix any issues and recheck.

[/codex-inline, Kilo, Antigravity, Devin]

#### 2.3 Rollback `[on demand]`

- If check finds a PRD defect -> return to Phase 1, fix artifacts, then execute again.
- If an implement worker goes off-track -> narrow the brief, redispatch, or revert that work.
- If more research is needed -> write to `{TASK_DIR}/research/`, then redispatch.

---

## Phase 3: Finish

Goal: verify quality, capture lessons, and commit the work.

#### 3.2 Debug retrospective `[on demand]`

If this task involved repeated debugging, use the retrospective in `update-spec` to record the root cause, why earlier fixes failed, and how to prevent recurrence.

#### 3.3 Spec update `[required · once]`

Load `update-spec` and decide whether new patterns, pitfalls, or technical decisions should be written back to `.memerig/spec/`.

#### 3.4 Commit changes `[required · once]`

**Spec-sync preamble**: before drafting commits, ask: did this task fix a bug or surface non-obvious knowledge that should land in `.memerig/spec/` so future-you (or future-AI) doesn't repeat the mistake? If yes, return to Phase 3.3 first — spec writes belong in the same task's commit batch, not as a forgotten follow-up.

The main session commits work changes. Before committing, separate AI-edited files from unknown dirty files.

```bash
git status --porcelain
git log --oneline -5
```

Do not amend. Do not push.

#### 3.5 Wrap-up reminder

After committing, remind the user to run `/memerig:finish-work` to complete the task and record the session.

---

## Customizing MemeRig

This workflow is customized through `.memerig/workflow.md`. Scripts parse tags and headings; they do not store fallback prose.

### Change a step

Edit the corresponding Phase 1 / 2 / 3 step body.

### Change per-turn prompt text

Edit the body of the matching `[workflow-state:STATUS]` block. Do not change tag names or syntax.

### Add a custom status

Add:

```text
[workflow-state:my-status]
...
[/workflow-state:my-status]
```

A lifecycle hook or script must write `task.json.status` to that value, otherwise the block is never read.
