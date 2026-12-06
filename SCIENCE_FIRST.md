# EVO — Science-first design charter
Status: proposed research programme; not a validated game design.
Scope: fictional microbial-army tactical roguelite, with an anatomically inspired body-map setting. Scientific morphology and artistic assets are separate from abstract combat rules. No real pathogen engineering, infection-route modelling, clinical parameters or real-world disease optimisation. All tactical unit roles, maps, payoffs and status effects are fictional.

## Decision gate
Every mechanic requires an ID, cited foundation, explicit assumptions, design hypothesis, formal rule, cost/trade-off, expected player experience, metric, experiment protocol, acceptance criterion, known limitations and revision history. A citation is not validation. Distinguish mathematical results, empirical evidence, design analogies and hypotheses. Record negative results. Do not label proposed values as scientific measurements.

## Research register
- R01 Nash (1950), Equilibrium Points in N-Person Games, https://doi.org/10.1073/pnas.36.1.48 ; equilibrium and best-response analysis. Supplement: https://www.cs.cornell.edu/~rafael/networks-html/chapter1.html
- R02 Evolutionary game theory, https://plato.stanford.edu/entries/game-evolutionary/ ; strategy frequencies, stability; not all games possess an evolutionarily stable strategy.
- R03 Colonel Blotto resource allocation, https://ueaeprints.uea.ac.uk/id/eprint/37021/ ; abstract territory allocation, not an anatomical transmission model.
- R04 Kerr et al. (2002), Local dispersal promotes biodiversity in a real-life game of rock-paper-scissors, https://www.nature.com/articles/nature00823 ; inspiration for abstract non-transitive competition; no transfer of experimental biological parameters.
- R05 Ryan, Rigby and Przybylski (2006), The motivational pull of video games, https://doi.org/10.1007/s11031-006-9051-8 ; autonomy and competence.
- R06 Deterding et al. (2022), Mastering uncertainty, https://doi.org/10.3389/fpsyg.2022.924953 ; account of learning and enjoyment, not a universal law.
- R07 Mega Crit (2019), Slay the Spire: Metrics Driven Design and Balance, https://www.gdcvault.com/play/1025731 ; practitioner evidence for iteration.
- R08 Hunicke, LeBlanc and Zubek (2004), MDA, https://aaai.org/papers/ws04-04-001-mda-a-formal-approach-to-game-design-and-game-research/ ; mechanics -> dynamics -> desired experience.
- R09 Auer et al. (2002), Finite-time analysis of the multiarmed bandit problem, https://doi.org/10.1023/A:1013689704352 ; exploration/exploitation under stated assumptions.
- R10 Shapley value, https://www.cambridge.org/core/books/abs/course-on-cooperative-game-theory/shapley-value/99FDBFF72736A7E4B23CB816A4A468C3 ; marginal contribution of coalition members, use sampled estimates for fictional troop combinations.
- R11 Sweller (1988), Cognitive load during problem solving, https://doi.org/10.1207/s15516709cog1202_4 ; guided examples and transfer.
- R12 Fitts (1954), information capacity of the human motor system, https://doi.org/10.1037/h0055392 ; targeting size and distance.
- R13 Policy Space Response Oracles survey (2024), https://ijcai.org/proceedings/2024/880 ; empirical games and restricted policy sets.
- R14 Sutton and Barto (2018), Reinforcement Learning: An Introduction, https://incompleteideas.net/book/the-book-2nd.html ; sequential decision and value functions.

