// Gravity Well debris, seek-safe and Rapier-free: rocks and ice spiral into the hole on pure-function orbits.
// Same API as the film's Rapier bake (see helpers.md): GW_debris.init({ duration, seed, n, early }), GW_debris.at(i, t) -> { x, z, a, size, vis } or null.
// x, z are in the disc plane in units of the shadow radius (the hole is the origin, radius 1). Swap in the baked version from helpers.md for rocks that bump.
(function (g) {
  "use strict";
  var K = 3.9, STEP = 1 / 30, info = [], tabs = [];
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6d2b79f5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function init(cfg) {
    info = []; tabs = [];
    var r = rng(cfg.seed || 11), dur = cfg.duration + 0.5, steps = Math.ceil(dur / STEP) + 2;
    for (var i = 0; i < cfg.n; i++) {
      var early = i < cfg.early, rad = early ? 1.6 + r() * 1.5 : 2.5 + r() * 0.7, ang = r() * Math.PI * 2;
      var te = early ? 0 : 0.6 + ((cfg.duration - 3.5) * (i - cfg.early + r() * 0.8)) / (cfg.n - cfg.early);
      var size = 0.05 + Math.pow(r(), 1.7) * 0.13, damp = 0.010 + r() * 0.022, spin = (r() - 0.5) * 5, a0 = r() * 6.28, seed = r();
      var tab = [], th = ang, rr = rad, swallow = Infinity;
      // circular speed sqrt(K / r) loses a little to drag each step, so the orbit decays inward
      for (var s = 0; s < steps; s++) {
        var t = te + s * STEP; if (t > dur) break;
        tab.push([rr, th]);
        var om = Math.sqrt(K / (rr * rr * rr)); th += om * STEP; rr -= (damp * 3.0 * rr + 0.004) * STEP * (0.9 + 0.2 * seed);
        if (rr < 1.0) { swallow = t + STEP; break; }
      }
      info.push({ te: te, size: size, swallow: swallow, seed: seed, spin: spin, a0: a0 }); tabs.push(tab);
    }
    return Promise.resolve();
  }
  function at(i, t) {
    var o = info[i]; if (!o || t < o.te - 0.001 || t > o.swallow + 0.001) return null;
    var tab = tabs[i], f = (t - o.te) / STEP, a = Math.max(0, Math.min(tab.length - 1, Math.floor(f))), b = Math.min(a + 1, tab.length - 1), k = f - a;
    var rr = tab[a][0] + (tab[b][0] - tab[a][0]) * k, th = tab[a][1] + (tab[b][1] - tab[a][1]) * k;
    var enter = o.te === 0 ? 1 : Math.min(1, (t - o.te) / 0.5), lose = o.swallow === Infinity ? 1 : Math.min(1, Math.max(0, (o.swallow - t) / 0.35));
    return { x: Math.cos(th) * rr, z: Math.sin(th) * rr, a: o.a0 + o.spin * (t - o.te), size: o.size, vis: Math.min(enter, lose), seed: o.seed, r: rr };
  }
  g.GW_debris = { init: init, at: at, count: function () { return info.length; }, info: function () { return info; }, ready: Promise.resolve() };
})(typeof window !== "undefined" ? window : globalThis);
