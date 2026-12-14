# Context cleanup — implementation and pilot

## 1. Freeze a small evaluation set before changing the skill

- [x] The written-context trial identified a blank-label conflict, unsafe skill overlap, obsolete publishing steps, ambiguous path fallback, duplicate text and a missing guide. It protected rollback compatibility, the independent review guard and the other host's generated copy.
- [x] The configuration trial distinguished a duplicate registration and repeated event handler from a disabled override, different credentials and separate events. Only synthetic settings were used; no live MCP or hook was tested.

## 2. Ship the approved skill

- [x] Added `packages/templates/assets/common/bundled-skills/context-cleanup/SKILL.md` and two lazy guides. No new command, stage or runtime.
- [x] Updated `update-spec` to check the owner before appending; documented explicit cleanup separately from routine capture and bootstrap.
- [x] Updated the existing inventory, platform-map and init receipt tests. `pnpm update:self --dry-run` also proposed unrelated changes. Used the collected template map, standard writer and receipt updater for the 12 new files only, after an isolated upgrade. No host enrollment or version change.

## 3. Narrow checks and review gates

- [x] `pnpm build`, CLI typecheck, targeted ESLint and 11 selected Vitest cases across configurators and init/update passed. Before adding the template the collector test failed on the missing entry. `npm pack --dry-run --json` listed all three files.
- [x] All 22 platform maps resolved the relative guides. Built CLI init on seven hosts produced six roots with 18 matching hashes. Update dry-run was clean. A simulated older install gained 15 files with `--skip-all` while retaining a customized OMP entry and its original receipt.
- [x] Both read-only trials left all 10 inputs byte-identical. Approving only the duplicate text removed precisely one repeated section; the independent guard survived and the second review did not repeat the finding. Adding a rollback consumer before authorizing MCP removal invalidated the old proposal; both JSON files stayed unchanged.
- [x] Task manifests passed validation. `platform-integration.md` still exceeds the injection limit; the relevant multi-file skill sections were read directly. No claim of runtime host behavior or a full-repository audit.
