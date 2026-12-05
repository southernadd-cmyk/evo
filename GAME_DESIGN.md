# EVO — Game design
Version 0.1 design baseline

## Premise
You control a species, represented on screen by an individual organism. Start as bacteria. Across successive eons, survive a living ecosystem, collect evolutionary possibilities and permanently alter the lineage. No predetermined progression to humanity. A run is the history of one species.

## Pillars
- Evolution is a physical change, not just a statistical upgrade.
- The habitat is the battlefield: position, food, terrain and predator intent matter.
- Cards represent possible biological adaptations or actions. Success replenishes the hand.
- Survival is a valid objective; killing everything is not.
- Each run produces a recognisable, different lineage.

## Turn rules (prototype baseline; tune through play)
A turn begins with visible nearby enemy intentions, available energy and the current hand. The player can move within range, play affordable cards in any order, feed when adjacent to suitable food, or end the turn. Movement and basic feeding are always available subject to energy. Cards resolve visibly in the 3D habitat. On end turn, other organisms act in deterministic initiative order, environmental effects resolve and metabolism is paid. Successful defences resolve against actual incoming threats, not simply when the card is selected. Energy refreshes at turn start; the hand does not automatically refill.

Starting prototype: five-card hand, three energy per turn, one free basic move, reusable starter actions and a small selection of mutations. These numbers are hypotheses, not promises. Cards remain in hand between turns. Successful damaging attacks and defences that actually prevent harm grant one draw each, capped initially at two reward draws per turn to avoid self-sustaining loops. Draw from the deck; reshuffle the reusable discard when empty. If no cards remain playable, free movement and feeding remain available; a basic recovery action draws one card at a cost of a turn and energy, without creating currency. Test for starvation and deadlock. Rewards never trigger from friendly targets, dummy attacks or unused defence.

## Card types
Evolution: one use per run. Permanently apply the trait to the species, update appearance and stats, unlock eligible future cards, then remove the card from the deck permanently. Invalid cards cannot be played. Explain requirements on the card and never sell permanently incompatible cards.
Attack: reusable; discard after use. Target range, energy and biological prerequisites determine legality. Successful attacks draw cards, but EVO is earned from consumption, not damage.
Defence: reusable; discard after use. Block, dodge, counter or retreat from genuine threats. Clear preview of what the defence counters. No reward if nothing was defended against.
All cards have stable IDs, cost, effect, targeting, prerequisite tags, animation cue and readable rules text. No procedural text generation.

## Feeding and survival
EVO points are earned once per consumed organism; bacteria count as prey in early stages. Plants and other food sources sustain herbivorous paths; provisionally, consuming plant or microbial biomass grants appropriately scaled EVO, while sunlight provides energy but not EVO. Prevent endless farming of the same food source. Balance non-predatory strategies through access to resources and defensive draw opportunities.
Population represents lineage viability; damage and starvation reduce it, feeding and recovery can restore it up to a cap. Zero population is extinction. Distinguish local creature health from population only if playtesting demonstrates a need; the prototype uses one viability resource.
Biomass limits how much anatomy the body can support. Larger creatures require more energy; armour slows movement; complex nervous systems demand metabolism. Traits need costs or ecological limitations, not universally positive stacking.

## Evolution and anatomy
Traits form a dependency graph, not a linear tech tree. Each trait defines its required and incompatible tags, permanent modifiers, action unlocks and visual attachment rules. Use replaceable upgrades rather than duplicate anatomical structures where appropriate. Examples:
- Cell wall, flagellum, photosynthesis, engulfing, toxin secretion.
- Colonial organisation, multicellularity, specialised tissue, digestive tract, sensory organs.
- Shell, eyes, gills, fins, jaws, venom, claws.
- Lungs, limbs, digits, opposable thumb, wings, complex brain, social behaviour.

A thumb needs appropriate limb and digits. Wings need suitable supporting anatomy. Photosynthesis may coexist with predation if compatible and balanced. Evolution changes both the visible organism and its capabilities immediately. Model shape and locomotion should follow traits. Avoid imposing real-world evolutionary chronology as a requirement; this is speculative evolution, with plausible constraints, not a textbook simulator.

## Habitat and competing organisms
Discrete turn simulation with smooth 3D animation between resolved states. The player controls one organism; AI uses the same terrain, movement and feeding constraints. Prey flee, grazers seek food, predators hunt and competitors avoid danger or defend. Attacks have spatial range. Show hostile intent before commitment; animation never decides the rules.
Each eon generates a seeded habitat with resources, hazards, shelter and multiple species. Later competitors acquire a limited set of traits in response to pressures, using the same definitions as the player. Adaptation is telegraphed and cannot arbitrarily invalidate a successful build.

## Eons
Eon is the game term for levels, not a claim that these are formal geological eons. Proposed sequence:
1. Primordial Soup — bacteria, chemical gradients and nutrients.
2. Complex Life — colonies, multicellular life, oxygen changes.
3. Cambrian Explosion — armour, eyes and predation.
4. Conquest of Land — shoreline and terrestrial niches; aquatic routes remain viable.
5. Age of Giants — size, resource competition and specialist bodies.
6. Age of Dominance — sophisticated predators, flight and social behaviour.
7. Great Freeze — food scarcity and climate pressure.
8. Beyond Evolution — speculative future habitats.

Initial three-eon vertical slice only. Each eon has a finite turn horizon, distinct ecology and a telegraphed environmental test at its end. Survival allows advancement; do not require an arbitrary kill quota. Every eon preserves the species traits, remaining cards, deck upgrades and unspent EVO points. Transition recovery and exact duration to be tuned. End-of-eon challenges are ecological events, not mandatory boss battles.

## Mutation pool
Between eons, spend EVO points to acquire cards from a seeded pool of eligible biological possibilities. Include compatible future traits with achievable prerequisites, clearly labelled. Acquired cards enter the deck, not automatically the anatomy; the player must play evolution cards. Reusable attack/defence cards can be bought, upgraded or removed. A limited choice of offers makes deck-building meaningful. Carry unused EVO forward. Rare in-habitat discoveries may grant cards later; do not add another currency.

## Run outcome
Extinction ends the run. Preserve a fossil record containing the final species, traits, lineage, eon reached, cause of extinction and seed. Finishing the final eon is a successful run. Unlock alternative starting choices and mutation possibilities across runs, not permanent numerical advantages. Save/resume after each fully resolved turn and during mutation selection; no duplicate rewards after reload.

## Initial content target
Three eons, approximately 30 mutations, 15 attacks, 15 defences, 10 competing archetypes, 12 modular structures, three ecological challenges, a complete run of roughly 30–45 minutes. Begin with a much smaller laboratory and one playable eon; expand only after the central loop works. All counts are targets to validate through play.

## Scope exclusions for initial release
No multiplayer, civilisation stage, freeform creature editor, real-time combat, external AI calls, live-service infrastructure or account requirement. Do not sacrifice the core loop for metaprogression or content volume.
