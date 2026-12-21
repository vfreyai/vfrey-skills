// Found Tape: shared helpers and the palette. Every function is a pure function of its inputs (seeded rng only, no Date.now, no Math.random).
(function (g) {
  "use strict";
  var TAU = Math.PI * 2;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var lerp = function (a, b, k) { return a + (b - a) * k; };
  var sine = function (p) { return 0.5 - 0.5 * Math.cos(Math.PI * clamp(p, 0, 1)); };
  var smooth = function (v, a, b) { var p = clamp((v - a) / (b - a), 0, 1); return p * p * (3 - 2 * p); };
  var out4 = function (p) { return 1 - Math.pow(1 - clamp(p, 0, 1), 4); };
  var out3 = function (p) { return 1 - Math.pow(1 - clamp(p, 0, 1), 3); };
  var in3 = function (p) { p = clamp(p, 0, 1); return p * p * p; };
  var rng = function (seed) { var a = seed >>> 0; return function () { a = (a + 0x6d2b79f5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  // a hash of two integers to 0..1 (tear bands, grain offsets, flicker): same inputs, same number
  var hash = function (a, b) { var h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  var PAL = {
    skyTop: "#28322B", skyMid: "#46544A", skyLow: "#6C7A6B", cloud: "#8B987F", cloudDark: "#3A463C",
    far: "#222A23", ground: "#2C342C", groundHi: "#44503F", groundDeep: "#151A16", deep: "#0B0E0C",
    wall: "#9AA692", wallShade: "#6B7867", wallDark: "#46503F", trim: "#C2CCB8", roof: "#3C473E", roofHi: "#5A6A5A",
    glass: "#171D19", glassHi: "#3F4D44", bright: "#B8C2B0", mid: "#6F7C6C", dust: "#7A8776",
    lamp: "#F2E7A0", lampCore: "#FFF8D8", lampDeep: "#C9A94A", white: "#F4F4F0", blue: "#2B3FC4", rec: "#E02020"
  };
  g.FT = { TAU: TAU, clamp: clamp, lerp: lerp, sine: sine, smooth: smooth, out4: out4, out3: out3, in3: in3, rng: rng, hash: hash, PAL: PAL };
})(window);
