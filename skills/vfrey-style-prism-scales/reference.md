# Prism Scales: reference

Idea credit: LumReels style 073 (MIT)

The idea taken from it is only the premise: macro photography of iridescent butterfly-wing scales, thin depth of field, an eyespot pulling into focus. The WebGL shader, the thin-film model, the bokeh and focus pipeline, the shot plan, the sound and the story form are original to vfrey.

Showcase film: `prism-scales.mp4` ("Why a butterfly wing is blue with no blue in it"). Facts used, each re-checked on 2026-12-14 against the page named:
- A Morpho wing's blue does not come from pigment; it comes from tiny ridged nanostructures on the scales, and the scales overlap like tiles on a roof (Smithsonian Tropical Research Institute, "Hot iridescence": https://stri.si.edu/story/hot-iridescence).
- Structural colour: microscopically structured surfaces interfere with light instead of pigments, and different colours appear at different angles (Wikipedia, "Structural coloration").
- Blue tits killed 13 of 20 peacock butterflies with eyespots painted over, but only 1 of 34 with intact eyespots (Vallin, Jakobsson, Lind, Wiklund 2005, Proc R Soc B 272:1203, abstract at https://pmc.ncbi.nlm.nih.gov/articles/PMC1564111/).

Made with `vfrey tick`, `kokoro:af_heart`, lineGap 0.5, one WebGL2 scene (no libraries), cues from `make-cues.js`, sound from `make-bed.py`.

Honest limits: scales are a 2D lattice with per-scale tilt and ridge normals, not a 3D mesh; the thin-film colour is a 6-layer reflectance model with a fixed effective index, not a measured Morpho spectrum; bokeh is a screen-space disc gather from a 3-level pyramid and the circle of confusion is analytic; the whole-butterfly shots are 2D wing planes (outline polygons from my own sketch of a Morpho and of Aglais io, not traced from photos) lifted and tilted in 3D, so they read as a butterfly but not as a photograph; the closed-wing pose shows a dark cross-faded underside, not the real folded geometry; the eyespot ring is stylised at about 1.5 mm (a real one is about 1 cm).
