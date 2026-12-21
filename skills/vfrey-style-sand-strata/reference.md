# Sand Strata: reference

Idea credit: LumReels style 030 (MIT)

The idea taken from it is only the premise: an oddly satisfying video of a knife slicing a layered block of kinetic sand into slices that fall and crumble. The three.js scene, the strata painter, the knife, the physics table, the stamps, the schedule, the sound and the story form are original to vfrey.

Showcase film: `sand-strata.mp4` ("Slice a cliff, read its time", 38.6 s). Facts used, re-checked on 2026-12-14: Nicolaus Steno's law of superposition, in De Solido Intra Solidum Naturaliter Contento Dissertationis Prodromus (1669) (Britannica "law of superposition"); the Grand Canyon walls show nearly 40 identified rock layers, most of them sedimentary (NPS "Geologic Formations"); it is 6,000 feet (1,829 m) deep at its deepest point (NPS "Nature"); the Kaibab Formation, the top layer, is 270 million years old and the oldest dated rock, the Elves Chasm pluton, 1,840 million years (NPS "Numeric Ages of Grand Canyon Rocks"); the canyon was carved in the last five or six million years (NPS FAQ and "Geology"). The nine sand bands are a model, not the nine real formations.

Made with `vfrey tick`, `kokoro:af_heart`, lineGap 0.8, one three.js scene (`scene-starter.js` bundled by esbuild), cues from `make-cues.js`, the sound from `make-bed.py`. Motion: grade maxxed, 9 cuts, 3 cameras. Sound: -14.1 LUFS, true peak -1.3 dBTP.

Revision 2 (planner review): the first cut was pastel and pale; the film now uses canyon colours, a dark table, a strong key light, polished steel with a moving streak and five held cameras.

Honest limits: the sand is mesh deformation plus particles, not a granular simulation; the pile is a stack of leaning slabs that slump, not individual grains; the fall is a rigid pivot table; the numbers are pressed as a texture over the face, not carved geometry.
