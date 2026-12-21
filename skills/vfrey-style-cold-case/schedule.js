// Cold Case schedule: shots and clue events as pure functions of the spoken line and word times (seek-safe).
// Used by the scene (browser) and by make-cues.js (node). One shot per spoken line (4 to 8 lines).
//   CC_schedule.build(timing, cfg)
//   cfg.events   { name: [line, "wordRegex", offsetSec] }  the time of that spoken word (or the line start when no word matches) plus the offset
//   result       { shots:[{id,i,t0,t1}], ev:{name:t}, shotAt(t), end }
(function (g) {
  "use strict";
  var LETTERS = "ABCDEFGH";
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function wordT(timing, line, re, fb) {
    var L = timing.lines[line]; if (!L) return fb;
    var rx = new RegExp(re, "i");
    for (var i = 0; i < timing.words.length; i++) {
      var w = timing.words[i];
      if (w.line === line && rx.test(String(w.text).replace(/[^\w.]/g, ""))) return w.start;
    }
    return L.start + fb;
  }
  function build(timing, cfg) {
    cfg = cfg || {};
    var lines = timing.lines, end = timing.durationSec, n = Math.min(8, Math.max(1, lines.length)), shots = [];
    for (var i = 0; i < n; i++) shots.push({ id: LETTERS[i], i: i, t0: i === 0 ? 0 : Math.max(0, lines[i].start - 0.2), t1: i === n - 1 ? end : Math.max(0, lines[i + 1].start - 0.2) });
    var ev = {};
    Object.keys(cfg.events || {}).forEach(function (k) {
      var d = cfg.events[k]; if (!d) { ev[k] = 1e9; return; } ev[k] = wordT(timing, d[0], d[1], 0.3) + (d[2] || 0);
    });
    return { shots: shots, ev: ev, end: end, lines: lines,
      shotAt: function (t) { var s = shots[0]; for (var k = 0; k < shots.length; k++) if (t >= shots[k].t0 - 1e-6) s = shots[k]; return s; } };
  }
  var api = { build: build, clamp: clamp };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else g.CC_schedule = api;
})(typeof window !== "undefined" ? window : globalThis);
