# Journal - codex (Part 1)

> AI development session journal
> Started: 2026-11-22

---



## Session 1: Package built-in templates
<!-- memerig-session: v=2 fp=905c2354fa0398e3 -->

**Date**: 2026-11-22
**Task**: Package built-in templates
**Package**: cli
**Branch**: `main`

### Summary

Verified offline starter specs and standalone Git registry tag resolution using the packed CLI.

### Git Commits

| Hash | Message |
|------|---------|
| `9416d4f52b` | refactor(templates): move built-in assets to a private workspace package |

### Status

[OK] **Completed**


## Session 2: npm trusted publishing for 0.7.0
<!-- memerig-session: v=2 fp=ca7a774dac894272 -->

**Date**: 2026-11-22
**Task**: npm trusted publishing for 0.7.0
**Package**: cli
**Branch**: `main`

### Summary

Switched publish.yml to OIDC trusted publishing (Node 24, pnpm 12.21.0, no NPM_TOKEN), moved toolchain to pnpm 12.21.0 with allowBuilds for esbuild, bumped both packages to 0.7.0 and added the 0.7.0 migration manifest. Verified: release-preflight gates, frozen install, typecheck, build, 1772 tests.

### Git Commits

| Hash | Message |
|------|---------|
| `1c6153b041` | chore(release): publish 0.7.0 via npm trusted publishing |

### Status

[OK] **Completed**


## Session 3: Restore interactive init guidance
<!-- memerig-session: v=2 fp=48802b192e8312e5 -->

**Date**: 2026-11-22
**Task**: Restore interactive init guidance
**Package**: cli
**Branch**: `main`

### Summary

First init asks for platforms + spec template again; no-platform install is an explicit AGENTS.md open-protocol mode; non-TTY never prompts. Verified by unit + integration tests and real CLI smoke (init -y, -y --claude, -y --template trellis).

### Git Commits

| Hash | Message |
|------|---------|
| `3c42a0d5` | feat(cli): restore interactive init guidance with AGENTS.md open protocol |

### Status

[OK] **Completed**


## Session 4: Declarative default and optional Rules
<!-- memerig-session: v=2 fp=a69edee36a860364 -->

**Date**: 2026-11-24
**Task**: Declarative default and optional Rules
**Package**: cli
**Branch**: `main`

### Summary

Delivered sibling Rules defaults, four optional declarations, bilingual manual adoption, and existing-context routing with update ownership preservation.

### Main Changes

- Default core/index delivered by init and update; adopted files remain project-owned.
- Main, hook, pull and channel contexts route to applicable rule bodies.

### Git Commits

| Hash | Message |
|------|---------|
| `86eae6fed5` | feat(rules): add declarative defaults and optional rule catalog |

### Testing

- [OK] CLI build and scoped ESLint passed; pre-commit full test gates passed after native workflow mirror synchronization.
- [OK] Real CLI initialization, task add-context/validate, implement/check hooks and Claude/Codex SessionStart exercised in an isolated repository.

### Status

[OK] **Completed**


## Session 5: Adopt default Rules and publish 0.7.3
<!-- memerig-session: v=2 fp=79137191120990ab -->

**Date**: 2026-11-24
**Task**: Adopt default Rules and publish 0.7.3
**Package**: cli
**Branch**: `main`

### Summary

Adopted canonical default Rules locally and published memerig and memerig-core 0.7.3 through CI. Run: https://github.com/act-ant/MemeRig/actions/runs/45339134691

### Main Changes

- Added local Rules core/index and entrypoint/context routing; preserved unrelated work.
- Prepared synchronized 0.7.3 versions and migration manifests; pushed selective commit and v0.7.3 tag.

### Git Commits

| Hash | Message |
|------|---------|
| `a6bda2668a` | chore(release): adopt default rules and prepare 0.7.3 |

### Testing

- [OK] Lint, typecheck, build, packed dependency/assets, isolated init/update smoke, and full pre-commit tests passed.
- [OK] Publish workflow succeeded; public npm latest resolves to 0.7.3 for both packages and CLI pins core exactly.

### Status

[OK] **Completed**


## Session 6: Guided repository attractor construction
<!-- memerig-session: v=2 fp=c1b44f6a88703978 -->

**Date**: 2026-11-24
**Task**: Guided repository attractor construction
**Package**: cli
**Branch**: `main`

### Summary

Implemented optional repository-attractor construction with default guidance, template-owned adoption, real context routing, and user-content preservation.

### Main Changes

- Added a standalone construction guide, optional bundled skill, default Spec adoption, and ongoing workflow routes.
- Preserved custom methods, silent templates, authored direction, and managed-file ownership across init and update.
- Fixed a queued-turn completion ordering race exposed by the mandatory commit hook.

### Git Commits

| Hash | Message |
|------|---------|
| `4f4912e283adec0d29d51aee6e7bf474ccbc761e` | feat(cli): guide optional repository attractor construction |

### Testing

- [OK] Built CLI, lint, typecheck, package inspection, focused regression suites, and real init/update/SessionStart/implement/check scenarios passed.
- [OK] Ten stateless toolless conversation simulations honored adoption, deferral, amendment, and custom-method boundaries.
- [OK] Mandatory full pre-commit gates passed on the successful implementation commit; no hooks skipped.

### Status

[OK] **Completed**


## Session 7: Publish 0.7.5 and evaluate attractor with agy
<!-- memerig-session: v=2 fp=90fc795a055e3832 -->

**Date**: 2026-11-25
**Task**: Publish 0.7.5 and evaluate attractor with agy
**Package**: cli
**Branch**: `main`

### Summary

