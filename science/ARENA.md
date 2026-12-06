# SCI03 — Territory trial v0.1

Status: provisional fictional tactical rules; not experimentally balanced. No medical or infection model.
References: SCIENCE_FIRST.md S01/S02/S04/S08; SCI02 reference matrix.

| Mechanic | Hypothesis | Formal rule and opportunity cost | Measure in SCI04 |
|---|---|---|---|
| S01a Class interaction | Counters make composition matter | S/H/X cyclic modifier +1/0/-1 to base 2 damage; each roster has 3 slots | Side-swapped policy/roster matchups |
| S01b Role asymmetry | Mobility, reach and durability create distinct uses | S 5HP move2 range1; H 7HP move1 range1; X 4HP move1 range2 | Marginal value, matchup reversals, zone occupation |
| S02a Command allocation | Shared scarcity creates trade-offs | 4 CP per turn; move/strike/guard cost 1; one move and one strike OR guard per unit | Unused CP, actions, pass frequency |
| S04a Position | Territory matters independently of damage | Three central zones; unit within Manhattan distance 1 contributes one vote; ties score nothing | Control per round, contested zones |
| S04b Defense | Protection competes with offense | Guard absorbs up to 2 damage until next own turn; consumes action | Damage prevented vs forgone strikes |
| S04c Terrain | Obstacles create alternate movement choices | BFS through unoccupied legal cells; no teleporting; range is Manhattan, no line of sight at this stage | Movement availability, routes |
| S08a Opponent | Limited legal choices allow reproducible tests | Greedy objective/attack policy with seeded tie-breaks; no optimality claim | Compare to other policies in SCI04 |
| S09a Outcome | A readable goal reduces ambiguity | Score each completed round; first to >=7, higher score wins; equal scores draw. Elimination immediate; round 12 limit | Completion time, win reason, player comprehension |

All values are game design hypotheses, not scientific measurements or validated optimal settings. Equal roster slots are a first cost proxy; effective costs and actual role balance are unknown. Fixed initiative and final scoring may create an advantage: compare both initiative assignments in SCI04. Seeded rocks are 180-degree symmetric, not fully mirror-symmetric; side and roster order effects must be tested. Existing test seeds are tuning seeds. Holdout remains untouched.

## Run
- node --test tests/science-arena.test.mjs
- Browser: serve repository root via HTTP, visit /science/arena.html.
- Pure engine: science/arena.mjs; UI uses the same apply/legalActions functions as simulation.
- Full action history and per-side move/strike/guard/spend/unused counters are retained.
- Tests require repeatability, legal action enforcement, termination and occupancy/HP/budget invariants. No win-rate claims yet.

## Limitations
Standalone research arena, not the final art, campaign, cards, tutorial or scientific asset pipeline. No real biological data used in this milestone. No source papers establish these particular numeric parameters. Human playtesting and SCI04 empirical policy comparisons remain required.
