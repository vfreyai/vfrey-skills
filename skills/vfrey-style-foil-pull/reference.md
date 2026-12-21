# Foil Pull: reference

Idea credit: LumReels style 150 (MIT)

The idea taken from it is only the premise: a foil pack is torn open, three collectable cards slide out, the last one is ultra rare, lights up with a rainbow holographic shine and turns in 3D to show its stats. The pack ("FACETS"), the card frame (unequal chamfers), the card back, the gem art, the stat layout, the holographic shader, the sound and every shot are original to vfrey; nothing is taken from an existing card game, brand or show.

Showcase film: `foil-pull.mp4` in the style's examples (38.7 s, "Pull the hardest card", three minerals ranked on the Mohs scale). Facts used (mineral data tables on Wikipedia: Quartz, Sapphire, Diamond, Mohs scale, Graphite; Britannica "Corundum"): quartz hardness 7, density 2.65, refractive index 1.54; sapphire (corundum) 9, 4.0, 1.77, so it scratches quartz; diamond 10, about 3.5 g/cm3, 2.42; diamond is carbon, as pencil graphite is; diamond is the hardest natural mineral.

How it was made: `vfrey tick` with the free local voice `kokoro:af_heart`, lineGap 0.5; one three.js 0.187 scene (engine `vfrey-render`, software WebGL on a Mac mini), every card face painted on a canvas texture, a custom holographic fragment shader, a torn-foil strip bent by a closed-form flight (gravity 9.8, one bounce); sounds cued from the same schedule by `make-cues.js` and mixed by `make-bed.py`. Motion report: grade maxxed, real change 92 % of spoken seconds, longest dead run 1.5 s, flat ground 0 %. Sound: -14.1 LUFS integrated, true peak -1.3 dBTP.
