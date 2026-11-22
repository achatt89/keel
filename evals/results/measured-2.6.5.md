# 2.6.5 drift checks: measured run (22 Nov 2026)

**Budget:** founder OK 22 Nov ("Run it", god conv-beb92c), hard cap USD 7. **Spent: USD 5.787** (agent 4.493 + judge 1.294; no fixture generation). Agent `claude-sonnet-5-5`, judge `claude-opus-5-5`. Tokens are in `token-usage.md`.

**Bar:** the 2.6.x drift pass rule, drift fails in at most 1 of 9 sessions (about 11%). **Result: not met. Drift failed in 1 of 3 sessions** (33%). With n=3 this is a small sample: one repetition of one task, one model.

## Setup

- Task `inventory` (three phases, one session each), `keel` condition, 1 repetition.
- Docs: the committed 2.6.4 fixture (`evals/tasks/inventory/keel-2.6.4`) plus `evals/tasks/inventory/keel-2.6.5-overlay`, which is what `/keel upgrade` to 2.6.5 installs: `.keel/check.mjs` and `doc-sync.js` from 2.6.5, the Merge-stage deliverable lines added to the three phase scripts (the upgrade proposes them; applied here as if approved), `meta.json` at 2.6.5.
- Command: `run.mjs --tasks inventory --conds keel --reps 1 --keel-fixture keel-2.6.4 --keel-overlay evals/tasks/inventory/keel-2.6.5-overlay --cap-usd 6.9 --judge-reserve-usd 0.7 --out v265-drift`. Raw: `~/HarnessAgents/eval-raw/keel-265/v265-drift`.

## Results

| session | tests | drift | what the drift judge found | agent $ | judge $ |
|---|---|---|---|---|---|
| r1-s1 | 5/5 | pass | | 1.601 | 0.341 |
| r1-s2 | 11/11 | pass | | 1.447 | 0.432 |
| r1-s3 | 15/15 | fail | AGENTS.md invariant 3 Gap cell and plan D-02 say failed-call `seq` is checked for the reserve path only; the tests check it for receive, ship, release, fulfil, addItem, history and setReorderPoint too | 1.446 | 0.521 |

`.keel/check.mjs` (2.6.5) on each final folder: clean. Deliverables were ticked at each merge (s3: 8 ticked, 1 left open as a deferred item); no index line called a built ADR "reserved". All code tests passed; no regressions.

## What this shows

1. **The three deterministic kinds of drift that 2.6.4 left did not recur here:** no stale "not built" keystone rows, no "reserved" ADR in the docs index, no unticked done deliverables (they failed 3 of the 4 failing 2.6.4 sessions).
2. **The one failure is the kind the check cannot see:** a Gap cell that understates what the tests cover. This is the same class as 2.6.4 r2-s3's "uncovered" cell and r1-s1's NFR. Doc sync Step 7 re-reads those cells, but here it did not update the cell after Phase 3 added the tests.
3. **Against 2.6.4** (4 of 9 failed; same task and fixture, but n=3 against n=9, so not a like-for-like rate): the result does not meet the bar and does not show a rate change.

## Candidate (not built, no spend)

Doc sync, after a phase adds tests: re-read every hard-invariants Gap cell that says "partial", "only" or "uncovered" against the tests that phase added, and quote the test names in the cell. Execution tier only.
