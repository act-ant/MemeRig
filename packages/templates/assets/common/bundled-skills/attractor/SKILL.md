---
name: attractor
description: "Guide construction and maintenance of repository attractors: enduring design qualities and tradeoffs that future changes should approach and preserve. Use only when the current project or template explicitly adopts this practice, or when the user explicitly asks to construct or update the project's long-term design direction. Not for ordinary task goals, acceptance criteria, or generic architecture questions."
---

# Repository Attractor

Help users construct and maintain a repository's desired long-term design
direction. Use the concept and maintenance judgments below to understand what
belongs in an attractor. Project-owned instructions select the method; this
skill must not invent policy or run a parallel interview.

## What a repository attractor is

A repository attractor is the user-endorsed design direction that successive
changes should move toward and sustain. It describes a coherent family of
future designs through enduring qualities and tradeoff preferences, rather
than prescribing one frozen implementation. These qualities may concern
frameworks and architecture, code design, UI and interaction, or product
properties; include only dimensions relevant to the project.

The name borrows from dynamical systems, where an attractor is an invariant set
of states approached by trajectories in its basin. Here the analogy concerns
how repeated design choices should reinforce a desired
direction. Writing that direction down does not prove that the repository
actually converges toward it. Existing code may reflect historical accidents
or unwanted patterns, so it cannot establish the desired attractor by itself.

The attractor is represented as a special Spec, normally
`.memerig/spec/attractor.md`. It explains what the project should become, which
qualities should persist as implementations change, and which tradeoffs should
guide future decisions. Express these through observable properties and
concrete examples, not slogans. For example, "core workflows remain usable
offline" expresses direction; "we currently use twelve services" reports the
implementation; "fix this button today" defines task scope. A roadmap, a list
of tasks, and current executable contracts each serve different purposes.

### Preserve the meaning the user endorsed

Make direction clearer without making it stronger. Preserve its scope,
conditions, degree of obligation, and stated rationale: a preference is not a
universal requirement, permission is not necessity, and a named subset is not
the whole product. This applies to examples, design qualities, and reasons as
well as text under a Confirmed heading.

An observable consequence you invent is still an interpretation. Record the
explicit statement now; keep added coverage, thresholds, guarantees, or design
choices as proposals under the selected method's existing open section or in
the conversation. Do not require another approval of the original statement,
or an interview about details that are unnecessary to save it. Before writing,
check each new claim against what the user actually endorsed.

### Judging what maintenance requires

- **Implementation progress:** a change realizes an existing quality. Keep the
  direction active; report the progress without adding an acceptance ledger.
- **Implementation divergence:** code differs from the intended direction.
  Explain the gap in the response or existing task record; do not rewrite the
  attractor to bless the current code or assume the gap authorizes a refactor.
  New evolution notes describe changes in endorsed intent, not implementation
  state; labeling current-code facts as historical context does not change that.
- **Changed durable intent:** the user revises a desired quality, priority, or
  tradeoff. Amend the affected statement and retain the rationale. Explicit
  intent is sufficient; a broader AI inference remains a proposal until endorsed.
- **Local work or uncertainty:** a task detail or temporary exception belongs
  in the response or an existing authorized task record, not a new section in
  the attractor. A vague preference can remain open under the selected method.
  Neither creates a task or establishes repository-wide direction. An explicit
  request to retain a scoped annotation is different from a durable amendment.

These definitions and judgments are part of the skill itself. The selected
guide supplies the detailed construction and amendment procedure; it is not
the only place the skill learns what an attractor means.

A review that leaves direction unchanged is complete once you explain why.
Do not turn that outcome into an offer to add progress, acceptance, or exception
notes to the attractor. An explicitly requested annotation is a new user request,
not a follow-up question to manufacture during maintenance.

## 1. Confirm adoption or an explicit request

Read the current project instructions before doing anything else:

- `.memerig/workflow.md` for the active workflow's setup and timing;
- the selected Spec entry documents, such as `.memerig/spec/README.md`,
  `.memerig/spec/index.md`, or the preset's own README/index.

Then classify the situation:

