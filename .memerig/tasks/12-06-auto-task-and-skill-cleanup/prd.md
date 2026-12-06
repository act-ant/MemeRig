# Automate task creation and prune default workflow skills

## Goal

Reduce routine task-creation prompts and the number of installed workflow skills.

## Requirements

- Handle read-only requests and trivial, determinate edits directly. Create a planning task automatically for clear, substantive development, and ask a scope question only when intent remains ambiguous after checking context.
- Infer task metadata from the conversation and repository. Start clear lightweight work when the user's wording or prior context authorizes execution. Keep exploratory requests and unapproved complex changes in planning.
- Default an omitted task description to the title. Seed dispatch manifests with existing project baseline rules and applicable package or single-repository spec indexes.
- Keep `brainstorm`, `update-spec`, all bundled skills, and platform commands. Retire `before-dev`, `check`, and `break-loop` as standalone workflow skills and preserve their applicable phase guidance.
- Upgrade existing installations safely and keep the shipped workflows, marketplace variants, and dogfood behavior aligned.

## Acceptance Criteria

- [x] A project can create a task without `--description` and receive usable baseline context for dispatch.
- [x] Planning remains available for substantive exploratory work, and clear lightweight execution follows user intent.
- [x] Fresh installs omit the retired skills. Updates remove managed copies without deleting user-authored skill content.
- [x] Workflow rendering, task lifecycle, and focused init/update checks pass.
