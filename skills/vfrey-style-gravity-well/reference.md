# Gravity Well: reference

Idea credit: LumReels style 001 (MIT)

The idea taken from it is only the premise: a faceless cosmic "what if" built around a hypothetical black hole, a space shader scene, and one number that changes gradually on a dial. Everything else (the ray-traced hole, the sticker astronaut, the analog two-hand dial, the schedule, the Rapier debris, the sound, the shots) is original to vfrey.

Showcase film: `gravity-well.mp4` in the style's examples (36.0 s, "One hour near a black hole"). Facts used: a clock held still at radius r runs slow against a faraway one by the factor sqrt(1 - rs/r) (Schwarzschild solution of general relativity), so 1 hour of yours is 2 hours outside at r = 4/3 rs and 10 hours outside at r = 1.0101 rs; 1 hour of yours is 100 hours outside at r = 1.0001 rs (the factor is always finite outside the edge, only at the edge itself would it diverge); light that starts on the edge cannot escape, and a ray with an impact parameter under 2.598 rs is swallowed. A real stellar-mass hole would tear you apart by tides well before the edge, and holding still that close needs an absurd rocket; the film asks "what if" about a hovering observer on purpose.

How it was made: `vfrey tick` with the free local voice `kokoro:bm_george`, lineGap 1.1. One raw WebGL2 fragment shader (`bh.js`) traces every pixel as a bent light ray (no three.js); the sticker astronaut (`astro.js`) is SVG built from bones; the dial, rocks and rays are SVG; the dial hands are baked at 1/60 s and the rocks spiral in on the debris module (`debris.js`, a Rapier version is in `helpers.md`); every sound lands on a picture event (`make-cues.js`, then `make-bed.py`). Motion report: grade maxxed, 8 shots, end hold 0 s. Sound: -14.0 LUFS integrated, true peak -1.4 dBTP.
