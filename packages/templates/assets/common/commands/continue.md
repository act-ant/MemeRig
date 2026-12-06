# Continue Current Task

Resume work on the current task — pick up at the right phase/step in `.memerig/workflow.md`.

---

## Step 1: Load Current Context

```bash
{{PYTHON_CMD}} ./.memerig/scripts/get_context.py
```

Confirms: current task, git state, recent commits.

Also read `.memerig/spec/README.md` (and `.memerig/spec/index.md` when present), then the actual body of each explicitly adopted project-wide practice relevant to the current task. A link is not loaded content; an unadopted or partially authored practice is not a missing step.

## Step 2: Load the Phase Index

```bash
{{PYTHON_CMD}} ./.memerig/scripts/get_context.py --mode phase
```

Shows the Phase Index (Plan / Execute / Finish) with routing + skill mapping.

## Step 3: Decide Where You Are

`get_context.py` shows the active task's `status` field. Route by `status` + artifact presence. This command replaces the user needing to remember the MemeRig flow; it does not itself approve implementation.

- `status=planning` + no `prd.md` → **1.1** (load `brainstorm`)
- `status=planning` + `prd.md` only → decide whether the task is lightweight or complex. If complex, return to **1.1** to add `design.md` + `implement.md`.
- `status=planning` + required artifacts ready + required JSONL missing or insufficient → **1.3** to review and supplement context.
- `status=planning` + artifacts and context ready → **1.4**. Start clear lightweight work when the request or prior context authorizes it. For complex work, use approval of the current plan. Keep exploratory requests in planning.
- `status=in_progress` + implementation not started → **2.1**
- `status=in_progress` + implementation done, not yet checked → **2.2**
- `status=in_progress` + check passed → **3.3** (spec update) → **3.4** (commit)
- `status=completed` (rare; usually archived immediately) → archive flow

Phase rules (full detail in `.memerig/workflow.md`):

1. Run steps **in order** within a phase — `[required]` steps must not be skipped
2. `[once]` steps are already done if the required output exists. `prd.md` alone can be enough only for lightweight tasks; complex tasks also need `design.md` and `implement.md`.
3. You may go back to an earlier phase if discoveries require it

## Step 4: Load the Specific Step

Once you know which step to resume at:

```bash
{{PYTHON_CMD}} ./.memerig/scripts/get_context.py --mode phase --step <X.X> --platform {{CLI_FLAG}}
```

Follow the loaded instructions. After each `[required]` step completes, move to the next.

---

## Reference

Full workflow and detailed phase steps live in `.memerig/workflow.md`. This command is only an entry point — the canonical guidance is there.