## System register
| ID | System | Foundation | Hypothesis / test |
|---|---|---|---|
| S01 | Army composition | R01 R02 R04 | Multiple cost-equivalent rosters have distinct strengths; paired-seed tournament and best responses. |
| S02 | Shared action budget | R01 R14 | Finite actions create meaningful allocation decisions; measure actions, opportunity costs and regret. |
| S03 | Unit synergy | R10 | Useful combinations outperform their independent contributions without one mandatory combination; sampled coalition ablations. |
| S04 | Position | R04 + graph theory | Terrain and adjacency alter outcomes; compare matched boards and rotated layouts. |
| S05 | Cards and draw | combinatorics R14 | Deck size, draw rules, costs and state-dependent utility matter; measure dead hands, action availability, conditional win rates. |
| S06 | Upgrade selection | R09 R14 | Specialisation has real opportunity costs; compare alternatives on paired seeds; never assume an upgrade is always beneficial. |
| S07 | Campaign allocation | R03 | Limited troops across fictional sectors create strategic commitments; compare concentrated, dispersed and balanced policies. |
| S08 | Opposing AI | R01 R13 R14 | Different bounded policies challenge different rosters; policy tournament and held-out best-response tests. No omniscient opponent. |
| S09 | Feedback and uncertainty | R05 R06 | Telegraph tactical intentions, show consequences and leave uncertain future choices; observe player comprehension. |
| S10 | Tutorial | R11 R05 | Teach a mechanic with demonstration, guided practice and independent transfer; record completion and misunderstanding. |
| S11 | Input | R12 | Larger and nearer targets reduce selection burden; measure wrong clicks, task time, touch and keyboard access. |
| S12 | Experience | R08 R05 R06 R07 | Human playtest reports autonomy, competence, curiosity and fairness; no engagement-maximising dark patterns. |
| S13 | Presentation | scientific image provenance | Each asset manifest lists accession, licence, source measurement vs reconstruction, simplification and art direction. Do not equate attractive visuals with gameplay validation. |

## First formal experiment: abstract three-class tactical balance
Let S, H, X represent swarm, heavy and specialist (not biological species). Rows and columns are opposing archetypes. Illustrative zero-sum payoff:
```
       S   H   X
 S     0  +2  -2
 H    -2   0  +2
 X    +2  -2   0
```
The symmetric mixed equilibrium is (1/3,1/3,1/3) in this toy game. An opposing pure policy's expected payoff is the row dot product with the roster distribution. This does not establish balance for a spatial deckbuilder. Use it as a unit-testable reference model.
Build an abstract deterministic tactical arena with three classes, limited shared command points, discrete positioning and explicit actions. Parameters are fictional. Keep rules separate from rendering and log all state transitions. No actual biological infection model.

## Empirical balance lab
- Register seeds and scenario definitions; fixed tuning set and untouched holdout set.
- Start with random legal, greedy, defensive, mobility, mixed and short-horizon search policies. Use equal budgets and side swaps where symmetry permits.
- Estimate encounter win probabilities, objective completion, loss cost, turns, dead hands, unused energy, action variety, and best-response gain.
- Separate observed policy performance from optimal play. Approximate exploitability against a finite policy pool is a lower-bound diagnostic, not a proof of equilibrium.
- Report paired differences and uncertainty intervals. Estimate card contribution by paired ablations and sampled coalition contributions, not raw win rates alone.
- Provisional gates: no illegal actions or invariant violations; reproducible seed results; at least three viable policies in designed scenarios; no universally dominant cost-equivalent roster in tested pool; no forced dead-hand state in tutorial; explain each exception. Numeric tuning thresholds must be registered before comparing alternatives, justified by human playtests and revised transparently.
- Human tests: observe initial objective comprehension, independent tutorial transfer, perceived agency, fairness, error recovery, strategic variety and voluntary desire to replay. Do not use time spent as the sole measure of success.

## Implementation sequence
SCI01 Charter + evidence register (this document).
SCI02 Pure abstract tactical model and seed runner; exact checks against toy matrix.
SCI03 Three-class arena, shared action economy, legal actions, deterministic resolution.
SCI04 Policy tournaments, best-response search, holdout analysis and balance report.
SCI05 Card economy and synergy experiments.
SCI06 Abstract campaign resource allocation and persistent upgrades.
SCI07 Scientific asset provenance and microscopy visual lab (separate from rules).
SCI08 First playable tutorial and formative human tests.
SCI09 Iterate based on evidence; expand roster only after core gates.
Current single-organism build remains intact pending a separately approved replacement. No empirical balance results yet.
