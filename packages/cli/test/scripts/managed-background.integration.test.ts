import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

const scripts = path.resolve(
  __dirname,
  "../../../templates/assets/memerig/scripts",
);
const python = ["python3", "python"].find(
  (name) => spawnSync(name, ["--version"]).status === 0,
);

interface Task {
  id: string;
  directory: string;
}

interface Run {
  taskId: string;
  runId: string;
  agentId: string;
  logPath: string;
}

// A release file lets the test choose the settlement order without relying on startup timing.
const worker = `
import json, os, subprocess, sys, time
from pathlib import Path
owner = Path(os.environ['MEMERIG_TASK_OWNER'])
run = os.environ['MEMERIG_RUN_ID']
assert os.environ['MEMERIG_CONTEXT_ID'] == run
assert 'MEMERIG_AGENT_ID' not in os.environ
assert Path.cwd() == owner / '.memerig' / 'worktrees' / run
task = [sys.executable, owner / '.memerig/scripts/task.py']
if 'check-current' in sys.argv:
    subprocess.run([*task, 'create', 'Found ' + run], cwd=owner, check=True)
    current = json.loads(subprocess.check_output([*task, 'current', '--json']))
    assert current['current_task']['id'] == os.environ['MEMERIG_TASK_ID']
    directory = Path(current['current_task']['dir'])
    assert (directory / 'prd.md').read_text() == os.environ['MEMERIG_TASK_ID']
    rule = json.loads((directory / 'implement.jsonl').read_text())['file']
    assert (owner / rule).read_text() == 'Keep changes isolated.'
    assert subprocess.check_output([*task, 'current'], text=True).strip() == str(directory)
subprocess.run([*task, 'execution', 'evidence', 'progress', os.environ['MEMERIG_TASK_ID']], check=True)
print('waiting for release', run, flush=True)
deadline = time.monotonic() + 30
while not (owner / run).exists():
    if time.monotonic() > deadline or not (owner / '.git').exists():
        sys.exit(2)
    time.sleep(0.03)
Path('delivery').write_text(run)
subprocess.run(['git', 'add', 'delivery'], check=True)
subprocess.run(['git', 'commit', '-qm', 'Deliver ' + run], check=True)
`;

