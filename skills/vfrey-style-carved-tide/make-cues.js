// Carved Tide: write cues.json (one sound accent per picture event) from the spoken line times, mirroring the scene's shot times.
//   node make-cues.js timing.json > cues.json
const fs = require("fs");
const T = JSON.parse(fs.readFileSync(process.argv[2], "utf8")), r2 = (v) => +v.toFixed(3);
const NL = T.lines.length, ST = [];
for (let i = 0; i < NL; i++) ST.push(i === 0 ? 0 : Math.max(T.lines[i].start - 0.12, ST[i - 1] + 1.0));
const wordAt = (re, line) => { const ws = (T.words || []).filter((w) => w.start >= T.lines[line].start - 0.05 && w.start <= T.lines[line].end + 0.05); const w = ws.find((x) => re.test(String(x.text))); return w ? w.start : null; };
const c = [], push = (type, t, o) => c.push(Object.assign({ type, t: r2(Math.max(0, t)) }, o || {}));
// the opening: a gong, a run on the zither, the title block thuds on
push("gong", 0.05); push("run", 0.3, { dir: 1, midi: 62 }); push("seal", 0.12, { gain: 0.6 });
// every cut: a wood knock and a paper whoosh (a print block lifted and laid down)
for (let i = 1; i < NL; i++) { push("moku", ST[i] + 0.02, { freq: 560 + (i % 3) * 70 }); push("whoosh", ST[i] - 0.05, { dur: 0.6 }); }
// the king cannot choose: a slow dan bau note sliding down
push("bau", ST[1] + 0.2, { midi: 69, to: 62, dur: Math.max(2.2, ST[2] - ST[1] - 0.2) });
// the race: a quick run
push("run", ST[2] + 0.1, { dir: 1, midi: 66 });
// the three gifts: a chime on each name
const tk = wordAt(/^elephant/i, 3), rs = wordAt(/^rooster/i, 3), hs = wordAt(/^horse/i, 3);
push("chime", (tk || ST[3] + 0.5), { midi: 79 }); push("chime", (rs || ST[3] + 2.4), { midi: 83 }); push("chime", (hs || ST[3] + 4), { midi: 86 });
push("drum", (tk || ST[3] + 0.5) - 0.05, { gain: 0.5, f0: 70 });
// the mountain god arrives first: a bright flute phrase climbing
push("flute", ST[4] + 0.1, { notes: [[74, 0.5], [76, 0.5], [78, 1], [81, 0.5], [83, 1.5]], beat: 0.42 });
push("run", ST[4] + 0.05, { dir: 1, midi: 62, gain: 0.7 });
// the storm: drums, thunder, rain
push("rain", ST[5] - 0.3, { dur: ST[7] - ST[5] + 0.6 });
push("thunder", ST[5] + 0.05, { dur: 2.4 }); push("drum", ST[5] + 0.05); push("drum", ST[5] + 0.55, { gain: 0.8 }); push("drum", ST[5] + 1.1, { f0: 76 });
push("thunder", ST[5] + 2.2, { dur: 2.0, gain: 0.8 });
// the waves climb: the drums keep going, the hills rise on a deep bau note
push("drum", ST[6] + 0.1, { gain: 0.8 }); push("drum", ST[6] + 0.8, { gain: 0.8, f0: 76 }); push("thunder", ST[6] + 1.2, { dur: 2.4 });
const hills = wordAt(/^hills/i, 6) || ST[6] + 3; push("bau", hills - 0.3, { midi: 50, to: 62, dur: 3.2 }); push("drum", hills, { gain: 1.0, f0: 96 });
// weary: slow flute falling
push("flute", ST[7] + 0.2, { notes: [[81, 1], [78, 1], [76, 1.5], [74, 2]], beat: 0.5 });
// the legend: the seal slams
const lg = wordAt(/^legend/i, 8) || ST[8] + 1.5; push("seal", lg + 0.05); push("gong", lg, { freq: 164, dur: 5 });
push("bau", ST[8] + 0.3, { midi: 62, to: 57, dur: Math.max(2.5, lg - ST[8] - 0.5) });
push("chord", lg + 0.3, { gain: 0.9 });
c.sort((a, b) => a.t - b.t);
console.log(JSON.stringify(c, null, 1));
