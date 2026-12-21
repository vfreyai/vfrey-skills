# Parchment War: reference

Idea credit: LumReels style 006 (MIT)

The idea taken from it is only the premise: a faceless history short told on an old parchment map, with toy-like chibi armies, a red wax seal pressed down and march routes. Everything else (the east-up inked map from real land data, the glossy toy figures, the pen-drawn route, the stamped year seals, the paper tags, the code) is original to vfrey.

Showcase film: `parchment-war.mp4` in the style's examples (40.4 s, "The boy king and the Great King", Alexander's campaign 334 to 330 BCE and the death of Darius). Facts used, sourced in the film's NOTES.md: Alexander born 20 July 356 BCE so 21 in May 334 BCE; Achaemenid Empire the largest empire of its time; Granicus May 334 BCE; Issus 333 BCE and Darius's family captured; Tyre taken by a causeway in 332 BCE; Alexandria founded in Egypt; Gaugamela 331 BCE with Darius levelling the ground for chariots; Babylon surrendered; Persepolis burned 330 BCE; Darius killed by Bessus, satrap of Bactria, in 330 BCE; Land shapes: Natural Earth 10 m, public domain (npm world-atlas).

How it was made: `vfrey tick` with the free local voice `kokoro:am_adam`, lineGap 0.4. One 2D canvas per frame in 720x1280 design units, sprites placed by lon/lat so the camera carries them, DOM HUD for tags, seal, title and captions. Sound from `make-cues.js` then `make-bed.py`. Motion report: grade maxxed, 9 shots, end hold 0 s. Sound: -14.3 LUFS integrated, true peak -1.2 dBTP after AAC.

Honest limits: armies are symbols, not counts; the map is simplified land with a hand wobble, not a survey; borders of the two empires are drawn approximate; the rig is mounted locked so the camera is drawn on the canvas.
