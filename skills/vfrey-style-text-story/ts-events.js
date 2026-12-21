// Text Story: the story's clock. One model of the shots, the messages and the typing, shared by the scene (index.html) and by make-cues.js (sound).
// Pure: everything derives from the voice timing (vfrey.timing), so a new voice moves every picture event and every sound with it.
(function (g) {
  "use strict";
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6d2b79f5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function build(T, CFG) {
  // ---------------------------------------------------------------- shot times (a cut a hair before each line) and word anchors
  const NL = T.lines.length, ST = [];
  for (let i = 0; i < NL; i++) ST.push(i === 0 ? 0 : Math.max(T.lines[i].start - 0.12, ST[i - 1] + 1.0));
  const shotOf = (t) => { let k = 0; for (let i = 0; i < NL; i++) if (t >= ST[i]) k = i; return k; };
  const wordAt = (re, line, dflt) => { if (!T.lines[line]) return dflt; const ws = (T.words || []).filter((w) => w.start >= T.lines[line].start - 0.05 && w.start <= T.lines[line].end + 0.05); const w = ws.find((x) => re.test(String(x.text))); return w ? w.start : dflt; };
  const A = (i, p) => ST[i] + p; // absolute time from shot i and seconds into it

  // ---------------------------------------------------------------- the conversation (one model, two phones: each phone shows it from its owner's side)
  // from: g = Grandpa, l = Lena. ts: the second it appears. seen: when the other one has read it.
  const tShout = wordAt(/shouted/i, 1, A(1, 2.6));
  const SEND2 = Math.max(A(1, 2.2), tShout - 0.05);
  const tStudy = wordAt(/^study/i, 5, A(5, 2.6));
  const tSeat = wordAt(/^seat/i, 6, A(6, 1.6));
  let MSG = [
    { id: "intro", kind: "intro", ts: -9 },
    { id: "c1", kind: "chip", text: "11:52 PM", ts: -5 },
    { id: "m1", from: "g", text: ["HELLO LENA.", "THIS IS GRANDPA."], ts: -4, seen: 0.9 },
    { id: "m2", from: "g", text: ["IS THIS", "WORKING?"], ts: -2, seen: 0.5 },
    { id: "d1", kind: "dots", from: "g", ts: A(0, 0.9), te: A(0, 2.2) },
    { id: "m2b", from: "g", text: ["PLEASE", "ANSWER."], ts: A(0, 2.2), seen: A(0, 3.6) },
    { id: "d1b", kind: "dots", from: "g", ts: A(0, 3.3), te: A(0, 4.2) },
      { id: "m2c", from: "g", text: ["LENA?"], ts: A(0, 4.2), seen: A(0, 4.7) },
      { id: "m3", from: "g", text: ["WHY IS MY", "PHONE", "SHOUTING?"], ts: SEND2, seen: A(2, 0.2) },
    { id: "d2", kind: "dots", from: "g", ts: A(2, 0.0), te: A(2, 0.9) },
    { id: "m4", from: "g", text: ["ARE YOU", "COMING HOME", "TOMORROW?", "IT IS MY", "BIRTHDAY."], ts: A(2, 0.9), seen: A(2, 1.6) },
    { id: "d3", kind: "dots", from: "g", ts: A(5, 0.0), te: tStudy - 0.05 },
    { id: "m6", from: "g", text: ["DO NOT WORRY.", "STUDY. I WILL", "SAVE YOU CAKE."], ts: tStudy - 0.05, seen: A(6, 0.4) },
    { id: "m7", from: "l", text: ["Save me a seat.", "I'm on the 6:05", "train."], ts: A(6, 1.15), seen: A(7, 0.5) },
    { id: "c2", kind: "chip", text: "A minute later", ts: A(7, 0.0) },
    { id: "m8", from: "g", text: ["THE SEAT IS SAVED.", "THE CAKE IS FLAT.", "COME HOME."], ts: A(7, 0.7), seen: A(7, 2.7) },
    { id: "m9", from: "g", text: ["I LOVE YOU.", "STILL SHOUTING."], ts: A(8, 0.5), seen: A(8, 1.5) },
    { id: "m10", from: "l", kind: "heart", ts: A(8, 1.55), seen: A(8, 2.4) }
  ];
  if (CFG && CFG.msgs) { // a custom story: CFG.msgs lists {from,text,line,at,seen} (seconds into that line's shot) and {kind:"dots",from,line,at,to}; give ts (absolute) to place one before the first frame
    MSG = [{ id: "intro", kind: "intro", ts: -9 }, { id: "c1", kind: "chip", text: CFG.chip || "", ts: -5 }];
    CFG.msgs.forEach((m, k) => { const o = Object.assign({ id: "u" + k }, m), ab = m.ts !== undefined; o.ts = ab ? m.ts : A(m.line, m.at); if (m.kind === "dots") o.te = ab ? m.te : A(m.line, m.to); else if (m.seen !== undefined) o.seen = ab ? m.seen : A(m.line, m.seen); MSG.push(o); });
  }
  const HGT = { chip: 56, dots: 70, heart: 150, rc: 40, intro: 236 }, GAP = 14;
  const itemH = (m) => (m.kind === "intro" ? HGT.intro : m.kind === "chip" ? HGT.chip : m.kind === "dots" ? HGT.dots : m.kind === "heart" ? HGT.heart : m.text.length * 46 + 24);

  // ---------------------------------------------------------------- typing scripts: what is in the input row, key by key
  // events: [t, draftText, keyPressed|null]; the draft at time t is the last event at or before t
  function typeSeq(t0, t1, text, seed, from) {
    const r = rng(seed), n = text.length, ev = []; let acc = 0; const w = []; for (let i = 0; i < n; i++) { const x = 0.7 + r() * 0.9 + (text[i] === " " ? 0.5 : 0); w.push(x); acc += x; }
    let t = t0; for (let i = 0; i < n; i++) { t += (w[i] / acc) * (t1 - t0); ev.push([t, text.slice(0, i + 1), text[i].toUpperCase()]); }
    return ev;
  }
  function delSeq(t0, from, step) { const ev = []; for (let i = from.length - 1; i >= 0; i--) ev.push([t0 + (from.length - i) * step, from.slice(0, i), "BKSP"]); return ev; }
  const D_G = typeSeq(A(1, 0.45), SEND2 - 0.35, "WHY IS MY PHONE SHOUTING?", 5);
  const SORRY = "Sorry, I can't come.";
  const D_L = typeSeq(A(3, 0.55), A(3, 3.0), SORRY, 9);
  const del1 = delSeq(A(4, 0.1), SORRY, 0.05), re1 = typeSeq(A(4, 1.25), A(4, 2.35), SORRY, 14), del2 = delSeq(A(4, 2.75), SORRY, 0.05);
  const DRAFT = { g: D_G.concat([[SEND2, "", "SEND"]]), l: D_L.concat(del1, re1, del2) };
  if (CFG && CFG.drafts) { DRAFT.g = []; DRAFT.l = []; CFG.drafts.forEach((d, n) => { DRAFT[d.owner] = DRAFT[d.owner].concat(typeSeq(A(d.line, d.t0), A(d.line, d.t1), d.text, 5 + n), d.send ? [[A(d.line, d.send), "", "SEND"]] : []); }); }
  DRAFT.l.sort((a, b) => a[0] - b[0]);
  function draftAt(owner, t) { const ev = DRAFT[owner]; let cur = ["", null, -9]; for (let i = 0; i < ev.length; i++) if (ev[i][0] <= t) cur = [ev[i][1], ev[i][2], ev[i][0]]; else break; return { text: cur[0], key: cur[1], since: t - cur[2] }; }


    return { NL: NL, ST: ST, shotOf: shotOf, wordAt: wordAt, A: A, MSG: MSG, DRAFT: DRAFT, draftAt: draftAt, SEND2: SEND2, tStudy: tStudy, tShout: tShout, HGT: HGT, GAP: GAP, itemH: itemH, rng: rng };
  }
  g.TSE = { build: build, rng: rng };
})(typeof window !== "undefined" ? window : module.exports);
