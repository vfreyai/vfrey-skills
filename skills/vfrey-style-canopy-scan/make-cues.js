// Canopy Scan: write cues.json (one sound per picture event) from the same schedule the scene draws.
//   node make-cues.js timing.json [cfg.json] > cues.json     (schedule.js and cfg.json sit next to this file)
const fs = require("fs"), path = require("path");
const S = require("./schedule.js");
const timing = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const cfg = JSON.parse(fs.readFileSync(process.argv[3] || path.join(__dirname, "cfg.json"), "utf8"));
const plan = S.build(timing, cfg), r3 = (v) => +v.toFixed(3), cues = [];
const push = (type, t, o) => { if (t >= 0 && t < timing.durationSec) cues.push(Object.assign({ type, t: r3(t) }, o || {})); };
plan.shots.forEach((s) => {
  const sc = s.sc;
  if (sc.mode === 1) {                                     // strips: one short sweep per flight line, alternating direction
    const per = sc.dur / sc.n;
    for (let j = 0; j < sc.n; j++) push("sweep", s.t0 + j * per, { dur: r3(per * 0.96), f0: j % 2 ? 2400 : 700, f1: j % 2 ? 700 : 2400, gain: 0.8 });
  } else {
    const hook = s.k === 0;
    const up = sc.mode !== 2;                              // the radial pulse falls in pitch as it travels out
    const f0 = [900, 500, 700, 600, 800, 450, 650, 500][s.k] || 700;
    push("sweep", s.t0 + (hook ? 0 : 0.05), { dur: r3(sc.dur * (hook ? 1 - sc.u0 : 1)), f0: up ? f0 : f0 * 3, f1: up ? f0 * 3.2 : f0, gain: hook ? 1.15 : 1 });
  }
  if (s.k > 0) push("cut", s.t0, { gain: 0.8 });
  if (s.plane) push("hum", s.t0, { dur: r3(s.t1 - s.t0), gain: 0.9 });
  s.labels.forEach((lb) => push("ping", lb.show, { f: 1180 + (lb.text.length % 3) * 150 }));
  if (s.hud) { push("ping", s.hud.show, { f: 1480 }); if (s.hud.count) push("ticks", s.hud.show, { dur: s.hud.dur || 2.6, gain: 1 }); }
  if (s.ping) for (let k = 0; ; k++) { const t = s.tScanEnd + k * (420 / 260); if (t >= s.t1) break; push("ring", t, { gain: 0.9 }); }
});
cues.sort((a, b) => a.t - b.t);
console.log(JSON.stringify(cues, null, 1));
