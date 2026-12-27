import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Observe the real subprocess boundary. Each invocation returns a new snapshot
// so a cached turn and a redundant spawn are distinguishable without timers.
export function installSummaryProbe(root: string): () => string[] {
  const scripts = join(root, ".memerig", "scripts");
  mkdirSync(scripts, { recursive: true });
  writeFileSync(
    join(scripts, "task.py"),
    `
import os, sys
from pathlib import Path
assert sys.argv[1:] == ["execution", "summary"]
log = Path(".memerig/calls")
with log.open("a", encoding="utf-8") as stream:
    print(os.environ["MEMERIG_CONTEXT_ID"], file=stream)
count = len(log.read_text(encoding="utf-8").splitlines())
print(f"<agent-tasks>任务 {count}</agent-tasks>")
`,
  );
  return () =>
    readFileSync(join(root, ".memerig", "calls"), "utf8")
      .trim()
      .split(/\r?\n/);
}
