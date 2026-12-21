# Cold Case: reference

Idea credit: LumReels style 004 (MIT)

The idea taken from it is only the premise: a faceless mystery told over a night storm, a shadowed object in the waves, typewriter text and clues circled like a case file. Everything else (the drawn ship, the sea and cloud canvases, the pen rings, the taped cards, the stamp, the schedule, the sound) is original to vfrey.

Showcase film: `cold-case.mp4` in the style's examples (39.2 s, revision 2 with eight staged shots, "The ship nobody was on", the Mary Celeste). Facts used: the brigantine Mary Celeste was found adrift on 4 December 1872 by the Dei Gratia, between the Azores and Portugal, bound from New York for Genoa; ten people were aboard (Captain Briggs, his wife and daughter, seven crew); cargo intact and the ship seaworthy; the only lifeboat gone; the captain's instruments and most ship's papers missing; last log entry on 25 November off Santa Maria island, nearly 400 nautical miles away. No one aboard was ever seen again.

How it was made: `vfrey tick` with the free local voice `kokoro:bm_george`, lineGap 0.8. Sky, sea and rain are canvas 2D; the ship, scenes, rings, tags, cards and chart are SVG; the rigging is a seeded verlet bake at 1/60 s; every sound lands on a picture event (`make-cues.js`, then `make-bed.py`). Motion report: grade maxxed, 8 shots, longest dead run 0.5 s, end hold 0 s. Sound: -14.0 LUFS integrated, true peak -1.3 dBTP.
