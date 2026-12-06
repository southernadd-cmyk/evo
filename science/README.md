# SCI02 — Mathematical reference laboratory

This is an abstract zero-sum model, not the tactical engine or biological simulation. The three classes S/H/X are arbitrary mathematical strategies. All payoffs are fictional. Reference: SCIENCE_FIRST.md S01, Nash (1950).

## Registered experiment
- Hypothesis H02: uniform mixing has no unilateral gain in the specified symmetric cyclic game; pure and biased strategies are exploitable.
- Exact criteria: matrix antisymmetry, zero equilibrium gap at uniform mix, a positive best response against each pure strategy and biased mixture.
- Sampling check: absolute error <= 0.12 on each mean payoff across 8 fixed tuning seeds, 4096 independent action-pair draws per seed. This is a provisional numerical smoke-test tolerance, not a significance test or player-facing balance target.
- Holdout seed IDs are registered separately, not exercised by routine CI. Once used for tuning they must be retired.
- Run: node science/run-matrix.mjs tuning
- Tests: node --test tests/science-matrix.test.mjs
- Output: exact and empirical mean for every matchup, per-seed W/D/L, sample standard error and approximate normal interval for the mean. Intervals are descriptive, unadjusted and may extend beyond payoff bounds.
- Equilibrium gap is the sum of both players' unilateral gains against fixed opposing mixes. It is exact only for this matrix. No conclusion about spatial combat, deckbuilding, human enjoyment or real microorganisms follows.

## Next gate
SCI03: a standalone fictional board-game arena with shared command points and positional actions. The live single-unit build is unchanged. Test legal action and state invariants before building policies.
