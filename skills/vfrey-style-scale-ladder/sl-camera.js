// Scale Ladder camera: the pull-back as an eased staircase in log10 space (seek-safe, a pure function of t).
//   SL.camera(timing, cfg) -> { at(t), shots, D, repriseAt }
//   cfg.levels  one entry per spoken line: { id, L, ax, ay, cut? }
//                 L   log10 of the frame width in metres at the hold (the frame is 720 design px wide)
//                 ax, ay  where the YOU point sits on screen at the hold (design px)
//                 cut true: this line is a hard cut back to the first level (the payoff), not a pull-back step
//   Each line i >= 1: the transfer to its level ends cfg.lag seconds after the line starts and lasts D_i seconds
//   (sine in and out, D_i = (1.3 + 0.28 x decades) x cfg.dscale (default 1; a very short film may use 0.6), arrival forced by the line timing). Between transfers the
//   scale creeps at cfg.creep decades a second (a hold is never frozen), the YOU point stays where it is.
(function (g) {
  "use strict";
  var S = g.SL;
  function build(T, cfg) {
    var lines = T.lines, n = Math.min(cfg.levels.length, lines.length), END = T.durationSec;
    var lag = cfg.lag == null ? 0.5 : cfg.lag, creep = cfg.creep == null ? 0.025 : cfg.creep;
    var lv = cfg.levels.slice(0, n).map(function (l) { return Object.assign({}, l); });
    var steps = []; // the pull-back transfers
    var prev = 0, e = [0], d = [0], D = [0], early = cfg.early == null ? 0.8 : cfg.early, first = cfg.firstHold == null ? 2.7 : cfg.firstHold, minHold = 0.6;
    for (var i = 1; i < n; i++) {
      if (lv[i].cut) break;
      var dec = Math.abs(lv[i].L - lv[prev].L);
      var Di = (1.3 + 0.28 * dec) * (cfg.dscale || 1);
      // the transfer leaves the last words of the previous line (so every number is read on a held level) and arrives soon after the next line starts
      var st = Math.max(lines[i - 1].end - early, e[prev] + minHold, i === 1 ? first : 0);
      d[i] = st; e[i] = st + Di; D[i] = Di; steps.push(i); prev = i;
    }
    var cutI = -1; for (var c = 1; c < n; c++) if (lv[c].cut) { cutI = c; break; }
    var cutT = cutI > 0 ? Math.max(e[prev] + 0.5, lines[cutI].start - 0.2) : END + 1;
    var last = prev;
    function holdState(i, t) { // creeping hold at level i
      var l = lv[i], c = S.clamp((t - e[i]) * creep, 0, 0.12);
      return { L: l.L + c, ax: l.ax, ay: l.ay };
    }
    function at(t) {
      if (t >= cutT) {
        var h = lv[0], p = S.clamp((t - cutT) / Math.max(0.5, END - cutT), 0, 1);
        return { L: h.L - 0.045 * S.sine(p), ax: lv[cutI].ax, ay: lv[cutI].ay, u: 0, k: 0, trans: null, hold: false, repr: true, rp: p, t: t };
      }
      // find the segment
      var i, k = 0;
      for (i = 1; i <= last; i++) { if (!(i in d)) continue; if (t >= d[i] && t < e[i]) { k = i; break; } if (t >= e[i]) k = i; }
      var tr = null;
      if (k >= 1 && t >= d[k] && t < e[k]) tr = k; // in the transfer to level k
      if (tr) {
        var from = holdState(prevOf(tr), d[tr]), to = lv[tr], p2 = (t - d[tr]) / D[tr], q = S.sine(p2);
        return { L: S.lerp(from.L, to.L, q), ax: S.lerp(from.ax, to.ax, q), ay: S.lerp(from.ay, to.ay, q), u: prevOf(tr) + q * (tr - prevOf(tr)), k: q < 0.5 ? prevOf(tr) : tr, trans: tr, p: p2, q: q, hold: false, t: t };
      }
      var st = holdState(k, t);
      return { L: st.L, ax: st.ax, ay: st.ay, u: k, k: k, trans: null, hold: true, t: t };
    }
    function prevOf(i) { var j = i - 1; while (j > 0 && !(j in e)) j--; return j; }
    var shots = [];
    for (var s = 0; s < n; s++) shots.push({ i: s, t0: s === 0 ? 0 : (s === cutI ? cutT : Math.max(0, lines[s].start - 0.2)), t1: s === n - 1 ? END : Math.max(0, lines[s + 1].start - 0.2), level: lv[s] });
    return { at: at, e: e, d: d, D: D, cutT: cutT, cutI: cutI, shots: shots, levels: lv, last: last, ppm: function (L) { return 720 / Math.pow(10, L); } };
  }
  g.SL.camera = build;
})(typeof window !== "undefined" ? window : globalThis);
