# Spec 清理：如何判断改写或去重是否改变了操作

**建议：用同一输入下的操作差异举证，不按模糊词数、相似度或删减行数裁决。** 对每条候选保留原文位置、所属标题、适用对象与条件、动作及强度、例外与失败分支、独有测试点，以及读者实际拿到的文件。以下为调研与建议，不是新规则。

## 四项外部依据与边界

| 一手来源 | 可迁移的做法 | 不能据此推断 |
|---|---|---|
| [NASA《Systems Engineering Handbook》附录 C，Clarity、Traceability、Verifiability/Testability](https://www.nasa.gov/reference/system-engineering-handbook-appendix/#hds-sidebar-nav-3) | 查指向不明的代词、`as appropriate`、`and/or`；一条陈述表达一个可独立验证的要求，区分要求与理由，追溯上位依据。问“通过检查、分析、演示或测试，怎样区分满足和违反？” | 词表不是禁词表。没有来源就不能把“快速”改成自定秒数，也不能把共享前提切掉后拆句。 |
| IETF BCP 14：[RFC 2119 §§1–6](https://www.rfc-editor.org/rfc/rfc2119.html)、[RFC 8174 §2](https://www.rfc-editor.org/rfc/rfc8174.html#section-2) | 在采用该约定的文本中，`MUST` / `MUST NOT` 是硬性要求 / 禁令；`SHOULD` / `SHOULD NOT` 允许权衡充分的例外；`MAY` 为可选。特殊含义仅适用于全大写；没有关键词的文本也可以有约束力。 | 不能把普通英文、中文或示例批量映射为 RFC 等级。保留项目原词、否定、量词和条件；`不要求做` 不等于 `禁止做`。 |
| [GitLab 文档风格指南：SSoT、Docs-first、Repetition](https://docs.gitlab.com/development/documentation/styleguide/#documentation-is-the-single-source-of-truth-ssot) | 有答案时优先链接，避免复述刚解释过的内容；指南也明说，单一事实来源不意味着多处出现同一信息就违规。 | 网页能跳转，不等于代理拿到了链接目标。应区分重复维护整段细则和入口保留必要的短约束。 |
| [Vale：Scopes、What a rule never sees](https://vale.sh/features/markup) | 按 Markdown 结构限定候选：正文、标题、列表、表格可分开处理；一般文字规则跳过代码、链接目标等。 | 只借鉴筛选方法，不引入依赖。反例代码、命令参数和表格也可能承载契约，语义复核不能跳过它们。 |

## 仓库样本：相似的文字需要不同处置

1. **含糊摘要，正文已有答案。** [Pi 启动器](../../../spec/cli/backend/platform-integration.md#scenario-pi-sub-agent-launcher)（摘要在 846、1064 行）用 `when possible` 和 `fallback`。显式指定了不存在的 `MEMERIG_PI_CLI_JS`，是改跑 `pi` 还是报错？该节 964、989–992 行明订显式路径优先、缺失时报错。[发布模板](../../../../packages/templates/assets/pi/extensions/memerig/index.ts.txt#L633-L666) 与 [本地扩展](../../../../.pi/extensions/memerig/index.ts#L633-L666) 均先处理覆盖项；[模板读取器](../../../../packages/cli/src/templates/template-utils.ts#L10-L20) 将源码模式的相对路径映射到 `packages/templates/assets/`。建议仅澄清摘要的解析分支：“显式指定的路径不存在时，报错并指出变量及解析后的路径。未指定时查找候选入口；只有未找到候选才回退到 `pi`。”保留 stdin、参数和测试要求；不把候选查找的 `should` 升为强制。显式有效、显式缺失且另有候选、未指定且有候选、未指定且无候选四例分别应选指定入口、报错、选候选、回退。文中 `resolvePiInvocation` 与模板 `resolvePiCli` 的差异另审，不借澄清改签名。
2. **同一入口的完整重复。** [quality-guidelines.md](../../../spec/cli/backend/quality-guidelines.md#native-dependency-policy) 878–971 与 972–1065 两个 `Native dependency policy` 区段逐行比较相同（`diff -u` 退出 0）。适合先试：保留一份完整区段，包括默认不引入、例外须同时满足的条件、可选依赖与降级、三平台矩阵及发布否决项。先查重复标题及子标题锚点、按行截取的消费者；不能因正文相同就保证删除第二个标题不破坏定位。旧分支示例的时效另审，去重不裁决其有效性。
3. **跨入口的必要重复。** [Core 索引](../../../spec/core/backend/index.md#contracts) 要求与 [SDK 细则](../../../spec/cli/backend/memerig-core-sdk.md#import-rules) 保持一致。索引里的“CLI 只能从公开导出导入”应保留，细则独有 `mem` 仅子路径导出、禁止通配内部路径、导出目标 `should` 等细节；[CLI 调用方](../../../../packages/cli/src/commands/mem.ts#L30) 与 [导出表](../../../../packages/core/package.json#L20) 可佐证公开子路径。不要把整节复制进索引，也不要只剩链接。[规则索引](../../../rules/index.md#adopted-rules) 明示委派清单不自动展开 Markdown 链接。若任务需要判断 `mem` 能否从根导出，就必须确认实际上下文包含细则，不能把“索引有链接”算成覆盖。

## 建议的审核边界

- **机械可查：** 记录命中词及上下文、重复区段原文差异、前后否定词/情态词/数值/参数差异、引用路径和清单文件是否存在。按实际渲染器检查锚点。命中只是候选，未命中也不证明等价。
- **需要判断：** 给出同一情境下两种合理但结果不同的读法；若邻近定义已排除一种，标为摘要风险。两条规则仅在适用域重叠且动作不能同时满足时才列为冲突候选。例外须有明确依据，不能凭文件更近、更新或更具体就推断优先级。实现与明确要求不符时单列偏离，不反向改规范。
- **提案放行条件：** 对每个读取入口分别比较改前、改后的通常情形、例外、边界和失败情形，逐项标出要求、禁止、建议、允许或未规定及证据位置。每条旧约束、例外、测试点都要有可达落点；每条新增断言都要有原依据。若两个读法仍成立、唯一证据是当前实现、或某个入口丢失必要条件，保留原文并将具体分歧交维护者裁决。
