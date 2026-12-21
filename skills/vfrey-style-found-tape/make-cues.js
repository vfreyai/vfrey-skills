// Found Tape: write cues.json (one sound accent per picture event) from the spoken line times and the shot types of the scene's CFG.
//   node make-cues.js timing.json field,porch,hall,bulb,attic,bulletin,doorway,knock > cues.json
// Shot times mirror the scene (a cut a hair before each line); cue words are the same regexes as the starter's CFG (out: ^out, lit: ^lit$).
const fs = require("fs");
const T = JSON.parse(fs.readFileSync(process.argv[2], "utf8")), types = (process.argv[3] || "field,porch,hall,bulb,attic,bulletin,doorway,knock").split(","), r2 = (v) => +v.toFixed(3);
const NL = T.lines.length, ST = [];
for (let i = 0; i < NL; i++) ST.push(i === 0 ? 0 : Math.max(T.lines[i].start - 0.12, ST[i - 1] + 1.0));
const wordAt = (re, line) => { const ws = (T.words || []).filter((w) => w.start >= T.lines[line].start - 0.05 && w.start <= T.lines[line].end + 0.05); const w = ws.find((x) => re.test(String(x.text))); return w ? w.start : null; };
const rel = (re, line, dflt) => (wordAt(re, line) == null ? dflt : wordAt(re, line) - 0.05 - ST[line]);
const c = [], push = (type, t, o) => c.push(Object.assign({ type, t: r2(Math.max(0, t)) }, o || {}));
const END = T.durationSec, quiet = [];
let lampFrom = 0, lampOn = true;
types.forEach((ty, i) => {
  const s = ST[i], e = i + 1 < ST.length ? ST[i + 1] : END;
  if (ty === "porch") [0.5, 1.0, 1.5].forEach((d) => push("zoom", s + d));
  if (ty === "attic") { [0.45, 0.9, 1.35].forEach((d) => push("zoom", s + d)); const l = rel(/^lit$/i, i, 2.0); push("attic", s + l); push("tear", s + l + 0.8, { dur: 0.4 }); }
  if (ty === "bulb") { const o = rel(/^out/i, i, 2.4); push("pop", s + o); push("tear", s + o + 0.3, { dur: 0.45 }); if (lampOn) { push("buzz", lampFrom, { dur: s + o - lampFrom }); lampOn = false; } }
  if (ty === "bulletin") { push("chime", s + 0.05); push("thud", s, { gain: 0.8 }); quiet.push([s, e]); }
  if (ty === "doorway" || ty === "knock") { if (types[i - 1] === "bulletin") { push("tear", s, { dur: 0.25 }); push("gap", s + 0.1, { dur: 0.7 }); push("thud", s + 0.8, { gain: 0.5 }); } if (ty === "doorway") { lampOn = true; lampFrom = s; } }
  if (ty === "knock") { [1.45, 2.1, 2.75].forEach((d) => push("knock", s + d)); push("tear", s + 2.8, { dur: 0.4 }); }
});
if (lampOn) push("buzz", lampFrom, { dur: END - lampFrom });
for (let s = 1; s < END; s++) if (!quiet.some((q) => s > q[0] - 0.05 && s < q[1])) push("tick", s);
c.sort((a, b) => a.t - b.t);
console.log(JSON.stringify(c, null, 1));
