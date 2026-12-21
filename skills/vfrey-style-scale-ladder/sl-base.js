// Scale Ladder: shared helpers (seeded random, noise, easing, palette, true constants, unit labels).
// Everything here is a pure function of its inputs: no Date.now, no Math.random, no requestAnimationFrame.
(function (g) {
  "use strict";
  var TAU = Math.PI * 2;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var lerp = function (a, b, k) { return a + (b - a) * k; };
  var sine = function (p) { return 0.5 - 0.5 * Math.cos(Math.PI * clamp(p, 0, 1)); };
  var smooth = function (v, a, b) { var p = clamp((v - a) / (b - a), 0, 1); return p * p * (3 - 2 * p); };
  var out4 = function (p) { return 1 - Math.pow(1 - clamp(p, 0, 1), 4); };
  var rng = function (seed) { var a = seed >>> 0; return function () { a = (a + 0x6d2b79f5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  // value noise in 2D, seeded: returns 0..1, smooth
  function noiser(seed) {
    var P = new Float32Array(256 * 256), r = rng(seed);
    for (var i = 0; i < P.length; i++) P[i] = r();
    function at(ix, iy) { return P[((iy & 255) << 8) | (ix & 255)]; }
    return function (x, y) {
      var ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
      var sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
      var a = at(ix, iy), b = at(ix + 1, iy), c = at(ix, iy + 1), d = at(ix + 1, iy + 1);
      return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
    };
  }
  function mix(c1, c2, k) { // hex colours, k 0..1
    var a = parseInt(c1.slice(1), 16), b = parseInt(c2.slice(1), 16);
    var r = Math.round(lerp(a >> 16, b >> 16, k)), gg = Math.round(lerp((a >> 8) & 255, (b >> 8) & 255, k)), bb = Math.round(lerp(a & 255, b & 255, k));
    return "rgb(" + r + "," + gg + "," + bb + ")";
  }
  // The palette: midnight ground, cream linework, gold and coral accents (no violet)
  var PAL = {
    night0: "#060c1c", night1: "#0b1630", night2: "#12274d", night3: "#1b3a63",
    cream: "#f7ecd4", paper: "#efe0bd", gold: "#ffcf6b", amber: "#f59f45", coral: "#ff6b57", rose: "#c8647a",
    mint: "#7ee0c0", ice: "#9cc8ff", sea: "#1d5f8f", seaDeep: "#0f3566", land: "#6fa571", landDark: "#4c8561", sand: "#d9bd82",
    ink: "#0a1226", dusk0: "#1b2250", dusk1: "#5a3f78", dusk2: "#c8647a", dusk3: "#f6b27a"
  };
  // True constants (SI). Sources are listed in NOTES.md and in the skill's reference.md.
  var C = {
    LY: 9.4607304725808e15,      // metres in one light-year (IAU)
    AU: 1.495978707e11,          // metres in one astronomical unit (IAU 2012)
    R_EARTH: 6.371e6,            // mean radius (NASA Earth fact sheet)
    R_MOON: 1.7374e6,            // mean radius
    D_MOON: 3.844e8,             // mean distance Earth to Moon
    R_SUN: 6.957e8,              // nominal solar radius (IAU 2015)
    R_GALAXY: 50000 * 9.4607304725808e15, // half of the 100,000 light-years usual width
    D_SUN_GC: 26700 * 9.4607304725808e15, // Sun to galactic centre, about 26,700 light-years (GRAVITY 2019: 8.18 kpc)
    R_UNIVERSE: 46.5e9 * 9.4607304725808e15 // observable universe radius, 46.5 billion light-years (diameter 93)
  };
  // Orbits: semi-major axis in AU, sidereal period in years (NASA planetary fact sheets)
  var PLANETS = [
    { n: "Mercury", a: 0.387, T: 0.241, col: "#c9b8a2", r: 2.4397e6 },
    { n: "Venus", a: 0.723, T: 0.615, col: "#f0d49a", r: 6.0518e6 },
    { n: "Earth", a: 1.0, T: 1.0, col: "#6fb7ff", r: 6.371e6 },
    { n: "Mars", a: 1.524, T: 1.881, col: "#e5765a", r: 3.3895e6 },
    { n: "Jupiter", a: 5.203, T: 11.86, col: "#e3b983", r: 6.9911e7 },
    { n: "Saturn", a: 9.537, T: 29.46, col: "#f1d28b", r: 5.8232e7 },
    { n: "Uranus", a: 19.19, T: 84.0, col: "#9fe3ea", r: 2.5362e7 },
    { n: "Neptune", a: 30.07, T: 164.8, col: "#5c8cff", r: 2.4622e7 }
  ];
  // Unit labels for a length in metres, used by the scale bar and the dimension lines.
  function grp(n) { var s = String(Math.round(n)); return s.replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  function lenLabel(m) {
    var ly = m / C.LY, au = m / C.AU, km = m / 1000;
    if (ly >= 1) { if (ly >= 1e9) return grp(ly / 1e9) + " billion light-years"; if (ly >= 1e6) return grp(ly / 1e6) + " million light-years"; return grp(ly) + " light-year" + (Math.round(ly) === 1 ? "" : "s"); }
    if (au >= 1.4) return grp(au) + " AU";
    if (km >= 1e6) return grp(km / 1e6) + " million km";
    if (km >= 1) return grp(km) + " km";
    if (m >= 1) return grp(m) + " m";
    return Math.round(m * 100) + " cm";
  }
  // a "nice" length (1, 2 or 5 times a power of ten) for a scale bar that is between lo and hi pixels long; km below 1 AU, AU out to 1 light-year, then light-years
  function niceBar(ppm, lo, hi) {
    var best = null, mult = [1, 2, 5], units = [1, C.AU, C.LY];
    for (var ui = 0; ui < units.length; ui++) for (var k = -1; k < 12; k++) for (var mi = 0; mi < 3; mi++) {
      var c = mult[mi] * Math.pow(10, k) * units[ui], px = c * ppm;
      if (px < lo || px > hi) continue;
      var ok = (ui === 0 && c < 1.4 * C.AU) || (ui === 1 && c >= 1.4 * C.AU && c < 0.99 * C.LY) || (ui === 2 && c >= 0.99 * C.LY);
      if (ok && (best == null || Math.abs(Math.log(px / 170)) < Math.abs(Math.log(best.px / 170)))) best = { m: c, px: px };
    }
    return best;
  }
  g.SL = g.SL || {};
  Object.assign(g.SL, { TAU: TAU, clamp: clamp, lerp: lerp, sine: sine, smooth: smooth, out4: out4, rng: rng, noiser: noiser, mix: mix, PAL: PAL, C: C, PLANETS: PLANETS, grp: grp, lenLabel: lenLabel, niceBar: niceBar });
})(typeof window !== "undefined" ? window : globalThis);
