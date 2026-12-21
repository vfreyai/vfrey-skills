// Parchment War: shared helpers and the old-map layer (parchment, ink sea, ink coast, woodcut mountains, rivers, territories).
// Every function is a pure function of its inputs: no Date.now, no Math.random, no requestAnimationFrame (seeded rng only).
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
  var outBack = function (p) { p = clamp(p, 0, 1); var c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2); };
  var rng = function (seed) { var a = seed >>> 0; return function () { a = (a + 0x6d2b79f5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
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
  var PAL = {
    parch: "#D9B98A", parchLight: "#E6CFA4", stain: "#B58B57", burn: "#7A5A35", ink: "#4A3520", inkDeep: "#2B1D14",
    sea: "#5E8C99", seaLight: "#9DBDBF", ivory: "#F4EEDF", ivory2: "#F3ECDD", gold: "#D4A23C", goldLight: "#F2C46B",
    red: "#B3262E", wax: "#A51E2A", moss: "#9AA34A", earth: "#D98B4B", purple: "#5B2A86", skin: "#F2C9A0", bronze: "#C28A2B"
  };
  var COSL = 0.81; // cos 36 degrees: one degree of longitude is 0.81 of a degree of latitude
  var LAND = typeof PW_LAND !== "undefined" ? PW_LAND : [];
  var nz = noiser(77);

  // pen wobble in the coast (seeded, in degrees): low frequency, so a close shot reads as hand drawn
  var RINGS = LAND.map(function (ring) {
    var minx = 1e9, maxx = -1e9, miny = 1e9, maxy = -1e9, pts = new Float32Array(ring.length * 2);
    for (var i = 0; i < ring.length; i++) {
      var x = ring[i][0], y = ring[i][1];
      var edge = x <= 4.01 || x >= 79.99 || y <= 8.01 || y >= 57.99;
      var wx = edge ? 0 : (nz(x * 9.1, y * 9.1) - 0.5) * 0.03 + (nz(x * 31, y * 31 + 9) - 0.5) * 0.008;
      var wy = edge ? 0 : (nz(x * 9.1 + 40, y * 9.1) - 0.5) * 0.03 + (nz(x * 31 + 3, y * 31) - 0.5) * 0.008;
      pts[i * 2] = x + wx; pts[i * 2 + 1] = y + wy;
      minx = Math.min(minx, x); maxx = Math.max(maxx, x); miny = Math.min(miny, y); maxy = Math.max(maxy, y);
    }
    return { p: pts, n: ring.length, b: [minx, maxx, miny, maxy] };
  });

  // camera: {lon, lat, P}: the map is turned east-up (as medieval maps were "oriented"): north is to the LEFT, east is UP.
  // screen x = CX - (lat - cam.lat) * P ; screen y = CY - (lon - cam.lon) * P * COSL
  var CX = 360, CY = 610;
  function mk(cam) {
    var P = cam.P, lon0 = cam.lon, lat0 = cam.lat;
    var f = function (lon, lat) { return [CX - (lat - lat0) * P + (cam.sx || 0), CY - (lon - lon0) * P * COSL + (cam.sy || 0)]; };
    f.P = P; f.cam = cam;
    f.inv = function (x, y) { return [lon0 - (y - CY - (cam.sy || 0)) / (P * COSL), lat0 - (x - CX - (cam.sx || 0)) / P]; };
    return f;
  }
  // degrees of longitude visible: used to cull
  function view(f, margin) {
    var a = f.inv(-margin, 1280 + margin), b = f.inv(720 + margin, -margin);
    return { lon0: Math.min(a[0], b[0]), lon1: Math.max(a[0], b[0]), lat0: Math.min(a[1], b[1]), lat1: Math.max(a[1], b[1]) };
  }

  // ---------------------------------------------------------------- parchment (screen space, drawn once)
  var parchCache = {};
  function parchment(K) {
    if (parchCache[K]) return parchCache[K];
    var w = Math.round(720 * K), h = Math.round(1280 * K), cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    var c = cv.getContext("2d"), n1 = noiser(5), n2 = noiser(11), n3 = noiser(23);
    var img = c.createImageData(w, h), d = img.data, base = [0xD9, 0xB9, 0x8A], stn = [0xB5, 0x8B, 0x57], brn = [0x7A, 0x5A, 0x35];
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      var u = x / w, v = y / h, X = x / K, Y = y / K;
      var low = n1(X * 0.0045, Y * 0.0045) * 0.6 + n1(X * 0.012 + 7, Y * 0.012) * 0.4;
      var fiber = n2(X * 0.5, Y * 0.045) * 0.5 + n2(X * 0.045 + 3, Y * 0.5) * 0.5;
      var blot = Math.max(0, n3(X * 0.0085, Y * 0.0085) - 0.58) * 2.6;
      var edge = Math.pow(Math.max(Math.abs(u - 0.5), Math.abs(v - 0.5)) * 2, 3.2);
      var corner = Math.pow(Math.hypot(u - 0.5, v - 0.5) * 1.414, 3.0);
      var burn = clamp(edge * 0.55 + corner * 0.55 + (n1(X * 0.02 + 40, Y * 0.02) - 0.5) * 0.25 * (edge + corner), 0, 0.92);
      var b = 0.9 + low * 0.2 + (fiber - 0.5) * 0.09;
      var r = base[0] * b, gg = base[1] * b, bl = base[2] * b;
      var sk = clamp(blot, 0, 0.6) + clamp(low - 0.62, 0, 0.3) * 0.5;
      r = lerp(r, stn[0], sk); gg = lerp(gg, stn[1], sk); bl = lerp(bl, stn[2], sk);
      r = lerp(r, brn[0], burn); gg = lerp(gg, brn[1], burn); bl = lerp(bl, brn[2], burn);
      var i4 = (y * w + x) * 4; d[i4] = r; d[i4 + 1] = gg; d[i4 + 2] = bl; d[i4 + 3] = 255;
    }
    c.putImageData(img, 0, 0);
    // folds: a crossing pair of faint creases (a light and a dark hairline)
    c.save(); c.scale(K, K);
    [[360, 0, 360, 1280, 0.5], [0, 640, 720, 640, 0.5]].forEach(function (L) {
      c.strokeStyle = "rgba(60,38,16,0.16)"; c.lineWidth = 2; c.beginPath(); c.moveTo(L[0] + 1, L[1]); c.lineTo(L[2] + 1, L[3]); c.stroke();
      c.strokeStyle = "rgba(255,244,214,0.20)"; c.lineWidth = 2; c.beginPath(); c.moveTo(L[0] - 1, L[1] - 1); c.lineTo(L[2] - 1, L[3] - 1); c.stroke();
    });
    c.restore();
    parchCache[K] = cv; return cv;
  }

  // ---------------------------------------------------------------- the ink map
  function ringPath(c, f, vp, close) {
    // adds every ring that touches the view to the current path; points far outside the view are kept (parity) but a ring that misses the view is skipped
    var any = false;
    for (var k = 0; k < RINGS.length; k++) {
      var R = RINGS[k], b = R.b;
      if (b[1] < vp.lon0 || b[0] > vp.lon1 || b[3] < vp.lat0 || b[2] > vp.lat1) continue;
      any = true;
      for (var i = 0; i < R.n; i++) {
        var p = f(R.p[i * 2], R.p[i * 2 + 1]);
        if (i === 0) c.moveTo(p[0], p[1]); else c.lineTo(p[0], p[1]);
      }
      if (close) c.closePath();
    }
    return any;
  }
  // a stroke of a ring that skips segments wholly outside the screen (no stroking of off-screen geometry)
  function ringStroke(c, f, vp, widths) {
    var M = 60;
    c.beginPath();
    for (var k = 0; k < RINGS.length; k++) {
      var R = RINGS[k], b = R.b;
      if (b[1] < vp.lon0 || b[0] > vp.lon1 || b[3] < vp.lat0 || b[2] > vp.lat1) continue;
      var pen = false, px = 0, py = 0;
      for (var i = 0; i <= R.n; i++) {
        var j = i % R.n, p = f(R.p[j * 2], R.p[j * 2 + 1]);
        var out = (p[0] < -M && px < -M) || (p[0] > 720 + M && px > 720 + M) || (p[1] < -M && py < -M) || (p[1] > 1280 + M && py > 1280 + M);
        if (i === 0) { c.moveTo(p[0], p[1]); pen = true; }
        else if (out) { pen = false; }
        else { if (!pen) c.moveTo(px, py); c.lineTo(p[0], p[1]); pen = true; }
        px = p[0]; py = p[1];
      }
    }
  }
  function polyPath(c, f, poly) { for (var i = 0; i < poly.length; i++) { var p = f(poly[i][0], poly[i][1]); if (i === 0) c.moveTo(p[0], p[1]); else c.lineTo(p[0], p[1]); } c.closePath(); }
  function smoothLine(c, pts) { // catmull-rom through screen points
    if (!pts.length) return; c.moveTo(pts[0][0], pts[0][1]);
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      c.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
    }
  }

  // hand-placed map content (lon, lat): territories, rivers, ranges, widened straits
  var MACEDON = [[20.4, 40.3], [20.9, 41.3], [22.6, 41.7], [24.5, 41.3], [24.7, 40.6], [23.9, 40.05], [22.6, 39.95], [21.7, 39.9]];
  var PERSIA = [[26.1, 40.3], [27.4, 41.5], [36, 42.2], [41.5, 41.8], [46.5, 41.6], [49.5, 38.6], [54, 38], [60, 38.4], [66, 38], [71, 35.5], [69.5, 29.5], [66, 24.5], [60, 24.4], [56.5, 26], [52.5, 26.8], [49.5, 29], [48, 30.3], [44.5, 29.9], [40, 31.6], [36.5, 30.2], [34.6, 28.6], [33.4, 27], [33.8, 22], [25, 21.5], [24.7, 31.8], [28.5, 31.4], [31, 36], [27.4, 36.4], [26.2, 38.3]];
  var RIVERS = [
    { w: 5.2, p: [[30.1, 31.5], [30.9, 31.1], [31.1, 30.1], [31.0, 29.1], [31.4, 27.7], [32.4, 26.0], [32.7, 24.2], [32.9, 22.2]] },   // Nile
    { w: 3.8, p: [[38.6, 39.4], [38.7, 37.6], [38.0, 36.8], [39.0, 35.9], [40.2, 35.2], [41.0, 34.4], [42.7, 33.6], [43.9, 32.9], [44.7, 31.9], [46.4, 31.2], [47.8, 30.3]] }, // Euphrates
    { w: 3.8, p: [[41.0, 38.1], [42.4, 37.3], [43.1, 36.4], [43.5, 35.0], [44.2, 33.9], [44.4, 33.3], [45.8, 32.5], [46.9, 31.7], [47.7, 30.6]] },  // Tigris
    { w: 2.6, p: [[27.9, 39.95], [27.55, 40.15], [27.3, 40.4]] }, // Granicus (a short stream)
    { w: 3.2, p: [[48.5, 36.0], [48.2, 34.6], [48.4, 33.0], [48.2, 32.0], [48.5, 30.6]] },  // Karun, schematic
    { w: 2.6, p: [[52.4, 31.4], [52.8, 30.5], [53.3, 29.9], [54.5, 29.7]] }                  // Pulvar, schematic
  ];
  var RANGES = [ // woodcut mountains along a polyline, with a spacing in degrees
    { p: [[30.2, 36.9], [32.0, 37.1], [34.0, 37.4], [36.0, 37.6], [37.8, 38.2], [40, 38.6], [42.6, 38.6]], gap: 0.5, sz: 1.0 }, // Taurus
    { p: [[36.2, 37.2], [36.4, 36.4], [36.1, 35.7]], gap: 0.3, sz: 0.8 },      // Amanus
    { p: [[43.6, 38.1], [44.7, 36.8], [46.6, 35.4], [47.8, 34.0], [49.3, 32.6], [50.6, 31.5], [52.2, 30.0], [54.0, 28.5]], gap: 0.55, sz: 1.1 }, // Zagros
    { p: [[49.6, 37.2], [51.2, 36.4], [53.2, 36.2], [55.4, 36.6], [57.8, 37.0]], gap: 0.5, sz: 1.0 },  // Elburz
    { p: [[20.6, 39.6], [20.8, 40.8], [21.4, 41.7], [22.2, 42.0]], gap: 0.3, sz: 0.9 },  // Pindus and Macedonian hills
    { p: [[23.4, 41.9], [24.3, 41.6], [25.2, 41.6]], gap: 0.3, sz: 0.8 },
    { p: [[35.8, 33.2], [36.2, 34.0], [36.6, 34.6]], gap: 0.3, sz: 0.8 },     // Lebanon
    { p: [[26.2, 38.6], [27.6, 38.5], [29.0, 38.4], [30.4, 38.2]], gap: 0.5, sz: 0.8 },
    { p: [[44.2, 41.4], [45.6, 41.8], [47.0, 41.8]], gap: 0.4, sz: 0.9 },    // Caucasus
    { p: [[34.2, 28.9], [34.0, 28.3]], gap: 0.3, sz: 0.7 }                    // Sinai
  ];
  // straits and channels drawn wider than life (legibility), as old maps do: [lon, lat] centre line, width in design px at P=100
  var CHANNELS = {
    hellespont: { w: 22, p: [[26.2, 40.0], [26.4, 40.15], [26.62, 40.33], [26.85, 40.45], [27.1, 40.5]] },
    tyre: { w: 30, p: [[35.17, 33.18], [35.17, 33.26], [35.17, 33.33]] }
  };

  function drawPeak(c, x, y, s) { // a woodcut peak: outline, shaded face, hatch
    var h = 30 * s, w = 24 * s;
    c.beginPath(); c.moveTo(x - w, y); c.lineTo(x - w * 0.15, y - h); c.lineTo(x + w * 0.3, y - h * 0.82); c.lineTo(x + w, y); c.closePath();
    c.fillStyle = "rgba(226,201,150,0.9)"; c.fill();
    c.beginPath(); c.moveTo(x - w * 0.15, y - h); c.lineTo(x + w * 0.3, y - h * 0.82); c.lineTo(x + w, y); c.lineTo(x + w * 0.15, y); c.closePath();
    c.fillStyle = "rgba(122,90,53,0.55)"; c.fill();
    c.strokeStyle = PAL.ink; c.lineWidth = 2.2; c.lineJoin = "round"; c.beginPath(); c.moveTo(x - w, y); c.lineTo(x - w * 0.15, y - h); c.lineTo(x + w * 0.3, y - h * 0.82); c.lineTo(x + w, y); c.stroke();
    c.lineWidth = 1.4; c.beginPath();
    for (var i = 1; i < 5; i++) { var q = i / 5; c.moveTo(x + w * (0.1 + q * 0.55), y - h * (0.78 - q * 0.7)); c.lineTo(x + w * (0.02 + q * 0.55), y - h * (0.5 - q * 0.5)); }
    c.stroke();
  }

  // draw the whole map for a camera; opts: {K, light: territory alphas {mac, per}, perReveal 0..1, chan:[names]}
  function drawMap(c, f, o) {
    o = o || {};
    var P = f.P, vp = view(f, 90);
    c.save();
    c.drawImage(parchment(o.K), 0, 0, 720, 1280);
    // sea: parchment tinted gray-blue everywhere that is not land (even-odd over the land rings)
    c.save();
    c.beginPath(); c.rect(-200, -200, 1120, 1680);
    var any = ringPath(c, f, vp, true);
    c.clip("evenodd");
    c.fillStyle = "rgba(94,140,153,0.62)"; c.fillRect(-200, -200, 1120, 1680);
    // shallows: lighter bands that follow the coast, then the ink waves
    ringStroke(c, f, vp); c.lineJoin = "round";
    c.strokeStyle = "rgba(236,226,196,0.20)"; c.lineWidth = 46; c.stroke();
    c.strokeStyle = "rgba(236,226,196,0.20)"; c.lineWidth = 28; c.stroke();
    c.strokeStyle = "rgba(236,226,196,0.24)"; c.lineWidth = 12; c.stroke();
    // waves: short ink strokes on a 0.5 degree grid
    c.strokeStyle = "rgba(54,86,100,0.50)"; c.lineWidth = 2; c.lineCap = "round";
    var step = 0.55, ws = clamp(P * 0.17, 12, 26), r = rng(9);
    c.beginPath();
    var lo0 = Math.floor(vp.lon0 / step), lo1 = Math.ceil(vp.lon1 / step), la0 = Math.floor(vp.lat0 / step), la1 = Math.ceil(vp.lat1 / step);
    for (var a = lo0; a <= lo1; a++) for (var b = la0; b <= la1; b++) {
      var h = Math.imul(a * 73856093 ^ b * 19349663, 2654435761) >>> 0, jx = ((h & 255) / 255 - 0.5) * 0.6, jy = (((h >> 8) & 255) / 255 - 0.5) * 0.6;
      if (((h >> 16) & 3) === 0) continue;
      var p = f((a + 0.5 + jx) * step, (b + 0.5 + jy) * step);
      c.moveTo(p[0] - ws, p[1]); c.quadraticCurveTo(p[0] - ws * 0.5, p[1] - ws * 0.38, p[0], p[1]); c.quadraticCurveTo(p[0] + ws * 0.5, p[1] + ws * 0.38, p[0] + ws, p[1]);
    }
    c.stroke();
    c.restore();
    // widened straits (sea colour on land, ink banks)
    (o.chan || []).forEach(function (nm) {
      var C = CHANNELS[nm]; if (!C) return; var w = C.w * (P / 100), pts = C.p.map(function (q) { return f(q[0], q[1]); });
      c.save(); c.lineCap = "round"; c.lineJoin = "round";
      c.beginPath(); smoothLine(c, pts); c.strokeStyle = PAL.ink; c.lineWidth = w + 5; c.stroke();
      c.strokeStyle = "#7da3ac"; c.lineWidth = w; c.stroke();
      c.restore();
    });
    // territories, clipped to land
    c.save();
    c.beginPath(); ringPath(c, f, vp, true); c.clip("evenodd");
    var mac = o.mac == null ? 1 : o.mac, per = o.per == null ? 0 : o.per;
    if (mac > 0.01) {
      c.beginPath(); polyPath(c, f, MACEDON); c.fillStyle = "rgba(154,163,74," + (0.5 * mac) + ")"; c.fill();
      c.save(); c.clip(); c.strokeStyle = "rgba(94,102,40," + (0.5 * mac) + ")"; c.lineWidth = 1.6; c.beginPath();
      for (var i = -1400; i < 1400; i += 14) { c.moveTo(i, 0); c.lineTo(i + 1280, 1280); } c.stroke(); c.restore();
    }
    if (per > 0.01) {
      c.beginPath(); polyPath(c, f, PERSIA); c.fillStyle = "rgba(217,139,75," + (0.46 * per) + ")"; c.fill();
      c.save(); c.clip(); c.strokeStyle = "rgba(150,66,38," + (0.42 * per) + ")"; c.lineWidth = 1.7; c.beginPath();
      for (var j = -1400; j < 1400; j += 15) { c.moveTo(j, 1280); c.lineTo(j + 1280, 0); } c.stroke(); c.restore();
    }
    c.restore();
    // coast ink (two passes: a soft wide line then the crisp one)
    ringStroke(c, f, vp); c.lineJoin = "round"; c.lineCap = "round";
    c.strokeStyle = "rgba(74,53,32,0.30)"; c.lineWidth = 7; c.stroke();
    c.strokeStyle = PAL.ink; c.lineWidth = 2.8; c.stroke();
    // territory borders (dashed, red-brown)
    if (per > 0.01) { c.save(); c.beginPath(); polyPath(c, f, PERSIA); c.setLineDash([16, 10]); c.strokeStyle = "rgba(179,38,46," + (0.9 * per) + ")"; c.lineWidth = 3.4; c.stroke(); c.restore(); }
    if (mac > 0.01) { c.save(); c.beginPath(); polyPath(c, f, MACEDON); c.setLineDash([12, 8]); c.strokeStyle = "rgba(94,102,40," + (0.8 * mac) + ")"; c.lineWidth = 3; c.stroke(); c.restore(); }
    // rivers
    RIVERS.forEach(function (R) {
      var pts = R.p.map(function (q) { return f(q[0], q[1]); }), w = R.w * clamp(P / 60, 0.8, 2.2);
      c.beginPath(); smoothLine(c, pts); c.lineCap = "round"; c.lineJoin = "round";
      c.strokeStyle = "rgba(74,53,32,0.8)"; c.lineWidth = w + 2.4; c.stroke();
      c.strokeStyle = "#6f9ca8"; c.lineWidth = w; c.stroke();
    });
    // mountains: woodcut peaks walked along each range at a fixed pixel spacing (so a zoom never packs them into a zipper)
    var ms = clamp(P / 52, 0.75, 1.7), peaks = [];
    RANGES.forEach(function (R, ri) {
      var pts = R.p.map(function (q) { return f(q[0], q[1]); }), sp = 40 * ms * R.sz, rr = rng(900 + ri), carry = 0;
      for (var i = 0; i < pts.length - 1; i++) {
        var a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1) continue;
        var ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
        for (var d = carry; d < L; d += sp * (0.85 + rr() * 0.4)) {
          var x = a[0] + ux * d - uy * (rr() - 0.5) * 22 * ms, y = a[1] + uy * d + ux * (rr() - 0.5) * 22 * ms;
          peaks.push([x, y, R.sz * ms * (0.8 + rr() * 0.5)]);
          if (rr() < 0.55) peaks.push([x + (rr() - 0.5) * 34 * ms + 18, y + 22 * ms, R.sz * ms * (0.65 + rr() * 0.4)]);
        }
        carry = Math.max(0, carry + Math.ceil((L - carry) / sp) * sp - L);
      }
    });
    peaks.sort(function (a, b) { return a[1] - b[1]; });
    for (var m = 0; m < peaks.length; m++) { var pk = peaks[m]; if (pk[0] < -50 || pk[0] > 770 || pk[1] < -50 || pk[1] > 1330) continue; drawPeak(c, pk[0], pk[1], pk[2]); }
    c.restore();
  }
  // edge burn laid over everything, after the props, so the corners always read as an old sheet
  var vigCache = {};
  function vignette(c, K) {
    if (!vigCache[K]) {
      var cv = document.createElement("canvas"); cv.width = Math.round(720 * K); cv.height = Math.round(1280 * K); var x = cv.getContext("2d"); x.scale(K, K);
      var g = x.createRadialGradient(360, 640, 360, 360, 640, 880); g.addColorStop(0, "rgba(60,36,14,0)"); g.addColorStop(0.6, "rgba(60,36,14,0.10)"); g.addColorStop(1, "rgba(48,26,8,0.62)");
      x.fillStyle = g; x.fillRect(0, 0, 720, 1280); vigCache[K] = cv;
    }
    c.drawImage(vigCache[K], 0, 0, 720, 1280);
  }

  g.PW = { TAU: TAU, clamp: clamp, lerp: lerp, sine: sine, smooth: smooth, out4: out4, out3: out3, in3: in3, outBack: outBack, rng: rng, noiser: noiser, PAL: PAL, COSL: COSL, mk: mk, view: view, drawMap: drawMap, vignette: vignette, smoothLine: smoothLine, polyPath: polyPath, CX: CX, CY: CY, MACEDON: MACEDON, PERSIA: PERSIA, parchment: parchment };
})(window);
