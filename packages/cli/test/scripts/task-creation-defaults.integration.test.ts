/**
 * Integration tests for task-creation defaults.
 *
 * Exercises the real `python .memerig/scripts/task.py create` path: an
 * omitted `--description` defaults to the normalized title, and both dispatch
 * manifests are seeded from baseline guidance already present in the project
 * using the same package / single-repository spec resolution as the rest of
 * the runtime.
 */
import { execFileSync, spawnSync } from "node:child_process";
import type { SpawnSyncReturns } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

const TEMPLATE_SCRIPTS = path.resolve(
  __dirname,
  "../../../templates/assets/memerig/scripts",
);

function findPython(): string | null {
  for (const candidate of ["python3", "python"]) {
    try {
      execFileSync(candidate, ["--version"], { stdio: "ignore" });
      return candidate;
    } catch {
      // try the next interpreter name
    }
  }
  return null;
}

const PYTHON = findPython();

function setupRepo(tmp: string): void {
  fs.mkdirSync(path.join(tmp, ".memerig", "scripts"), { recursive: true });
  fs.cpSync(TEMPLATE_SCRIPTS, path.join(tmp, ".memerig", "scripts"), {
    recursive: true,
  });
  // Any sub-agent-capable platform config directory enables JSONL manifests.
  fs.mkdirSync(path.join(tmp, ".claude"), { recursive: true });
}

function writeProjectFile(
  repo: string,
  relativePath: string,
  content: string,
): void {
  const target = path.join(repo, relativePath);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, content, "utf-8");
}

function runTask(repo: string, ...args: string[]): SpawnSyncReturns<string> {
  return spawnSync(PYTHON ?? "python", [".memerig/scripts/task.py", ...args], {
    cwd: repo,
    encoding: "utf-8",
    // No session identity: creation and start must work in a bare checkout.
    env: { ...process.env, MEMERIG_DEVELOPER: "", MEMERIG_CONTEXT_ID: "" },
  });
}

function createJson(
  repo: string,
  ...args: string[]
): { task: Record<string, unknown>; path: string } {
  const result = runTask(repo, "create", ...args, "--no-start", "--json");
  expect(result.status, result.stderr || result.stdout).toBe(0);
  return JSON.parse(result.stdout) as {
    task: Record<string, unknown>;
    path: string;
  };
}

interface ManifestRow {
  file: string;
  reason: string;
}

function readManifest(taskDir: string, name: string): ManifestRow[] {
  const lines = fs
    .readFileSync(path.join(taskDir, name), "utf-8")
    .split(/\r?\n/)
    .filter((line) => line.trim() !== "");

  return lines.map((line, index) => {
    const row: unknown = JSON.parse(line);
    if (typeof row !== "object" || row === null) {
      throw new Error(`${name}:${index + 1}: expected a JSON object`);
    }
    const file =
      "file" in row && typeof row.file === "string" ? row.file : null;
    const reason =
      "reason" in row && typeof row.reason === "string" ? row.reason : null;
    if (file === null || reason === null) {
      throw new Error(`${name}:${index + 1}: missing file/reason`);
    }
    return { file, reason };
  });
}

function manifestFiles(taskDir: string, name: string): string[] {
  return readManifest(taskDir, name).map((row) => row.file);
}

function writeBaselineRules(repo: string): void {
  writeProjectFile(repo, ".memerig/rules/index.md", "# Rules\n");
  writeProjectFile(repo, ".memerig/rules/core.md", "# Core rules\n");
}

function taskNamesMatching(repo: string, needle: string): string[] {
  const tasksDir = path.join(repo, ".memerig", "tasks");
  if (!fs.existsSync(tasksDir)) {
    return [];
  }
  return fs.readdirSync(tasksDir).filter((name) => name.includes(needle));
}

