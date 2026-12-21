// Molecular bubble wrap: write cues.json (one sound per picture event) from the same schedule the scene draws.
//   node make-cues.js timing.json > cues.json     (schedule.js sits next to this file)
const fs = require("fs");
const S = require("./schedule.js");
const timing = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const plan = S.build(timing), r3 = (v) => +v.toFixed(3), cues = [], EV = plan.ev;
const push = (type, t, o) => { if (t >= 0 && t < timing.durationSec) cues.push(Object.assign({ type, t: r3(t) }, o || {})); };
const PENT = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2];
// every pop: a layered pop (click + thump + bloop + crinkle), pitch varies per pop; dense runs are turned down so they stay a roll, not a wall
plan.D.forEach((d, k) => {
  const n = d.pops.length;
  d.pops.forEach((p, q) => {
    let pitch = 0.9 + 0.5 * ((q * 7 + k * 3) % 11) / 11, gain = 1;
    if (k === 0) { pitch = 0.95 + 0.1 * p.gen + 0.03 * (q % 3); gain = 1.1; }
    if (k === 3) { pitch = 0.9 + 0.5 * (p.gen / 24); gain = 0.55; }
    if (k === 4) { pitch = 0.8 + 0.9 * Math.pow(q / n, 1.2) + 0.05 * (q % 4); gain = 0.32 + 0.12 * (1 - q / n); }
    if (k === 6) { pitch = 0.8 + 1.1 * (q / n); gain = 0.95; }
    if (k === 2) { pitch = 1.0 + 0.12 * p.gen; gain = 1.1; }
    push("pop", p.t, { pitch: r3(pitch), gain: r3(gain), n: q });
  });
});
// combo ting rising with each doubling wave (shot 0) and each division (shot 2)
EV.gens.forEach((g, i) => push("ting", g.t + 0.02, { pitch: PENT[Math.min(i, 5)], gain: 0.9 }));
EV.tree.div.forEach((t, i) => { push("split", t - 0.05, { gain: 1 }); push("ting", t + 0.1, { pitch: PENT[i + 1], gain: 0.8 }); });
push("split", EV.split1, { gain: 1.2 }); push("ting", EV.split1 + 0.15, { pitch: PENT[3], gain: 0.9 });
// the hour ticks (24 rows popped, one tick per hour)
EV.hourT.forEach((t, h) => push("tick", t, { pitch: 0.8 + 0.6 * (h / 24), gain: 0.4 }));
// the food crumbs eaten, then the sad drop at "out"
for (let i = 0; i < 14; i++) push("eat", EV.s5.food + i * 0.17, { pitch: 1 + 0.03 * i, gain: 0.5 });
push("down", EV.s5.out, { gain: 0.9 });
// the number appears: level-clear jingle on the last pop, coin on the burst
push("jingle", EV.num.tEnd + 0.02, { gain: 1 });
EV.burst.forEach((b, i) => push("coin", b.t + 0.05, { pitch: 1 + 0.12 * i, gain: 0.7 }));
// whoosh at each hard cut
plan.shots.slice(1, 7).forEach((s) => push("whoosh", s.t0 - 0.02, { gain: 0.6 }));
cues.sort((a, b) => a.t - b.t);
console.log(JSON.stringify(cues));
