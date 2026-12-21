// Sunlit Deep: write cues.json (one sound accent per song ring) from the spoken line times.
//   node make-cues.js scenes/<idea>/vfrey/timing.json > cues.json
//   python3 make-bed.py --timing scenes/<idea>/vfrey/timing.json --cues cues.json --out music/bed.wav
const fs = require("fs");
const S = require("./schedule.js");
const timing = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const plan = S.plan(timing);
const cues = [];
for (const p of plan.pulses) {
  if (p.last) cues.push({ type: "bloom", t: +p.t.toFixed(2) });
  else if (p.dir === -1) cues.push({ type: "listen", t: +(p.t + 0.9).toFixed(2), gain: 0.8 });
  else if (p.kind === "gold") cues.push({ type: "tune", t: +p.t.toFixed(2), gain: p.shot === "D" || p.shot === "E" ? 0.75 : 1 });
  else cues.push({ type: "song", t: +Math.max(0, p.t).toFixed(2), gain: p.shot === "B" ? 0.8 : 1 });
}
for (let t = 0.5; t < plan.shots[0].t1; t += 0.9) cues.push({ type: "bubble", t: +t.toFixed(2), gain: 0.7 });
console.log(JSON.stringify(cues, null, 1));
