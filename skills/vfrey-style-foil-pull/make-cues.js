// Foil Pull: write cues.json (one sound per picture event) from the same schedule the scene draws.
//   node make-cues.js timing.json > cues.json     (schedule.js sits next to this file)
const fs = require("fs"), path = require("path");
const S = require("./schedule.js");
const timing = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const P = S.build(timing), T = P.T, r3 = (v) => +v.toFixed(3), cues = [];
const push = (type, t, o) => { if (t >= 0 && t < timing.durationSec) cues.push(Object.assign({ type, t: r3(t) }, o || {})); };
const out3 = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
push("rip", 0, { dur: 0.86, gain: 1 });                                      // the tear, already under way at frame 0
push("crinkle", 0.9, { gain: 0.8 }); push("whoosh", P.FLY_T, { dur: 0.6, gain: 0.7 });   // the torn strip is flung away
for (let i = 0; i < 3; i++) { push("slide", P.slideT(i), { gain: 0.9 }); push("tap", P.slideT(i) + 0.62, { gain: 0.35 }); }
push("glint", T.ultra, { gain: 0.9 });                                       // the last card is ultra rare
for (let i = 0; i < 3; i++) { push("whoosh", P.arrive(i) - 0.85, { dur: 0.7, gain: 0.8 }); push("tap", P.arrive(i) + 0.05, { gain: 0.5 }); }
push("drop", P.E[1] + 0.05 + 0.7, { gain: 1 }); push("drop", P.E[2] + 0.05 + 0.7, { gain: 1 });
const pips = (t0, dur, n, base, key) => { for (let k = 0; k < n; k++) { let u = 0; for (let g = 0; g <= 200; g++) { if (n * out3(g / 200) >= k + 1) { u = g / 200; break; } } push("tick", t0 + u * dur, { gain: 0.55, note: base + k, key }); } };
pips(T.n7, 0.8, 7, 0, "q"); pips(T.s9 - 0.25, 0.9, 9, 0, "s"); pips(T.n10 - 0.15, 1.0, 10, 0, "d");
[T.h1 - 0.05, P.E[1] - 1.25, P.E[2] - 1.25, T.h10 - 0.05, T.den - 0.05, T.ri - 0.05, P.E[1] - 1.0, P.E[2] - 1.0].forEach((t) => push("blip", t, { gain: 0.5 }));
push("bar", T.n35 - 0.1, { dur: 0.9, gain: 0.6 }); push("bar", T.n242 - 0.1, { dur: 1.0, gain: 0.6 });
push("pop", T.scr, { gain: 0.8 }); push("pop", T.qtz, { gain: 0.8 });
push("whoosh", T.turns - 0.05, { dur: 1.0, gain: 1 });                          // the last card turns over
push("holo", P.HOLO_ON, { dur: 2.6, gain: 1 });                                  // the foil lights up
push("whoosh", P.S[7] - 0.1, { dur: 1.7, gain: 0.9 }); push("pop", P.S[7], { gain: 1 }); push("glint", T.graph, { gain: 0.8 });
push("whoosh", P.S[8] - 0.7, { dur: 0.9, gain: 0.8 }); push("holo", P.S[8] + 0.9, { dur: 2.0, gain: 0.8 });
cues.sort((a, b) => a.t - b.t);
console.log(JSON.stringify(cues, null, 1));
