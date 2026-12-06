# Design

Task triage belongs to the workflow instructions. Agents infer metadata from repository context and create a `planning` record for substantive work. The workflow checks planning artifacts and authorizes activation based on the user's wording and earlier decisions. `task.py start` still checks present dispatch manifests for real entries. Agents can supplement baseline context with relevant spec bodies and research.

The task store applies the default description and seeds both dispatch manifests using existing repo-relative JSONL entries. Seed only existing guidance and resolve spec indexes with the selected package or the repository’s supported single-project layout. Retain the existing behavior for inline task creation and for legacy tasks with empty context.

The shared template registry owns which workflow skills ship. Move inline pre-development and quality checks into detailed phase instructions, and fold the retrospective into `update-spec`. Keep bundled capabilities and platform commands available. Use existing managed-template migration or update semantics to remove unchanged retired files while preserving customized content.

Workflow-state labels, task persistence format, and the phase parser stay compatible. Update the shipped workflow variants and dogfood copies together.
