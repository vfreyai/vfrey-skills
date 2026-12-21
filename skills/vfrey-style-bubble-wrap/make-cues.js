// Bubble wrap STARTER cues: one sound per picture event, from the same schedule the scene draws.
//   node make-cues.js timing.json > cues.json     (schedule-starter.js sits next to this file, saved there as schedule.js or keep the name)
const fs = require("fs");
const S = require("./schedule-starter.js");
const timing = JSON.parse(fs.readFileSync(process.argv[2], "utf8")), cfg = require("./cfg.json");
const plan = S.build(timing, cfg), r3 = (v) => +v.toFixed(3), cues = [];
const push = (type, t, o) => { if (t >= 0 && t < timing.durationSec) cues.push(Object.assign({ type, t: r3(t) }, o || {})); };
const PENT = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2];
plan.D.forEach((d, k) => {
  const n = d.pops.length, kind = plan.shots[k].kind;
  d.pops.forEach((p, q) => {
    let pitch = 0.9 + 0.5 * ((q * 7 + k * 3) % 11) / 11, gain = 1;
    if (kind === "waves") { pitch = 0.95 + 0.1 * p.gen + 0.03 * (q % 3); gain = 1.1; }
    if (kind === "spiral") { pitch = 0.8 + 0.9 * Math.pow(q / n, 1.2) + 0.05 * (q % 4); gain = 0.5 + 0.15 * (1 - q / n); }
    if (kind === "number") { pitch = 0.8 + 1.1 * (q / n); gain = 0.95; }
    push("pop", p.t, { pitch: r3(pitch), gain: r3(gain), n: q });
  });
});
if (plan.ev.gens) plan.ev.gens.forEach((g, i) => push("ting", g.t + 0.02, { pitch: PENT[Math.min(i, 5)], gain: 0.9 }));
if (plan.ev.num) { push("jingle", plan.ev.num.tEnd + 0.02, { gain: 1 }); plan.ev.burst.forEach((b, i) => push("coin", b.t + 0.05, { pitch: 1 + 0.12 * i, gain: 0.7 })); }
plan.shots.slice(1).forEach((s) => push("whoosh", s.t0 - 0.02, { gain: 0.6 }));
cues.sort((a, b) => a.t - b.t);
console.log(JSON.stringify(cues));
