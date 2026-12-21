// Gravity Well schedule: shots, dial clock and readout as pure functions of the spoken line times (seek-safe).
// Used by the scene (browser) and by make-cues.js (node). One shot per spoken line (4 to 8 lines).
//
//   GW_schedule.build(timing, cfg)
//   cfg.plan    template letters per line, e.g. ["A","B","D","F","H"]; default depends on the line count (see PLANS)
//   cfg.stages  the dial numbers, in order. Each: { line, word, text, ratio, ramp }
//                 line   index of the spoken line that carries the numeral
//                 word   regex source matched against the spoken words of that line, e.g. "^2$"
//                 text   what the window shows when the word is said, e.g. "2 h"
//                 ratio  how many times faster the OUTSIDE hand runs than YOU from that word on (1 = same)
//                 ramp   optional line index where the "..." and the climb start (usually the line before)
//   the readout shows only these numbers, on the spoken word: YOU keeps the first stage's text, OUTSIDE moves to each next one; no placeholders
//   cfg.freeze  optional (not used by the film: a hovering observer is slowed by a large finite factor, never infinitely) { line, word, text }: on that word the window shows text (e.g. "∞ h"); YOUR hand has begun to stop
//               at cfg.freeze.stopLine (default the same line), the outside hand keeps the last ratio
(function (g) {
  "use strict";
  var TAU = Math.PI * 2;
  var PLANS = { 4: ["A", "D", "F", "H"], 5: ["A", "B", "D", "F", "H"], 6: ["A", "B", "D", "E", "F", "H"], 7: ["A", "B", "C", "D", "E", "F", "H"], 8: ["A", "B", "C", "D", "E", "F", "G", "H"] };
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function sine(p) { p = clamp(p, 0, 1); return 0.5 - 0.5 * Math.cos(Math.PI * p); }
  function findWord(words, line, re) {
    if (!line) return null;
    for (var i = 0; i < words.length; i++) { var w = words[i]; if (w.start >= line.start - 0.03 && w.start <= line.end + 0.05 && re.test(String(w.text).replace(/[^\w.]/g, ""))) return w; }
    return null;
  }
  function build(timing, cfg) {
    cfg = cfg || {};
    var lines = timing.lines, words = timing.words, end = timing.durationSec, n = Math.min(8, Math.max(1, lines.length));
    var plan = cfg.plan || PLANS[clamp(n, 4, 8)] || PLANS[8];
    var shots = [];
    for (var i = 0; i < n; i++) {
      shots.push({ id: i, tpl: plan[Math.min(i, plan.length - 1)], i: i, t0: i === 0 ? 0 : Math.max(0, lines[i].start - 0.2), t1: i === n - 1 ? end : Math.max(0, lines[i + 1].start - 0.2) });
    }
    var stages = [];
    (cfg.stages || []).forEach(function (s) {
      if (!lines[s.line]) return;
      var w = findWord(words, lines[s.line], new RegExp(s.word)), t = w ? w.start : lines[s.line].start + 1.2;
      var rl = s.ramp == null ? null : lines[s.ramp];
      stages.push({ t: t, text: s.text, ratio: s.ratio, ramp: rl ? rl.start + 0.15 : null });
    });
    var fr = null;
    if (cfg.freeze && lines[cfg.freeze.line]) {
      var fw = findWord(words, lines[cfg.freeze.line], new RegExp(cfg.freeze.word)), sl = lines[cfg.freeze.stopLine == null ? cfg.freeze.line : cfg.freeze.stopLine];
      fr = { t: fw ? fw.start : lines[cfg.freeze.line].end - 0.9, text: cfg.freeze.text, stop: sl.start + 0.2 };
    }
    var tStop = fr ? fr.stop : 1e9;
    var readout = []; // numbers only, each on the word the voice says; nothing is shown before the first one
    stages.forEach(function (s, k) { readout.push({ t: s.t - (k === 0 ? 0.1 : 0.05), text: s.text }); });
    if (fr) readout.push({ t: fr.t - 0.15, text: fr.text });
    readout.sort(function (a, b) { return a.t - b.t; });
    var rmax = 1; stages.forEach(function (s) { rmax = Math.max(rmax, s.ratio); });
    function ratio(t) {
      var r = 1;
      for (var k = 0; k < stages.length; k++) {
        var s = stages[k], from = k ? stages[k - 1].ratio : 1;
        if (s.ramp == null) { if (t >= s.t) r = s.ratio; continue; }
        if (t < s.ramp) break;
        r = t >= s.t ? s.ratio : Math.exp(Math.log(from) + (Math.log(s.ratio) - Math.log(from)) * sine((t - s.ramp) / Math.max(0.2, s.t - s.ramp)));
      }
      return r;
    }
    function youFactor(t) { return t <= tStop ? 1 : 1 - 0.965 * sine((t - tStop) / 3.2); }
    // the OUTSIDE hand turns at the square root of the ratio so it stays readable at 30 fps (the number carries the true factor)
    function hand(r) { return Math.sqrt(r); }
    var STEP = 1 / 60, m = Math.ceil(end / STEP) + 2, you = new Float64Array(m), out = new Float64Array(m), W0 = 1 / 7; // one turn = one hour = 7 s
    for (var j = 1; j < m; j++) { var tt = j * STEP; you[j] = you[j - 1] + W0 * youFactor(tt) * STEP; out[j] = out[j - 1] + W0 * hand(ratio(tt)) * STEP; }
    function at(arr, t) { var f = clamp(t / STEP, 0, m - 1), a = Math.floor(f), b = Math.min(a + 1, m - 1); return arr[a] + (arr[b] - arr[a]) * (f - a); }
    function closeness(t) { return rmax > 1 ? clamp(Math.log(ratio(t)) / Math.log(rmax), 0, 1) : 0; }
    var key = { stages: stages, freeze: fr, tStop: tStop, rmax: rmax, climbStart: stages.length && stages[0].ramp != null ? stages[0].ramp : (stages.length ? stages[0].t : 0) };
    return { shots: shots, key: key, readout: readout, ratio: ratio, closeness: closeness, end: end,
      youAngle: function (t) { return at(you, t) * TAU; }, outAngle: function (t) { return at(out, t) * TAU; },
      youRate: function (t) { return W0 * youFactor(t); }, outRate: function (t) { return W0 * hand(ratio(t)); },
      shotAt: function (t) { var s = shots[0]; for (var k = 0; k < shots.length; k++) if (t >= shots[k].t0 - 1e-6) s = shots[k]; return s; } };
  }
  var api = { build: build, PLANS: PLANS, clamp: clamp, sine: sine };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else g.GW_schedule = api;
})(typeof window !== "undefined" ? window : globalThis);
