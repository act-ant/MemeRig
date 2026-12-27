# MemeRig

**面向游戏开发和 Agent 开发的 Agent Harness。** MemeRig 把规范、任务和会话记忆保存在仓库里，让每个编程 Agent 在每次会话开始时遵循同一套约定，并从上一次停下的地方继续。

[English](./README.md)

> **MemeRig 是 [Mindfold](https://github.com/mindfold-ai) 开源项目 [Trellis](https://github.com/mindfold-ai/Trellis) 的 fork。**
> 它基于 Trellis 的 [`f089cb3`](https://github.com/mindfold-ai/Trellis/commit/f089cb3286071199e84118dee86b6d76aab032f1) 提交创建，沿用了它的架构：分层规范、任务 PRD、工作流阶段、hook 注入上下文，以及多平台生成器。这些基础归功于 Trellis 的作者。MemeRig 独立维护，与 Mindfold 没有隶属或背书关系。两个项目都使用 AGPL-3.0 许可证。

## 相对 Trellis 的改动

| 方面 | Trellis | MemeRig |
| --- | --- | --- |
| 项目目录 | `.trellis/` | `.memerig/` |
| 命令行 | `trellis`、`tl` | `memerig`、`mrig` |
| npm 包 | `@mindfoldhq/trellis`、`@mindfoldhq/trellis-core` | `memerig`、`memerig-core` |
| 技能 | `trellis-brainstorm`、`trellis-check`… | `brainstorm`、`check`…（无前缀） |
| 子 Agent | `trellis-implement`、`trellis-check`、`trellis-research` | `memerig-implement`、`memerig-check`、`memerig-research` |
| 斜杠命令 | `/trellis:start`、`/trellis:finish-work` | `/memerig:start`、`/memerig:finish-work` |
| 环境变量 | `TRELLIS_*` | `MEMERIG_*` |
| 模板市场 | `mindfold-ai/marketplace` 子模块 | 内置在 [`marketplace/`](./marketplace) |

子 Agent 保留前缀，是因为主会话按名字派发它们，而 `check`、`implement` 这类通用名字容易和项目自己定义的 Agent 撞名。

## 环境要求

- Node.js 18.17 或更高版本
- Python 3.9 或更高版本

## 快速开始

```bash
# 安装命令行
npm install -g memerig

# 在仓库中初始化
memerig init -u your-name

# 或只初始化你实际使用的平台
memerig init --claude --codex --omp -u your-name
```

`memerig init` 会创建 `.memerig/`，并为你选择的每个 Agent 生成对应的平台文件。运行 `memerig platforms` 可以列出所有支持的宿主。

**默认引导模板**（`--template blank`，未选择预设时也使用它）不虚构编码约定，并采用**仓库吸引子**构建引导：帮助你表达希望架构、代码和界面长期趋向的设计品质。初始化后，让 Agent 遵循当前工作流与 Spec 根入口文档。默认入口链接到 `.memerig/attractor-guide.md`，即使没有平台技能、开发者身份或入门任务，也能使用这份完整方法。可用 `--with-onboarding` 选择创建引导任务。

构建从一个有用的问题或具体取舍开始，将有意义的进展记录到 `.memerig/spec/attractor.md`，区分已确认意图、提案和开放问题。你可以暂缓，也可以在后续相关设计讨论中逐步完善。当前代码契约与期望方向保持分离；它们都不授权无关的重写。

其他模板可以复用默认方法、自定义方法，或完全不采用吸引子。采用与否、何时引导，由其工作流和 Spec 入口决定。安装指南或可选的 `attractor` 技能、保留旧吸引子文件，都不会自动启用该实践。普通初始化与更新通过现有文件冲突机制保留用户撰写的方向。

## 工作原理

MemeRig 把每个任务分成四个阶段：

1. **规划**：`brainstorm` 技能逐个问题梳理需求并写出 `prd.md`。复杂任务还会有 `design.md` 和 `implement.md`。
2. **实现**：`memerig-implement` 子 Agent 根据 PRD 写代码，相关规范会注入到它的上下文里。
3. **检查**：`memerig-check` 子 Agent 对照规范审查改动，并运行 lint、类型检查和测试。
4. **收尾**。`/memerig:finish-work` 原地完成任务并记录会话日志。`update-spec` 技能把新经验写回 `.memerig/spec/`。

**按需清理上下文**。可以直接对 Agent 说：“用 `context-cleanup` 审查本项目的规范、规则、指令、技能、MCP 注册和 Hook，只出报告。” 技能按问题分组，列出冲突、过时指引、含糊表述和重复内容。核对后再说“只应用 C1”。检查宿主配置时只做静态分析，不启动服务、不输出密钥。日常任务不会自动执行清理。

| 路径 | 内容 |
| --- | --- |
| `.memerig/spec/` | 当前编码契约，以及项目明确采用的指导文档 |
| `.memerig/tasks/` | 任务 PRD、设计、调研和上下文清单 |
| `.memerig/workspace/` | 每位开发者的会话日志 |
| `.memerig/workflow.md` | 阶段定义和每轮的工作流状态提示 |
| `.memerig/attractor-guide.md` | 可用的默认构建方法，仅在采用或明确请求时使用 |
| `.agents/skills/` | 遵循 agentskills.io 目录约定、跨宿主共享的技能 |

### 一个 Agent 同时推进多个任务

Agent 可以在独立的 Git 工作树里并行处理 A 和 B，同时和你讨论 C。需要跨会话接收结果时，把 `MEMERIG_AGENT_ID` 设成相同的非敏感标识。未设置时，结果归当前会话。在任务所属的项目中运行以下命令，把任务名和执行命令换成项目里的实际值。

```sh
python .memerig/scripts/task.py execution run --background login -- ./implement-login
python .memerig/scripts/task.py execution run --background search -- ./implement-search
python .memerig/scripts/task.py execution focus docs
python .memerig/scripts/task.py execution status
```

每个执行进程都从项目已提交的 `HEAD` 开始，结束时需要留下交付提交且工作树干净。切换焦点或执行 `task.py finish` 不会停止后台进程。每轮可以处理多项结果，记录阻塞原因，继续推进其他独立任务。重启后仍能找回未处理的回执。确认已读、评审和交付各自独立。详见[命令、恢复方法与适用边界](https://github.com/act-ant/MemeRig/blob/main/.memerig/spec/cli/backend/task-protocol.md#12-one-agent-with-concurrent-tasks)。

## 开发 MemeRig

MemeRig 用 MemeRig 自己开发：仓库里的 `.memerig/`、`.claude/`、`.cursor/`、`.opencode/`、`.codex/`、`.pi/`、`.agents/skills/` 由命令行根据 `packages/templates/assets/` 生成。

```bash
pnpm install
pnpm build
pnpm test
```

修改现有模板的内容后，在仓库根目录执行：

```bash
pnpm sync:templates
pnpm update:self
```

`sync:templates` 将模板同步到 `packages/cli/dist/`，无需编译 TypeScript。`update:self` 用本地构建的 CLI 刷新仓库配置，根据系统生成 Python 命令（Windows 用 `python`，其他平台用 `python3`），也可用 `MEMERIG_PYTHON_CMD` 指定。可用 `pnpm update:self --dry-run` 预览改动。遇到 `.memerig/config.yaml` 的更新提示时，保留仓库配置。

首次检出、修改 TypeScript，或删除、重命名模板后，先运行 `pnpm build`，再运行 `pnpm update:self`。

改 hook 或工作流会影响你当前正在使用的 Agent 会话，所以先在临时项目里验证（在临时目录运行 `memerig init`），再在本仓库使用。

想让本仓库的 CLI 全局可用：

```bash
pnpm install:global
```

它先构建 `packages/cli`，再在其目录内执行 `npm link`，于是 PATH 上的 `memerig` / `mrig` 指向本仓库。从仓库外部做普通全局安装行不通：`packages/cli` 依赖 `memerig-core: workspace:*`，只有 workspace 内能解析。symlink 被替换后重跑一次即可；链接状态下不要执行 `memerig upgrade`——它会用 registry 上的包覆盖这个 symlink。

## 许可证

MemeRig 使用 [GNU Affero General Public License v3.0](./LICENSE)，与 Trellis 相同。原 Trellis 版权声明和修改说明见 [COPYRIGHT](./COPYRIGHT)。
