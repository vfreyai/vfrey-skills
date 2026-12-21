// Text Story: write cues.json (one sound accent per picture event) from the voice timing, using the same story clock as the scene.
//   node make-cues.js timing.json > cues.json
const fs = require("fs");
const T = JSON.parse(fs.readFileSync(process.argv[2], "utf8")), r2 = (v) => +v.toFixed(3);
const { TSE } = require("./ts-events.js");
const CFG = process.argv[3] ? JSON.parse(fs.readFileSync(process.argv[3], 'utf8')) : null, E = TSE.build(T, CFG), { ST, MSG, DRAFT, A, shotOf } = E;
const OWNER = ["l", "g", "l", "l", "l", "l", "l", "g", "l"]; // who holds the phone in each shot
const KB = [false, true, false, true, true, false, false, false, false];
const c = [], push = (type, t, o) => c.push(Object.assign({ type, t: r2(Math.max(0, t)) }, o || {}));
// a soft page-turn at each cut
ST.slice(1).forEach((s) => push("cut", s - 0.02));
// messages: received (a marimba pop, by sender), sent (a quiet swish up and a tick)
MSG.forEach((m) => {
  if (m.kind === "chip" || m.kind === "intro" || m.ts <= 0.05) return;
  const owner = OWNER[shotOf(m.ts)];
  if (m.kind === "dots") { if (m.from !== owner) push("dots", m.ts); return; }
  if (m.from === owner) push("send", m.ts); else push("pop", m.ts, { who: m.from });
});
// the phone buzzes when the birthday question lands
const m4 = MSG.find((m) => m.id === "m4"); if (m4) push("buzz", m4.ts);
// keys: each typed letter and each delete, only while a keyboard is up
["g", "l"].forEach((o) => DRAFT[o].forEach((e) => { const sh = shotOf(e[0]); if (!KB[sh] || OWNER[sh] !== o) return; if (e[2] === "SEND") push("tap", e[0], { gain: 1.2 }); else if (e[2] === "BKSP") push("del", e[0]); else push("key", e[0], { n: e[1].length }); }));
// the clock on the desk: a tick every second while it is in view (shots 5 and 7), a hard thump on each real minute step would be too busy
[4, 6].forEach((k) => { for (let t = ST[k]; t < ST[k + 1]; t += 1) push("tick", t + 0.5, { gain: k === 4 ? 1 : 0.6 }); });
// the thumb taps send in shots 7 and 9, the index finger in shot 8
push("tap", A(6, 0.42)); push("tap", A(7, 0.62)); push("tap", A(8, 1.45));
// the hearts: sparkle and an open chord
push("hearts", A(8, 1.55));
const ok = c.filter((x) => Number.isFinite(x.t)); // a shorter script has fewer shots: cues for shots that do not exist are dropped
c.length = 0; ok.forEach((x) => c.push(x));
c.sort((a, b) => a.t - b.t);
console.log(JSON.stringify(c));
