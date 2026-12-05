# EVO — Development roadmap

Work in small, reviewable PRs after the documentation baseline. Each milestone has an observable deliverable. Do not expand scope before the current prototype is playable.

| ID | Work | Acceptance |
| --- | --- | --- |
| EVO00A | Establish design documents | README, mechanics, visual direction and this roadmap committed |
| EVO00B | Asset audit and preparation | Inventory archive, inspect licence, prepare representative optimised GLB parts and manifest; no unlicensed imports |
| EVO00C | 3D visual laboratory | Full-screen primordial diorama, camera, original bacterium, prey, predator, coherent materials and one card-hand composition; inspect actual screenshots |
| EVO00D | Modular anatomy and animation | Attach and replace structures, locomotion appropriate to anatomy, visible mutation, feeding and attack/defence demonstrations; review in motion |
| EVO01 | Deterministic ecosystem engine | Seeded terrain, movement, AI intent, turn resolution, viability, metabolism and feeding |
| EVO02 | Deck and tactical actions | Card lifecycle, targets, costs, successful attack/defence reward draws, no automatic full refill or deadlocks |
| EVO03 | Permanent evolution | Consume mutation cards, apply prerequisites and tradeoffs, unlock actions, physically update creature, preserve traits |
| EVO04 | First playable eon | Complete primordial run, balanced choices, ecological end challenge, success/extinction, save and resume |
| EVO05 | Mutation pool | EVO acquisition on consumption, purchase cards, carry points and deck between levels |
| EVO06 | Three-eon vertical slice | Complex Life and Cambrian; transitions preserve organism, abilities and resources; distinct visual and ecological identities |
| EVO07 | Adaptive AI | Opponents acquire understandable, seeded counter-adaptations; no arbitrary power spikes |
| EVO08 | Expand creature paths | Aquatic/land/flight support, anatomy prerequisites, meaningful divergent builds |
| EVO09 | Eons and environmental challenges | Remaining habitats, hazards and completion conditions |
| EVO10 | Fossil record | Persistent lineage, extinction cause, model preview, new starting choices and unlock pool |
| EVO11 | Presentation and accessibility | Sound, title screen, onboarding, input, responsive game compositions, reduced motion and readable contrast |
| EVO12 | Balance and release QA | Full seeded run simulations, manual playtests, visual consistency, performance, reliable saves and browser deployment |

## Engineering baseline
Browser delivery with JavaScript modules, Three.js, Canvas/WebGL and a lightweight bespoke HTML HUD. Pin dependencies and self-host runtime assets when practicable. Use a small development build tool only if it simplifies reproducible builds and deployment; no framework-driven UI requirement. Static deployment to GitHub Pages. No backend or external AI service for core gameplay.

Keep simulation deterministic and independent from rendering; presentation interpolates resolved states. Explicit state transitions for planning, resolving, mutation pool, eon transition and extinction. Store cards, traits, species archetypes, habitat definitions and events as versioned data with stable IDs. Seeded RNG and versioned save schema. Separate creature assembly, animations, camera, input, sound and UI from rules. Suggested directory layout: src/core, src/data, src/render, src/ui, assets/models, assets/audio, tests and labs. No implementation files yet.

## QA approach
Use targeted automated tests for card consumption, reusable discard/reshuffle, reward conditions, trait prerequisites, feeding rewards, deterministic turns, transition persistence, save/resume and extinction. Avoid long redundant test workflows. Review actual gameplay on desktop and smaller/touch screens. Measure frame performance and asset size with a realistic ecosystem. Initial performance goal: smooth 60fps where practicable, usable 30fps on modest hardware; tune based on measurement.

Visual acceptance is governed by ART_DIRECTION.md. A technically working feature is not finished if its presentation is illegible, generic or disconnected from the organism. Capture actual screenshots and short motion samples for visual milestones; do not substitute generated art. Review the first visual laboratory before building the rest of the presentation.

## Immediate next milestone
EVO00B. Inspect the supplied animal kit, clarify its licence, inventory the meshes and choose a small representative set of parts. Then create the primordial 3D visual laboratory before developing the complete game.

## Decisions still provisional
Camera angle and control scheme, exact turn/card balance, whether plant feeding earns EVO at the same rate as prey, final palette and typography, population vs individual health representation, eon lengths, runtime asset budgets, release title and sound style. Validate these in prototypes. Do not treat speculative content counts as release commitments.
