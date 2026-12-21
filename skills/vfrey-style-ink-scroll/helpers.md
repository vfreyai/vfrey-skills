# Helpers (all in starter.html, one file)
- `Ink.Layer(name,x,y,w,h,opts)`: baked ink layer. `.stroke(pts,{w,head,tail,dry,ta,tb,...})` pressure brush (thick to thin, dry tail), `.wash(poly,{a,blur,edge,grad,t})`. ta/tb are seconds from the shot start when the brush arrives at the start/end of the stroke.
- `InkGL`: WebGL2 compositor. Paper first, ink layers multiplied, mist layers alpha-blended. Reveal, wet darkening, bleed halo and dry-brush skip happen in the shader from a packed texture (R core, G brush time, B halo, A halo time).
- `Art`: textLayer (brush CJK or Latin), pagodaTier, hugger, massif, farRange, mistBand, pine, rock, reeds, traveller, bird.
- `Shots.A..G`: one staged shot per script line; `main.js` maps line start times to shots and registers the bake as `__vf.buildReady.ink`.
- `seal(...)` red stamp, scale 1.1 to 1 over 0.16 s, no bounce.
Rules: every frame is a pure function of t, seeded rng only, digits on screen only if spoken.
