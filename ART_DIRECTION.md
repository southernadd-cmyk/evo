# EVO — Art and interface direction
Version 0.1 — binding visual brief

## Identity
A natural-history strategy game with the atmosphere of an alien ecosystem. Imagine a miniature living diorama viewed through an imaginary naturalist's lens. The world is tangible, strange and beautiful, not a science dashboard. It should look designed as a game first, even when launched in a browser.

Stylised 3D, sculptural silhouettes, a restrained painterly palette, believable biological structures, strong environmental lighting and characterful movement. The art may be economical, but it must never look like a collection of unrelated placeholders. Spore is a reference for the joy of visible evolution, not a visual template to copy.

## Composition and camera
Full-bleed world, no website masthead, footer, page scrolling or boxed game viewport. Use a slightly tilted orthographic camera as the starting experiment; orbit and zoom within constrained ranges so terrain and targeting remain readable. The player's organism is the visual anchor, not always exactly centred. Compose asymmetrically: world dominates, secondary HUD occupies the periphery, hand overlaps the lower foreground. A roughly 62:38 compositional division may help establish hierarchy but never force it where legibility suffers.
Environmental depth, foreground occlusion used sparingly, shadows, movement and distinct landmarks establish scale. Track creature movement smoothly without excessive camera shake. Keep actionable objects visible and readable. Camera and screen transitions establish continuity between eons.

## Materials and art
Low-to-medium-poly forms with deliberate shape language and controlled surface shading. Use soft matte surfaces, selective sheen on wet organisms and believable contact shadows. Avoid uniformly shiny plastic, procedural noise everywhere, photoreal texture clutter and indiscriminate bloom.
Each biome has a limited palette: primordial dark teal/olive, complex life ochre and muted violet, Cambrian mineral blue and warm coral. Danger and player selection are distinguishable by shape and movement as well as colour. These palettes are starting art direction, not fixed hex codes.
Use variation in silhouette, size, symmetry, patterns and behaviour. Give each creature a visual focal point and characteristic locomotion. Microbes should drift, pulse, undulate or propel themselves; animal limbs must articulate, not slide over terrain. The ecosystem should still feel alive when the player is deciding.

## Creature kit and asset pipeline
Candidate source: https://sketchfab.com/3d-models/animal-kit-10-cc0-ef03a5b686cc46189218b52cd63ade18
Inspect the supplied archive and author/license metadata before importing. Resolve any conflict between the title and the actual licence; keep attribution and a source manifest. Do not commit the raw archive or assume it is ready for real-time use.
Extract useful geometry, reduce complexity, standardise scale, orientation, pivots, materials and attachment sockets. Export runtime GLB modules. Use the kit selectively, and remodel or reject parts that clash with the direction. No arbitrary mismatched heads and limbs: attachment rules, anatomy and consistent shading must unify them. Microbes and early forms are purpose-built procedural geometry. Later anatomy uses modular meshes and procedural articulation.
A mutation visibly grows, unfolds, divides or reforms the appropriate structure before the creature resumes motion. No generic particle burst as a substitute for anatomy. A final creature should look like one designed organism, not a pile of stock models.

## Interface
The HUD should feel like game equipment: compact, stable, readable, minimal. Use restrained framing and a bespoke icon set. Prioritise the viability indicator, energy, EVO, turn progress, hand and end turn. Move trait details and history to contextual overlays or a species view. No persistent dashboard of metrics.
The deck is a physical-feeling hand of illustrated cards with clear names, costs, targets and effects. Use a coherent custom card frame, line-art or model-derived anatomical illustration, subtle category marks, restrained typography and limited colour. Hover lifts a card, selecting it previews legal targets and confirms effect; the creature acts in the world. Cards should not resemble responsive product tiles. Avoid overlapping text; controller/keyboard navigation must not depend on hover.
A restrained title wordmark, one display face and one readable interface face; no random font mixing. Choose type after visual tests and verify licensing. Sound design reinforces tactile card motion, movement, feeding and evolution. Music should be ambient and atmospheric, not generic epic trailer music.
Mutation pool is a change of game scene, presenting a handful of cards alongside the rotatable current organism. Fossil record is a curated natural history specimen display, not an admin table. Menus are game menus; settings remain conventional where it helps usability.

## Reject generic generated-looking design
Do not use SaaS styling, responsive marketing sections, generic rounded-card grids, pill labels everywhere, gratuitous glassmorphism, neon blue/purple gradients, rainbow status colours, emoji iconography, oversized hero slogans, meaningless charts, gratuitous badges, stock dashboard templates, inconsistent AI-generated creature portraits, ornamental gibberish or generic motivational copy. Gradients and rounded shapes are not prohibited when deliberately used in the environment or a physical card design; reject generic combinations and purposeless decoration.
Do not create a collection of UI components first and place a small game inside it. Start from a composition of the actual scene and build only the controls needed by play. Art assets must have consistent proportions, materials and lighting. Every icon has meaning; every animation communicates an action or the world state. Prefer designed negative space and intentional asymmetry to filling empty areas with panels.

## Definition of done for art
- A screenshot without browser chrome reads as a standalone game, not a website.
- The first screen shows a living world, a creature and an immediately understandable action.
- Silhouettes distinguish predator, prey, and player without relying entirely on UI labels.
- Playing a mutation visibly changes anatomy; attacks and defences visibly connect with their targets.
- UI remains readable at 1280x720 and 1920x1080; smaller layouts are composed deliberately, not blindly stacked. Test portrait/touch separately rather than compromising the primary landscape view.
- No unintended page scroll, clipping, text overflow or reliance on browser chrome. Keyboard and touch input work; reduced motion and readable contrast are supported.
- Inspect actual gameplay screenshots and a short motion capture before approving a presentation milestone. Never use generated concept art to represent implemented gameplay. Compare successive scenes for consistency.
- Maintain an asset provenance and licence manifest; no claim of handmade or non-AI production without evidence.

## First art milestone
A standalone 3D laboratory with one beautifully presented primordial habitat, one controllable bacterium, recognisable prey and predator, a few demonstrable anatomy changes, one complete card-hand treatment and a functioning camera. Evaluate this as a game screenshot and in motion before scaling the rest of the UI or producing dozens of cards. The visual system is not approved merely because the mechanics work.
