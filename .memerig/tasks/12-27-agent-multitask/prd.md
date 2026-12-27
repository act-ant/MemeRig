# One agent, concurrent tasks

An agent can start B while A is running, discuss either task and notice C without losing A's outcome. Changing or clearing conversational focus must leave runs intact.

## Acceptance

- One agent holds independent live runs in separate worktrees. A competing writer for the same task is refused. Late reports and superseded approvals cannot settle a new run.
- On the next successful turn, including after restart with the same logical identity, the agent can distinguish focus, owned runs, unread receipts and project summaries. No implicit claims or cross-agent acknowledgement.
- Acknowledging a snapshot preserves later arrivals and gives another pending task its turn. Interrupted, failed and successful runs are visible until handled. Reading a result does not approve or deliver it.
- A single turn can advance several tasks. Batch acknowledged and deferred results atomically, keep reasons across restart and surface outstanding review, revision and delivery work even after a successful receipt has been read.
- Existing foreground execution and current-task commands remain usable. Ship the workflow, usage, formal models, limitations and runnable checks in the repository.
