# SCI05 — Deck economy and inheritance experiment
Status: provisional fictional tactical design, not a real biological model. References SCIENCE_FIRST.md S02/S03/S05/S06/S08; combinatorics, opportunity cost, sequential decision-making and factorial comparisons.

## Prior evidence
SCI04b Actions run 47604054701 completed 4,608 games. Under the frozen evolved policy, the unmodified mixed roster scored 89.06% against mobile, 88.28% against durable and 90.63% against ranged. Evolved versus default scored 25% on ranged and 34.38% on power. This is a limited policy panel, not universal balance. No mutation values are retuned in this milestone.

## Rules
Both sides share the same four-CP arena limit. Each action requires a matching card; a card is spent once. Reserve is flexible but costs 2 CP. Class-specific orders trade flexibility for unit restrictions. Five cards drawn at turn start; unused cards discarded on pass; discard reshuffled deterministically when exhausted. Pass is always legal. The original arena remains a control.
Starter: 3 March, 3 Strike, 2 Guard, 2 Reserve. Drafts offer two eligible fictional specialisation cards and one tactical order, or skip. Choose one per victory, attach mutation to an unmodified compatible troop (max 2 per army) or add order to deck. Mutations and deck additions persist through three battles in this run; troops reset to their new max HP. Loss or draw ends the run. No cross-session persistence, recruitment or campaign routing yet.
Card AI uses the existing frozen fuzzy rules filtered through legal card actions, with a provisional extra-cost/flexibility penalty. It is not genetically retrained for card play yet. Opponents in campaign have the same starting deck but no inherited mutations.

## Quantitative experiment
For n cards, k compatible with a given order/class, h draws without replacement, P(at least one) = 1 - C(n-k,h)/C(n,h). This describes opening availability, not whether the board permits an order or sufficient CP remains. Actual dead-turn frequency measured separately.
Pre-register factorial comparison: control, one Stride specialisation, one added Formation card, both. Same frozen card policy and unmodified starting-deck opponent in each case, seeds 3001/3011/3019/3023, two layouts, both sides and both initiative assignments. 128 games. Report score, initial dead-turn frequency, mean rounds and difference-in-differences interaction (combined - mutation - card + control). Interaction is descriptive, not a causal biological claim or proof of synergy; small dependent paired blocks, no significance claim. Deck addition changes deck length as well as available card types. No parameter changes based on this evaluation; later tuning needs separate seeds and comparisons.
Acceptance: legal orders, exact conservation, budget and inheritance invariants, deterministic replays, probability unit tests. Human playtests needed for actual enjoyment and clarity. Temporary artwork only.
Run: node science/run-deck.mjs
Play: /science/deck.html
