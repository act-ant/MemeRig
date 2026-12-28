# Concurrent task protocol checks

Run from this directory with Node.js 24. The scripts use only the standard library. Each exits unsuccessfully if its invariant fails or a deliberate defect goes undetected.

```sh
node safety.mjs
node progress.mjs
node inbox.mjs
node batch.mjs
```

## What the models establish

| Model | Finite scope | Result | Negative controls |
| --- | --- | --- | --- |
| [Safety](safety.mjs) | Two tasks, two controllers, three attempts per task, three focus values | 158,700 reachable states and 4,416,000 edges with zero violations. Both tasks run under one controller in 3,072 states, including 1,024 with no focus | Route by focus, accept a late result by task alone, allow two writers, reuse superseded approval |
| [Progress](progress.mjs) | Two pending flags, a rotating cursor, three focus values and a third task with four revisions | 240 states and 1,584 edges. A waiting flag is served within two service turns. The third task is current after one refresh | Fixed priority, missing reconciliation, no further turns, applying an old hint |
| [Inbox](inbox.mjs) | Two tasks with up to three receipts each, append during processing, restart before acknowledgement | 1,152 states and 5,784 edges, including 744 restart edges during processing. There are 276 states with a newer arrival on the task in hand. At most three completed turns including one already in progress | Clear all instead of the observed prefix, discard unread state, reset the cursor |
| [Batch](batch.mjs) | Three tasks, all possible pending arrivals, any extra tasks selected with the head, every mix of acknowledgement and deferral | 1,170 transitions in the bounded inspection check. Every waiting task is inspected within three turns | Moving the cursor to the last extra task can skip a waiting task forever |

The safety search explores to a fixed point. It checks exclusive writing, origin of results, isolation of the other task, history preservation and approval of the current candidate. The progress search looks for a reachable cycle with outstanding work and continuing service. The inbox monitor counts completed turns while a receipt remains pending. Two receipts per task cannot expose the reset-cursor defect within the three-turn bound. The third receipt makes the counterexample reachable.

For batch service, let the order be A, B, C. The agent can defer A and finish C while B waits. If new work arrives on A and C before each turn, always resuming after C repeats the same choice and starves B. Advancing to the first inspected task A makes B first next time. For a fixed finite set, every service of the head reduces the number of positions before any continuously waiting task until it reaches the head. A deferral counts as inspection and preserves the debt.

## Relation to the runtime

Each batch transition represents one committed inspection. To enforce that assumption, the CLI rejects stale revisions for deferrals. The integration test replays a lost response after restart with A and C deferred and verifies that B stays next. A fresh inspection with the same reason can still advance the cursor.

The model's abstract receipt prefix represents what a turn has seen. The CLI acknowledges exact `(taskId, runId)` pairs, so it can also process a non-contiguous subset. A task version is an opaque equality token. The project summary rereads current records and displays a bounded subset. Use `execution status` for the full view. The one-refresh property concerns rereading state, not displaying every project task in every prompt.

The bounds assume a continuing host, a finite task set, a controller that services the head and successful writes. They do not bound elapsed time or require a blocked dependency to finish. These checks cover abstract transitions. They do not verify Python, process isolation, filesystem durability or host scheduling. The CLI integration tests exercise those interfaces with temporary projects, actual child processes, leases, receipts and Git worktrees.

From the repository root, run the focused runtime checks with dependencies installed and `pnpm build:core` complete.

```sh
pnpm --filter memerig exec vitest run test/scripts/agent-tasks.integration.test.ts test/scripts/managed-background.integration.test.ts test/scripts/task-protocol.integration.test.ts
```