describe.skipIf(PYTHON === null)("task creation defaults", () => {
  let tmp: string;

  beforeEach(() => {
    tmp = fs.mkdtempSync(path.join(os.tmpdir(), "memerig-task-defaults-"));
    setupRepo(tmp);
  });

  afterEach(() => {
    fs.rmSync(tmp, { recursive: true, force: true });
  });

  it("defaults an omitted description to the normalized title", () => {
    const created = createJson(
      tmp,
      "  Baseline context task  ",
      "--slug",
      "baseline-context",
    );

    expect(created.task.description).toBe("Baseline context task");
    expect(created.task.title).toBe("  Baseline context task  ");
    const prd = fs.readFileSync(
      path.join(tmp, created.path, "prd.md"),
      "utf-8",
    );
    expect(prd).toContain("# Baseline context task");
    expect(prd).toContain("Baseline context task");
  });

  it("still refuses an explicitly blank description", () => {
    const result = runTask(
      tmp,
      "create",
      "Blank description",
      "--description",
      "   ",
      "--slug",
      "blank-description",
      "--no-start",
    );

    expect(result.status).toBe(1);
    expect(result.stderr).toContain("--description must not be empty");
    expect(taskNamesMatching(tmp, "blank-description")).toEqual([]);
  });

  it("seeds both manifests with baseline rules and single-repo spec indexes", () => {
    writeBaselineRules(tmp);
    writeProjectFile(tmp, ".memerig/rules/adopted.md", "# Adopted\n");
    writeProjectFile(tmp, ".memerig/spec/backend/index.md", "# Backend\n");
    writeProjectFile(tmp, ".memerig/spec/testing/index.md", "# Testing\n");
    writeProjectFile(tmp, ".memerig/spec/guides/index.md", "# Guides\n");

    const created = createJson(
      tmp,
      "Seed baseline context",
      "--slug",
      "seed-baseline",
    );
    const taskDir = path.join(tmp, created.path);
    const expected = [
      ".memerig/rules/index.md",
      ".memerig/rules/core.md",
      ".memerig/spec/backend/index.md",
      ".memerig/spec/testing/index.md",
    ];

    for (const name of ["implement.jsonl", "check.jsonl"]) {
      expect(manifestFiles(taskDir, name), name).toEqual(expected);
      for (const row of readManifest(taskDir, name)) {
        expect(row.reason.trim(), name).not.toBe("");
      }
    }

    // Seeded entries are real curated context: validate passes and start is
    // not blocked by the empty-manifest gate.
    const validate = runTask(tmp, "validate", created.path);
    expect(validate.status, validate.stdout).toBe(0);
    const start = runTask(tmp, "start", created.path);
    expect(start.status, start.stdout + start.stderr).toBe(0);
    expect(start.stdout).not.toContain("no curated entries");
  });

  it("seeds only the selected package's spec indexes in a monorepo", () => {
    writeProjectFile(
      tmp,
      ".memerig/config.yaml",
      [
        "packages:",
        "  cli:",
        "    path: packages/cli",
        "  docs:",
        "    path: docs-site",
        "default_package: cli",
        "",
      ].join("\n"),
    );
    writeBaselineRules(tmp);
    writeProjectFile(
      tmp,
      ".memerig/spec/cli/backend/index.md",
      "# CLI backend\n",
    );
    writeProjectFile(
      tmp,
      ".memerig/spec/cli/unit-test/index.md",
      "# CLI tests\n",
    );
    writeProjectFile(
      tmp,
      ".memerig/spec/docs/guide/index.md",
      "# Docs guide\n",
    );
    writeProjectFile(tmp, ".memerig/spec/guides/index.md", "# Guides\n");

    const created = createJson(
      tmp,
      "Monorepo baseline context",
      "--slug",
      "monorepo-baseline",
    );

    expect(created.task.package).toBe("cli");
    const taskDir = path.join(tmp, created.path);
    const expected = [
      ".memerig/rules/index.md",
      ".memerig/rules/core.md",
      ".memerig/spec/cli/backend/index.md",
      ".memerig/spec/cli/unit-test/index.md",
    ];
    for (const name of ["implement.jsonl", "check.jsonl"]) {
      expect(manifestFiles(taskDir, name), name).toEqual(expected);
    }
  });

  it("honors an explicit --package when resolving spec indexes", () => {
    writeProjectFile(
      tmp,
      ".memerig/config.yaml",
      [
        "packages:",
        "  cli:",
        "    path: packages/cli",
        "  docs:",
        "    path: docs-site",
        "default_package: cli",
        "",
      ].join("\n"),
    );
    writeProjectFile(
      tmp,
      ".memerig/spec/cli/backend/index.md",
      "# CLI backend\n",
    );
    writeProjectFile(
      tmp,
      ".memerig/spec/docs/guide/index.md",
      "# Docs guide\n",
    );

    const created = createJson(
      tmp,
      "Docs package context",
      "--slug",
      "docs-package-context",
      "--package",
      "docs",
    );

    expect(created.task.package).toBe("docs");
    const taskDir = path.join(tmp, created.path);
    expect(manifestFiles(taskDir, "implement.jsonl")).toEqual([
      ".memerig/spec/docs/guide/index.md",
    ]);
    expect(manifestFiles(taskDir, "check.jsonl")).toEqual([
      ".memerig/spec/docs/guide/index.md",
    ]);
  });

  it("does not scan outside the spec root for a configured package name", () => {
    writeProjectFile(
      tmp,
      ".memerig/config.yaml",
      ["packages:", "  ..:", "    path: ..", "default_package: ..", ""].join(
        "\n",
      ),
    );
    writeBaselineRules(tmp);

    const created = createJson(
      tmp,
      "Contained package context",
      "--slug",
      "contained-package-context",
    );
    const taskDir = path.join(tmp, created.path);

    expect(manifestFiles(taskDir, "implement.jsonl")).toEqual([
      ".memerig/rules/index.md",
      ".memerig/rules/core.md",
    ]);
    expect(manifestFiles(taskDir, "check.jsonl")).toEqual([
      ".memerig/rules/index.md",
      ".memerig/rules/core.md",
    ]);
  });

  it("still creates the task when the spec tree is unusable", () => {
    writeBaselineRules(tmp);
    writeProjectFile(tmp, ".memerig/spec", "not a directory\n");

    const created = createJson(
      tmp,
      "Unusable spec tree",
      "--slug",
      "unusable-spec-tree",
    );
    const taskDir = path.join(tmp, created.path);

    expect(fs.existsSync(path.join(taskDir, "task.json"))).toBe(true);
    expect(fs.existsSync(path.join(taskDir, "prd.md"))).toBe(true);
    expect(manifestFiles(taskDir, "implement.jsonl")).toEqual([
      ".memerig/rules/index.md",
      ".memerig/rules/core.md",
    ]);
  });

  it("keeps manifests empty when no baseline guidance exists", () => {
    const created = createJson(
      tmp,
      "No baseline context",
      "--slug",
      "no-baseline-context",
    );
    const taskDir = path.join(tmp, created.path);

    for (const name of ["implement.jsonl", "check.jsonl"]) {
      expect(fs.existsSync(path.join(taskDir, name)), name).toBe(true);
      expect(fs.readFileSync(path.join(taskDir, name), "utf-8"), name).toBe("");
    }

    // The existing start gate still blocks an uncurated manifest.
    const start = runTask(tmp, "start", created.path);
    expect(start.status).toBe(1);
    expect(start.stdout).toContain("no curated entries");
  });

  it("does not seed manifests when Codex dispatch is inline", () => {
    fs.rmSync(path.join(tmp, ".claude"), { recursive: true, force: true });
    fs.mkdirSync(path.join(tmp, ".codex"), { recursive: true });
    writeProjectFile(
      tmp,
      ".memerig/config.yaml",
      "codex:\n  dispatch_mode: inline\n",
    );
    writeBaselineRules(tmp);
    writeProjectFile(tmp, ".memerig/spec/backend/index.md", "# Backend\n");

    const created = createJson(
      tmp,
      "Inline dispatch context",
      "--slug",
      "inline-dispatch-context",
    );
    const taskDir = path.join(tmp, created.path);

    expect(fs.existsSync(path.join(taskDir, "implement.jsonl"))).toBe(false);
    expect(fs.existsSync(path.join(taskDir, "check.jsonl"))).toBe(false);
  });
});
