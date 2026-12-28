# MemeRig

**An agent harness for game and agent development.** MemeRig keeps specs, tasks, and session memory in your repository, so every coding agent starts each session with the same conventions and picks up where the last one stopped.

[简体中文](./README_CN.md)

> **MemeRig is a fork of [Trellis](https://github.com/mindfold-ai/Trellis) by [Mindfold](https://github.com/mindfold-ai).**
> It started from Trellis at commit [`f089cb3`](https://github.com/mindfold-ai/Trellis/commit/f089cb3286071199e84118dee86b6d76aab032f1) and keeps its architecture: scoped specs, task PRDs, workflow phases, hook-injected context, and multi-platform generators. Credit for that foundation belongs to the Trellis authors. MemeRig is maintained separately and is not affiliated with or endorsed by Mindfold. Both projects are licensed under AGPL-3.0.

## What changed from Trellis

| Area | Trellis | MemeRig |
| --- | --- | --- |
| Project directory | `.trellis/` | `.memerig/` |
| CLI | `trellis`, `tl` | `memerig`, `mrig` |
| npm packages | `@mindfoldhq/trellis`, `@mindfoldhq/trellis-core` | `memerig`, `memerig-core` |
| Skills | `trellis-brainstorm`, `trellis-check`, … | `brainstorm`, `check`, … (no prefix) |
| Sub-agents | `trellis-implement`, `trellis-check`, `trellis-research` | `memerig-implement`, `memerig-check`, `memerig-research` |
| Slash commands | `/trellis:start`, `/trellis:finish-work` | `/memerig:start`, `/memerig:finish-work` |
| Environment variables | `TRELLIS_*` | `MEMERIG_*` |
| Template marketplace | `mindfold-ai/marketplace` submodule | vendored in [`marketplace/`](./marketplace) |

Sub-agents keep a prefix because the main session dispatches them by name, and generic names such as `check` or `implement` collide with agents that projects define themselves.

## Requirements

- Node.js 18.17 or newer
- Python 3.9 or newer

## Quick start

```bash
# Install the CLI
npm install -g memerig

# Initialize a repository
memerig init -u your-name

# Or initialize only the platforms you use
memerig init --claude --codex --omp -u your-name
```

`memerig init` creates `.memerig/` plus the platform files for each agent you select. Run `memerig platforms` to list every supported host.

The **default guidance template** (`--template blank`, also the default without a preset) starts without invented coding conventions and adopts guided construction of a **repository attractor**: the long-term qualities you want its architecture, code, and interface to move toward. After init, ask your agent to follow the current workflow and root Spec entry documents. The default entry links to `.memerig/attractor-guide.md`, a complete method that works even without a platform skill, developer identity, or onboarding task. `--with-onboarding` optionally creates a setup task.

Construction begins with a useful question or concrete tradeoff, then records meaningful progress in `.memerig/spec/attractor.md`. Confirmed intent, proposals, and open questions stay distinct. You can defer; relevant later design conversations can refine the document. Current code contracts remain separate from desired direction, and neither authorizes unrelated rewrites.

Other templates may reuse the default method, provide their own, or omit attractors entirely. Their workflow and Spec entries control adoption and timing. Installing the guide or optional `attractor` skill, or keeping an old attractor document, does not enable the practice. Ordinary initialization and updates preserve user-authored direction through the existing file-conflict rules.

## How it works

MemeRig runs each task through four phases:

1. **Plan.** The `brainstorm` skill works through requirements one question at a time and writes `prd.md`. Complex tasks also get `design.md` and `implement.md`.
2. **Implement.** The `memerig-implement` sub-agent writes code from the PRD, with the relevant specs injected into its context.
3. **Check.** The `memerig-check` sub-agent reviews the diff against the specs and runs lint, type checks, and tests.
4. **Finish.** `/memerig:finish-work` completes the task in place and records the session journal. The `update-spec` skill writes new lessons back into `.memerig/spec/`.

**Optional maintenance.** Ask your agent: “Use `context-cleanup` to review this project's specs, rules, instructions, skills, MCP registrations and hooks. Report only.” It groups conflicts, obsolete guidance, ambiguous wording and duplicates by decision. After review, say “Apply C1 only.” The skill calls for static checks of host settings without starting services or printing secrets. It does not run as a task phase.

| Path | Holds |
| --- | --- |
| `.memerig/spec/` | Current coding contracts and explicitly adopted project guidance |
| `.memerig/tasks/` | Task PRDs, designs, research, and context manifests |
| `.memerig/workspace/` | Per-developer session journals |
| `.memerig/workflow.md` | Phase definitions and the per-turn workflow-state prompts |
| `.memerig/attractor-guide.md` | Available default construction method; used only when adopted or requested |
| `.agents/skills/` | Skills shared across hosts that follow the agentskills.io layout |

### Running several tasks with one agent

An agent can work on A and B in separate Git worktrees while discussing C. Set `MEMERIG_AGENT_ID` to the same non-secret label in each session that should share results. Without it, the agent uses the current session identity. Run these commands from the project that owns the tasks. Replace the task names and worker commands with your own.

```sh
python .memerig/scripts/task.py execution run --background login -- ./implement-login
python .memerig/scripts/task.py execution run --background search -- ./implement-search
python .memerig/scripts/task.py execution focus docs
python .memerig/scripts/task.py execution status
```

Each command starts from the owner's committed `HEAD` and must leave a clean delivery commit. Changing focus or running `task.py finish` leaves workers running. On each turn the agent can handle multiple results, defer blocked ones with a reason and keep advancing independent work. Pending receipts survive a restart. Review and delivery remain separate decisions. See the [commands, recovery and limits](https://github.com/act-ant/MemeRig/blob/main/.memerig/spec/cli/backend/task-protocol.md#12-one-agent-with-concurrent-tasks).

## Developing MemeRig

MemeRig is developed with MemeRig: the repository's own `.memerig/`, `.claude/`, `.cursor/`, `.opencode/`, `.codex/`, `.pi/`, and `.agents/skills/` files are generated by the CLI from `packages/templates/assets/`.

```bash
pnpm install
pnpm build
pnpm test
```

After editing the contents of an existing template, run both commands from the repository root:

```bash
pnpm sync:templates
pnpm update:self
```

`sync:templates` copies assets into `packages/cli/dist/` without compiling TypeScript. `update:self` uses the local CLI and renders Python commands for the host (`python` on Windows, `python3` elsewhere). It honors `MEMERIG_PYTHON_CMD` when set. Use `pnpm update:self --dry-run` to preview the changes and keep the repository's `.memerig/config.yaml` when prompted.

On a fresh checkout, after a TypeScript change, or after deleting or renaming a template, run `pnpm build` before `pnpm update:self`.

Hook and workflow changes affect the agent session you are working in, so try them in a scratch project (`memerig init` in a temp directory) before relying on them here.

To use this checkout's CLI anywhere on your machine, link it globally:

```bash
pnpm install:global
```

That builds `packages/cli` and then runs `npm link` inside it, so `memerig` and `mrig` on PATH resolve to this repository. A plain global install cannot work from here: `packages/cli` depends on `memerig-core: workspace:*`, which only resolves inside the workspace. Re-run it after a rebuild if you ever replace the symlink, and never run `memerig upgrade` while linked — it installs the registry package over the symlink.

## CI and releases

GitLab (`platgit.mihoyo.com`) is the release upstream: branches and tags land there first. GitHub stays a mirror — `.github/workflows/ci.yml` and `publish.yml` still run the same gates there, and `.gitlab-ci.yml` carries the primary pipeline. The gate order is duplicated on purpose; change both files together.

| Trigger | GitLab (`.gitlab-ci.yml`) | GitHub (`.github/workflows/`) |
| --- | --- | --- |
| Push to `main`, merge request | `python-3.9-syntax`, `test` | `CI` |
| Tag `v*` | `test`, then `publish` | — (manual `workflow_dispatch` only) |

Publish prerequisites on the GitLab project:

- `v*` tags marked **Protected** — protected CI/CD variables are only exposed to protected refs.
- `NPM_TOKEN` CI/CD variable, **masked** and **protected**. npm's trusted publishing covers GitLab.com shared runners only, so a self-hosted instance authenticates with this token.
- Runners able to pull `node:24` and `python:3.9`, or point `NODE_IMAGE` (and the Python job's image) at internal mirrors.

Cutting a release:

```bash
pnpm release        # or release:minor / release:major / release:beta / release:rc
```

The release script runs the pre-release gates, bumps both packages, commits `chore(release): <version>`, tags `v<version>`, and pushes the branch plus tags to `origin`. The tag pipeline then publishes. Re-running a tag pipeline is safe: `release-preflight` skips any package version already on npm.

## License

MemeRig is licensed under the [GNU Affero General Public License v3.0](./LICENSE), the same license as Trellis. See [COPYRIGHT](./COPYRIGHT) for the original Trellis copyright notice and the modification notice.
