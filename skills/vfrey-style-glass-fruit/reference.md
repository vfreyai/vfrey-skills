# Glass Fruit: reference

Idea credit: LumReels style 058 (MIT)

The idea taken from it is only the premise: an oddly satisfying cut of transparent glass fruit on a dark wooden table, with coloured light rippling on the wood. The three.js scene, the fruit builder, the cut and parting poses, the caustic shader, the light-pulse demos, the schedule, the sound and the story form are original to vfrey.

Showcase film: `glass-fruit.mp4` ("Slice glass, watch light bend"). Facts used, each re-checked on 2026-12-14 against the page named:
- Glass begins as sand (silica); pure silica melts at roughly 1,700 C (Corning, "How Glass is Made": "roughly 1700 C"; ScienceABC "How Is Glass Made?": pure silica melts around 1713 C; Pilkington "The Chemistry of Glass": "in the region of 1700 degrees C", read from the search result snippet because the page itself redirected).
- Glass has an index of refraction of about 1.5, so light travels at about 2/3 of its speed in a vacuum (NASA Cosmicopia "Ask Us, Speed of Light").
- The bend of a ray at a surface is refraction; a curved piece sends many rays to different places and they gather in bright patches called caustics (Wiktionary "caustic" sense 2: the envelope of reflected or refracted rays).
- "Caustic" comes from Latin causticus, burning, from Greek kaustikos, burning (Wiktionary "caustic"; Etymological Dictionary of Astronomy and Astrophysics, obspm).

Made with `vfrey tick`, `kokoro:af_heart`, lineGap 0.8, one three.js scene bundled by esbuild, cues from `make-cues.js`, sound from `make-bed.py`.

Honest limits: the glass is a thin physical-transmission shell (single surface, `thickness` is a number, not measured from the geometry); inner structure is opaque emissive geometry seen through it; the caustic on the wood is a shader (a Voronoi web with a per-channel scale for colour fringes) placed by hand under each piece, not a photon simulation; the ray demos are traced in 2D (a slab and a half dome) and drawn as bright tubes, they are not the same rays the shader paints.
