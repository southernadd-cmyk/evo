# R02 — Evolution every round and responsive game layout

After both sides act and territory is scored, every non-final round pauses for one evolution choice before the next player turn. Each surviving piece has two exclusive paths with two ranks, or recovery (up to two HP) when wounded. No forced mutation; skipping is permitted. Player choices carry across battles and offspring inherit the selected trait. The opponent chooses one evolution each round using a provisional deterministic heuristic; opposing troops are new in each stage. Evolution changes the existing fictional game rules, not actual biological mechanisms.

Swarm chooses longer movement or territory weight; Heavy chooses wider ally protection or stronger guard; Specialist chooses additional guard piercing or attack reach. The current path is displayed in the selected unit, reference and deployment UI. This is an initial mechanic, not proof of interesting balance. More radical card combinations and mechanics remain R03/R04.

The layout fits the board to remaining desktop viewport space, with cards and actions below, independent scrolling for inspector/log and expandable references. Smaller screens use a board-first layout. Choice dialogs keep the evolution and victory decisions separate from the board. Browser checks measure board aspect ratio, horizontal overflow and visibility of the hand and buttons at 1280×720, 1024×600 and 390×844, and exercise the evolution dialog. Actual aesthetics and interaction on user hardware remain to be reviewed.

Save key changes to evo-lineage-r02; older saves are not deleted, but fresh runs are required. Existing research labs remain separate. New evolution choices and pending dialogs are saved; RNG restoration ignores deterministic evolution events.
