// Scale Ladder: write cues.json (one sound accent per picture event) from the spoken line times and the scene's CFG.
//   node make-cues.js scenes/<idea>/vfrey/timing.json scenes/<idea>/index.html > scenes/<idea>/cues.json
// The camera is rebuilt with the same code the scene uses, so picture and sound cannot drift apart:
//   pop      the YOU pin lands
//   sweep    the pull-back transfer to the next level (rises over its duration)
//   note     the level is reached (a glockenspiel note, one step higher up a pentatonic scale each level)
//   ding     a dimension label is raised on its spoken number
//   bloom    the cut back to the hill: an open chord
const fs = require("fs"), path = require("path"), vm = require("vm");
const dir = __dirname;
const ctx = { Math, Object, Array, JSON }; ctx.window = ctx; ctx.globalThis = ctx; vm.createContext(ctx);
["sl-base.js", "sl-camera.js"].forEach((f) => vm.runInContext(fs.readFileSync(path.join(dir, f), "utf8"), ctx));
const timing = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const html = fs.readFileSync(process.argv[3], "utf8");
const cfg = JSON.parse(html.match(/\/\*SL_CFG\*\/([\s\S]*?)\/\*END\*\//)[1]);
const CAM = ctx.SL.camera(timing, Object.assign({ levels: cfg.levels, lag: 0.5, creep: 0.025 }, cfg.cam || {}));
const r2 = (v) => +v.toFixed(3), cues = [];
cues.push({ type: "pop", t: 0.12, gain: 1 });
const scale = [74, 76, 79, 81, 83, 86, 88, 91, 93, 95]; // D major pentatonic going up
let ni = 0;
cfg.levels.forEach((l, i) => {
  if (l.cut) return;
  if (i >= 1) { cues.push({ type: "sweep", t: r2(CAM.d[i]), dur: r2(CAM.D[i]), gain: 1 }); cues.push({ type: "note", t: r2(CAM.e[i]), midi: scale[Math.min(ni, scale.length - 1)], gain: 1 }); ni++; }
  if (l.dim) {
    const ln = timing.lines[i], re = new RegExp(l.dim.word);
    const w = (timing.words || []).find((w) => w.start >= ln.start - 0.05 && w.start <= ln.end + 0.05 && re.test(String(w.text).replace(/[^\w.,]/g, "").replace(/[.,]$/, "")));
    cues.push({ type: "ding", t: r2(w ? Math.max(0, w.start - 0.1) : ln.start + 0.6), midi: 88 + (i % 3) * 3, gain: 1 });
  }
});
if (CAM.cutI > 0) { cues.push({ type: "thud", t: r2(CAM.cutT), gain: 1 }); cues.push({ type: "bloom", t: r2(CAM.cutT + 0.05), gain: 1 }); }
cues.sort((a, b) => a.t - b.t);
console.log(JSON.stringify(cues, null, 1));
