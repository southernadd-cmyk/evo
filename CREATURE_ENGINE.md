# EVO — Procedural creature engine

## Research
- Alex Christo (2022), Procedural Creature Generation and Animation for Games, Bournemouth University: https://nccastaff.bournemouth.ac.uk/jmacey/MastersProject/MSc22/01/ProceduralCreatureGenerationandAnimationforGames.pdf
- Caleb Compton (2022), How The Spore Creature Creator Works, Rempton Games: https://remptongames.com/2022/08/07/how-the-spore-creature-creator-works/

These references motivate deformable body construction, anatomy attachment, automatic rigging and adaptable motion. The following is EVO's proposed architecture, not a reproduction of either system. No third-party research code is incorporated.

## Genome and body
Save a versioned genome: seed, body-plan family, ordered axial control points, cross-section radii, symmetry, material palette, pattern parameters, traits and stable anatomical part IDs. Mutations patch this data; unrelated mutations must not change existing random choices. Reconstruct geometry from the genome on reload.

Start with a continuous swept mesh along a sampled centreline. Use transported frames, bounded elliptical cross-sections, closed ends, coherent winding and normals. Preserve longitudinal and circumferential coordinates for skin patterns and sockets. Rebuild on mutation, not every frame. Initial profiles: coccoid, rod, curved and elongated cells; later colonial, wormlike, aquatic and arthropod-like shapes. Use authored profiles and bounded deformation. Investigate implicit-surface blending only where branching tissue needs continuous joins. No arbitrary overlapping primitives masquerading as a finished body.

Validate finite vertices, positive interior radii, consistent normals, closed ends and bounded curvature. Reject or repair invalid shapes deterministically. Review silhouettes across multiple seeds.

## Anatomy and sockets
Each part has a semantic role, anatomical parent, stable ID, surface coordinates, side, proportions and joint limits. Derive sockets from the surface normal and tangent; sockets follow animated tissue. Define eligible attachment regions, symmetry, scale, clearance, joint chains and material slots. Mutations add, replace, resize or remove parts. Prevent impossible attachments and duplicate structures; use tissue collars or local blending to hide seams where required.

Generate membranes, flagella, cilia, fins, shells, spines and most limbs ourselves. Optional licensed kit components (eyes, claws, antennae, legs, wings) use calibrated pivots and consistent EVO materials. Never replace the whole animal merely because one trait changed. Keep authored profiles, constraints and art direction in control of variation.

## Rigging
Microbes use membrane deformation and flexible curves, not a vertebrate rig. For complex bodies, generate axial joints from the centreline, with normalised neighbouring skin weights and at most four influences per vertex. Flexible appendages use joint chains or curve deformation; rigid structures follow sockets. Rebuild affected anatomy at turn boundaries while retaining stable part identity. Separate visual geometry and rig from gameplay collision and targeting.

## Motion
Actions describe semantic channels and target context, not hard-coded bone names. Feeding organs face prey; locomotor organs propel; defensive structures brace or retract. Select applicable anatomy by role. If a required organ is absent, use an explicitly supported alternative or reject the action in the rules.

Controllers: cell drift, flagellar waves, ciliary propulsion, undulatory swimming, fins/tail propulsion, crawling, grounded walking and flight. Implement only controllers needed at each milestone. Flexible structures have phase-offset motion and secondary follow-through. For later legs, use constrained two-bone IK, planted ground-relative targets during stance and body-plan-specific gait groups. Scale stride and cadence to proportions and speed. Test start, stop, turn and uneven ground. No universal walk animation.

Author readable attack, feed, evade and evolution beats, adapted to anatomy and target position. The simulation determines outcomes; animation communicates them. Use elapsed time, pause properly, and never let decorative idle motion alter gameplay coordinates.

## Surface design
Stable genome-driven palettes, continuous body-coordinate patterns and anatomical material zones. Combine base colour, broad markings and sparse surface detail. Start with analytic or vertex-colour patterns; assess shader patterns later. Avoid random noise, shiny plastic and mismatched imported components. Use the established art direction and review actual gameplay captures.

## Implementation gates
- EVO00C: full-screen primordial scene; continuous cell meshes, controlled variants, coherent materials, flagellum/cilia animation and functional camera; visual review.
- EVO00D: stable sockets, mutation growth, anatomy-aware attack/defence/feeding demos, visible continuity across mutations; review motion and seams.
- EVO03: deterministic genome updates from consumed evolution cards; save/reload reconstructs identical anatomy.
- EVO06: multicellular and aquatic profiles; profile-dependent motion, anatomy dependencies and biome variation.
- EVO08: joint generation, skinning, grounded gait/IK, flight and further body plans; validate representative variants before expanding content.

## Tests and acceptance
Same genome produces the same mesh parameters and socket layout. Unrelated mutations preserve existing anatomy. No non-finite geometry, inverted scale or out-of-bounds attachment. Visual tests compare at least six seeds per supported family and before/after mutations. Motion review includes target contact, no visible limb sliding for grounded gaits, no unintended detachment, and no excessive deformation. Track triangle counts and frame time with a representative population. Never substitute a generated illustration for an actual game screenshot.
