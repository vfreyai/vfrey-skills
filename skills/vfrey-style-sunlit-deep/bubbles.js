// Sunlit Deep: breath bubbles as a pure function of time (seek-safe, no Rapier needed). Same API as the film's baked-physics version:
// __bubbles.init({ duration, groups: [{ n, t0, t1, seed }] }), __bubbles.at(i, t) -> { x, y, r, a, te } or null (x, y offsets in px from the emit point).
// Rise follows a drag-limited climb (terminal speed ~2.6 units a second, 1 unit = 100 px), a sway grows with age, and each bubble swells as it
// rises (Boyle). For bubbles that push each other aside, bake them with vfrey-physics (bakeWorld, poseAt) and keep this same API.
(function (g) {
  "use strict";
  var UNIT = 100, info = [];
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6d2b79f5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function init(cfg) {
    info = [];
    cfg.groups.forEach(function (gr, gi) {
      var r = rng(gr.seed || 7 + gi);
      for (var k = 0; k < gr.n; k++) info.push({ r0: 0.07 + r() * 0.12, te: gr.t0 + ((gr.t1 - gr.t0) * (k + r() * 0.7)) / gr.n, ph: r() * 6.28, sway: 0.5 + r() * 1.2, v: 2.2 + r() * 0.8, x0: (r() - 0.5) * 0.3 });
    });
    return Promise.resolve();
  }
  function at(i, t) {
    var o = info[i]; if (!o) return null;
    var age = t - o.te; if (age < 0 || age > 9) return null;
    var tau = 0.42, rise = o.v * (age - tau * (1 - Math.exp(-age / tau)));
    var x = o.x0 + o.sway * 0.16 * Math.sin(age * 1.6 + o.ph) * (1 - Math.exp(-age * 0.8));
    return { x: x * UNIT, y: -rise * UNIT, r: o.r0 * UNIT * (1 + 0.1 * rise), a: Math.min(1, age / 0.25) * 0.95, te: o.te };
  }
  g.__bubbles = { init: init, at: at, ready: Promise.resolve(), emitAt: function (i) { return info[i] ? info[i].te : 0; } };
})(window);
