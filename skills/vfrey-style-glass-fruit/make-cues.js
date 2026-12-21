// Glass Fruit: write cues.json (one sound per picture event) from the same schedule the scene draws.
//   node make-cues.js timing.json > cues.json     (schedule.js sits next to this file)
const fs = require("fs"), path = require("path");
const S = require("./schedule.js");
const timing = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const plan = S.build(timing), r3 = (v) => +v.toFixed(3), cues = [];
const push = (type, t, o) => { if (t >= 0 && t < timing.durationSec) cues.push(Object.assign({ type, t: r3(t) }, o || {})); };
const PITCH = { lemon: 1.0, strawberry: 1.12, kiwi: 0.9, orange: 1.05, grapefruit: 0.95 };
plan.cyc.forEach((c) => c.strokes.forEach((s, k) => {
  const p = PITCH[c.fruit] * (1 + 0.04 * k);
  push("slide", Math.max(0, s.tb - s.D), { dur: Math.min(s.D, s.tb), gain: 0.8 });          // the blade through the air and into the glass
  push("crunch", s.tb, { pitch: p, gain: 1 });                                               // the cut: crisp crunch and a clink
  for (let i = 0; i < 5; i++) push("clink", s.tb + 0.28 + i * 0.17 + (i % 2) * 0.05, { pitch: p * (1 + 0.18 * (i % 3)), gain: 0.5 - i * 0.05 }); // shards land
  push("lift", s.tb + 0.08, { dur: 0.45, gain: 0.5 });
}));
const dome = plan.cyc.filter((c) => c.plan === "dome");
dome.forEach((c) => { push("flip", c.planes[0].tb + 1.5, { gain: 0.9 }); });
// the pulses: a soft ping when the light enters and leaves the glass
const e = plan.ev;
e.pulse3.forEach((t) => { push("ping", t + 1.53, { pitch: 1.0, gain: 0.8 }); push("ping", t + 1.53 + 0.54 * 1.5 / 1.7, { pitch: 0.75, gain: 0.6 }); });
e.pulse4.forEach((t) => { push("ping", t + 1.53, { pitch: 1.2, gain: 0.8 }); push("ping", t + 1.53 + 0.62 * 1.5 / 1.7, { pitch: 0.9, gain: 0.6 }); });
for (let k = 0; k < 7; k++) push("ping", e.rays5 + k * 0.1 + 1.65, { pitch: 1.4 + 0.1 * k, gain: 0.38 });   // each ray reaches the wood
push("pour", e.sandT + 0.1, { dur: 5.6, gain: 1 });
push("glow", e.chipSand - 0.2, { dur: 2.5, gain: 0.8 });
push("flare", e.flare, { dur: 2.4, gain: 1 });
cues.sort((a, b) => a.t - b.t);
console.log(JSON.stringify(cues, null, 1));
