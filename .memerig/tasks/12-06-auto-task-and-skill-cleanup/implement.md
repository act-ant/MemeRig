# Implementation

## Task 1: Task creation defaults

- Exercise task creation with omitted description and pre-seeded dispatch context in the Python CLI integration coverage.
- Implement the defaults in the shipped scripts and synchronize the dogfood copies.

## Task 2: Workflow routing

- Update the default workflow, marketplace variants, start entry points, and brainstorming guidance to derive task creation and activation from intent.
- Keep inline development and review guidance reachable through the phase renderer. Update workflow contract coverage.

## Task 3: Default skill installation

- Remove the retired standalone skill templates and their generated equivalents. Preserve the retrospective guidance in `update-spec`.
- Cover safe removal of managed copies from existing projects through `memerig update`.

## Review Focus

- Explicit plan requests, prior approval, and unclear implementation authorization.
- Projects with a selected package, a single-repository spec layout, or incomplete baseline guidance.
- Upgrade ownership, user-customized skills, alternate platform layouts, and workflow-template parity.

## Verification

Run focused task protocol, workflow, and init/update integration tests, then run lint and typecheck. Exercise the real workflow renderer and task CLI. Record results before closing this task.

The shipped breadcrumb hook and task CLI were run in a temporary monorepo. An omitted description used the title. Both manifests contained the two baseline rules and the selected package index. Validation succeeded and the task moved from `planning` to `in_progress`.

The built CLI was run against fresh Claude Code, OMP, and Codex installs and a project initialized by published `memerig@0.7.5`. All three fresh skill roots contained the seven retained skills and omitted all three retired skills. Update deleted eight unchanged retired files. A customized OMP skill and an extra Claude Code project note survived byte-for-byte.

The `0.7.6` manifest recognizes released Windows and Unix files by content hash. Published file contents that do not match a recorded signature stay in place. Package versions remain unchanged.

The repository-wide pre-commit checks succeeded for implementation commit `ad75393945`. The task protocol and creation tests passed, and the build, lint, and TypeScript typecheck succeeded. The changed task scripts had zero Python type errors or warnings. During verification, an old Pi migration fixture was given explicit legacy bytes, and the Python workflow hook was corrected to look for a project runtime before resolving task state. The home-only rules regression failed before that change and passed afterward.
