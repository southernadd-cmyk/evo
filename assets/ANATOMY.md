# EVO anatomy pipeline

## Procedural first

Generate creatures from seeded biological parameters, not a catalogue of complete animals. The animal kit is a reference and optional source of individual mesh parts, not the basis of every species.

| Structure | Approach |
| --- | --- |
| Bacteria, membranes, flagella, cilia | Original procedural meshes and curves |
| Colonies, segmented bodies, soft tissue | Parametric body shapes, repeatable segments and deformation |
| Fins, tails, shells, spines, jaws, digits | Original geometry by default; kit parts as reference or selective reusable modules |
| Eyes, antennae, claws, insect legs and wings | Candidate extracted kit meshes, restyled or replaced as needed |
| Terrain, vegetation, rocks, nutrients and hazards | Seeded procedural scene assets |
| Locomotion | Procedural articulation and deformation; no dependence on kit animations |

A species genome stores body plan, proportions, segmentation, materials, trait IDs and seed. Stable sockets are attached to the body surface or anatomical parent with a position, outward normal and tangent. Traits add, replace, resize or remove structures via those sockets. Mirror paired anatomy with correct orientation and winding. Use procedural movement for flexible parts and articulated joints for rigid parts. Keep simulation independent of visual dimensions, but scale target bounds to the body plan. Save the seed and traits rather than a generated mesh. Reconstruct the same species on reload.

Shape language is deliberate: variations come from bounded, biome-aware parameters, not arbitrary random shapes or clashing materials. Every mutation should remain recognisable after changes in species size and body plan. Hand-tune representative species and review the results before increasing the variation range.

## Source audit
Animal_Kit_1.0 (CC0), by britdawgmasterfunk:
https://sketchfab.com/3d-models/animal-kit-10-cc0-ef03a5b686cc46189218b52cd63ade18

Uploaded ZIP contains scene.gltf, scene.bin and license.txt. The glTF has 126 nodes, 73 meshes and two materials, no rig or animation. Large complete animals are unnecessarily dense for the initial laboratory. Individual parts include eye meshes, claws, antennae, segmented toes, insect legs and wings. Names on the mesh objects themselves are generic; meaningful names are mainly on their parents.

The title says CC0 but the downloaded license.txt explicitly says CC BY 4.0. Use the more restrictive supplied licence and attribute the author. Do not present the source as public-domain material. If licence status is later clarified, record the evidence here.

Required credit (adapted assets must also indicate changes):
This work is based on "Animal_Kit_1.0 (CC0)" (https://sketchfab.com/3d-models/animal-kit-10-cc0-ef03a5b686cc46189218b52cd63ade18) by britdawgmasterfunk (https://sketchfab.com/britdawgmasterfunk) licensed under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). EVO adaptations isolate local meshes, normalise scale and replace materials.

## Reproducible preparation
From the repository root, with the original downloaded ZIP available locally:
```sh
python tools/prepare_anatomy.py animal_kit_1.0_cc0.zip assets/models/kit
```
No external Python dependencies. The tool checks expected node identities, reads the source local-space positions and normals, normalises each part to unit maximum extent, strips unused UVs and uses 16-bit indices and a neutral material. Exports standard standalone GLB files with a manifest and original licence. It does not bake the source display scene's placement or orientation, reduce triangle counts, or invent a joint rig.

Tested against the supplied ZIP. All five outputs were independently loaded as glTF scenes and face counts checked:

| Module | Source mesh | Triangles | Bytes |
| --- | ---: | ---: | ---: |
| eye | 3 | 1,024 | 21,148 |
| claws | 14 | 396 | 11,340 |
| antenna | 63 | 992 | 18,952 |
| leg | 65 | 1,760 | 32,892 |
| wing | 71 | 2,144 | 39,644 |
| Total | | 6,316 | 123,976 |

These are candidate meshes, not approved production anatomy. Eye origin is centred; appendages retain the source local origin. Socket placement, orientation, handedness, seam treatment, articulation and visual quality must be reviewed in the 3D lab. The antenna/claws may need further separation; inspect before use. Geometry is small enough to test without destructive decimation.

The source archive and extracted binary files are not committed in this PR. The extractor reproduces them locally. The primordial lab must work without any imported models; later selected runtime meshes can be added with their manifest and credits once inspected.
