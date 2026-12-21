// Cold Case: write cues.json (one sound accent per picture event) from the spoken line times.
//   node make-cues.js scenes/<idea>/vfrey/timing.json scenes/<idea>/index.html > scenes/<idea>/cues.json
// The events, clue labels and typed strings are read from the /*CC_CFG*/ ... /*END*/ block of the scene, so picture and sound cannot drift apart.
const fs = require("fs");
const S = require("./schedule.js");
const timing = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const html = fs.readFileSync(process.argv[3], "utf8");
const CFG = JSON.parse(html.match(/\/\*CC_CFG\*\/([\s\S]*?)\/\*END\*\//)[1]);
const plan = S.build(timing, CFG), EV = plan.ev, END = timing.durationSec;
const cues = [], r2 = (v) => +v.toFixed(3);
const add = (type, t, extra) => cues.push(Object.assign({ type, t: r2(t) }, extra || {}));
function typed(str, t0, cps, gain) { for (let i = 0; i < str.length; i++) if (str[i] !== " ") add("key", t0 + i / cps, { gain: gain || 1, v: i % 3 }); }
typed(CFG.year, 0.12, 13, 1.0);
typed(CFG.coord, 0.62, 34, 0.7);
CFG.clues.forEach((c) => {
  const t0 = EV[c.at];
  add("pen", t0, { gain: 1 }); add("tick", t0 + 0.3, { gain: 0.8 });
  typed(c.label[0] + c.label[1], t0 + 0.4, 36, 0.75);
});
typed(CFG.head, EV.mapin + 0.35, 34, 0.75); typed(CFG.logt, EV.logp, 22, 0.75); typed(CFG.place, EV.logp + 0.7, 34, 0.75); typed(CFG.dist.replace("|", ""), EV.miles + 0.5, 40, 0.7); typed(CFG.close, EV.stamp + 0.55, 30, 0.8);
plan.shots.slice(1).forEach((s) => add("whoosh", s.t0 + 0.02, { gain: 0.7 }));
[EV.route - 0.1, EV.roster, EV.mapin].forEach((t) => add("paper", t + 0.28, { gain: 1 }));
[EV.ny, EV.gn, EV.logp, EV.miles].forEach((t) => add("pin", t, { gain: 1 }));
[EV.r1, EV.r2, EV.r2 + 0.12, EV.r3, EV.r3 + 0.1, EV.r3 + 0.2, EV.r3 + 0.3, EV.r3 + 0.4, EV.r3 + 0.5, EV.r3 + 0.6].forEach((t) => add("tap", t, { gain: 0.9 }));
add("thunder", EV.flash, { gain: 1 });
add("stamp", EV.stamp, { gain: 1 });
add("bloom", Math.max(EV.stamp + 0.4, END - 2.2), { gain: 1 });
// timber creaks, seeded, never over a spoken numeral
let k = 1234567; const rnd = () => ((k = (k * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
for (let t = 3.5; t < END - 5; t += 4.5 + rnd() * 3.5) add("creak", t, { gain: 0.6 + rnd() * 0.4, f: 120 + Math.floor(rnd() * 90) });
const kept = cues.filter((c) => c.t < END + 0.5); cues.length = 0; kept.forEach((c) => cues.push(c));
cues.sort((a, b) => a.t - b.t);
console.log(JSON.stringify(cues));
