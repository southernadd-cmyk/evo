# EVO — Reboot design (R01)

Supersedes the original sandbox design. The previous implementation is preserved on archive/original-3d-prototype. The concept, art standards and anatomy research survive; the old rules do not.

## Experience
Create an organism that can solve ecological problems in ways that were previously impossible. The player should understand why a decision worked, see the consequences of evolving, and want to try a different lineage. No grinding, daily obligations or artificial retention mechanics.

## Research basis
- Ryan, Rigby & Przybylski (2006), The Motivational Pull of Video Games: autonomy, competence and intuitive control. https://selfdeterminationtheory.org/SDT/documents/2006_RyanRigbyPrzybylski_MandE.pdf
- Deterding et al. (2022), Mastering Uncertainty, https://doi.org/10.3389/fpsyg.2022.924953 : enjoyment of resolving uncertainty and improving expectations.
- Hunicke, LeBlanc & Zubek (2004), MDA: design desired dynamics and experience, not just mechanics. https://aaai.org/papers/ws04-04-001-mda-a-formal-approach-to-game-design-and-game-research/
- Design references: Slay the Spire (deck synergy and route choices), Into the Breach (telegraphed tactical consequences), Evolution (shared ecological resources), Spore (ownership and creature expression). These are design hypotheses, not evidence this specific game is fun.

## Three loops
Turn: inspect enemy intent and resources, choose movement/cards, resolve deterministic actions.
Encounter: gather biomass, reach a viable breeding site and reproduce. Survival alone is insufficient. Threats and finite resources impose pressure.
Run: choose habitats, acquire and play mutations, inherit anatomy and deck, reproduce through ecological challenges, reach the next eon.

## R02 vertical slice
One eon, three encounters: origin, choice of two habitats, final oxygenated habitat. Three successful reproductions win this prototype. Not a complete geological campaign. Grid-based 9 x 7 board, three energy, one free adjacent move per turn, additional movement through cards. Manhattan distance. Every encounter has a finite resource distribution, sunlight, shelter, nutrients, prey and predators. Click an adjacent nutrient to consume for one energy. Attack and defence cards are reusable; mutations are consumed permanently. Successful direct attacks and defences against genuine threats replenish one card, capped twice per turn. Rest costs one energy and draws one. No passive full-hand refresh. At reproduction, recover a small amount of health, reset biomass, refill hand to five from existing deck/discard; keep traits, deck and EVO.

Every predator has visible intended target and action, whether player or prey. Enemies resolve their announced action in stable order; displacement can cancel an attack. Prey flee threats. The first encounter deliberately offers accessible forage and a reachable breeding site. Further routes differ in sunlight, nutrients and predator density. The final encounter demands more biomass and exposes unprotected cells to oxygen damage. A turn limit prevents stalling; show remaining turns and cause of extinction. No mandatory kill quota.

## Evolution
Buy a mutation for 3 EVO from a selection of up to three eligible cards; gain EVO by consuming prey or nutrient biomass or harvesting light with appropriate anatomy. An acquired mutation enters the hand if there is room, otherwise the top of the deck. It must be played. One-time card becomes anatomy; unlock a reusable action immediately into the draw pile. Show changed shape, capabilities and prerequisites. Three initial routes:
- Motile hunter: flagellum opens burst swim and tail lash; faster access to prey and escape.
- Defensive survivor: spines and membrane allow retaliation and shelter-based survival.
- Solar forager: photosynthesis unlocks bask in illuminated cells; adhesion helps exploit shelter.
After two adaptations, colony is eligible: visibly different multi-cell form, opens division action. Avoid universal stat increases; use environment-dependent actions, costs and interactions.

## R02 playtest gates
New player can identify objective, available actions and an incoming threat within one minute. First reproduction is reachable through nonlethal feeding and through hunting. Mutations unlock actions, not just modifiers. A seeded run has a clear end, at least one meaningful route choice, persistent evolution, a cause of failure and restart. Test a complete run for each archetype before increasing content; ask players to explain the trade-offs and whether they would try a different build. Balance and enjoyment are not proven by automated tests. Record local observations, not tracking or engagement optimisation.

## Scope
Prototype uses a 2D tactical board with original procedural vector organisms; no 3D polish until mechanics pass playtesting. Later return to the continuous 3D anatomy engine and cohesive art direction, not the previous sandbox. No accounts, external AI, monetisation or external dependencies. Treat all numeric costs and encounter limits as testable hypotheses.
