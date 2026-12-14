# Replacing a requirement is not retiring its readers

**Recommendation:** Keep one instruction per applicable case in the live spec. Keep the reason for a reversal in the task evidence. Keep compatibility instructions live for as long as they change what someone must implement, test, migrate or restore.

## Three primary precedents

### OpenSpec v2.4.1 — replace the current block, archive the change

- [Conventions, “Archive Process Enhancement”](https://github.com/Fission-AI/OpenSpec/blob/v2.4.1/openspec/specs/openspec-conventions/spec.md#L174-L197): rename → remove → replace → append. A [modification](https://github.com/Fission-AI/OpenSpec/blob/v2.4.1/openspec/specs/openspec-conventions/spec.md#L134-L148) supplies the complete new requirement, not a patch; removal records why and any applicable migration. [Archive](https://github.com/Fission-AI/OpenSpec/blob/v2.4.1/docs/concepts.md#L544-L558) retains the proposal, design and tasks separately. Removing the last requirement [requires explicit retirement and checks for unrelated file content](https://github.com/Fission-AI/OpenSpec/blob/v2.4.1/docs/writing-specs.md#pick-the-right-kind-of-delta).
- [Issue #1246](https://github.com/Fission-AI/OpenSpec/issues/1246) reports two edits to one requirement: the later archive lost the earlier addition. In v2.4.1 the [archive implementation](https://github.com/Fission-AI/OpenSpec/blob/v2.4.1/src/core/specs-apply.ts#L555-L598) checks [scenario names including duplicates](https://github.com/Fission-AI/OpenSpec/blob/v2.4.1/src/core/parsers/requirement-blocks.ts#L675-L717) before replacing the block. This cannot detect a weaker outcome under the same name. The [agent sync instructions](https://github.com/Fission-AI/OpenSpec/blob/v2.4.1/skills/openspec-sync-specs/SKILL.md#L121-L157) instead ask the agent to preserve unmentioned content. They even allow implicit modification on an existing `ADDED` name, whereas archive rejects differing content. Do not assume a semantic merge.

### Michael Nygard — supersession preserves the explanation

[Documenting Architecture Decisions (2011), “Decision” and its “Status” field](https://www.cognitect.com/blog/2011/11/15/documenting-architecture-decisions): keep a reversed architectural decision, mark it superseded and reference its replacement. Proposed and accepted are distinct. This preserves rationale, not two competing instructions. A newer draft or divergent implementation is not evidence of acceptance. Reserve the decision trail for consequential choices, not every copyedit.

### Kubernetes — endpoint retirement and storage compatibility differ

[Deprecation Policy, “Deprecating parts of the API”, rules 4a note and 4b (2026-08-21)](https://kubernetes.io/docs/reference/deprecation-policy/#deprecating-parts-of-the-api): while [storage upgrade issue #52185](https://github.com/kubernetes/kubernetes/issues/52185) remains unresolved, serving an old endpoint can stop on schedule, but previously persisted versions must remain decodable and convertible. Advancing preferred/storage versions requires a prior release supporting both versions for rollback, except that using newer-only features can break rollback. Transfer the separate checks, not Kubernetes release windows.

## MemeRig example and proposed review gate

**Observed:** [Task Protocol v1 §§3, 5–6, 8](../../../spec/cli/backend/task-protocol.md#status-vocabulary-adjustment) mentions an old proposal beside current aliases. The [SDK](../../../../packages/core/src/task/protocol.ts#L39-L99) accepts `done`, normalizes it to `completed`, and projects it as `closed`; [tests](../../../../packages/core/test/task/protocol.test.ts#L33-L45) assert both conversions. These are different operations, not conflicting spellings. Closing in place also does not end legacy archive reads.

**Proposed:** Compress the proposal anecdote, not the mapping, integration rationale, archive lookup, migration backup or recovery obligations. Record old clause → scoped successor or approved retirement → reason and evidence in the task. Before applying, reread the source and compare every trigger, obligation strength, exception and expected result on each reading path; a link alone [does not load the body](../../../rules/index.md). Reopen review on drift. If acceptance, supported readers, stored-data migration or rollback coverage is unresolved, keep the clause and name the missing decision. [Core rules 1, 7–8](../../../rules/core.md) require consumer checks, destructive-change authorization and evidence; zero local matches alone cannot retire a public contract.
