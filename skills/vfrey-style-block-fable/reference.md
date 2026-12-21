# Block Fable: reference

Idea credit: LumReels style 145 (MIT)

The idea taken from it is only the premise: a sunny block-built town told as an absurd fable ("In this town..."), with the keywords turning into gold 3D blocks that drop into the street, and karaoke captions. Everything else (the bevelled-box kit, the capsule citizens, the town layout, the gold block material and its cream-to-gold turn, the Rapier physics bake, the dust, crumbs and glints, the scripted giant cube, the red karaoke captions, the sound bed, all code) is original to vfrey. No texture, block type, character or name of any existing game is used.

Showcase film: `block-fable.mp4` (38.3 s, "The town that paid in gold"). Facts, fetched 2026-12-15:
- World Gold Council, Gold Market Primer (gold.org): all the gold ever mined, above ground, would fit in a cube with sides of roughly 22.5 metres (74 feet).
- Royal Society of Chemistry periodic table, gold: melting point 1064.18 C, density 19.3 g/cm3 (so one cubic metre is about 19 tonnes), chemically unreactive and does not corrode.
- Bakery ovens run far below 1,064 C, so "no bakery oven can melt it" is true.

How it was made: `vfrey tick` with the free local voice `kokoro:bm_fable` (speed 1.1, lineGap 0.7), engine `vfrey-render`, three.js 0.187 and `@dimforge/rapier3d-compat` 0.21 bundled to an IIFE, one WebGL canvas per frame at 1080x1920 encoded to 720x1280. Sound from `make-cues.mjs` (landing times from the same Rapier bake as the picture) then `make-bed.py`: -14.3 LUFS integrated. Motion report: grade maxxed, real change 100 %, longest dead run 0.5 s, zoom reversals 0.

Honest limits: citizens have no fingers or detailed faces; the giant cube and the town square are not to scale with the street houses (a stylised town); the props timed to the script (bus, trucks, wire cube, baker, rust barrels, hall mayor) need rewriting for another script; block positions must be placed in front of the camera by hand; sample peak of the encoded film is -0.3 dBFS (vfrey's pipeline holds true peak by its own check).
