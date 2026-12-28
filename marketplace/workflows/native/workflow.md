# Development Workflow

---

## Core Principles

1. **Plan before code** — figure out what to do before you start
2. **Specs and rules injected, not remembered** — guidelines are injected via hook/skill, not recalled from memory
3. **Persist everything** — research, decisions, and lessons all go to files; conversations get compacted, files don't
4. **Concurrent tasks** — isolate each execution and keep one conversation focus
5. **Capture learnings** — after each task, review and write new knowledge back to spec

---

## MemeRig System

### Developer Identity

On first use, initialize your identity:

```bash
python3 ./.memerig/scripts/init_developer.py <your-name>
```

Creates `.memerig/.developer` (gitignored) + `.memerig/workspace/<your-name>/`.

### Spec System

`.memerig/spec/` holds coding guidelines organized by package and layer.

Start with the root Spec entry: `.memerig/spec/README.md` and, when present, `.memerig/spec/index.md`. They record the project-wide practices the selected template/project explicitly adopts and point to their bodies. Read the actual body of any practice relevant to the current work — a link is not loaded content. File presence is not adoption: a silent template implies nothing, and an unadopted or partially authored practice is not unfinished work.

- `.memerig/spec/<package>/<layer>/index.md` — entry point with **Pre-Development Checklist** + **Quality Check**. Actual guidelines live in the `.md` files it points to.
- `.memerig/spec/guides/index.md` — cross-package thinking guides.

```bash
python3 ./.memerig/scripts/get_context.py --mode packages   # list packages / layers
```

**When to update spec**: new pattern/convention found · bug-fix prevention to codify · new technical decision.

### Rules System

`.memerig/rules/` holds behavioral constraints adopted by this project. It is a declaration category like `spec/`, not a runtime toggle or a precedence layer.

- `.memerig/rules/index.md` — adopted rules and their applicability. Default installs list only `core.md`.
- `.memerig/rules/core.md` — baseline engineering rules that always apply.
- Other files — optional declarations the project explicitly adopted (for example, clean cutover or production compatibility).

Read the index, then open every rule body that applies before changing code or specs. A Markdown link is not loaded content. Do not load optional catalog rules that the index does not list. For delegated work, include the index and each applicable rule body in `implement.jsonl` / `check.jsonl` with `task.py add-context`; hooks and pull-based agents do not expand links for you.

#### User-level rules

Users may keep personal rules in `~/.memerig/rules/*.md`. Only Rules support this
user-level source; Spec, Tasks, and Skills stay project-scoped. Each file may set
`load` in YAML frontmatter:

```yaml
---
load: always
---
```

- `load: always` — the body is injected into SessionStart context. Use it for
  short, universally applicable rules; long reference material belongs behind
  `load: index` so it stays out of every session.
- `load: index` or no frontmatter — the file is listed by path and read when applicable.

User-level rules are peers of project rules, not a priority layer. Do not add
them to task JSONL manifests: they are local, not shareable project context.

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

Every task has its own directory under `.memerig/tasks/{MM-DD-name}/` holding `task.json`, `prd.md`, optional `design.md`, optional `implement.md`, optional `research/`, and context manifests (`implement.jsonl`, `check.jsonl`) for sub-agent-capable platforms.

For ordinary collaboration, run the checked-in scripts with Python 3.9+. Use `task.py list --json` and `task.py show <id> --json` to find and resume work. Run `task.py complete <id>` after verification. This records completion in place and includes the task in `task.py list --closed`. Hooks and developer setup are optional for these commands.

```bash
# Task lifecycle
python3 ./.memerig/scripts/task.py create "<title>" --description "<summary>" [--slug <name>] [--parent <dir>]
python3 ./.memerig/scripts/task.py start <id>          # set active task (session-scoped when available)
python3 ./.memerig/scripts/task.py current --source      # show active task and source
python3 ./.memerig/scripts/task.py finish                # clear active task (triggers after_finish hooks)
python3 ./.memerig/scripts/task.py complete <id>          # mark completed in place
python3 ./.memerig/scripts/task.py list [--mine] [--status <s>]
python3 ./.memerig/scripts/task.py list-archive

# Code-spec context (injected into implement/check agents via JSONL).
# `implement.jsonl` / `check.jsonl` are seeded (empty) on `task create` for sub-agent-capable
# platforms; the AI curates real spec + rule + research entries during planning. `validate` fails
# and `start` refuses while a seeded manifest is still empty — sub-agents would run with
# zero spec context. Pass `start --allow-empty-context` when that is intentional.
python3 ./.memerig/scripts/task.py add-context <name> <action> <file> <reason>
python3 ./.memerig/scripts/task.py list-context <name> [action]
python3 ./.memerig/scripts/task.py validate <name>

# Task metadata
python3 ./.memerig/scripts/task.py set-branch <name> <branch>
python3 ./.memerig/scripts/task.py set-base-branch <name> <branch>    # PR target
python3 ./.memerig/scripts/task.py set-scope <name> <scope>

# Hierarchy (parent/child)
python3 ./.memerig/scripts/task.py add-subtask <parent> <child>
python3 ./.memerig/scripts/task.py remove-subtask <parent> <child>

# PR creation
python3 ./.memerig/scripts/task.py create-pr [name] [--dry-run]
```

> Run `python3 ./.memerig/scripts/task.py --help` to see the authoritative, up-to-date list.

