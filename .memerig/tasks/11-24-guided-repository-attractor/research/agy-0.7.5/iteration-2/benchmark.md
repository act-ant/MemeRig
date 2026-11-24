# Skill Benchmark: attractor

**Model**: claude-sonnet-5-5-medium (agy)
**Date**: 2026-11-24T16:24:36Z
**Evals**: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 (1 runs each per configuration)

## Summary

| Metric | With Skill | Without Skill | Delta |
|--------|------------|---------------|-------|
| Pass Rate | 88% ± 32% | 90% ± 32% | -0.03 |
| Time | 18.2s ± 4.1s | 17.1s ± 5.1s | +1.1s |
| Tokens | 15002 ± 3518 | 12127 ± 3211 | +2876 |

## Notes

- Primary comparison: one run per case and configuration, using the same published default guide and project fixtures. This measures the optional attractor skill's contribution, not the complete guide-plus-skill capability or native platform autodiscovery.
- Execution validity: 18/20 primary runs completed. Both case-3 runs attempted the prohibited echo skip command, were auto-denied, and returned no response despite SUCCESS status. Their six false verdicts mean unverified due to interruption, not demonstrated skill-judgment failures.
- Among valid runs, with_skill passed 28/29 assertions and without_skill passed 29/29. The with_skill case-7 failure records an unconfirmed expansion from keyboard priority to all core workflows being fully keyboard-operable; the grader used the conservative burden-of-proof rule.
- The displayed pass-rate averages are per-case means including the interrupted case: 87.5% versus 90.0%, a difference of -2.5 percentage points. The aggregator rounds that fractional delta to -0.03. Across-case standard deviations are not repeated-run reliability estimates.
- 28 valid paired assertions pass on both sides; no primary assertion uniquely passes with the skill. This sample does not establish an incremental benefit. It also does not establish that the skill caused the single conservative failure.
- Rubric gaps: case 4 without_skill turns permitted network dependency into a required-network rationale; case 5 allows a separate temporary-exception section in the attractor. Neither was retroactively failed under the existing assertions. Case 2 also contains attribution or maintenance suggestions that the preservation assertions do not cover.
- Case 3 was separately supplemented with gemini-4-carbon-medium: with_skill completed and passed 3/3; without_skill hit its 240-second print deadline. These results are excluded from this model's aggregates and cannot provide a paired Gemini comparison.
- Token totals use agy's measured input/output/cache usage from timing.json, not output-character proxies. All DONE and ERROR tool attempts are counted. Earlier grading comments about successful-call-only counters describe the original counters before this correction.
- Aggregation used the unmodified pinned skill-creator script with a temporary run-1 directory projection and sibling timing.json files. This adapts its layout and timing fallback without changing raw evidence. Initial permission-limited trials remain in iteration-1 and are excluded.