| Situation | Action |
| --- | --- |
| The selected template explicitly adopts attractor construction | Resolve and follow its method |
| The template names a custom method or guide | Follow that method; do not substitute the default |
| The template is silent or declines the capability, and the user did not ask | Do nothing attractor-specific; no questions, project files, warnings, or tasks |
| The user explicitly requests attractor work in a non-adopting project | Help with the current work without silently making it permanent policy |
| Active instructions conflict about adoption or method | Surface the concrete conflict; do not decide by file or install order |
| The designated method guide is missing or unreadable | Report the broken reference; do not silently fall back to the default |

An installed skill, a bundled guide, an old `.memerig/spec/attractor.md`, or a
directory entry is **not** adoption. File presence alone never activates
construction or context injection.

## 2. Resolve the active method

- If the adopting instructions reuse the default method, read the actual
  `.memerig/attractor-guide.md` file and follow it. It is self-sufficient; no
  platform skill is required.
- If the template extends the default method, read both the extension and the
  default guide only to the extent the extension says it applies.
- If the template supplies its own method, read that document or inline
  instruction. Its timing, questions, and cadence are authoritative.
- If the user explicitly invokes the capability without a project method, use
  the default guide for the current work, and say that it is not a permanent
  adoption.

Do not add a second interview when the selected method already schedules one.
Do not copy generic guidance into the user's READMEs or invent project values.

Keep sources separate within each claim: a rule learned here is not also a rule
in the project's method merely because the method is compatible with it. Name
the skill or your reasoning as its source; cite the selected method only for
instructions it actually states. A mixed "according to the method and skill"
attribution can still invent project policy. A format requirement or general
permission to update does not establish when updates are required.

## 3. Work with the adopted method

Follow the selected method's contract. When the selected method is the default
method, that means:

- Ask one focused question about the next consequential uncertainty, using
  concrete choices or examples when the user's intent is vague.
- Treat explicit user statements and decisions as confirmed; record them
  without asking for the same permission again.
- Label AI inferences as proposals. Calibrate any inferred repository-wide
  meaning before adopting it.
- Allow partial progress, open questions, and deliberate deferral. Never
  fabricate direction to complete a template.
- Keep `.memerig/spec/attractor.md` separate from current code contracts.
  Current implementation is evidence for questions, not proof of the desired
  future.
- Recording repository direction by itself does not require a development
  task. Apply the project workflow to separate implementation requests.
- Direction guides future design within approved task scope. It does not
  authorize repo-wide rewrites or enforcement of unadopted proposals.

A custom method may organize construction differently. Its timing, questions,
and cadence win; do not add this default interview on top of it. Across methods,
keep the amendment distinction below and the loading rules in the next section.

For a later design conversation, save an explicit durable decision with its
stated rationale. Propose any broader interpretation separately. A one-off
implementation exception does not change repository-wide direction unless the
user confirms that meaning.

## 4. Load actual content

When adopted guidance or an explicit task reference makes the attractor
relevant, read the actual `.memerig/spec/attractor.md` content. A link, index
entry, or README reference is not loaded content.

- For delegated work, include the file in the existing `implement.jsonl` /
  `check.jsonl` manifests, using the existing task context mechanism.
- For inline work, read the file directly.
- Do not inject it into unrelated tasks or load it merely because the file
  exists.
- Preserve current executable contracts and approved task scope when direction
  and implementation differ; surface a real conflict instead of rewriting
  either side silently.

When the project does not adopt the capability, stop here. Old documents may
remain preserved without becoming mandatory context.

## 5. Reference routing

Read [references/construction.md](references/construction.md) only when:

- the selected method is the default method or explicitly reuses it, **and**
  deeper examples would help with greenfield intent, existing-code evidence,
  UI direction, deferral, or an amendment; or
- the user explicitly asks for examples.

The reference illustrates the default method. It is optional and is not a
second method, a preset project vision, or content to copy into a user's
attractor.

## Guardrails

- Never infer adoption from file existence.
- Never warn about a missing attractor in a non-adopting project.
- Never require an attractor file as a completion or onboarding gate; adopted
  construction may invite direction work but must allow deferral.
- Never relabel ordinary goals, acceptance criteria, or design tasks as
  attractors.
- Never let an attractor file override explicit user instructions, approved
  task scope, or current executable contracts.
- Amend user-authored direction only within explicit intent or an endorsed
  proposal; preserve unrelated content and retain it across template changes.