**Current-task mechanism**: `create` sets a session pointer to the planning task when a session identity is available. `start` accepts the task UUID or a legacy selector, advances planning to in progress, and persists the pointer when possible. `finish` clears only this session’s pointer. `complete` closes the task in place and clears all matching pointers in the owning project. The active list hides closed tasks, and `list --closed` includes both in-place and legacy archived tasks.

### Workspace System

Records every AI session for cross-session tracking under `.memerig/workspace/<developer>/`.

- `journal-N.md` — session log. **Max 2000 lines per file**; a new `journal-(N+1).md` is auto-created when exceeded.
- `index.md` — personal index (total sessions, last active).

```bash
python3 ./.memerig/scripts/add_session.py --title "Title" --commit "hash" --summary "Summary"
```

### Context Script

```bash
python3 ./.memerig/scripts/get_context.py                            # full session runtime
python3 ./.memerig/scripts/get_context.py --mode packages            # available packages + spec layers
python3 ./.memerig/scripts/get_context.py --mode phase --step <X.Y>  # detailed guide for a workflow step
```

---

<!--
  WORKFLOW-STATE BREADCRUMB CONTRACT (read this before editing the tag blocks below)

  The [workflow-state:STATUS] blocks embedded in the ## Phase Index section
  below are the SINGLE source of truth for the per-turn `<workflow-state>`
  breadcrumb that every supported AI platform's UserPromptSubmit hook
  reads. inject-workflow-state.py (Python platforms) and
  inject-workflow-state.js (OpenCode plugin) only parse them — there is no
  fallback dict baked into the scripts after v0.5.0-rc.0.

  STATUS charset: [A-Za-z0-9_-]+. When the hook can't find a tag, it
  degrades to a generic "Refer to workflow.md for current step." line —
  intentionally visible so users notice and fix a broken workflow.md.

  INVARIANT (test/regression.test.ts):
    Every workflow-walkthrough step marked `[required · once]` must have a
    matching enforcement line in its phase's [workflow-state:*] block. The
    breadcrumb is the only per-turn channel; if a mandatory step isn't
    mentioned there, the AI silently skips it (Phase 1 planning gate
    skip and Phase 3.4 commit skip both manifested via this gap).

  TAG ↔ PHASE scoping:
    [workflow-state:no_task]      → no active task; before Phase 1
    [workflow-state:task_error]   → active task record is unreadable; repair it before continuing
    [workflow-state:planning]     → all of Phase 1 (status='planning')
    [workflow-state:planning-inline] → Codex inline variant of Phase 1
    [workflow-state:in_progress]  → Phase 2 + Phase 3.2-3.4
                                    (status stays 'in_progress' from
                                    task.py start until completion)
    [workflow-state:in_progress-inline] → Codex inline variant of Phase 2/3
    [workflow-state:completed]    → only if another status writer leaves an active pointer

  Editing checklist:
    - When you change a [workflow-state:STATUS] block, also check the
      matching phase's `[required · once]` walkthrough steps for sync
    - Run `memerig update` after editing to push the new bodies to
      downstream user projects (block-level managed replacement)
    - Full runtime contract:
      .memerig/spec/cli/backend/workflow-state-contract.md
-->

## Phase Index

```
Phase 1: Plan    → triage, then create planning artifacts for substantive work
Phase 2: Execute → implement only after task status is in_progress
Phase 3: Finish  → verify, update spec, commit, and wrap up
```

Before choosing the next action, read the current root Spec entries,
`.memerig/spec/README.md` and `.memerig/spec/index.md` when present, and the actual
bodies of practices relevant to this work. Follow the selected project's adoption
and method; installed guides, skills, or leftover documents do not imply adoption.

### Request Triage

- Handle questions, read-only checks, determinate local edits, and explicit requests to skip MemeRig directly without creating a task.
- For clear substantive work, create a planning task and draft the PRD without asking for separate permission. Derive its metadata from the request and repository.
- If the scope remains ambiguous after checking the context, ask one focused question about the intended outcome or scope.

### Planning Artifacts

- `prd.md` — requirements, constraints, and acceptance criteria. Do not put technical design or execution checklists here.
- `design.md` — technical design for complex tasks: boundaries, contracts, data flow, tradeoffs, compatibility, rollout / rollback shape.
- `implement.md` — execution plan for complex tasks: ordered checklist, validation commands, review gates, and rollback points.
- `implement.jsonl` / `check.jsonl` — spec, rule, and research manifests for sub-agent context. They do not replace `implement.md`.
- Lightweight tasks may be PRD-only. Complex tasks must have `prd.md`, `design.md`, and `implement.md` before `task.py start`.

### Parent / Child Task Trees

Use a parent task when one user request contains several independently verifiable deliverables. The parent task owns the source requirement set, the task map, cross-child acceptance criteria, and final integration review; it normally should not be the implementation target unless it also has direct work.

Use child tasks for deliverables that can be planned, implemented, checked, and completed independently. Parent/child structure is not a dependency system: if one child must wait for another, write that ordering in the child `prd.md` / `implement.md` and keep each child's acceptance criteria testable.

Create new children with `task.py create "<title>" --slug <name> --parent <parent-dir>`. Link existing tasks with `task.py add-subtask <parent> <child>`, and unlink mistakes with `task.py remove-subtask <parent> <child>`.

