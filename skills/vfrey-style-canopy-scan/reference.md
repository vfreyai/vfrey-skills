# Canopy Scan: reference

Idea credit: LumReels style 100 (MIT)

The idea taken from it is only the premise: a LiDAR point cloud seen from above, a scan line that strips the jungle canopy into rays and points, and ruins revealed as cyan and yellow dots. The three.js scene, the shaders, the procedural Maya-style world, the schedule, the cues, the sound and the story form are original to vfrey.

Showcase film: `canopy-scan.mp4` ("The jungle that hid a civilization", 39.4 s). Facts used, checked on 2026-12-14 and 2026-12-15:
- Canuto et al., Science 361 (28 Sep 2018): aerial lidar survey in 2016 across 2,144 square kilometers of northern Guatemala (abstract via Europe PMC).
- Tulane University release, 27 Sep 2018: 61,480 structures mapped; PACUNAM LiDAR Initiative; 7 to 11 million people at the height of the Late Classic (650 to 800 CE) for the central lowlands (about 95,000 km2, extrapolated).
- Science News (Bower, 27 Sep 2018): causeways 10 to 20 m wide, up to 22 km long; defensive features (ramparts, ditches, walls, terraces).
- Excluded: the "10 to 15 million" figure of the pre-paper NatGeo piece.
- Proof clip (different topic): Angkor lidar flown in 2012 covered about 370 km2 (Evans et al., PNAS 2013; Ornes 2014).

Made with `vfrey tick`, `kokoro:af_heart`, lineGap 0.8, one three.js scene (`scene-starter.js`, `world.js`, bundled by esbuild), cues from `make-cues.js`, sound from `make-bed.py`. Motion grade: maxxed. Sound: -14.0 LUFS, true peak -1.2 dBTP.

Honest limits: the ruined city is a procedural model (a temple-plaza core, acropolises, causeways, a hill fort), not the plan of Tikal or any real site; the plane and survey block are schematic, not to scale; the relief of the survey block is exaggerated; the hill fort is a composite of the defensive features described, not one named site.
