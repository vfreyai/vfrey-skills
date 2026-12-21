// Parchment War: write cues.json (one sound accent per picture event) from the spoken line times and the scene's CFG block.
//   node make-cues.js scenes/<idea>/vfrey/timing.json scenes/<idea>/index.html > scenes/<idea>/cues.json
// wax = a seal lands; whoosh = a new shot arrives; sting = a hook or a place named; roll + hot = a clash (louder drums); clang = swords meet;
// crackle = a place on fire; horn = the open and the close.
const fs = require("fs"), vm = require("vm");
const T = JSON.parse(fs.readFileSync(process.argv[2], "utf8")), html = fs.readFileSync(process.argv[3], "utf8");
const cfg = vm.runInNewContext("(function(){" + html.match(/\/\*PW_CFG\*\/([\s\S]*?)\/\*END\*\//)[1] + "; return CFG; })()");
const r2 = (v) => +v.toFixed(3), NL = T.lines.length, ST = [];
for (let i = 0; i < NL; i++) ST.push(i === 0 ? 0 : Math.max(T.lines[i].start - 0.12, ST[i - 1] + 1.0));
const wordAt = (re, line) => { const w = (T.words || []).find((x) => x.start >= T.lines[line].start - 0.05 && x.start <= T.lines[line].end + 0.05 && re.test(String(x.text))); return w ? w.start : null; };
const c = [], push = (type, t, o) => c.push(Object.assign({ type, t: r2(Math.max(0, t)) }, o || {}));
cfg.seals.forEach((s) => { const t = s.w ? (wordAt(new RegExp(s.w[0], "i"), s.w[1]) || ST[s.shot] + 2) - 0.1 : ST[s.shot] + (s.at || 0); push("wax", t + 0.2); });
push("horn", 0.1, { midi: 50 }); push("rustle", 0.35);
cfg.shots.forEach((s, i) => {
  if (i) push("whoosh", ST[i] + 0.05, { dur: 1.0 });
  if (s.kind === "hook") push("sting", ST[i] + (s.shockAt || 1.5) + 0.2);
  if (s.kind === "clash") { push("roll", ST[i] + (s.hitAt || 1.6) - 0.8, { n: 9 }); push("hot", ST[i] + (s.hitAt || 1.6) - 0.8, { dur: Math.max(2, ST[i + 1] ? ST[i + 1] - ST[i] : 3) }); push("clang", ST[i] + (s.hitAt || 1.6)); }
  if (s.kind === "place" && s.fire) push("crackle", ST[i] + 0.4, { dur: Math.max(2, (ST[i + 1] || T.durationSec) - ST[i]) });
});
push("horn", ST[NL - 1] + 0.2, { midi: 50 });
c.sort((a, b) => a.t - b.t);
console.log(JSON.stringify(c, null, 1));