<!-- Per-turn breadcrumb: shown when there is no active task (before Phase 1) -->

[workflow-state:no_task]
No focused task. Background runs and unread receipts may still exist. Check the agent task summary or `task.py execution status`. Classify the request using its wording and the conversation.
Handle questions, read-only checks, determinate local edits, and explicit requests to skip MemeRig directly without creating a task.
For clear substantive work, create a planning task and draft the PRD without asking for separate permission. Derive its metadata from the request and repository.
If the scope remains ambiguous after checking the context, ask one focused question about the intended outcome or scope.
Use Phase 1.4 to decide when the user has authorized implementation.
Read the root Spec entry and the applicable bodies of adopted guidance when the request depends on project conventions.
[/workflow-state:no_task]

<!-- Per-turn breadcrumb: shown when the active task record cannot be read. -->

[workflow-state:task_error]
The active task record could not be read. Do not create or activate another task.
Inspect the task directory named above and repair its task.json. It must be a valid JSON object with a non-empty status.
Preserve existing task fields and artifacts. If the correct status cannot be determined safely, ask the user before reconstructing the record.
[/workflow-state:task_error]

### Phase 1: Plan
- 1.0 Create task `[required · once]`
- 1.1 Requirement exploration `[required · repeatable]` (`prd.md`; complex tasks also need `design.md` + `implement.md`)
- 1.2 Research `[optional · repeatable]`
- 1.3 Configure context `[required · once]` — Claude Code, Cursor, OpenCode, Codex, Kiro, Gemini, Qoder, CodeBuddy, Copilot, Droid, Pi, Oh My Pi, ZCode, Snow, Reasonix, Grok, Kimi Code (sub-agent-dispatch platforms only; inline platforms skip)
- 1.4 Activate task `[required · once]` (artifacts and user intent, then `task.py start`; status → in_progress)
- 1.5 Completion criteria

<!-- Per-turn breadcrumb: shown throughout Phase 1 (status='planning') -->

[workflow-state:planning]
Use `brainstorm` to finish planning, then apply the activation criteria in 1.4.
Spec entry: read `.memerig/spec/README.md` and `index.md` when present; follow only explicitly adopted project-wide practices and load the bodies this task needs.
Lightweight: `prd.md` can be enough. Start when the request or prior context authorizes implementation. Complex: finish `prd.md`, `design.md`, and `implement.md` and obtain approval of the plan before `task.py start`.
Multi-deliverable scope: consider a parent task plus independently verifiable child tasks; dependencies must be written in child artifacts, not implied by tree position.
Sub-agent mode: curate `implement.jsonl` and `check.jsonl` as spec/rule/research manifests before start. Include `.memerig/rules/index.md` and each applicable rule body.
[/workflow-state:planning]

<!-- Per-turn breadcrumb: shown throughout Phase 1 when codex.dispatch_mode=inline.
     Codex-only opt-in alternate to [workflow-state:planning]. The main agent
     edits code directly in Phase 2 and reads project guidance in step 2.1. -->

[workflow-state:planning-inline]
Use `brainstorm` to finish planning, then apply the activation criteria in 1.4.
Spec entry: read `.memerig/spec/README.md` and `index.md` when present; follow only explicitly adopted project-wide practices and load the bodies this task needs.
Lightweight: `prd.md` can be enough. Start when the request or prior context authorizes implementation. Complex: finish `prd.md`, `design.md`, and `implement.md` and obtain approval of the plan before `task.py start`.
Multi-deliverable scope: consider a parent task plus independently verifiable child tasks; dependencies must be written in child artifacts, not implied by tree position.
Inline mode: skip JSONL curation. Read task context and project guidance in step 2.1.
[/workflow-state:planning-inline]

### Phase 2: Execute
- 2.1 Implement `[required · repeatable]`
- 2.2 Quality check `[required · repeatable]`
- 2.3 Rollback `[on demand]`

<!-- Per-turn breadcrumb: shown while status='in_progress'.
     Scope: all of Phase 2 + Phase 3.2-3.4 (status stays 'in_progress' from
     task.py start until completion). The body
     therefore must cover every required step from implementation through
     commit, including Phase 3.3 spec update and Phase 3.4 commit. -->

Sub-agent dispatch protocol applies to all platforms and all sub-agents, including native Codex `SubagentStart` context injection with child-side pull fallback, class-2 Gemini/Qoder/Copilot/Reasonix/Trae/Grok/Kimi Code, hook-backed ZCode/Snow, and `memerig-research`: every dispatch prompt starts with `Active task: <task path from task.py current>` before role-specific instructions. On Grok Build, use `spawn_subagent` with `subagent_type` set to the MemeRig agent name (e.g. `memerig-implement`). On Kimi Code, dispatch the built-in `coder` / `explore` sub-agent with the matching `.kimi-code/skills/memerig-<role>/SKILL.md` instructions.