describe.skipIf(!python)("managed background execution", () => {
  let root: string;
  let env: NodeJS.ProcessEnv;

  beforeEach(() => {
    root = fs.realpathSync(
      fs.mkdtempSync(path.join(os.tmpdir(), "managed run ")),
    );
    fs.cpSync(scripts, path.join(root, ".memerig/scripts"), {
      recursive: true,
    });
    env = {
      ...Object.fromEntries(
        Object.entries(process.env).filter(
          ([key]) => !/^(GIT_|MEMERIG_)/i.test(key),
        ),
      ),
      GIT_AUTHOR_NAME: "Runner",
      GIT_AUTHOR_EMAIL: "runner@example.test",
      GIT_COMMITTER_NAME: "Runner",
      GIT_COMMITTER_EMAIL: "runner@example.test",
      GIT_CONFIG_GLOBAL: path.join(root, "empty.gitconfig"),
      GIT_CONFIG_NOSYSTEM: "1",
      MEMERIG_CONTEXT_ID: "conversation",
      MEMERIG_AGENT_ID: "controller",
    };
    execFileSync("git", ["init", "-q"], { cwd: root, env });
    execFileSync("git", ["commit", "--allow-empty", "-qm", "Base"], {
      cwd: root,
      env,
    });
  });

  afterEach(async () => {
    // Windows holds the supervisor's working directory briefly past settlement.
    await fs.promises.rm(root, {
      recursive: true,
      force: true,
      maxRetries: 5,
      retryDelay: 100,
    });
  });

  function task(...args: string[]) {
    return spawnSync(
      python ?? "python",
      [".memerig/scripts/task.py", ...args],
      {
        cwd: root,
        env,
        encoding: "utf8",
        timeout: 10_000,
      },
    );
  }

  function json<T>(...args: string[]): T {
    const result = task(...args);
    expect(result.status, result.stderr || String(result.error)).toBe(0);
    return JSON.parse(result.stdout) as T;
  }

  function create(name: string): Task {
    const created = json<{ task: { id: string }; path: string }>(
      "create",
      name,
      "--no-start",
      "--json",
    );
    return { id: created.task.id, directory: path.join(root, created.path) };
  }

  function start(target: Task, ...command: string[]): Run {
    const run = json<Run>(
      "execution",
      "run",
      "--background",
      target.id,
      "--",
      ...command,
    );
    expect(run).toMatchObject({ taskId: target.id, agentId: "controller" });
    return run;
  }

  function claim(target: Task): string {
    return path.join(root, ".memerig/.runtime/claims", `${target.id}.json`);
  }

  async function logged(run: Run, message: string): Promise<void> {
    await expect
      .poll(() => fs.readFileSync(run.logPath, "utf8"), { timeout: 10_000 })
      .toContain(message);
  }

  async function receipt(target: Task, run: Run): Promise<unknown> {
    const file = path.join(target.directory, "runs", `${run.runId}.json`);
    await expect
      .poll(() => fs.existsSync(file) && !fs.existsSync(claim(target)), {
        timeout: 10_000,
      })
      .toBe(true);
    return JSON.parse(fs.readFileSync(file, "utf8"));
  }

  it("keeps two commands live, refuses a competing writer and settles independently of focus", async () => {
    fs.mkdirSync(path.join(root, ".omp"));
    fs.mkdirSync(path.join(root, ".memerig/rules"));
    fs.writeFileSync(
      path.join(root, ".memerig/rules/core.md"),
      "Keep changes isolated.",
    );
    const a = create("Alpha");
    const b = create("Beta");
    for (const target of [a, b])
      fs.writeFileSync(path.join(target.directory, "prd.md"), target.id);
    expect(task("start", a.id).status).toBe(0);
    const first = start(a, python ?? "python", "-c", worker, "check-current");
    const second = start(b, python ?? "python", "-c", worker, "check-current");
    await Promise.all(
      [first, second].map((run) =>
        logged(run, `waiting for release ${run.runId}`),
      ),
    );
    expect(first.runId).not.toBe(second.runId);
    const status = (): {
      executions: Run[];
      focus: { taskId: string };
      pending: unknown[];
    } => json("execution", "status", "--json");
    expect(status()).toMatchObject({
      focus: { taskId: a.id },
      executions: expect.arrayContaining(
        [first, second].map(({ taskId, runId }) =>
          expect.objectContaining({ taskId, runId }),
        ),
      ),
    });
    expect(task("finish").status).toBe(0);
    expect(status()).toMatchObject({
      focus: null,
      executions: expect.arrayContaining([
        expect.objectContaining({ runId: first.runId, progress: [a.id] }),
        expect.objectContaining({ runId: second.runId, progress: [b.id] }),
      ]),
    });
    env.MEMERIG_AGENT_ID = "other";
    const conflict = task(
      "execution",
      "run",
      "--background",
      a.id,
      "--",
      "git",
      "status",
    );
    expect(conflict.status).toBe(1);
    expect(conflict.stderr).toContain("active execution");
    env.MEMERIG_AGENT_ID = "controller";
    expect(task("execution", "focus", b.id).status).toBe(0);
    fs.writeFileSync(path.join(root, first.runId), "");
    expect(await receipt(a, first)).toMatchObject({
      agentId: "controller",
      outcome: "succeeded",
      progress: [a.id],
    });
    expect(status()).toMatchObject({
      executions: [{ taskId: b.id, runId: second.runId }],
      pending: [{ taskId: a.id, runIds: [first.runId] }],
      focus: { taskId: b.id },
    });
    fs.writeFileSync(path.join(root, second.runId), "");
    expect(await receipt(b, second)).toMatchObject({
      agentId: "controller",
      outcome: "succeeded",
      progress: [b.id],
    });
    expect(status()).toMatchObject({ executions: [], focus: { taskId: b.id } });
    const review = [
      "execution",
      "review",
      a.id,
      first.runId,
      "--reviewer",
      "reviewer",
      "--decision",
      "approved",
      "--evidence",
      "worker test",
    ];
    expect(task(...review).status).toBe(1);
    expect(task(...review, "--check", "integration=passed").status).toBe(0);
    expect(task("execution", "deliver", a.id).status).toBe(1);
    execFileSync("git", ["merge", "--ff-only", `memerig/run/${first.runId}`], {
      cwd: root,
      env,
    });
    const delivered = task("execution", "deliver", a.id);
    expect(delivered.status, delivered.stderr).toBe(0);
    expect(status()).toMatchObject({
      focus: { taskId: b.id },
      followUps: [{ taskId: b.id, action: "review" }],
      pending: expect.arrayContaining([
        expect.objectContaining({ taskId: a.id, status: "completed" }),
      ]),
    });
  }, 40_000);

  it("renews past a contended store lock while the lease is still valid", () => {
    const target = create("Contention");
    const program = `
import sys
from pathlib import Path
sys.path.insert(0, '.memerig/scripts')
from common import task_execution as execution
from common.file_lock import file_lock
# Scale down both the default lock timeout and the worker lease.
file_lock.__wrapped__.__kwdefaults__['timeout'] = 0.05
execution.LEASE_SECONDS = 3
worker = '''
import os, sys, time
from pathlib import Path
owner = Path(os.environ['MEMERIG_TASK_OWNER'])
sys.path.insert(0, str(owner / '.memerig/scripts'))
from common.task_execution import lock
with lock(owner):
    time.sleep(1.3)
sys.exit(7)
'''
sys.exit(execution.execute(Path.cwd(), sys.argv[1], [sys.executable, '-c', worker], 'controller'))
`;
    const result = spawnSync(python ?? "python", ["-c", program, target.id], {
      cwd: root,
      env,
      encoding: "utf8",
      timeout: 8000,
    });
    expect(result.status, result.stderr).toBe(1);
    const runs = path.join(target.directory, "runs");
    const receipts = fs
      .readdirSync(runs)
      .map((file) =>
        JSON.parse(fs.readFileSync(path.join(runs, file), "utf8")),
      );
    expect(receipts).toMatchObject([
      { taskId: target.id, outcome: "failed", exitCode: 7, error: null },
    ]);
  });

  it.each(["expired", "missing"])(
    "recovers when the claim is %s and fences the old process",
    async (mode) => {
      const target = create("Recover");
      const old = start(target, python ?? "python", "-c", worker);
      await logged(old, "waiting for release");
      const file = claim(target);
      const original = JSON.parse(fs.readFileSync(file, "utf8")) as Run;
      expect(original).toMatchObject({
        taskId: target.id,
        agentId: "controller",
        runId: old.runId,
      });
      env.MEMERIG_AGENT_ID = "rescuer";
      const report = (): number | null =>
        spawnSync(
          python ?? "python",
          [
            ".memerig/scripts/task.py",
            "execution",
            "evidence",
            "progress",
            "late",
          ],
          {
            cwd: root,
            env: {
              ...env,
              MEMERIG_TASK_ID: target.id,
              MEMERIG_RUN_ID: old.runId,
              MEMERIG_CONTEXT_ID: old.runId,
              MEMERIG_TASK_OWNER: root,
            },
          },
        ).status;
      if (mode === "missing") {
        fs.unlinkSync(file);
      } else {
        const taskFile = path.join(target.directory, "task.json");
        const snapshot = fs.readFileSync(taskFile, "utf8");
        const changed = JSON.parse(snapshot) as {
          extensions: Record<string, { activeRunId: string }>;
        };
        changed.extensions["memerig.execution"].activeRunId = target.id;
        fs.writeFileSync(taskFile, JSON.stringify(changed));
        expect(report()).toBe(1);
        fs.writeFileSync(taskFile, snapshot);
        fs.writeFileSync(
          file,
          JSON.stringify({ ...original, taskId: old.runId }),
        );
        expect(report()).toBe(1);
        fs.writeFileSync(
          file,
          JSON.stringify({ ...original, leaseExpiresAt: 0 }),
        );
        expect(report()).toBe(1);
      }
      env.MEMERIG_AGENT_ID = "controller";
      expect(json("execution", "status")).toMatchObject({
        executions: [],
        recoveryRequired: [{ runId: old.runId }],
      });
      env.MEMERIG_AGENT_ID = "rescuer";
      expect(task("execution", "recover", target.id).status).toBe(0);
      const interrupted = await receipt(target, old);
      expect(interrupted).toMatchObject({
        agentId: "controller",
        outcome: "interrupted",
      });
      env.MEMERIG_AGENT_ID = "controller";
      expect(json("execution", "status")).toMatchObject({
        pending: [
          {
            taskId: target.id,
            receipts: [{ runId: old.runId, outcome: "interrupted" }],
          },
        ],
      });
      const replacement = start(target, python ?? "python", "-c", worker);
      await logged(replacement, "waiting for release");
      expect(report()).toBe(1);
      fs.writeFileSync(path.join(root, old.runId), "");
      await logged(old, "Execution lease lost");
      fs.writeFileSync(path.join(root, replacement.runId), "");
      expect(await receipt(target, replacement)).toMatchObject({
        outcome: "succeeded",
        progress: [target.id],
      });
      expect(await receipt(target, old)).toEqual(interrupted);
    },
    40_000,
  );

  it("rejects anonymous launches before claiming and permits anonymous foreground runs", () => {
    const target = create("Anonymous");
    env = Object.fromEntries(
      Object.entries(env).filter(
        ([key]) =>
          !/(SESSION|CONVERSATION|TRANSCRIPT|THREAD|^MEMERIG_)/i.test(key),
      ),
    );
    const args = [target.id, "--", python ?? "python", "-c", "exit(4)"];
    const rejected = task("execution", "run", "--background", ...args);
    expect(rejected.status).toBe(1);
    expect(rejected.stderr).toContain("MEMERIG_AGENT_ID");
    expect(fs.existsSync(claim(target))).toBe(false);
    const foreground = task("execution", "run", ...args);
    expect(foreground.status).toBe(1);
    expect(
      JSON.parse(foreground.stdout.trim().split("\n").at(-1) ?? ""),
    ).toMatchObject({
      outcome: "failed",
      agentId: null,
      exitCode: 4,
    });
  }, 15_000);

  it("reports a worker startup failure without advertising a live run", () => {
    const target = create("Startup");
    fs.unlinkSync(path.join(root, ".memerig/scripts/execution_worker.py"));
    const result = task(
      "execution",
      "run",
      "--background",
      target.id,
      "--",
      "git",
      "status",
    );
    expect(result.status).toBe(1);
    expect(result.stdout).toBe("");
    expect(result.stderr).toContain("execution_worker.py");
    expect(fs.existsSync(claim(target))).toBe(false);
  });

  it("surfaces command launch errors and still supports foreground execution", async () => {
    const target = create("Launch");
    const run = start(target, "missing-memerig-test-executable");
    expect(await receipt(target, run)).toMatchObject({
      agentId: "controller",
      outcome: "failed",
      error: expect.any(String),
    });
    await logged(run, "failed");
    delete env.MEMERIG_AGENT_ID;
    const { agentId } = json<{ agentId: string }>("execution", "status");
    expect(agentId).toBeTruthy();
    const result = task(
      "execution",
      "run",
      target.id,
      "--",
      python ?? "python",
      "-c",
      "exit(3)",
    );
    expect(result.status).toBe(1);
    expect(
      JSON.parse(result.stdout.trim().split("\n").at(-1) ?? ""),
    ).toMatchObject({
      outcome: "failed",
      agentId,
      exitCode: 3,
    });
  }, 20_000);
});
