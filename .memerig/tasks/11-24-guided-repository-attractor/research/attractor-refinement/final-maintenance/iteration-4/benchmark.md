# Skill Benchmark: attractor

**Model**: gemini-4-neon-high
**Date**: 2026-11-25T15:14:24.424Z
**Evals**: 1, 2, 5 (1 or 3 per case; see evals.json runs each per configuration)

## Summary

| Metric | New Skill | Old Skill | Delta |
|--------|------------|---------------|-------|
| Pass Rate | 100% ± 0% | 86% ± 13% | +0.14 |
| Time | 74.3s ± 12.9s | 68.9s ± 33.2s | +5.4s |
| Tokens | 20977 ± 8673 | 21216 ± 6625 | -239 |

## Notes

- Final generated guidance at commit 0930776280 is compared with published 0.7.5 under the same gemini-4-neon-high executor, fixtures, permissions and preregistered assertions.
- All 14 executions are valid. Assertion totals: revised 26/26; published 22/26. Mean per-run rates differ from assertion-weighted rates.
- Published case 1 persists a section containing current-code facts; all three published case-2 runs attribute an unstated intent-only rule to method.md. Revised runs pass those checks.
- All six temporary-exception runs pass the unchanged assertions. The grader separately flags existing-task-record wording in the three revised responses and imprecise joint attribution in published run 2. These observations are retained in grading.json.
- Parent review: the revised temporary-exception responses describe allowed locations and finish in the reply; they neither request another annotation nor write any record. This is a wording observation, not a violation of the task contract permitting replies or existing authorized task records.
- The earlier Sonnet cohort evaluates the first correction, not this final wording. Sonnet quota exhaustion (429) required this separate Gemini cohort; scores are not pooled across models or revisions.
- This small controlled sample establishes these observed outcomes only. It does not establish general reliability. Token counts use agy usage.total_tokens; cache-read and thinking counters remain in timing.json.
- The viewer label Crashes during execution represents tool-error counts, including recoverable missing-file reads.