Published both 0.7.5 packages and evaluated the installed attractor skill through actual file tools, paired baselines, independent grading, and a separate Gemini supplement.

### Main Changes

- Retained release provenance, ten-case definitions, official review HTML, benchmark interpretation, and complete raw evidence in the existing attractor task.
- Recorded the requirement to distinguish execution interruption from skill-assertion failure; preserved concurrent work.

### Git Commits

| Hash | Message |
|------|---------|
| `e9a775a6314dabadcfe91e2d897502bb1d8105f4` | chore(release): 0.7.5 |
| `211e55d118de104648141f3baa341d2a48100121` | docs(attractor): record published skill execution evidence |

### Testing

- [OK] Release gates passed: lint, typecheck, build, core 407 tests, CLI 1827 tests, package manifest continuity, and public npm consumer installation.
- [OK] Primary evaluation completed 18/20 runs: with skill 28/29 valid assertions, baseline 29/29; one conservative direction-expansion failure, two interrupted case-3 runs.
- [OK] Separate Gemini case-3 skill run passed 3/3; its baseline timed out and was excluded from comparison.
- [OK] Rendered Outputs and Benchmark pages in Chromium; checked archive integrity, 42 transcripts, and 22 gradings.
- [OK] Cached GitNexus 1.6.12 completed with low risk and zero affected processes; FTS remained unavailable.

### Status

[OK] **Completed**


## Session 8: Refine attractor intent preservation and verify actual tool behavior
<!-- memerig-session: v=2 fp=0592dc1e134c7d38 -->

**Date**: 2026-11-25
**Task**: Refine attractor intent preservation and verify actual tool behavior
**Package**: cli
**Branch**: `main`

### Summary

Corrected attractor scope, modality, provenance, and maintenance boundaries; compared generated bundles with published 0.7.5 using actual tools and preserved separate model cohorts.

### Main Changes

- Preserve explicit direction without adding commitments; distinguish shared guidance from custom project-method instructions.
- Keep implementation status and temporary exceptions outside durable direction; unchanged content can complete maintenance.

### Git Commits

| Hash | Message |
|------|---------|
| `0930776280e4986f504835ccb41fff361bb54d96` | fix(cli): preserve intent in attractor maintenance |

### Testing

- [OK] Build, CLI lint/typecheck, 78 platform-distribution tests and fresh final consumer init passed; Windows-rendered assets match source.
- [OK] First Sonnet correction: 63/65 assertions versus published 58/65; 12 quota-failed executions excluded.
- [OK] Gemini transfer cases: 18/18 for both versions. Final maintenance: 26/26 versus published 22/26 across 14 valid executions.
- [OK] Final Outputs and Benchmark pages rendered and inspected in Chromium; final screenshot retained.

### Status

[OK] **Completed**


## Session 9: Automate task planning and trim default workflow skills
<!-- memerig-session: v=2 fp=7759563f3e9dfce5 -->

**Date**: 2026-12-06
**Task**: Automate task planning and trim default workflow skills
**Package**: cli
**Branch**: `main`

### Summary

Make task routing intent-driven, seed dispatch context, and retire redundant standalone workflow skills while preserving customized installations.

### Git Commits

| Hash | Message |
|------|---------|
| `ad75393945` | feat(workflow): automate task planning and retire redundant default skills |

### Testing

- [OK] Full pre-commit suite, lint, typecheck, CLI build, and fresh-install and 0.7.5 upgrade smoke tests passed.

### Status

[OK] **Completed**


## Session 10: Ship context-cleanup for written guidance and host configuration
<!-- memerig-session: v=2 fp=6a91cc7fbeb4a356 -->

**Date**: 2026-12-14
**Task**: Ship context-cleanup for written guidance and host configuration
**Package**: cli
**Branch**: `main`

### Summary

Added an explicit audit and approval workflow for stale, ambiguous, conflicting and duplicate agent context.

### Main Changes

- Ship two lazy guides for written instructions, skill routing, MCP registration, hooks and settings; preserve local overrides and block stale approvals.
- Used the existing template map to install only the new skill in configured roots, without a broad self-upgrade.

### Git Commits

| Hash | Message |
|------|---------|
| `fc3bbe4954` | feat(cli): bundle the context-cleanup skill |

### Testing

- [OK] Build, pack dry-run, 11 targeted Vitest cases, CLI typecheck and targeted ESLint passed. All 22 template maps resolved the guides. Fresh init and update probes verified tracking and customization preservation.
- [OK] Two isolated review trials left 10 files unchanged. Applying one approved group retained the independent guard; changed rollback evidence blocked MCP deletion.

### Status

[OK] **Completed**


## Session 13: Concurrent managed tasks per agent
<!-- memerig-session: v=2 fp=9dffbd5a36175df3 -->

**Date**: 2026-12-28
**Task**: Concurrent managed tasks per agent
**Package**: cli
**Branch**: `feat/agent-multitask`

### Summary

Separate conversational focus from concurrent task runs, durable result handling and project awareness. Preserve lease fencing, review coverage and per-session identity across host adapters.

### Main Changes

- Added background execution and persistent batch decisions with revision-checked deferral, recovery and outstanding review actions.
- Documented the controller contract, installed and shipped workflows, four bounded models and counterexamples.

### Git Commits

| Hash | Message |
|------|---------|
| `ee9b58ea15e8641f39874b8935299b152d738469` | feat(cli): support concurrent managed tasks per agent |

### Testing

- [OK] 249 integration and template checks and 116 selected regressions passed. Exercised two packaged CLI workers, a third focus task, restart and stale batch rejection.
- [OK] All four model checks passed with expected counterexamples. CLI build, type checks, scoped lint and Python script parity passed.

### Status

[OK] **Completed**
