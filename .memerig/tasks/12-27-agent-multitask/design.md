# Managed task multiplexing

Keep one focus per session. Bind each managed run to its task UUID, unique run UUID and logical controller. Resolve the controller from MEMERIG_AGENT_ID or exact session identity. Never infer ownership from a sole open window or developer name. Unidentified foreground runs remain supported. Explicit background launch returns the captured identity and starts an independent runner with its own checkout.

The task store owns claims and immutable run receipts. The local controller derives executions from valid claims, and pending work from owned receipts minus explicit acknowledgements. Acknowledge exact observed run IDs and persist the last serviced task in the same atomic update under the store lock. Reconstruct the rotation from stable task IDs. Never infer approval from acknowledgement.

Use the rotation as a minimum service guarantee. The agent can process multiple independent results, review a current candidate, inspect running checks and dispatch another authorized task in one turn. In a mixed batch, advance the cursor to the first serviced task in the current order, even if later tasks also finished. Record deferral reasons per receipt and leave those IDs pending. The current run and matching review determine outstanding work independently of the inbox. Only execution commands change the candidate, approval or delivery state.

Project summaries use a fresh read on each host turn. Keep prompts compact and point to the full view. Shared external resources still need separate coordination. Host wakeup, durable storage and a trusted local checkout are prerequisites. See the executable models under research for safety, fair scheduling and recovery.