[workflow-state:in_progress]
Tools: use `memerig-implement`, `memerig-check`, and `memerig-research` through the platform sub-agent entry points. Use `update-spec` as a skill.
Flow: `memerig-implement` -> `memerig-check` -> `update-spec` -> commit (Phase 3.4) -> `/memerig:finish-work`.
Main-session default: dispatch implement/check sub-agents. Sub-agent self-exemption: if already running as `memerig-implement`, do NOT spawn another `memerig-implement` or `memerig-check`; if already running as `memerig-check`, do NOT spawn another `memerig-check` or `memerig-implement`. Dispatch is main session only.
Dispatch prompt starts with `Active task: <task path from task.py current>`. Read context: jsonl entries -> `prd.md` -> `design.md if present` -> `implement.md if present`, then `.memerig/rules/index.md` and each applicable rule body (`core.md` always applies).
Spec entry: read `.memerig/spec/README.md` and `index.md` when present; load only adopted bodies relevant to this task — unadopted, partial, or deferred guidance is not unfinished work.
[/workflow-state:in_progress]

<!-- Per-turn breadcrumb: shown while status='in_progress' when
     codex.dispatch_mode=inline. Codex-only opt-in alternate to
     [workflow-state:in_progress]. The main session edits code directly
     instead of dispatching sub-agents. -->

[workflow-state:in_progress-inline]
Flow: load context (2.1) -> edit -> inline review and validation (2.2) -> `update-spec` -> commit (Phase 3.4) -> `/memerig:finish-work`.
Do not dispatch implement/check sub-agents in inline mode.
Read context: `prd.md` -> `design.md if present` -> `implement.md if present`, plus relevant rules, specs, and research.
Spec entry: read `.memerig/spec/README.md` and `index.md` when present; load only adopted bodies relevant to this task — unadopted, partial, or deferred guidance is not unfinished work.
[/workflow-state:in_progress-inline]

### Phase 3: Finish
- 3.2 Debug retrospective `[on demand]`
- 3.3 Spec update `[required · once]`
- 3.4 Commit changes `[required · once]`
- 3.5 Wrap-up reminder

> Note: step 3.1 was folded into 2.2 (last-iteration full-scope check) and 3.4 (commit preamble). Numbering kept stable to avoid breaking external references.

<!-- Per-turn breadcrumb: shown while status='completed'.
     Only shown if a completed task still has a session pointer (for example,
     after an explicit status update). `complete` already clears that pointer. -->

[workflow-state:completed]
This task is already complete. Run `/memerig:finish-work` only if the session journal still needs recording.
[/workflow-state:completed]

### Rules

1. Identify which Phase you're in, then continue from the next step there
2. Run steps in order inside each Phase; `[required]` steps can't be skipped
3. Phases can roll back (e.g., Execute reveals a prd defect → return to Plan to fix, then re-enter Execute)
4. Steps tagged `[once]` are skipped if the output already exists; don't re-run
5. Artifact presence informs the next step; missing `design.md` / `implement.md` is valid for lightweight tasks and incomplete planning for complex tasks.

### Active Task Routing

When a user request matches one of these intents inside an active task, route first, then load the detailed phase step if needed.

[Claude Code, Cursor, OpenCode, codex-sub-agent, Kiro, Gemini, Qoder, CodeBuddy, Copilot, Droid, Pi, Oh My Pi, ZCode, Snow, Reasonix, Trae, Grok, Kimi Code]

- Planning or unclear requirements -> `brainstorm`.
- `in_progress` implementation/check -> dispatch `memerig-implement` / `memerig-check`.
- Debug retrospective and spec updates -> `update-spec` (3.2 and 3.3).

[/Claude Code, Cursor, OpenCode, codex-sub-agent, Kiro, Gemini, Qoder, CodeBuddy, Copilot, Droid, Pi, Oh My Pi, ZCode, Snow, Reasonix, Trae, Grok, Kimi Code]

[codex-inline, Kilo, Antigravity, Devin, DeepSeek Harness]

- Planning or unclear requirements -> `brainstorm`.
- Before editing -> read project guidance in 2.1. After editing -> run inline checks in 2.2.
- Debug retrospective and spec updates -> `update-spec` (3.2 and 3.3).

[/codex-inline, Kilo, Antigravity, Devin, DeepSeek Harness]

### Guardrails

- Keep requested exploration and unresolved decisions in planning. Activate clear lightweight work when user intent authorizes it, and confirm the plan for complex work before starting.
- Project-wide practices apply only when the selected Spec entry explicitly adopts them. Silence, non-adoption, or deferral is not unfinished work and must not become an interview, warning, or completion gate.
- PRD-only is valid for lightweight tasks; complex tasks need `design.md` + `implement.md`.
- Planning must be persisted to task artifacts; checks must run before reporting completion.

### Loading Step Detail

At each step, run this to fetch detailed guidance:

```bash
python3 ./.memerig/scripts/get_context.py --mode phase --step <step>
# e.g. python3 ./.memerig/scripts/get_context.py --mode phase --step 1.1
```

---

## Phase 1: Plan

Goal: capture requirements and produce the planning artifacts before starting substantive development.

#### 1.0 Create task `[required · once]`

For clear substantive work, infer a concise title, a readable slug, and the applicable package from the request and repository. Create the planning task and update its `prd.md`. `--description` defaults to the title when omitted.

```bash
python3 ./.memerig/scripts/task.py create "<task title>" --slug <name>
```

`--slug` is the human-readable name only. Do **not** include the `MM-DD-` date prefix; `task.py create` adds that prefix automatically.

For task trees, create the parent task first and then create each child with `--parent <parent-dir>`. Do not start the parent just because children exist; start the child that owns the next independently verifiable deliverable.

After creation, the planning breadcrumb guides requirements and activation.

