// Sand Strata: write cues.json (one sound per picture event) from the same schedule the scene draws.
//   node make-cues.js timing.json [cfg.json] > cues.json     (schedule.js and cfg.json sit next to this file)
const fs = require("fs"), path = require("path");
const S = require("./schedule.js");
const timing = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const cfg = JSON.parse(fs.readFileSync(process.argv[3] || path.join(__dirname, "cfg.json"), "utf8"));
const plan = S.build(timing, cfg), r2 = (v) => +v.toFixed(3), cues = [];
const push = (type, t, o) => { if (t >= 0 && t < timing.durationSec) cues.push(Object.assign({ type, t: r2(t) }, o || {})); };
plan.cuts.forEach((c, k) => {
  const dur = c.tBottom - c.tEnter;
  push("scrape", Math.max(0, c.tEnter), { dur: r2(dur), gain: 1 });               // the blade through the sand at a steady pace
  push("tk", c.tBottom, { gain: 0.8 });                                            // the edge meets the board
  push("rub", c.tBottom + 0.02, { dur: 0.3, gain: 0.7 });                          // the push that tips the slice
  push("thud", c.tLand, { gain: 1 });                                              // the slice lands: thump, crunch, grains
  push("slump", c.tLand + 1.9, { gain: 0.8 });                                     // the slice crumbles softly
  push("lift", c.tLift, { dur: 0.7, gain: 0.55 });                                 // the blade slides out
});
plan.stamps.forEach((s) => push("press", s.t, { gain: 0.9 }));
cues.sort((a, b) => a.t - b.t);
console.log(JSON.stringify(cues, null, 1));
