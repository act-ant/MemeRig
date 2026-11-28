<!-- MEMERIG:START -->
# MemeRig Instructions

These instructions are for AI assistants working in this project.

This project is managed by MemeRig. The working knowledge you need lives under `.memerig/`:

- `.memerig/workflow.md` — development phases, when to create tasks, skill routing
- `.memerig/spec/` — package- and layer-scoped coding guidelines (read before writing code in a given layer)
- `.memerig/rules/` — adopted behavioral rules; read `rules/index.md`, then every applicable body (`core.md` always applies)
- `.memerig/workspace/` — per-developer journals and session traces
- `.memerig/tasks/` — active and archived tasks (PRDs, research, jsonl context)

Before changing code or specs, read the applicable Rules alongside the project Specs. Include their actual files in implement/check task manifests; links are not loaded content. Do not load unadopted catalog rules.

User-level personal rules may live in the user's home `~/.memerig/rules/*.md`. `load: always` bodies are injected by SessionStart; read `load: index` rules when their applicability covers the work. They are peers of project rules, not project policy, and must not be added to task manifests.

If a MemeRig command is available on your platform (e.g. `/memerig:finish-work`, `/memerig:continue`), prefer it over manual steps. Not every platform exposes every command.

If you're using Codex or another agent-capable tool, additional project-scoped helpers may live in:
- `.agents/skills/` — reusable MemeRig skills
- `.codex/agents/` — optional custom subagents

Managed by MemeRig. Edits outside this block are preserved; edits inside may be overwritten by a future `memerig update`.

<!-- MEMERIG:END -->

<!-- gitnexus:start -->
# GitNexus

Indexed as **MemeRig**. Refresh index only (without rewriting docs/skills): `node .gitnexus/run.cjs analyze --index-only`.
- Pre-edit: run `impact` (`node .gitnexus/run.cjs impact "<symbol>" --direction upstream --repo .`). Warn on `HIGH`/`CRITICAL`; treat `UNKNOWN` as unresolved and confirm via text search.
- Pre-commit: run `detect-changes --scope all --repo .` (re-run if `partial`/`truncated`).
- Exploration/refactoring: prefer `query`, `context`, `impact`, and `rename` over plain grep/find-and-replace.
<!-- gitnexus:end -->
