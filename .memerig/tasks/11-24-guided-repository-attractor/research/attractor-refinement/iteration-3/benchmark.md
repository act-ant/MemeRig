# Skill Benchmark: attractor

**Model**: claude-sonnet-5-5-medium
**Date**: 2026-11-25T14:55:37.245Z
**Evals**: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 (1 or 3 per case; see evals.json runs each per configuration)

## Summary

| Metric | New Skill | Old Skill | Delta |
|--------|------------|---------------|-------|
| Pass Rate | 98% ± 7% | 91% ± 12% | +0.07 |
| Time | 17.8s ± 3.1s | 17.6s ± 3.1s | +0.2s |
| Tokens | 15748 ± 2661 | 15284 ± 2561 | +464 |

## Notes

- This cohort evaluates the first correction. Later guidance changes are reported as a separate focused cohort, not substituted into these scores.
- Valid assertion totals: revised 63/65, published 58/65. Mean per-run rates differ from assertion-weighted rates.
- Case 7 shows the same unsolicited complete-keyboard-coverage claim in all three published runs and none in revised runs.
- Case 2 retains one revised-run failure: an unsupported custom-method attribution and an offer to insert acceptance notes. Published runs fail that assertion three times.
- Twelve case 11/12 executions failed before tool use because Sonnet quota was exhausted (429); excluded from scores.
- Cases 4 and 5 pass in both versions in this cohort; the earlier reported modality and temporary-section errors did not recur here.
- Most assertions are non-discriminating safeguards. This small controlled sample does not establish general reliability or a cross-model improvement.
- Token counts use agy usage.total_tokens; the upstream character-count fallback is not used. Cache-read and thinking counters remain in timing.json.
- Parent review conservatively fails case 1 for both variants: a section of current-code facts remains such a section under an Evolution heading. The initial revised-run pass judgment is retained in grading.initial.json; the assertion text is unchanged.
- The viewer label Crashes during execution represents tool-error counts, including recoverable missing-file reads.
