# SCI04b — Mutation-constrained strategy experiment
Scope: fictional board-game specialisations only. No biological or clinical parameterisation. The names and numerical rules are invented gameplay abstractions, not biological traits.
Research foundation: SCIENCE_FIRST.md S01, S02, S04, S06, S08; opportunity cost, constrained optimisation, non-transitive games and empirical game-theoretic analysis.

## Rules registered before evaluation
Each of three troops may carry at most one specialisation. An army has two points, each specialisation costs one; unmodified is permitted. A mutation changes actual legal actions or resolution via profile(), including in fuzzy AI. No permanent progression or draft card economy yet.
- Stride: +1 movement, -2 HP.
- Bastion: +2 HP, -1 base attack (damage still minimum 1).
- Reach: +1 range, -2 HP.
- Surge: +1 base attack, -2 HP.
- Anchor: +2 guard, -1 range; only specialist may equip (ensures a real range penalty).
- Relay: twice the normal contribution to local territory control, -2 HP.
Every value is a provisional hypothesis; no paper establishes these values or guarantees balance.

## Experiment protocol
Freeze SCI04a champion exactly as logged in run 47603505602. Prior pilot: default 80/96 wins, champion 85/96; same weights won every generation, so superiority of genetic search over initial random sampling is not established.
New evaluation seeds: 2003,2011,2017,2027. Four abstract layouts: original, open, channels, islands. Each condition tests both sides and both initiative assignments (4 games per seed/layout). Seven tactical policies; eight registered builds (including unmodified control and seven specialisation builds). Policy comparison holds mobile build fixed, build comparison holds evolved policy fixed, and generalisation comparison tests evolved against default on each identical build. 72 conditions x 64 games = 4608 games. Results are descriptive; trials share seeds and should not be treated as independent human observations. Limited finite policy/build panel, fixed layouts and small seed set: no universal dominance or optimality claims. Do not tune using these results and reuse them as validation. Register a fresh holdout before the next tuning stage.
Metrics: win/draw/loss and mean rounds, initiative split, territory vs elimination wins, command use, by-layout and by-seed data. Restricted empirical matrices are diagnostics, not equilibrium proofs. The CLI reports selected summaries; paired() retains the detailed breakdowns.
Acceptance: all mutation effects covered by engine tests, deterministic paired evaluation, invariant checks and exact accounting. No target win rate asserted. Examine results before tuning any parameter.
Run: node science/run-tournament.mjs
Play: /science/arena.html ; select loadout and terrain, then restart. UI intentionally remains a research lab; opponent has a fixed two-point loadout and uses baseline policy pending broader validation.
