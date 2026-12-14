# Instructions and skills

## Trace the reader

Start with the requested decision, not a list of old files. Find the words a consumer would use: a command, option, error, path, skill name or action. Look for aliases and the opposite instruction. Check summaries, examples, matrices, negative cases, checklists and callers alongside the main text. Group exact repeats first, then compare meaning within each topic.

- **Specs:** follow the package/layer map and index to the contract. In MemeRig, check both `implement.jsonl` and `check.jsonl` where relevant, plus the actual delivered text or known byte limits. A valid manifest can truncate a clause. A link is navigation, not injection. Check whether a follow-up read is possible and required.
- **Rules and instructions:** trace the selected workflow, adoption records, scope globs, ancestor/nested instructions, always-loaded bodies, path-specific and on-demand reads. Verify host precedence rather than assuming a directory wins. Keep proposals, catalog entries, examples, journals and past tasks distinct from adopted requirements. Never activate an unadopted rule to resolve a conflict.
- **Skills and commands:** trace discovery and selection as below. For configuration behind a route, also read [Configuration](configuration.md) before inspecting it.

For each candidate, note **who, where/version, when, must/may/must not, action, expected result, exceptions and test**. Keep rationale separate. Use this comparison in the review; do not impose a new document schema.

## Decide what deserves a change

### 1. Conflict or different scopes?

Construct one input valid for both claims. Could one consumer follow both? Split by host, version, phase, mode or input if those distinctions have evidence. An explicit exception may need a scope label, not deletion. If both claims apply and disagree, identify the accepted decision and corroborate it against the implementation, tests or supported behavior. If only code picks a winner, report the mismatch and ask which outcome is intended.

Example: “missing or blank uses the title” conflicts with “reject a supplied blank”. Test omission, whitespace, and a nonempty value separately. If the accepted contract and behavior agree on rejection, amend the first statement and its examples: “If omitted, use the title. Reject supplied whitespace before creating a record. Otherwise trim and store the value.” If trimming is not established, do not add it.

### 2. What can be retired?

Separate a past **event** from a present **obligation**. For each old instruction, find its replacement or explicit withdrawal, affected versions, remaining readers, saved data, migrations and rollback conditions. Look for the original decision in existing history. Record where each live obligation goes. Keep a short causal warning if it prevents a known mistake.

Example: an accepted switch to CI publishing can retire a local publish recipe once all supported paths moved. A manual CI retry may still be required. An old status name still accepted on import is a compatibility contract, not clutter. State its exit condition if known; never infer expiry from a date, deprecation label or lack of search hits. Leave historical records intact.

### 3. Ambiguity or missing policy?

Show two plausible actions, then rewrite the smallest clause that disambiguates them. Replace vague subjects, pronouns, “normally”, “as needed”, stale relative dates and overloaded names with known actors, triggers, actions and observable failure behavior. Preserve identifiers, quantities, negation and obligation strength. Don't turn a suggestion into a requirement.

Example: “Fall back if missing” can mean an omitted option or a named file that does not exist. If supported: “When no path is supplied, try the configured default. If an explicit path is missing, report that path and stop.” Check explicit valid, explicit missing with a valid default, omitted with a default, and no available default. An unknown last case is a question, not a new fallback.

### 4. Redundancy or independent delivery?

Compare exceptions and failure cases before merging. Keep the complete contract at the maintained source; carry over unique rationale, examples and tests. Remove an exact repeated section in one route only after checking inbound anchors, including auto-numbered duplicate headings. For independent routes, retain the shortest actionable guard plus a reachable reference. If the reader cannot follow it, preserve the necessary body. Do not split or move files without including the move and all affected links in the proposal.

## Skill-specific checks

1. Inventory the host's actual skill roots, shared roots, local overlays, enabled versions and command aliases. Check frontmatter name, description and invocation modes against the installed path and intended task. Distinguish bundled source, rendered install, marketplace package and local customization using provenance and template tracking where available. Equal generated copies across hosts are not duplicates; a divergent copy is not automatically stale.
2. Test routing on paper with a positive request, a nearby negative request and an explicit invocation. For two competing skills, give a request that selects both and explain the incompatible actions. Shared vocabulary alone isn't a conflict. Check whether one shadows the other or whether they run in different modes. Narrow a description only when the intended boundary is established. Preserve direct invocation names and supported aliases.
3. Follow references relative to the installed skill, including nested guides, script paths, assets and allowed tool names. Check inbound commands, prompts, agent instructions, docs and configuration references. A missing installed guide with an intact source is a packaging issue; don't erase its reference. A renamed skill needs a caller and compatibility plan, not just a folder rename.
4. Before retiring an older version, identify the supported host range, pinned users, intentional overrides and replacement route. If an upstream change is needed, report it there instead of patching installed copies. Never infer effective selection from version order alone.

## Check each approved group

Replay the witness and its nearest negative, failure and compatibility cases from **each** affected entry point. Compare intended actions before/after, including exclusions. Check actual heading targets, index entries, caller paths, discovery metadata and delivery limits. If only static navigation was checked, name the unread or untested route. Every retained obligation must still be reachable; every new statement needs evidence.