Run `create` here. Evaluate whether to run `start` in step 1.4 after preparing the planning artifacts.

Skip when `python3 ./.memerig/scripts/task.py current --source` already points to a task.

#### 1.1 Requirement exploration `[required · repeatable]`

Use `brainstorm` to record requirements. Discuss unresolved product decisions with the user.

The brainstorm skill will guide you to:
- Ask one question at a time
- Prefer researching over asking the user
- Prefer offering options over open-ended questions
- Update `prd.md` immediately after each user answer
- Use explicitly adopted project-wide guidance when it is relevant, without turning it into a second universal interview
- Split large scopes into a parent task plus child tasks when the deliverables can be verified independently
- Keep `prd.md` focused on requirements and acceptance criteria
- For complex tasks, produce `design.md` and `implement.md` before implementation starts

When considering a parent/child split:
- Use a parent task when one request contains several independently verifiable deliverables.
- Parent tasks own source requirements, child-task mapping, cross-child acceptance criteria, and final integration review.
- Child tasks own actual deliverables that can be planned, implemented, checked, and completed independently.
- Parent/child structure is not a dependency system. If child B depends on child A, write that ordering in child B's `prd.md` / `implement.md`.
- Start the child task that owns the next deliverable. Do not start the parent unless the parent itself has direct implementation work.

Return to this step whenever requirements change and revise the relevant artifact.

#### 1.2 Research `[optional · repeatable]`

Research can happen at any time during requirement exploration. It isn't limited to local code — you can use any available tool (MCP servers, skills, web search, etc.) to look up external information, including third-party library docs, industry practices, API references, etc.

[Claude Code, Cursor, OpenCode, codex-sub-agent, Kiro, Gemini, Qoder, CodeBuddy, Copilot, Droid, Pi, Oh My Pi, ZCode, Snow, Reasonix, Trae, Grok, Kimi Code]

Spawn the research sub-agent:

- **Agent type**: `memerig-research`
- **Task description**: Research <specific question>
- **Key requirement**: Research output MUST be persisted to `{TASK_DIR}/research/`

[/Claude Code, Cursor, OpenCode, codex-sub-agent, Kiro, Gemini, Qoder, CodeBuddy, Copilot, Droid, Pi, Oh My Pi, ZCode, Snow, Reasonix, Trae, Grok, Kimi Code]

[codex-inline, Kilo, Antigravity, Devin, DeepSeek Harness]

Do the research in the main session directly and write findings into `{TASK_DIR}/research/`. `codex-inline` is the explicit mode that keeps work in the main session.

[/codex-inline, Kilo, Antigravity, Devin, DeepSeek Harness]

**Research artifact conventions**:
- One file per research topic (e.g. `research/auth-library-comparison.md`)
- Record third-party library usage examples, API references, version constraints in files
- Note relevant spec file paths you discovered for later reference

Brainstorm and research can interleave freely — pause to research a technical question, then return to talk with the user.

**Key principle**: Research output must be written to files, not left only in the chat. Conversations get compacted; files don't.

#### 1.3 Configure context `[required · once]`

[Claude Code, Cursor, OpenCode, codex-sub-agent, Kiro, Gemini, Qoder, CodeBuddy, Copilot, Droid, Pi, Oh My Pi, ZCode, Snow, Reasonix, Trae, Grok, Kimi Code]

Review the baseline context seeded by `task.py create` in `implement.jsonl` and `check.jsonl`. Add relevant spec bodies, adopted rule bodies, and research needed for this task.

**Location**: `{TASK_DIR}/implement.jsonl` and `{TASK_DIR}/check.jsonl` (already exist).

**Format**: one JSON object per line — `{"file": "<path>", "reason": "<why>"}`. Paths are repo-root relative.

**What to put in**:
- **Rule files** — `.memerig/rules/index.md` and every adopted rule body whose applicability covers this task (`core.md` always applies). List files individually; do not list the `.memerig/rules/` directory, which would broad-load unselected declarations
- **Spec files** — `.memerig/spec/<package>/<layer>/index.md` and any specific guideline files (`error-handling.md`, `conventions.md`, etc.) relevant to this task
- **Adopted project-wide files** — the actual body of each practice the root Spec entry explicitly adopts and this task depends on (for example `.memerig/spec/attractor.md` when the selected template adopts that practice). Include the file itself, not just the root entry or a link; never add a document merely because it exists
- **Research files** — `{TASK_DIR}/research/*.md` that the sub-agent will need to consult

**What NOT to put in**:
- Code files (`src/**`, `packages/**/*.ts`, etc.) — those are read by the sub-agent during implementation, not pre-registered here
- Files you're about to modify — same reason

**Split between the two files**:
- `implement.jsonl` → rules + specs + research the implement sub-agent needs to write code correctly
- `check.jsonl` → rules + specs for the check sub-agent (quality guidelines, check conventions, same research if needed)

These manifests do not replace `implement.md`. `implement.md` is the human-readable execution plan for a complex task; jsonl files only list context files to inject or load.

**How to discover relevant specs**:

```bash
python3 ./.memerig/scripts/get_context.py --mode packages
```

Lists every package + its spec layers with paths. Pick the entries that match this task's domain.

Read `.memerig/rules/index.md` for adopted rule applicability, then add each applicable body.

**How to append entries**:

