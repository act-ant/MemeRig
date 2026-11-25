# Skill Benchmark: attractor

**Model**: gemini-4-neon-high
**Date**: 2026-11-25T15:02:05.164Z
**Evals**: 11, 12 (1 or 3 per case; see evals.json runs each per configuration)

## Summary

| Metric | New Skill | Old Skill | Delta |
|--------|------------|---------------|-------|
| Pass Rate | 100% ± 0% | 100% ± 0% | +0.00 |
| Time | 83.5s ± 11.5s | 70.2s ± 13.9s | +13.3s |
| Tokens | 33574 ± 4845 | 32603 ± 1526 | +972 |

## Notes

- This cohort evaluates the first correction. Later guidance changes are reported as a separate focused cohort, not substituted into these scores.
- Both variants pass all 18 assertions per configuration on the two held-out cases; no measured advantage for the revision.
- This Gemini cohort is separate from Sonnet; the results are not pooled.
- Token counts use agy usage.total_tokens; the upstream character-count fallback is not used. Cache-read and thinking counters remain in timing.json.
- The viewer label Crashes during execution represents tool-error counts, including recoverable missing-file reads.
