// Sunlit Deep: when each shot starts and when each song ring is emitted, as a pure function of the spoken line times.
// The scene (browser) and make-cues.js (node) both call SD_schedule.plan(timing), so the sound accents land on the rings.
// Shot kinds: A hook (one singer), B choir (the same song in many mouths), C tune (a rocky shelf, gold song),
// D crossing (a wave front passes from whale to whale), E open sea (huge arcs, a school), F listening (rings run in), G payoff.
(function (g) {
  "use strict";
  var MIDS = { 0: [], 1: ["C"], 2: ["B", "C"], 3: ["B", "C", "F"], 4: ["B", "C", "D", "F"], 5: ["B", "C", "D", "E", "F"] };
  function build(lines, end, opts) {
    opts = opts || {};
    var n = lines.length, cut = function (i) { return Math.max(0, lines[i].start - 0.25); };
    var m = Math.max(0, n - 2), kinds = ["A"], starts = [0], j;
    if (m <= 5) { MIDS[m].forEach(function (k, i) { kinds.push(k); starts.push(1 + i); }); }
    else { MIDS[5].forEach(function (k, i) { kinds.push(k); starts.push(1 + Math.floor((i * m) / 5)); }); }
    if (n >= 2) { kinds.push("G"); starts.push(n - 1); }
    var shots = kinds.map(function (id, i) { return { id: id, t0: i ? cut(starts[i]) : 0, t1: i < kinds.length - 1 ? cut(starts[i + 1]) : end }; });
    var S = {}; shots.forEach(function (s) { S[s.id] = s; });
    var pulses = [], t; // { t, kind: "cool" | "gold", shot, label?, front?, dir?, last? }
    var tl = opts.labelA != null ? opts.labelA : S.A.t0 + 1.6, tLab = Math.max(0.2, tl - 0.9); // the ring that carries the label is sung just before the word
    for (t = tLab - 1.6 * Math.floor((tLab + 1.7) / 1.6); t < S.A.t1; t += 1.6) pulses.push({ t: t, kind: "cool", shot: "A", label: Math.abs(t - tLab) < 1e-6 });
    if (S.B) for (t = S.B.t0 - 0.9; t < S.B.t1; t += 2.5) pulses.push({ t: Math.max(S.B.t0 - 0.4, t), kind: "cool", shot: "B" });
    if (S.C) for (t = S.C.t0 + 0.2; t < S.C.t1; t += 1.7) pulses.push({ t: t, kind: "gold", shot: "C" });
    if (S.D) {
      var fD = opts.frontD != null ? opts.frontD : S.D.t0 + 0.3;
      pulses.push({ t: fD, kind: "gold", shot: "D", front: true });
      for (t = fD + 0.6; t < S.D.t1 - 0.4; t += 1.35) pulses.push({ t: t, kind: "gold", shot: "D" });
    }
    if (S.E) for (t = S.E.t0 + 0.2; t < S.E.t1; t += 2.0) pulses.push({ t: t, kind: "gold", shot: "E" });
    if (S.F) {
      for (t = S.F.t0 + 0.2; t < S.F.t1 - 0.7; t += 1.8) pulses.push({ t: t, kind: "gold", shot: "F", dir: -1 });
      pulses.push({ t: S.F.t1 - 0.5, kind: "gold", shot: "F", dir: 1 });
    }
    if (S.G) {
      for (t = S.G.t0 + 0.15; t < end - 0.9; t += 2.0) pulses.push({ t: t, kind: "gold", shot: "G" });
      pulses.push({ t: Math.max(S.G.t0 + 0.2, end - 1.35), kind: "gold", shot: "G", last: true });
    }
    return { shots: shots, pulses: pulses, end: end };
  }
  // plan(timing): timing is vfrey.timing (browser) or timing.json (node): { durationSec, lines: [{start,end}], words: [{text,start}] }
  function plan(timing) {
    var end = timing.durationSec, words = timing.words || [];
    var s0 = build(timing.lines, end), num = function (a, b) {
      for (var i = 0; i < words.length; i++) if (/\d/.test(String(words[i].text)) && words[i].start >= a - 0.01 && words[i].start < b) return words[i];
      return null;
    };
    var A = s0.shots[0], D = s0.shots.filter(function (s) { return s.id === "D"; })[0];
    var wa = num(A.t0, A.t1), wd = D ? num(D.t0, D.t1) : null;
    return build(timing.lines, end, { labelA: wa ? wa.start : A.t0 + 1.6, frontD: wd ? Math.max(D.t0, wd.start - 0.45) : null });
  }
  var api = { build: build, plan: plan };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else g.SD_schedule = api;
})(typeof window !== "undefined" ? window : globalThis);