Either edit the jsonl file directly in your editor, or use:

```bash
python3 ./.memerig/scripts/task.py add-context "$TASK_DIR" implement "<path>" "<reason>"
python3 ./.memerig/scripts/task.py add-context "$TASK_DIR" check "<path>" "<reason>"
python3 ./.memerig/scripts/task.py add-context "$TASK_DIR" implement ".memerig/rules/core.md" "Baseline engineering rules"
python3 ./.memerig/scripts/task.py add-context "$TASK_DIR" check ".memerig/rules/core.md" "Baseline engineering rules"
```


Ready gate: both `implement.jsonl` and `check.jsonl` must contain at least one real `{"file": "...", "reason": "..."}` entry before `task.py start`. Include `.memerig/rules/index.md` and `core.md` in both, plus any adopted rule whose applicability covers the task. The seed `_example` row alone is not ready.

Skip this step only when both files already have real curated entries.

[/Claude Code, Cursor, OpenCode, codex-sub-agent, Kiro, Gemini, Qoder, CodeBuddy, Copilot, Droid, Pi, Oh My Pi, ZCode, Snow, Reasonix, Trae, Grok, Kimi Code]

[codex-inline, Kilo, Antigravity, Devin, DeepSeek Harness]

Skip manifest curation in inline mode. Load task context and project guidance in step 2.1.

[/codex-inline, Kilo, Antigravity, Devin, DeepSeek Harness]

#### 1.4 Activate task `[required · once]`

Review the task artifacts and the user’s intent. Start a clear lightweight task when the request or prior context authorizes implementation. For complex work, obtain the user’s approval of the current plan. Keep exploratory requests and unresolved decisions in planning.

```bash
python3 ./.memerig/scripts/task.py start <task-dir>
```

For lightweight tasks, `prd.md` can be enough. For complex tasks, `prd.md`, `design.md`, and `implement.md` must exist and be reviewed before start. On sub-agent-dispatch platforms, `implement.jsonl` and `check.jsonl` must both have real curated entries before start, including `.memerig/rules/index.md` and `core.md` plus any applicable adopted rule. Runtime consumers tolerate missing or seed-only manifests for compatibility, but that tolerance is not a planning-ready state.

After this command succeeds, the breadcrumb auto-switches to `[workflow-state:in_progress]`, and the rest of Phase 2 / 3 follows.

If `task.py start` errors with a session-identity message (no context key from hook input, `MEMERIG_CONTEXT_ID`, or platform-native session env), follow the hint in the error to set up session identity, then retry.

#### 1.5 Completion criteria

| Condition | Required |
|------|:---:|
| `prd.md` exists | ✅ |
| User intent authorizes implementation under step 1.4 | ✅ |
| `task.py start` has been run (status = in_progress) | ✅ |
| `research/` has artifacts (complex tasks) | recommended |
| `design.md` exists (complex tasks) | ✅ |
| `implement.md` exists (complex tasks) | ✅ |

[Claude Code, Cursor, OpenCode, codex-sub-agent, Kiro, Gemini, Qoder, CodeBuddy, Copilot, Droid, Pi, Oh My Pi, ZCode, Snow, Reasonix, Trae, Grok, Kimi Code]

| `implement.jsonl` and `check.jsonl` each contain at least one real curated entry (seed row does not count) | ✅ |

[/Claude Code, Cursor, OpenCode, codex-sub-agent, Kiro, Gemini, Qoder, CodeBuddy, Copilot, Droid, Pi, Oh My Pi, ZCode, Snow, Reasonix, Trae, Grok, Kimi Code]

---

## Phase 2: Execute

Goal: turn reviewed planning artifacts into code that passes quality checks.

#### 2.1 Implement `[required · repeatable]`

[Claude Code, Cursor, OpenCode, codex-sub-agent, CodeBuddy, Droid, Pi, ZCode, Snow, Oh My Pi]

Spawn the implement sub-agent:

- **Agent type**: `memerig-implement`
- **Task description**: Implement the reviewed task artifacts, consulting materials under `{TASK_DIR}/research/`; finish by running project lint and type-check
- **Dispatch prompt guard**: The prompt MUST start with `Active task: <task path>`, then tell the spawned agent it is already the `memerig-implement` sub-agent and must implement directly, not spawn another `memerig-implement` / `memerig-check`.

The platform hook/plugin auto-handles:
- Reads `implement.jsonl` and injects referenced spec/rule/research files into the agent prompt
- Injects `prd.md`, `design.md` if present, and `implement.md` if present
- The agent definition also routes it to `.memerig/rules/index.md` and each applicable rule body; a Markdown link is not expanded for it
- For Codex, `SubagentStart` supplies native context injection; the agent profile keeps child-side loading as the fallback

[/Claude Code, Cursor, OpenCode, codex-sub-agent, CodeBuddy, Droid, Pi, ZCode, Snow, Oh My Pi]

[Gemini, Qoder, Copilot, Reasonix, Trae, Grok, Kimi Code]

Spawn the implement sub-agent:

- **Agent type**: `memerig-implement`
- **Task description**: Implement the reviewed task artifacts, consulting materials under `{TASK_DIR}/research/`; finish by running project lint and type-check
- **Dispatch prompt guard**: The prompt MUST start with `Active task: <task path>`, then explicitly say the spawned agent is already `memerig-implement` and must implement directly without spawning another `memerig-implement` / `memerig-check`.

