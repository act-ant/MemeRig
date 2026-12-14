# Configuration

## Inspect locally, without activating anything

1. Identify the host, version, selected profile, project roots and **documented** read, merge and override rules. Use project evidence or safe information the user supplied. List candidate filenames first, not their contents. Include imports and generated sources in the map; do not follow external paths. Don't assume any one filename, schema or priority order across hosts.
2. **Redact before tool output.** Use a trusted local, read-only parser with no project startup, evaluation, custom constructors, network, interpolation or writes. Never dump a file, run a raw search across settings, print an environment, display a full diff, or pass raw values to other tools or agents. Suppress parser diagnostics that echo input. Never invoke a configured command to see what it does.
3. Parse the actual format (JSON, JSONC, TOML, safe YAML, etc.). Detect duplicate keys **before** converting to a map. Don't strip comments with regex or assume last-key-wins. Ambiguous keys, unsupported syntax, unknown includes, secrets in the edit range or lack of a safe parser block edits. Report only the affected safe path and reason.
4. Project a small allowlist of facts. Keep raw values inside the local comparison. Give opaque labels to sensitive identifiers. Output only safe locations, host, scope, enabled state, transport kind, event type, counts, and comparisons such as `same / different / unknown`. Omit values of environment variables, headers, credentials, arguments, URLs, paths containing user data and sensitive key names. Never resolve secrets, expand variables, save raw snapshots, or publish hashes of secrets. Use the same boundary for preflight, validation, errors and rollback.

For example, a safe projection might be `A/B: same host + project; launch=same; auth=unknown; B disabled`. Two identical redactions do **not** prove equality. Leave the pair alone.

## Reconstruct effective behavior

For each registration, map **source → scope/profile → merged entry → trigger → effect → consumers**. Track whether a map replaces or merges, a list appends or replaces, and what absent, null, empty, disabled and inherited mean. Compare a matching and a nonmatching context. If a relevant layer is unavailable, state exactly which conclusion is conditional. Never assume a global value is absent because it was not inspected.

### MCP registrations

Compare these dimensions independently in the local parser:

| Dimension | What can make two entries different |
| --- | --- |
| Discovery | Host/version, project vs workspace or profile, enabled flags, server ID, aliases, merge semantics, inherited defaults |
| Launch | Transport; for stdio, executable and version, ordered arguments, working directory and effective environment bindings; for remote transports, protocol and complete endpoint including path and query |
| Access | Credential source, identity, header bindings, trust, consent, enabled tools, filters and allow/deny policy |
| Consumers | Tool namespaces, skill dependencies, prompts, agents, workflow references, scoped approvals, fallback or rollback paths |

- **Same ID, different layers:** establish which entry wins or merges. A project disable can mask a broader default. Removing it could activate a service. Keep the guard. Unknown precedence means blocked, not redundant.
- **Different IDs, same target:** equal commands or endpoints do not imply equal permissions or interchangeable tool names. Check aliases, explicit consumers and supported external callers. If identity, access or consumers are unknown, do not merge.
- **True redundant registration:** propose removing one only when both are active in the same context, effective behavior and access match, the retained name is established, and no supported consumer, recovery path or authorization depends on the other. Show that the intended change removes only the redundant registration. If a caller must change, include it in the same proposal or block the group.
- **Broken or old registration:** distinguish an unavailable dependency, unresolved variable, intentional opt-out and retired target. A missing local program or unverified endpoint is not retirement evidence. Do not install, start, ping, authenticate, or edit credentials to test it.

### Hooks, permissions and other settings

- **Hooks:** compare event, matcher, conditions, profile, execution order, working directory, handler identity, inputs, side effects, timeout and failure policy. Trace overlapping matches for one concrete event. The same handler on session start and resume may be necessary. Even identical repeated handlers may be intentional; prove the intended invocation count before proposing removal. Do not reorder a pipeline or turn a blocking check into a warning.
- **Permissions and trust:** compare the allowed and denied sets, prompt requirements, inheritance and defaults **after** hypothetical removal. Deleting a deny, opt-out or empty list can widen access. Report security-policy decisions to their owner; do not change them as cleanup.
- **Profiles, plugins, commands, agents and other keys:** verify supported schema/version, source ownership, activation, references and fallback. A deprecated key still read by a supported client is compatibility. A key supplied by a plugin is not dead just because the host schema lacks it. For unknown formats, inventory and name the missing evidence; do not guess a conversion.

## Apply and verify without starting a host

Use only a safe, minimal edit that can preserve comments, encoding, order, duplicate-sensitive syntax, unknown fields and unrelated user data. If tooling would expose sensitive context, rewrite the whole file or run project hooks, stop. Recheck the approved baseline, including inputs that establish precedence. Do not update generated output, lockfiles or tracking receipts by hand.

Parse again with the same safe projection. Compare before/after effective entries for each affected scope, near-miss profile and inherited fallback. Recheck references, invocation counts, ordered effects, deny boundaries and unrelated settings. Require exactly the approved difference; reject newly active services, wider access, broken names or lost guards. Report what remains unknown about live discovery or runtime health. A live test needs a separate task, not a cleanup step.
