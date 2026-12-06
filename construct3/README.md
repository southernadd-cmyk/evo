# EVO — Construct 3 rebuild (first vertical slice)

The existing R02 tactical rules are imported into native Construct scripts. The game scene uses Sprite and Text objects, four game layers, a letterboxed 1280×720 viewport, a card hand and board targeting, an organism inspector, evolution choices, rewards, deployment and basic movement interpolation. All decorative graphics are rasterized from the existing ALGO/ART marker engine. No HTML UI is embedded. The experimental R03 branch is not included.

## Build

Run the Construct 3 source build workflow. Its EVO-Construct3-source artifact contains EVO-Construct3.c3p, a zipped native folder project. The build script also generates build/construct3/project.c3proj.

## Validation and publishing

Open the C3P in the Construct 3 editor. Preview the first encounter and complete the turn/evolution flow. Verify visual legibility, input, save/resume and transitions. Export Web (HTML5) in Construct, then deploy that actual exported directory to a separate test path before replacing the existing game.

The source packaging and mocked runtime check are not editor or native runtime verification. No Construct editor/export service is available to this workflow. Do not claim the project opens or runs natively until verified. R03 synergies, distinct encounter mechanics, full animation, audio, portrait layout and keyboard navigation are not complete. The current GitHub Pages game is unchanged. Construct saves are isolated from the earlier prototype.

References:
- https://www.construct.net/en/tutorials/constructs-project-format-3275
- https://www.construct.net/en/make-games/manuals/construct-3/scripting/scripting-reference/iruntime
- https://www.construct.net/en/make-games/manuals/construct-3/overview/publishing-projects