The pull-based sub-agent definition auto-handles the context load requirement:
- Resolves the active task with `task.py current --source`, then reads `prd.md`, `design.md` if present, and `implement.md` if present
- Reads `implement.jsonl` and requires the agent to load each referenced spec/rule/research file before coding
- Routes the agent to `.memerig/rules/index.md` and each applicable rule body; a Markdown link is not expanded for it

[/Gemini, Qoder, Copilot, Reasonix, Trae, Grok, Kimi Code]

[Kiro]

Spawn the implement sub-agent:

- **Agent type**: `memerig-implement`
- **Task description**: Implement the reviewed task artifacts, consulting materials under `{TASK_DIR}/research/`; finish by running project lint and type-check
- **Dispatch prompt guard**: Tell the spawned agent it is already the `memerig-implement` sub-agent and must implement directly, not spawn another `memerig-implement` / `memerig-check`.

The platform prelude auto-handles the context load requirement:
- Reads `implement.jsonl` and injects referenced spec/rule/research files into the agent prompt
- Injects `prd.md`, `design.md` if present, and `implement.md` if present
- Routes the agent to `.memerig/rules/index.md` and each applicable rule body; a Markdown link is not expanded for it

[/Kiro]

[codex-inline, Kilo, Antigravity, Devin, DeepSeek Harness]

1. Read `.memerig/rules/index.md` and each applicable rule body. Use `get_context.py --mode packages` to find the affected layers, then read their spec indexes and relevant guideline bodies.
2. Read `{TASK_DIR}/prd.md`, then `design.md` if present, then `implement.md` if present
3. Consult materials under `{TASK_DIR}/research/`
4. Implement the code per reviewed artifacts
5. Run project lint and type-check

[/codex-inline, Kilo, Antigravity, Devin, DeepSeek Harness]

#### 2.2 Quality check `[required · repeatable]`

[Claude Code, Cursor, OpenCode, codex-sub-agent, Kiro, Gemini, Qoder, CodeBuddy, Copilot, Droid, Pi, Oh My Pi, ZCode, Snow, Reasonix, Trae, Grok, Kimi Code]

Spawn the check sub-agent:

- **Agent type**: `memerig-check`
- **Task description**: Review all code changes against specs and task artifacts; fix any findings directly; ensure lint and type-check pass
- **Dispatch prompt guard**: The prompt MUST start with `Active task: <task path>`, then tell the spawned agent it is already the `memerig-check` sub-agent and must review/fix directly, not spawn another `memerig-check` / `memerig-implement`.

The check agent's job:
- Review code changes against applicable project rules (`.memerig/rules/index.md` and each applicable body; `core.md` always applies)
- Review code changes against specs
- Read the actual body of adopted project-wide guidance relevant to the change; do not enforce unadopted proposals
- Review code changes against `prd.md`, `design.md` if present, and `implement.md` if present
- Auto-fix issues it finds
- Run lint and typecheck to verify

[/Claude Code, Cursor, OpenCode, codex-sub-agent, Kiro, Gemini, Qoder, CodeBuddy, Copilot, Droid, Pi, Oh My Pi, ZCode, Snow, Reasonix, Trae, Grok, Kimi Code]

[codex-inline, Kilo, Antigravity, Devin, DeepSeek Harness]

Review the changes against the task artifacts, project rules, and relevant specs:
- Rule compliance
- Spec compliance, including the actual body of adopted project-wide guidance relevant to the change
- lint / type-check / tests
- Cross-layer consistency (when changes span layers)

If issues are found → fix → re-check, until green.

[/codex-inline, Kilo, Antigravity, Devin, DeepSeek Harness]

**Final pass (before Phase 3.4 commit)**: the last 2.2 of a task must run full-scope, not just on the latest implement chunk. List all affected packages with `python3 ./.memerig/scripts/get_context.py --mode packages`, then load each package's spec index Quality Check section. This catches cross-layer / multi-package issues a mid-iteration local 2.2 cannot.

#### 2.3 Rollback `[on demand]`

- `check` reveals a prd defect → return to Phase 1, fix `prd.md`, then redo 2.1
- Implementation went wrong → revert code, redo 2.1
- Need more research → research (same as Phase 1.2), write findings into `research/`

---

## Phase 3: Finish

Goal: ensure code quality, capture lessons, record the work.

#### 3.2 Debug retrospective `[on demand]`

If this task involved repeated debugging, use the retrospective in `update-spec` to record the root cause, why earlier fixes failed, and how to prevent recurrence.

#### 3.3 Spec update `[required · once]`

Load the `update-spec` skill and review whether this task produced new knowledge worth recording:
- Newly discovered patterns or conventions
- Pitfalls you hit
- New technical decisions
- Durable project-wide intent established with the user, when the selected Spec entry explicitly adopts such a practice (one-off exceptions do not qualify)

Update the docs under `.memerig/spec/` accordingly. Even if the conclusion is "nothing to update", walk through the judgment.

#### 3.4 Commit changes `[required · once]`

**Spec-sync preamble**: before drafting commits, ask: did this task fix a bug or surface non-obvious knowledge that should land in `.memerig/spec/` so future-you (or future-AI) doesn't repeat the mistake? If yes, return to Phase 3.3 first — spec writes belong in the same task's commit batch, not as a forgotten follow-up.

