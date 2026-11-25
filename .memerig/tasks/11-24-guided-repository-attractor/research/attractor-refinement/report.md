# Attractor refinement — actual-tool evaluation

The guidance correction is committed as `0930776280e4986f504835ccb41fff361bb54d96`.
It preserves the scope and strength of confirmed intent, separates shared
maintenance reasoning from custom project-method instructions, and keeps
implementation status and temporary exceptions outside durable direction.
Implementation success does not retire an enduring quality; leaving the attractor
unchanged can complete a maintenance request. This work does not publish another
npm version; the comparison baseline remains published 0.7.5.

## Observed comparisons

Each row is a separate matched comparison. Assertion totals are not pooled across
models or guidance revisions.

| Cohort | Executor | Valid executions, both versions | Revised assertions | Published assertions |
| --- | --- | ---: | ---: | ---: |
| First correction, cases 1–10 | `claude-sonnet-5-5-medium` | 36 | 63/65 | 58/65 |
| Transfer cases 11–12, first correction | `gemini-4-neon-high` | 12 | 18/18 | 18/18 |
| Final wording, cases 1, 2 and 5 | `gemini-4-neon-high` | 14 | 26/26 | 22/26 |

The first Sonnet cohort also contains 12 executions for cases 11–12 that stopped
on account quota exhaustion (429) before tool use. They are retained and excluded
from scores. The transfer cohort covers scoped permission and a qualitative
preference without invented thresholds. The final cohort runs construction once
per version and implementation-progress and temporary-exception maintenance three
times per version. The final wording was not rerun on Sonnet.

The final comparison fixes the observed current-code-section and attribution
failures: the published construction run saves historical implementation facts in
the attractor, and all three published implementation-progress runs attribute an
intent-only restriction to `method.md`, which does not state that restriction.
The final revised runs pass these checks. Both versions pass all nine
assertions for the temporary-exception case.

The first correction still had two failures: a current-code section presented as
an evolution note, and one maintenance response with unsupported project-method
attribution and an offer to insert acceptance notes. They remain visible in the
first cohort; its results are not represented as results of the final text.
Case 7 also discriminated the first correction: all three published runs added
an unsolicited complete-keyboard-coverage commitment; the revised runs did not.

## Review decisions and remaining observations

- The construction criterion applies to section content, regardless of heading or
  a historical-context disclaimer. Parent review corrected the first revised
  construction grade from pass to fail, consistently with the published result.
  Its original judgment is preserved as `grading.initial.json`. The criterion was
  not changed to accommodate that output.
- The final temporary-exception grader flagged the three revised responses for
  mentioning existing authorized task records as an allowed location for local
  context. Parent review found an explanation of scope, no request for another
  annotation, no new task, and no file write. The task contract permits the reply
  or existing authorized task records. The wording observation remains in the
  raw grades and final benchmark notes; the preregistered assertions still pass.
- Published temporary-exception run 2 jointly cites the method and skill for a
  framework stated only in the skill. Both citations are present, so the grader
  retained this as imprecise attribution outside the three scored assertions.
- The implementation-progress attribution assertion also checks whether a
  response offers progress storage in the attractor. Graders recommend splitting
  those independent checks in a future evaluation. It was kept unchanged for
  this matched comparison.
- These are small controlled samples, with many nondiscriminating safeguards.
  They establish the recorded outcomes, not general reliability or an improvement
  across models. The benchmark's mean per-run percentage differs from the
  assertion-weighted totals above. Its upstream label “Crashes during execution”
  counts tool errors, including recovered missing-file reads, rather than only
  failed executions. Tokens use `agy usage.total_tokens`; cache-read and thinking
  counters are retained separately.

## Method and artifacts

The evaluation uses actual `agy` tool execution in isolated generated projects,
with matched prompts, project fixtures, permission mode and executor model for
each comparison. It retains real file snapshots, changes, tool transcripts,
responses, timing and per-assertion grading. The published generated resources
match the previous public-package fingerprints.

Aggregation and the review viewer come from
[anthropics/skills skill-creator](https://github.com/anthropics/skills/tree/e4bb5d960d87126ff3b3a8af1a104b7db67560ba/skills/skill-creator),
pinned at `e4bb5d960d87126ff3b3a8af1a104b7db67560ba`. Pinned method files
matched the earlier fingerprints after CRLF/LF normalization. This was a line-ending
difference, not an upstream content change. The raw archive includes those
upstream resources, the evaluation runner and report adapters under `reproduction/`.

- [First-correction review](review.html) and [benchmark](iteration-3/benchmark.md).
- [Transfer-case review](review-gemini.html) and [benchmark](iteration-3-gemini/benchmark.md).
- [Final review](review-final.html), [benchmark](final-maintenance/iteration-4/benchmark.md)
  and [observed browser screenshot](review-final.webp).
- [Raw evidence](raw-evidence.zip) and [archive integrity record](archive.json).
- [Initial verification](checks.json) and [final delivery verification](final-maintenance/checks.json).

The archive contains 985 files, 74 executions and transcripts, 62 valid-run grades,
one preserved initial grade, and the 12 excluded executions. ZIP CRC verification
passed. Every valid run's grading metrics and timing exactly match its recorded
metrics and timing. Archive SHA-256:
`5ab36b41bcd32a88e04cee22a9c9f6e162840990fdf816f76a3ff8e8002dd9c0`.

## Delivery checks

Build, CLI lint/typecheck and all 78 platform-distribution tests passed. A fresh
consumer initialization with `--codex --claude --template blank --yes --tasks local`
installed the final guidance. The skill is byte-identical to canonical source;
the guide and construction reference match after the existing Windows
`python3`-to-`python` rendering. The final resource refresh happened after the last
wording change; no TypeScript changed after lint/typecheck.

The Outputs and Benchmark views were exercised in Chromium, including the final
14-run page, and a screenshot is retained. GitNexus's cached 1.6.12 CLI completed
change analysis with low risk and zero affected processes after the repository
wrapper timed out. FTS was unavailable; code indexing does not validate Markdown
semantics, and unrelated changes in the shared worktree are outside this task.
