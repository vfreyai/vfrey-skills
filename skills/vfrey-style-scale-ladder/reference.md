# Scale Ladder: reference

Idea credit: LumReels style 005 (MIT)

The idea taken from it is only the premise: a faceless popular-science zoom where the camera keeps pulling back from a human-scale place out to the galaxy. Everything else (the midnight atlas look, the red YOU pin that stays fixed, the nested medallions, the raster Earth, the 30-Earths bead chain to the Moon, the true-distance star chart, the cosmic web, the log ruler and ladder row, the camera staircase, the sound) is original to vfrey.

Showcase film: `scale-ladder.mp4` in the style's examples (39.5 s, "How small are you"). Facts used, all with sources in the film's NOTES.md:
- Earth mean diameter 12,742 km (NASA Earth fact sheet, mean radius 6,371.0 km).
- Moon mean distance 384,400 km, about 30.2 Earth diameters (NASA Moon fact sheet).
- Sun 149.6 million km, 1 AU = 149,597,870.7 km exactly (IAU 2012 resolution B2); Sun radius 695,700 km (IAU 2015 resolution B3).
- Neptune semi-major axis 30.07 AU = 4.50 billion km (NASA Neptune fact sheet).
- Proxima Centauri 4.2465 light-years and the other nearby stars' distances and right ascensions (RECONS 10 pc sample, Wikipedia "List of nearest stars", J2000).
- The Sun is about 26,700 light-years from the galactic centre (GRAVITY collaboration 2019, 8.178 kpc), the Milky Way about 100,000 light-years across (NASA).
- The observable universe is about 93 billion light-years across (diameter, Planck 2018 cosmology).
- Land shapes: Natural Earth 1:110m, public domain (npm world-atlas).

How it was made: `vfrey tick` with the free local voice `kokoro:af_heart`, lineGap 0.6. One 2D canvas per frame in 720x1280 design units: an eased staircase in log10 space (`sl-camera.js`), level of detail by on-screen size, a raster globe sampled per pixel from a land mask (`sl-space.js`), a periodic filament tile for the cosmic web (`sl-web.js`). Every sound lands on a picture event (`make-cues.js`, then `make-bed.py`). Motion report: grade maxxed, 10 shots, end hold 0.3 s. Sound: -14.1 LUFS integrated, true peak -1.1 dBFS after AAC.

Honest limits: the scale change is drawn (LOD by size), the rig is mounted locked; planets and the Moon move as time-lapse markers; the galaxy's arms are a schematic spiral; stars smaller than a pixel are ringed markers.
