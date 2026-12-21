// Velvet Deck: write cues.json (one sound per picture event) from the same plan the scene draws.
//   node make-cues.js timing.json [cfg.json] > cues.json     (schedule.js and cfg.json sit next to this file)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "./schedule.js";
const here = path.dirname(fileURLToPath(import.meta.url));
const timing = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const cfg = JSON.parse(fs.readFileSync(process.argv[3] || path.join(here, "cfg.json"), "utf8"));
const plan = build(timing, cfg), r3 = (v) => +v.toFixed(3), cues = [], T = timing.durationSec;
const push = (type, t, o) => { if (t >= 0 && t < T) cues.push(Object.assign({ type, t: r3(t) }, o || {})); };
for (const s of plan.shots) {
  if (s.faces) {
    s.flips.forEach((f, i) => { push("flip", f + 0.05, { gain: 0.9 }); push("lay", f + s.flipDur * 0.92, { gain: 0.6 }); });
    push("slide", s.tagIn, { dur: 0.9, gain: 1 }); push("tap", s.tagIn + s.tagDur * 0.92, { gain: 0.9 });
  } else {
    push("flip", s.up0 + 0.05, { gain: 1 });                                  // the card leaves the velvet and turns over
    push("settle", s.up0 + s.upDur * 0.95, { gain: 0.5 });                    // it hangs still
    push("flip", s.down0 + 0.12, { gain: 0.8 });                              // and turns back
    push("lay", s.down0 + s.downDur * 0.93, { gain: 0.9 });                   // lands on the velvet
  }
}
for (const d of cfg.dips) push("flare", d, { gain: 0.9 });                    // the flame ducks: crackle and a soft breath
cues.sort((a, b) => a.t - b.t);
console.log(JSON.stringify(cues, null, 1));
