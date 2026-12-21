// Cold Case rope bake: verlet ropes stepped at a fixed 1/60 s from t = 0, recorded, looked up by time (vfrey-physics rules 1 to 5, no engine needed).
// RopeBake.bake({ ropes:[{ax,ay,n,seg,seed,fixed}], anchorAt(t,i)->[x,y], duration, accel(t)->[ax,ay] }) -> baked ; RopeBake.pose(baked, i, t) -> array of [x,y]
(function (g) {
  "use strict";
  var STEP = 1 / 60;
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6d2b79f5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function bake(o) {
    var steps = Math.ceil(o.duration / STEP) + 2, ropes = o.ropes, out = [];
    ropes.forEach(function (r, ri) {
      var n = r.n, px = new Float64Array(n), py = new Float64Array(n), qx = new Float64Array(n), qy = new Float64Array(n), rec = new Float32Array(steps * n * 2), rnd = rng(r.seed || ri + 1);
      var a0 = o.anchorAt(0, ri);
      for (var k = 0; k < n; k++) { px[k] = a0[0] + (r.dx || 0) * k * r.seg + (rnd() - 0.5) * 1.5; py[k] = a0[1] + (r.dy == null ? 1 : r.dy) * k * r.seg; qx[k] = px[k]; qy[k] = py[k]; }
      var ph = rnd() * 6.28, ph2 = rnd() * 6.28;
      for (var s = 0; s < steps; s++) {
        var t = s * STEP, a = o.anchorAt(t, ri), ac = o.accel ? o.accel(t) : [0, 0];
        var wind = (r.wind == null ? 1 : r.wind) * (130 * Math.sin(t * 0.9 + ph) + 80 * Math.sin(t * 2.3 + ph2) + 70);
        for (var k2 = 1; k2 < n; k2++) {
          var vx = (px[k2] - qx[k2]) * 0.985, vy = (py[k2] - qy[k2]) * 0.985;
          qx[k2] = px[k2]; qy[k2] = py[k2];
          px[k2] += vx + (wind * (0.5 + k2 / n) + 90 * Math.sin(t * 2.03 + ph) - ac[0]) * STEP * STEP; py[k2] += vy + (380 - ac[1]) * STEP * STEP;
        }
        px[0] = a[0]; py[0] = a[1];
        for (var it = 0; it < 6; it++) {
          px[0] = a[0]; py[0] = a[1];
          for (var j = 0; j < n - 1; j++) {
            var dx = px[j + 1] - px[j], dy = py[j + 1] - py[j], d = Math.sqrt(dx * dx + dy * dy) || 1e-6, diff = (d - r.seg) / d, w0 = j === 0 ? 0 : 0.5, w1 = j === 0 ? 1 : 0.5;
            px[j] += dx * diff * w0; py[j] += dy * diff * w0; px[j + 1] -= dx * diff * w1; py[j + 1] -= dy * diff * w1;
          }
        }
        for (var m = 0; m < n; m++) { rec[(s * n + m) * 2] = px[m]; rec[(s * n + m) * 2 + 1] = py[m]; }
      }
      out.push({ n: n, rec: rec, steps: steps });
    });
    return out;
  }
  function pose(b, i, t, into) {
    var r = b[i], f = Math.max(0, Math.min(r.steps - 2, t / STEP)), a = Math.floor(f), u = f - a, res = into || [];
    for (var m = 0; m < r.n; m++) {
      var i0 = (a * r.n + m) * 2, i1 = ((a + 1) * r.n + m) * 2;
      res[m] = [r.rec[i0] + (r.rec[i1] - r.rec[i0]) * u, r.rec[i0 + 1] + (r.rec[i1 + 1] - r.rec[i0 + 1]) * u];
    }
    res.length = r.n; return res;
  }
  var api = { bake: bake, pose: pose, rng: rng };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else g.RopeBake = api;
})(typeof window !== "undefined" ? window : globalThis);
