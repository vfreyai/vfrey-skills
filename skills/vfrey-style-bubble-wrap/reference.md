# Bubble Wrap: reference

Idea credit: LumReels style 139 (MIT)

The idea taken from it is only the premise: a sheet of glossy pink and blue air pockets in which one pop sets off a chain, told as a science fact with a game-like combo counter. The three.js scene, the dome shader, the molecules, the pop schedule, the pixel digits, the sound and the story form are original to vfrey.

Showcase film: `bubble-wrap.mp4` ("Pop one, pop two, pop four", 37.8 s). Facts used: one E. coli cell can divide in about 20 minutes in rich broth (LB) at 37 C (Sezonov, Joseleau-Petit and D'Ari, J Bacteriol 189:8746, 2007); 24 h x 3 doublings an hour = 72 doublings; 2^72 = 4.72 x 10^21, about 4.7 sextillion; real growth stops when a nutrient runs out (stationary phase). The film says plainly that the 72-fold doubling never happens in real life.

Made with `vfrey tick`, the free local voice `kokoro:af_heart`, `lineGap` 0.6, one three.js scene bundled by esbuild, cues from `make-cues.js`, the bed from `make-bed.py`. Motion: grade maxxed, real change 100 percent of spoken seconds, longest dead run 0.3 s, zoom reversals 0. Sound: -14.0 LUFS integrated, true peak -1.4 dBTP after AAC.

Honest limits: the sheet is 18 x 34 = 612 instanced pockets, not a physical simulation; molecules are scripted jostling, not molecular dynamics; the E. coli rod is a capsule, not a measured cell; digits are popped out of a 7 x 9 pixel font, so the style carries at most two digits on this sheet (raise `NC` in the schedule for three).
