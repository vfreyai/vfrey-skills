# Sunlit Deep: reference

Idea credit: LumReels style 002 (MIT)

The idea taken from it is only the premise: turquoise water, sunlight shafts reaching down, a large creature swimming slowly and emitting thin sound-wave rings. Everything else (the water shader, the creature, the schedule, the sound, the shots) is original to vfrey.

Showcase film: `sunlit-deep.mp4` in the style's examples (32.8 s, "The song that crossed an ocean", a humpback song spreading across the South Pacific). Facts used: only male humpbacks sing and songs run up to about 20 minutes (NOAA Sanctuaries); a new song that started off eastern Australia was taken up by whales in French Polynesia within about two years (Garland et al., Current Biology, 2011).

How it was made: `vfrey tick` with the free local voice `kokoro:bm_george`, lineGap 1.2; a WebGL fragment shader for the water; SVG creatures on one bending spine; ring and glyph timing from the spoken line times (`schedule.js`); bubbles baked with Rapier through `vfrey-physics`; the bed made by `make-bed.py`. Motion report: grade maxxed, real change 87 % of spoken seconds, longest dead run 1.3 s, camera moving 11 %, 8 shots. Sound: -14.0 LUFS integrated, true peak -1.4 dBTP.
