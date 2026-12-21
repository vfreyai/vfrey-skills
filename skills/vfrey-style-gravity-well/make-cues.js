// Gravity Well: write cues.json (one sound accent per picture event) from the spoken line times.
//   node make-cues.js scenes/<idea>/vfrey/timing.json scenes/<idea>/index.html > scenes/<idea>/cues.json
// The dial stages are read from the /*GW_CFG*/ ... /*END*/ block of the scene, so picture and sound cannot drift apart.
// Ticks follow the dial: the outside hand ticks every quarter turn (faster as the ratio climbs), your hand tocks softly and slows to a stop.
const fs = require("fs");
const S = require("./schedule.js");
const timing = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const html = fs.readFileSync(process.argv[3], "utf8");
const m = html.match(/\/\*GW_CFG\*\/([\s\S]*?)\/\*END\*\//);
const cfg = m ? JSON.parse(m[1]) : {};
const plan = S.build(timing, cfg);
const END = timing.durationSec, TAU = Math.PI * 2, Q = TAU / 4;
const cues = [], r2 = (v) => +v.toFixed(3);
let lastO = Math.floor(plan.outAngle(0) / Q), lastY = Math.floor(plan.youAngle(0) / Q);
const outTicks = [];
for (let t = 1 / 60; t < END - 0.4; t += 1 / 60) {
  const o = Math.floor(plan.outAngle(t) / Q), y = Math.floor(plan.youAngle(t) / Q);
  if (o !== lastO) { outTicks.push(t); lastO = o; }
  if (y !== lastY) { lastY = y; if (!outTicks.length || Math.abs(outTicks[outTicks.length - 1] - t) > 0.06) cues.push({ type: "tock", t: r2(t), gain: 0.8 }); }
}
outTicks.forEach((t) => cues.push({ type: "tick", t: r2(t), gain: plan.ratio(t) > 3 ? 0.7 : 1 }));
plan.shots.slice(1).forEach((s) => cues.push({ type: "whoosh", t: r2(s.t0 + 0.02), gain: s.tpl === "D" ? 0.8 : 1 }));
const dingMidi = [76, 79, 84, 88]; let di = 0;
plan.readout.forEach((r) => {
  if (r.text === "?" || r.text === "...") return;
  if (r.text.indexOf("∞") === 0) cues.push({ type: "gong", t: r2(r.t), gain: 1 });
  else cues.push({ type: r === plan.readout[plan.readout.length - 1] && plan.readout.length > 3 ? "gong" : "ding", t: r2(r.t), midi: dingMidi[Math.min(di++, dingMidi.length - 1)], gain: 1 });
});
const st = plan.key.stages, last = st[st.length - 1];
if (last && last.ramp != null) cues.push({ type: "riser", t: r2(last.ramp), dur: r2(last.t - last.ramp), gain: 1 });
if (plan.key.freeze) cues.push({ type: "drop", t: r2(plan.key.tStop), gain: 1 });
else if (last) cues.push({ type: "drop", t: r2(last.t), gain: 1 });
const g7 = plan.shots.find((s) => s.tpl === "G") || plan.shots[Math.max(0, plan.shots.length - 2)];
cues.push({ type: "boom", t: r2(g7.t0 + 0.15), gain: 1 });
cues.push({ type: "bloom", t: r2(END - 1.5), gain: 1 });
cues.sort((a, b) => a.t - b.t);
console.log(JSON.stringify(cues, null, 1));
