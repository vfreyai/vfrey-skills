// Prism Scales: write cues.json (one sound per picture event) from the spoken line times, like the scene's shot plan.
//   node make-cues.js timing.json > cues.json
const fs = require("fs");
const timing = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const L = timing.lines.map((l) => l.start), W = timing.words, END = timing.durationSec, cues = [];
const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, "");
const word = (line, re, nth = 0) => { const m = W.filter((w) => w.line === line && re.test(norm(w.text))); return m[nth] ? m[nth].start : null; };
const r3 = (v) => +v.toFixed(3);
const push = (type, t, o) => { if (t !== null && t >= 0 && t < END) cues.push(Object.assign({ type, t: r3(t) }, o || {})); };
const S = (i) => (i < L.length ? L[i] : END);
// the light sweeps: one per shot that has one
push("sweep", 0.4, { dur: S(1) - 0.8, dir: 1, gain: 0.8 });
push("drop", 1.1, { gain: 0.9 });
push("drop", 3.0, { gain: 0.6 });
push("sweep", S(1) + 0.2, { dur: S(2) - S(1) - 0.6, dir: -1, gain: 0.8 });
push("sweep", S(2) + 0.2, { dur: S(3) - S(2) - 0.6, dir: 1, gain: 1.0 });
push("sweep", S(3) + 0.1, { dur: S(4) - S(3) - 0.2, dir: -1, gain: 1.0 });
// the focus lands on the eyespot near the end of line 5
push("snap", S(4) + (S(5) - S(4)) * 0.62, { gain: 1.0 });
// numbers land on the spoken words
push("ping", word(5, /^13$/), { pitch: 0.89, gain: 0.9 });
const tp = word(5, /^painted$/);
push("ink", tp === null ? null : tp - 0.1, { dur: 1.6, gain: 1.0 });
push("ping", word(5, /^1$/), { pitch: 1.19, gain: 1.0 });
push("sweep", (word(5, /^only$/) || S(5) + 5) + 0.2, { dur: Math.max(1.5, S(6) - (word(5, /^only$/) || S(5) + 5) - 0.5), dir: 1, gain: 0.8 });
push("sweep", S(6) + 0.2, { dur: Math.max(1.5, END - S(6) - 0.4), dir: -1, gain: 0.8 });
push("bloom", Math.max(0, END - 3.2), { gain: 1.0 });
push("snap", S(6) + 0.62, { gain: 0.9 });
cues.sort((a, b) => a.t - b.t);
console.log(JSON.stringify(cues, null, 1));
