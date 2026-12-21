# Text Story: helpers

Everything is a pure function of the frame time (no timers, no Math.random; the seeded `TSA.rng` only).

1. Story clock (`ts-events.js`): `TSE.build(T, CFG)` returns shot start times `ST` (one cut 0.12 s before each line), the message list `MSG`, the typed drafts `DRAFT` and `A(shot, seconds)`. Pass `window.CFG` to replace the demo story: `{ chip, names:{l,g}, intro:{l,g}, msgs:[{from,text[],line,at,seen} | {kind:"dots",from,line,at,to}], drafts:[{owner,line,t0,t1,text,send}] }` (seconds into that line's shot).
2. Art (`ts-art.js`, `window.TSA`): `setA` desk, `setB` kitchen, `setC` train table; `limb()` draws a thumb or finger with shade and a nail. Ids are made unique per set (a filter in a hidden svg does not apply in another).
3. Phone: a held phone is the top-anchored chat stack scrolled in eased whole-message steps (`scrollAt`), receipts under the owner's last message, dots as a pooled element. Keyboard shots anchor the thread to the bottom so the latest messages show above the keys.
4. Hands: `holdHand` (thumbs from the sides) and the typing finger from `KEYPOS` via `toWorld`; the key pop is a cam-root element.
5. Sound: `node make-cues.js timing.json [cfg.json] > cues.json`, then `python3 make-bed.py --timing ... --cues cues.json --out music/bed.wav`. Cue types: pop, send, dots, key, del, tap, buzz, tick, cut, hearts.
6. Checks that bit: `frames.off-frame` (a bubble half above the picture: items whose top crosses the frame are hidden), `frames.text-overlap`, `frames.motion` (add arrivals so no dead run passes 1.5 s).