The AI drives a batched commit of this task’s code changes before `/finish-work` completes the task and records the journal.

**Step-by-step**:

1. **Inspect dirty state**:
   ```bash
   git status --porcelain
   ```
   Snapshot every dirty path. If the working tree is clean, skip to 3.5.

2. **Learn commit style** from recent history (so drafted messages blend in):
   ```bash
   git log --oneline -5
   ```
   Note the prefix convention (`feat:` / `fix:` / `chore:` / `docs:` ...), language (中文/English), and length style.

3. **Classify dirty files into two groups**:
   - **AI-edited this session** — files you wrote/edited via Edit/Write/Bash tool calls in this session. You know what changed and why.
   - **Unrecognized** — dirty files you did NOT touch this session (could be the user's manual edits, leftover WIP from a previous session, or unrelated work). Do NOT silently include these.

4. **Draft a commit plan**. Group AI-edited files into logical commits (1 commit per coherent change unit, not 1 commit per file). Each entry: `<commit message>` + file list. List unrecognized files separately at the bottom.

5. **Present the plan once, ask for one-shot confirmation**. Format:
   ```
   Proposed commits (in order):
     1. <message>
        - <file>
        - <file>
     2. <message>
        - <file>

   Unrecognized dirty files (NOT in any commit — confirm include/exclude):
     - <file>
     - <file>

   Reply 'ok' / '行' to execute. Reply with edits, or '我自己来' / 'manual' to abort.
   ```

6. **On confirmation**: run `git add <files>` + `git commit -m "<msg>"` for each batch in order. Do not amend. Do not push.

7. **On rejection** (user replies "不行" / "我自己来" / "manual" / any pushback on the plan): stop. Do not attempt a second plan. The user will commit by hand; you skip ahead to 3.5 once they confirm.

**Rules**:
- Keep code commits separate from task and journal updates.
- Never push to remote in this step.
- If the user wants different message wording but accepts the file grouping, edit the message and re-confirm once — but if they reject the grouping, exit to manual mode.
- The batched plan is one prompt; do not prompt per commit.

#### 3.5 Wrap-up reminder

After the above, remind the user they can run `/finish-work` to wrap up (complete the task, record the session).

---

## Customizing MemeRig (for forks)

This section is for developers who want to modify the MemeRig workflow itself. All customization is done by editing this file; the scripts are parsers only.

### Changing what a step means

Edit the corresponding step's walkthrough body in the Phase 1 / 2 / 3 sections above. Critical invariants:
- Triage by request and context. Create planning tasks for clear substantive work and apply the step 1.4 activation criteria.
- Follow explicitly adopted project-wide guidance and load its applicable bodies.
- Planning must distinguish lightweight PRD-only tasks from complex tasks that require `prd.md`, `design.md`, and `implement.md` before start.
- Every required execution path must keep the Phase 3.4 commit reminder reachable before `/memerig:finish-work`.

All tag blocks live in the `## Phase Index` section above, immediately after each phase summary:

| Scope | Corresponding tag |
|---|---|
| No active task (before Phase 1) | `[workflow-state:no_task]` (after the Phase Index ASCII art) |
| Active task record unreadable | `[workflow-state:task_error]` (repair the existing task before continuing) |
| All of Phase 1 (task created → ready for implementation) | `[workflow-state:planning]` (after Phase 1 summary) |
| Codex inline Phase 1 | `[workflow-state:planning-inline]` |
| Phase 2 + Phase 3.2–3.4 (implementation + check + wrap-up) | `[workflow-state:in_progress]` (after Phase 2 summary) |
| Codex inline Phase 2 + Phase 3.2–3.4 | `[workflow-state:in_progress-inline]` |
| After Phase 3.5 | `[workflow-state:no_task]` (the task pointer has been cleared) |

### Changing the per-turn prompt text

Directly edit the body of the corresponding `[workflow-state:STATUS]` block. After editing, run `memerig update` (if you're a template maintainer) or restart your AI session (if you're customizing your own project) — no script changes required.

### Adding a custom status

Add a new block:

```
[workflow-state:my-status]
your per-turn prompt text
[/workflow-state:my-status]
```

Constraints:
- STATUS charset: `[A-Za-z0-9_-]+` (underscores and hyphens allowed, e.g. `in-review`, `blocked-by-team`)
- A lifecycle hook must write `task.json.status` to your custom value, otherwise the tag is never read
- Lifecycle hooks live in `task.json.hooks.after_*` and bind to one of `after_create / after_start / after_finish / after_complete / after_archive`

### Adding a lifecycle hook

Add a `hooks` field to your `task.json`:

```json
{
  "hooks": {
    "after_finish": [
      "your-script-or-command-here"
    ]
  }
}
```

Supported events: `after_create / after_start / after_finish / after_complete / after_archive`. `after_finish` only clears the session pointer. Use `after_complete` for in-place completion and `after_archive` for explicit legacy archive moves.

### Full contract

For the workflow state machine's runtime contract, the locations of all status writers, pseudo-statuses (`no_task` / `stale_<source_type>`), the hook reachability matrix, and other deep details, see:

- `.memerig/spec/cli/backend/workflow-state-contract.md` — runtime contract + writer table + test invariants
- `.memerig/scripts/inject-workflow-state.py` — actual parser (reads workflow.md only, no embedded text)
