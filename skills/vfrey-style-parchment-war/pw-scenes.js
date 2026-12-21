// Parchment War: one staged shot per script line. Each shot is { cam(p,dur) -> {lon,lat,P}, flags, draw(c,f,t,p,X) } where p is seconds since the shot began.
// Everything is a pure function of t. Sprites sit on the map by lon/lat (so a camera move carries them) and face right (the march runs east, up the screen and to the right).
(function (g) {
  "use strict";
  var PW = g.PW, A = g.PWA, TAU = PW.TAU, clamp = PW.clamp, lerp = PW.lerp, sine = PW.sine, smooth = PW.smooth, out4 = PW.out4, out3 = PW.out3, outBack = PW.outBack, rng = PW.rng, PAL = PW.PAL;

  // ------------------------------------------------------------------ the march route (lon, lat) and when the pen reaches each node [line, fraction of the line]
  var NODES = [
    { ll: [22.52, 40.76], at: [0, 0.0] },   // Pella
    { ll: [24.0, 40.8], at: [0, 0.3] },
    { ll: [26.2, 40.4], at: [0, 0.6] },     // Sestos
    { ll: [26.45, 40.15], at: [0, 0.85] },  // Abydos (across the Hellespont)
    { ll: [27.4, 40.3], at: [1, 0.55] },    // the Granicus
    { ll: [28.04, 38.49], at: [1, 1.0] },   // Sardis
    { ll: [32.0, 39.65], at: [2, 0.0] },    // Gordium
    { ll: [36.2, 36.8], at: [2, 0.4] },     // Issus
    { ll: [35.2, 33.3], at: [3, 0.3] },     // Tyre
    { ll: [34.5, 31.5], at: [3, 0.5] },     // Gaza
    { ll: [29.92, 31.2], at: [3, 0.95] },   // Alexandria
    { ll: [38.1, 35.9], at: [4, 0.0] },     // the Euphrates crossing
    { ll: [43.4, 36.55], at: [4, 0.45] },   // Gaugamela
    { ll: [44.42, 32.54], at: [6, 0.25] },  // Babylon
    { ll: [48.25, 32.19], at: [6, 0.5] },   // Susa
    { ll: [52.89, 29.94], at: [6, 0.85] },  // Persepolis
    { ll: [55.2, 36.2], at: [7, 0.9] },     // toward Hecatompylos, where Darius died
    { ll: [61.0, 36.2], at: [8, 0.6] },
    { ll: [66.0, 35.4], at: [8, 1.0] }
  ];
  function setupRoute(T) {
    NODES.forEach(function (n) { var L = T.lines[n.at[0]]; n.t = L.start + n.at[1] * (L.end - L.start); });
    var acc = 0; NODES.forEach(function (n, i) { if (i) { var a = NODES[i - 1].ll, b = n.ll; acc += Math.hypot((b[0] - a[0]) * PW.COSL, b[1] - a[1]); } n.d = acc; });
  }
  function penAt(t) { // lon, lat of the pen tip, and the index of the segment
    var N = NODES; if (t <= N[0].t) return { ll: N[0].ll, seg: 0, d: 0 };
    for (var i = 1; i < N.length; i++) if (t <= N[i].t) { var k = sine((t - N[i - 1].t) / Math.max(0.001, N[i].t - N[i - 1].t)); return { ll: [lerp(N[i - 1].ll[0], N[i].ll[0], k), lerp(N[i - 1].ll[1], N[i].ll[1], k)], seg: i - 1, d: lerp(N[i - 1].d, N[i].d, k) }; }
    return { ll: N[N.length - 1].ll, seg: N.length - 2, d: N[N.length - 1].d };
  }
  function drawRoute(c, f, t) {
    var pen = penAt(t), pts = [];
    for (var i = 0; i <= pen.seg; i++) pts.push(f(NODES[i].ll[0], NODES[i].ll[1]));
    var tip = f(pen.ll[0], pen.ll[1]); pts.push(tip);
    if (pts.length < 2) return;
    c.save(); c.lineCap = "round"; c.lineJoin = "round";
    c.beginPath(); PW.smoothLine(c, pts);
    c.setLineDash([]); c.strokeStyle = "rgba(255,238,200,0.55)"; c.lineWidth = 9; c.stroke();
    c.setLineDash([18, 12]); c.lineDashOffset = -t * 26; c.strokeStyle = PAL.red; c.lineWidth = 5.2; c.stroke();
    // arrow head at the tip
    var a = pts[pts.length - 2], ang = Math.atan2(tip[1] - a[1], tip[0] - a[0]);
    c.setLineDash([]); c.translate(tip[0], tip[1]); c.rotate(ang); c.beginPath(); c.moveTo(18, 0); c.lineTo(-8, -13); c.lineTo(-3, 0); c.lineTo(-8, 13); c.closePath(); c.fillStyle = PAL.red; c.fill(); c.strokeStyle = "#fff4e0"; c.lineWidth = 2.6; c.stroke();
    c.restore();
  }

  // ------------------------------------------------------------------ small kit
  function Q() { return []; }
  function put(list, x, y, fn) { list.push({ y: y, f: fn }); }
  function flush(c, list) { list.sort(function (a, b) { return a.y - b.y; }); for (var i = 0; i < list.length; i++) list[i].f(); }
  function at(c, x, y, s, fn, flip) { c.save(); c.translate(x, y); c.scale(flip ? -s : s, s); fn(); c.restore(); }
  function dust(c, x, y, t, n, s, seed, dirx) { var r = rng(seed || 5); for (var i = 0; i < n; i++) { var k = ((t * 1.3 + i / n + r()) % 1); c.fillStyle = "rgba(196,160,108," + (0.5 * (1 - k)) + ")"; c.beginPath(); c.arc(x - (dirx || 1) * k * 60 * s + (r() - 0.5) * 16 * s, y - k * 26 * s - r() * 6 * s, (7 + k * 16) * s, 0, TAU); c.fill(); } }
  function groundPatch(c, x, y, rx, ry, col, a) { c.save(); c.fillStyle = col; c.globalAlpha = a; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); c.restore(); }
  function phalanx(c, list, f, cx, cy, cols, rows, dx, dy, s, side, t, march, seed, skip) { // a block of small soldiers; (cx, cy) is the front-left
    var r = rng(seed || 1);
    for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) {
      if (skip && skip(i, j)) continue;
      (function (i, j) { var x = cx + i * dx + (r() - 0.5) * 4, y = cy + j * dy + (r() - 0.5) * 4, ph = r() * 6;
        put(list, y, y, function () { at(c, x, y, s, function () { A.shadow(c, 0, 0, 22, 5, 0.25); A.soldier(c, { side: side, t: t, ph: ph, march: march, spear: true, shield: true }); }); }); })(i, j);
    }
  }
  function compass(c, t) { // map furniture, lower left: N is to the LEFT on this oriented map
    c.save(); c.translate(104, 1160); c.rotate(-Math.PI / 2 + 0.06 * Math.sin(t * 0.8));
    c.strokeStyle = "rgba(74,53,32,0.85)"; c.fillStyle = "rgba(74,53,32,0.1)"; c.lineWidth = 2.4;
    c.beginPath(); c.arc(0, 0, 62, 0, TAU); c.stroke(); c.beginPath(); c.arc(0, 0, 50, 0, TAU); c.stroke();
    for (var i = 0; i < 32; i++) { var a = i * TAU / 32, l = i % 8 === 0 ? 0 : 6; c.beginPath(); c.moveTo(Math.cos(a) * 62, Math.sin(a) * 62); c.lineTo(Math.cos(a) * (50 - l * 0), Math.sin(a) * (50)); c.lineWidth = 1.2; c.stroke(); }
    [0, 1, 2, 3].forEach(function (k) { c.save(); c.rotate(k * Math.PI / 2); c.beginPath(); c.moveTo(0, -92); c.lineTo(10, -10); c.lineTo(0, 0); c.lineTo(-10, -10); c.closePath(); c.fillStyle = k === 0 ? "#b3262e" : "rgba(74,53,32,0.82)"; c.fill(); c.lineWidth = 1.6; c.strokeStyle = "rgba(43,29,20,0.9)"; c.stroke(); c.restore(); });
    [0.785, 2.356, 3.927, 5.498].forEach(function (a) { c.save(); c.rotate(a); c.beginPath(); c.moveTo(0, -54); c.lineTo(6, -8); c.lineTo(0, 0); c.lineTo(-6, -8); c.closePath(); c.fillStyle = "rgba(180,140,80,0.85)"; c.fill(); c.lineWidth = 1.2; c.stroke(); c.restore(); });
    c.beginPath(); c.arc(-0, -100, 7, 0, TAU); c.fillStyle = "#b3262e"; c.fill(); c.stroke(); // the north mark
    c.restore();
  }

  // a foreground procession along the lower edge (under the caption plate): toy soldiers walking, a palm, a bush, so the bottom is never bare map
  function foreground(c, t, shot) {
    var side = (shot === 4 || shot === 7) ? "p" : "g", r = rng(300 + shot), n = 4, sp = 190, off = (t * 24) % sp, items = [];
    for (var i = 0; i < n + 2; i++) { var x = 230 + i * sp + off - sp + (r() - 0.5) * 26, y = 1150 + ((i * 37 + shot * 11) % 3) * 24; if (x > -40) items.push([x, y, i * 1.7 + shot]); }
    items.sort(function (a, b) { return a[1] - b[1]; });
    items.forEach(function (q) { var al = clamp((q[0] - 190) / 90, 0, 1) * (1 - clamp((q[0] - 700) / 80, 0, 1)); if (al <= 0.02) return; c.save(); c.globalAlpha = al; at(c, q[0], q[1], 1.05, function () { A.shadow(c, 0, 0, 24, 5, 0.3); A.soldier(c, { side: side, t: t, ph: q[2], march: 1 }); }); c.restore(); });
    A.bush(c, 640 - (shot % 3) * 40, 1238, 1.6); A.bush(c, 330 + (shot % 4) * 30, 1252, 1.2);
  }

  var SH = [];
  function camPathX(keys) { var fn = camPath(keys); return function (p) { return fn(p); }; }
  // helper to describe a camera path: keys [{t, lon, lat, P}] eased between with a sine
  function camPath(keys) { return function (p) { if (p <= keys[0].t) return keys[0]; for (var i = 1; i < keys.length; i++) if (p <= keys[i].t) { var a = keys[i - 1], b = keys[i], k = sine((p - a.t) / (b.t - a.t)); return { lon: lerp(a.lon, b.lon, k), lat: lerp(a.lat, b.lat, k), P: Math.exp(lerp(Math.log(a.P), Math.log(b.P), k)) }; } return keys[keys.length - 1]; }; }

  // ================================================================== 0. the hook: two sides on one old map
  SH[0] = {
    cam: camPathX([{ t: 0, lon: 31.2, lat: 37.4, P: 30 }, { t: 6, lon: 31.8, lat: 37.4, P: 33 }]),
    flags: function (t, p, X) { return { mac: 1, per: smooth(p, X.word0 - 0.1, X.word0 + 1.0) }; },
    draw: function (c, f, t, p, X) {
      var L = Q(), pen = penAt(t), ap = f(pen.ll[0], pen.ll[1]);
      var ax = ap[0], ay = Math.min(ap[1], 800);
      var shock = p > X.word0 + 0.4;
      // Darius waits on the far side, in the middle of his empire
      var dp = f(35.8, 33.6);
      put(L, dp[1], dp[1], function () { at(c, dp[0], dp[1], 1.62, function () { A.shadow(c, 0, 0, 30, 6, 0.3); A.darius(c, { t: t, expr: shock ? "shock" : "neutral", scepter: !shock }); }); });
      if (shock) { var k = (p - X.word0 - 0.4) / 0.5; put(L, dp[1] + 1, dp[1] + 1, function () { A.bang(c, dp[0] + 40, dp[1] - 190, 1.4, clamp(k, 0, 1)); }); }
      // Alexander bounces along on his own ground, toward the route's tip
      put(L, ay, ay, function () { at(c, ax, ay, 1.62, function () { A.shadow(c, 0, 0, 30, 6, 0.3); A.alexander(c, { t: t, moving: 1, expr: "grin", pose: p > 1.2 ? "sword" : "stand", cloak: 0.9 }); }); });
      // two toy soldiers behind him
      [[-70, 30, 0.6], [-120, -6, 2.0]].forEach(function (q, i) { var sx = ax + q[0], sy = ay + q[1]; put(L, sy, sy, function () { at(c, sx, sy, 1.0, function () { A.shadow(c, 0, 0, 24, 5, 0.25); A.soldier(c, { side: "g", t: t, ph: q[2], march: 1 }); }); }); });
      flush(c, L);
    }
  };

  // ================================================================== 1. across the Hellespont, then the Granicus
  SH[1] = {
    cam: camPath([{ t: 0, lon: 26.45, lat: 40.2, P: 170 }, { t: 2.0, lon: 26.55, lat: 40.2, P: 170 }, { t: 3.2, lon: 27.45, lat: 40.2, P: 175 }, { t: 5, lon: 27.55, lat: 40.2, P: 185 }]),
    flags: function () { return { mac: 0.0, per: 0.35, chan: ["hellespont"] }; },
    draw: function (c, f, t, p, X) {
      var L = Q();
      // ships ferry the army: they cross the strait from the European bank (lower left) to the Asian bank (upper right)
      var s0 = f(26.05, 40.62), s1 = f(26.58, 40.12);
      for (var i = 0; i < 3; i++) {
        (function (i) { var k = out3(clamp((p - 0.1 - i * 0.35) / 1.9, 0, 1)), x = lerp(s0[0], s1[0], k) + i * 30, y = lerp(s0[1], s1[1], k) + i * 70;
          put(L, y + 40, y + 40, function () { at(c, x, y, 0.9, function () { A.ship(c, { t: t, ph: i * 1.7 }); }); });
        })(i);
      }
      // the Granicus: Persian governors on the far bank, the Macedonians crossing and winning
      var gb = f(27.5, 40.3), r = rng(8);
      for (var j = 0; j < 5; j++) {
        (function (j) { var run = smooth(p, 2.6 + j * 0.12, 4.6), x = gb[0] - 90 + (j % 3) * 80 + run * (60 + j * 12), y = gb[1] - 120 - j * 38 - run * (80 + j * 20);
          put(L, y, y, function () { at(c, x, y, 0.95, function () { A.shadow(c, 0, 0, 24, 5, 0.25); A.soldier(c, { side: "p", t: t, ph: j, march: run > 0.02 ? 1 : 0, spear: j % 2 === 0, expr: run > 0.05 ? "shock" : "grit", col: ["#d98b4b", "#c8643a", "#e0a45a"][j % 3] }); }); });
        })(j);
      }
      var adv = smooth(p, 2.2, 3.7), ax = gb[0] - 80 + adv * 120, ay = gb[1] + 40 - adv * 60;
      put(L, ay, ay, function () { at(c, ax, ay, 1.4, function () { A.shadow(c, 0, 0, 30, 6, 0.3); A.horse(c, { t: t, gait: p > 2.2 ? 1 : 0.2, star: true, rider: function (cc) { A.alexander(cc, { t: t, pose: "sword", expr: "grit", cloak: 1 }); } }); }); });
      [[-120, 40], [-170, -10], [-40, 100]].forEach(function (q, i) { var x = ax + q[0] - 10, y = ay + q[1]; put(L, y, y, function () { at(c, x, y, 0.95, function () { A.shadow(c, 0, 0, 24, 5, 0.25); A.soldier(c, { side: "g", t: t, ph: i * 2, march: p > 2.0 ? 1 : 0 }); }); }); });
      flush(c, L);
    }
  };

  // ================================================================== 2. Issus: Darius flees, his family stays
  SH[2] = {
    cam: camPath([{ t: 0, lon: 36.55, lat: 36.7, P: 170 }, { t: 4.4, lon: 36.35, lat: 36.7, P: 188 }]),
    flags: function () { return { mac: 0, per: 0.45 }; },
    draw: function (c, f, t, p, X) {
      var L = Q(), tp = f(36.1, 36.5);
      // the royal tent and the family left behind
      put(L, tp[1], tp[1], function () { A.tent(c, tp[0] + 10, tp[1], 270, 190, "#5B2A86", t); });
      var fx = tp[0] - 30, fy = tp[1] + 110;
      put(L, fy, fy, function () { at(c, fx, fy, 1.5, function () { A.family(c, { t: t }); }); });
      // Darius in his gold chariot drives off, up and to the right, then is gone
      var k = clamp((p - 0.1) / 2.3, 0, 1), e = k * k * (3 - 2 * k) * 0.5 + k * 0.5;
      var cx0 = f(36.45, 36.9), x = lerp(cx0[0] - 60, 880, e), y = lerp(cx0[1] + 60, -120, e);
      put(L, y, y, function () { dust(c, x - 40, y, t, 7, 1.3, 11, 1); at(c, x, y, 1.45, function () { A.chariot(c, { t: t, speed: 1.2, gold: true, driver: function (cc) { A.darius(cc, { t: t, expr: "shock", pose: "flee" }); } }); }); });
      if (p < 1.8) put(L, y + 5, y + 5, function () { A.bang(c, x + 30, y - 205, 1.3, clamp(p / 0.4, 0, 1)); });
      // Alexander and his men walk in, gently
      var ax = lerp(f(35.8, 36.3)[0] - 100, f(35.9, 36.3)[0] + 90, smooth(p, 0.6, 3.6)), ay = f(35.8, 36.2)[1] + 150;
      put(L, ay, ay, function () { at(c, ax, ay, 1.55, function () { A.shadow(c, 0, 0, 30, 6, 0.3); A.alexander(c, { t: t, moving: p < 3.6 ? 1 : 0, expr: "neutral", pose: "stand" }); }); });
      [[-90, 40], [-150, -20]].forEach(function (q, i) { var sx = ax + q[0], sy = ay + q[1]; put(L, sy, sy, function () { at(c, sx, sy, 1.0, function () { A.shadow(c, 0, 0, 24, 5, 0.25); A.soldier(c, { side: "g", t: t, ph: i + 1, march: p < 3.6 ? 1 : 0 }); }); }); });
      // Persian soldiers throw down their shields and run off up and to the right, one after another
      [0, 1, 2, 3, 4].forEach(function (j) { var k = smooth(p, 1.0 + j * 0.28, 3.6 + j * 0.1), sx = tp[0] - 160 + j * 70 + k * 560, sy = tp[1] + 40 + (j % 2) * 70 - k * 520; if (k < 0.99 && k > -1) put(L, sy, sy, function () { at(c, sx, sy, 0.95, function () { A.shadow(c, 0, 0, 24, 5, 0.25); A.soldier(c, { side: "p", t: t, ph: j, march: 1, spear: false, shield: false, expr: "shock", col: ["#d98b4b", "#c8643a", "#e0a45a"][j % 3] }); }); }); });
      // scattered Persian shields on the field
      [[-150, 180], [60, 220], [180, 120]].forEach(function (q, i) { var sx = tp[0] + q[0], sy = tp[1] + q[1]; put(L, sy - 1, sy - 1, function () { c.save(); c.translate(sx, sy); c.rotate(0.5 + i); A.blob(c, 0, 0, 20, 11, A.gloss(c, -4, -3, 20, "#d8b26a"), 1.4); c.restore(); }); });
      flush(c, L);
    }
  };

  // ================================================================== 3. Tyre, then Alexandria
  SH[3] = {
    cam: function (p, X) { return camPath([{ t: 0, lon: 34.95, lat: 33.3, P: 190 }, { t: X.then - 1.2, lon: 34.85, lat: 33.3, P: 204 }, { t: X.then - 0.1, lon: 29.7, lat: 31.0, P: 190 }, { t: X.then + 3.2, lon: 29.6, lat: 31.0, P: 205 }])(p); },
    flags: function () { return { mac: 0, per: 0.4 }; },
    draw: function (c, f, t, p, X) {
      var L = Q();
      // --- Tyre: the island city and the road of stones growing across the water
      var tp0 = f(35.2, 33.27), shore = [tp0[0] - 90, tp0[1] + 10], isl = [tp0[0] + 90, tp0[1] + 205];
      var dx = isl[0] - shore[0], dy = isl[1] - shore[1], grow = out3(clamp((p - 0.1) / 2.1, 0, 1));
      put(L, isl[1] - 40, isl[1] - 40, function () { c.save(); c.translate(isl[0], isl[1]);
        A.blob(c, 0, 20, 118, 44, "rgba(150,120,70,0.55)", 0); A.blob(c, 0, 12, 108, 38, A.gloss(c, -30, 0, 110, "#c9b280"), 1.6);
        [[-70, 14, 46, 52], [-30, 0, 40, 64], [14, 4, 44, 58], [56, 12, 42, 48]].forEach(function (b, i) { A.house(c, b[0], b[1], b[2], b[3], ["#ead8ac", "#e2c897", "#f0e0b8", "#e6d2a0"][i], ["#b3262e", "#c8643a", "#b3262e", "#9a4a2a"][i]); });
        for (var i = 0; i < 6; i++) { var a = lerp(-1.0, 1.0, i / 5) ; A.rrect(c, -108 + i * 40, 22, 22, 36, 3); c.fillStyle = "#cdb98a"; c.fill(); c.strokeStyle = A.OUT; c.lineWidth = 1.4; c.stroke(); }
        c.restore(); });
      // the causeway: a pale road of stones, then toy workers carrying stones along it
      put(L, shore[1] + 5, shore[1] + 5, function () {
        var ex = shore[0] + dx * grow, ey = shore[1] + dy * grow;
        c.save(); c.lineCap = "round"; c.beginPath(); c.moveTo(shore[0], shore[1]); c.lineTo(ex, ey); c.strokeStyle = A.OUT; c.lineWidth = 62; c.stroke(); c.strokeStyle = "#d6c08c"; c.lineWidth = 56; c.stroke();
        c.strokeStyle = "rgba(120,98,60,0.55)"; c.lineWidth = 3; c.setLineDash([10, 14]); c.beginPath(); c.moveTo(shore[0], shore[1]); c.lineTo(ex, ey); c.stroke(); c.restore(); });
      for (var w = 0; w < 4; w++) { (function (w) { var k = ((p * 0.35 + w * 0.25) % 1), wx = shore[0] + dx * grow * k, wy = shore[1] + dy * grow * k - 8 + (w % 2 ? 14 : -14);
        put(L, wy + 20, wy + 20, function () { at(c, wx, wy, 0.8, function () { A.soldier(c, { side: "g", t: t, ph: w, march: 1, spear: false, shield: false }); A.blob(c, 6, -52, 12, 9, A.gloss(c, 4, -55, 12, "#b9a47a"), 1.4); }); }); })(w); }
      var siege = shore[0] + dx * grow, siegeY = shore[1] + dy * grow;
      put(L, siegeY + 30, siegeY + 30, function () { c.save(); c.translate(siege - 30, siegeY + 6); // siege tower rolling on the causeway
        A.rrect(c, -22, -108, 44, 108, 3); c.fillStyle = A.gloss(c, -6, -70, 60, "#9a6a3a"); c.fill(); c.strokeStyle = A.OUT; c.lineWidth = 1.6; c.stroke();
        A.rrect(c, -26, -118, 52, 14, 3); c.fillStyle = "#7a4a22"; c.fill(); c.stroke(); c.fillStyle = "#2b1d14"; c.fillRect(-10, -86, 20, 14); A.blob(c, -14, 4, 8, 8, "#5a3a1a"); A.blob(c, 14, 4, 8, 8, "#5a3a1a"); c.restore(); });
      var axp = shore[0] + dx * grow * 0.62 - 10, ayp = shore[1] + dy * grow * 0.62 + 62;
      put(L, ayp, ayp, function () { at(c, axp, ayp, 1.5, function () { A.shadow(c, 0, 0, 30, 6, 0.3); A.alexander(c, { t: t, moving: p < 2.4 ? 1 : 0, pose: "sword", expr: "grit" }); }); });
      // --- Alexandria: the plan is drawn on the ground, then the toy city stands up on it
      var ap = f(29.92, 31.2), q = p - X.then + 0.2;
      if (q > -0.3) {
        var g0 = clamp(q / 0.9, 0, 1), houses = [];
        put(L, ap[1] - 200, ap[1] - 200, function () { c.save(); c.translate(ap[0], ap[1]); c.rotate(-0.12); c.strokeStyle = "rgba(255,250,236,0.85)"; c.lineWidth = 4; c.setLineDash([14, 8]);
          c.strokeRect(-150 * g0, -105 * g0, 300 * g0, 210 * g0); c.beginPath(); for (var i = -2; i <= 2; i++) { c.moveTo(i * 60, -105 * g0); c.lineTo(i * 60, 105 * g0); } for (var j = -1; j <= 1; j++) { c.moveTo(-150 * g0, j * 52); c.lineTo(150 * g0, j * 52); } c.stroke(); c.restore(); });
        for (var r = 0; r < 3; r++) for (var cl = 0; cl < 4; cl++) { (function (r, cl) { var k = outBack(clamp((q - 0.9 - (r * 4 + cl) * 0.07) / 0.45, 0, 1)); if (k <= 0) return; var hx = ap[0] - 110 + cl * 74 + r * 8, hy = ap[1] - 70 + r * 62; put(L, hy, hy, function () { c.save(); c.translate(hx, hy); c.scale(1, k); A.house(c, 0, 0, 52, 46, ["#f2e4c0", "#ead8ac"][(r + cl) % 2], ["#b3262e", "#c8643a", "#2f6f8f"][(r * 2 + cl) % 3]); c.restore(); }); })(r, cl); }
        var al = ap[1] + 150, alx = ap[0] - 40;
        put(L, al, al, function () { at(c, alx, al, 1.5, function () { A.shadow(c, 0, 0, 30, 6, 0.3); A.alexander(c, { t: t, pose: "point", expr: "grin", cloak: 0.3 }); }); });
        [[110, 10], [160, 50]].forEach(function (pp, i) { var bx = ap[0] + pp[0], by = ap[1] + 120 + pp[1]; put(L, by, by, function () { A.palm(c, bx, by, 1.5, t); }); });
      }
      flush(c, L);
    }
  };

  // ================================================================== 4. Gaugamela: the plain is levelled for the chariots
  SH[4] = {
    cam: camPath([{ t: 0, lon: 43.0, lat: 36.6, P: 230 }, { t: 4.6, lon: 43.25, lat: 36.6, P: 250 }]),
    flags: function () { return { mac: 0, per: 0.5 }; },
    draw: function (c, f, t, p, X) {
      var L = Q(), r = rng(21), cen = f(43.4, 36.55);
      // the cleared ground: a smooth, raked rectangle that the roller sweeps open
      var sweep = clamp((p - 0.05) / 1.9, 0, 1), W0 = 560, H0 = 470;
      c.save(); c.translate(cen[0], cen[1]); c.rotate(-0.1);
      var top0 = -H0 / 2 + H0 * (1 - sweep), rg0 = rng(3);
      c.beginPath(); c.moveTo(-W0 / 2, top0 + 20); for (var e = 0; e <= 12; e++) c.lineTo(-W0 / 2 + e * W0 / 12, top0 + 8 + rg0() * 26); c.lineTo(W0 / 2, H0 / 2); for (var e2 = 12; e2 >= 0; e2--) c.lineTo(-W0 / 2 + e2 * W0 / 12, H0 / 2 - 6 + rg0() * 16); c.closePath();
      c.fillStyle = "rgba(238,218,170,0.62)"; c.fill(); c.setLineDash([]); c.lineJoin = "round"; c.strokeStyle = "rgba(238,218,170,0.16)"; c.lineWidth = 26; c.stroke(); c.lineWidth = 14; c.stroke(); c.strokeStyle = "rgba(122,90,53,0.35)"; c.lineWidth = 2.2; c.stroke();
      c.save(); c.clip(); c.strokeStyle = "rgba(150,112,60,0.22)"; c.lineWidth = 2; c.setLineDash([26, 18]); c.beginPath(); for (var i = 0; i < 14; i++) { var xx = -W0 / 2 + 22 + i * (W0 - 44) / 13; c.moveTo(xx, top0); c.quadraticCurveTo(xx + 8, 0, xx - 4, H0 / 2); } c.stroke(); c.restore();
      c.restore();
      // rough ground and scrub outside the cleared patch
      for (var b = 0; b < 16; b++) { var bx = r() * 720, by = r() * 1000 + 100; if (Math.abs(bx - cen[0]) < 330 && Math.abs(by - cen[1]) < 300) continue; (function (bx, by) { put(L, by, by, function () { A.bush(c, bx, by, 1.2); }); })(bx, by); }
      // workers with a stone roller (a barrel) go up the field, scrub flies off
      var wy = lerp(cen[1] + 280, cen[1] - 290, sweep), wx = cen[0] + 20 * Math.sin(p * 1.3);
      if (sweep < 1) {
        put(L, wy + 60, wy + 60, function () { c.save(); c.translate(wx - 40, wy); A.blob(c, 0, 0, 280, 20, "rgba(48,28,10,0.0)", 0); A.rrect(c, -150, -46, 300, 56, 26); c.fillStyle = A.gloss(c, -40, -40, 260, "#a08a64"); c.fill(); c.strokeStyle = A.OUT; c.lineWidth = 2; c.stroke(); c.strokeStyle = "rgba(60,40,20,0.5)"; c.lineWidth = 2; for (var k = -3; k <= 3; k++) { c.beginPath(); c.moveTo(k * 40, -46); c.lineTo(k * 40, 10); c.stroke(); } c.restore();
          [[-150, 50], [-60, 60], [40, 52], [130, 58]].forEach(function (q, i) { at(c, wx + q[0] - 20, wy + q[1], 0.95, function () { A.soldier(c, { side: "p", t: t, ph: i, march: 1, spear: false, shield: false, expr: "grit" }); }); }); });
      }
      // the battle plan: the Persian line (cavalry on both wings, scythed chariots in front of the centre, foot behind them) and Alexander's oblique line (phalanx centre, Companion cavalry on the right wing, a second line behind)
      var form = smooth(p, 1.9, 3.3), mac = smooth(p, 2.6, 3.8);
      for (var cI = 0; cI < 4; cI++) { (function (cI) { var x = cen[0] - 150 + cI * 100, y = cen[1] + 20 + (1 - form) * 360; put(L, y, y, function () { at(c, x, y, 0.8, function () { A.shadow(c, 20, 2, 70, 10, 0.25); A.chariot(c, { t: t, speed: form < 0.98 ? 1 : 0.15, ph: cI, driver: function (cc) { A.soldier(cc, { side: "p", t: t, ph: cI, spear: false, shield: false, expr: "grit" }); } }); }); }); })(cI); }
      phalanx(c, L, f, cen[0] - 215, cen[1] - 70 - (1 - smooth(p, 0.2, 1.8)) * 330, 5, 2, 105, 52, 0.78, "p", t, smooth(p, 0.2, 1.8) < 0.98 ? 1 : 0, 7, function () { return false; });
      [-1, 1].forEach(function (sd) { for (var hI = 0; hI < 3; hI++) { (function (hI) { var x = cen[0] + sd * 285 + (hI % 2) * sd * 28, y = cen[1] - 60 + hI * 62 - (1 - form) * 300; put(L, y, y, function () { at(c, x, y, 0.82, function () { A.shadow(c, 0, 0, 44, 8, 0.25); A.horse(c, { t: t, gait: form < 0.98 ? 1 : 0.1, ph: hI + sd, col: ["#d9cfae", "#8a6a3a", "#4a3a2a"][hI], cloth: "#5B2A86", rider: function (cc) { A.soldier(cc, { side: "p", t: t, ph: hI + 2 * sd, spear: false, shield: false }); } }); }, sd > 0); }); })(hI); } });
      if (mac > 0.01) {
        c.save(); c.globalAlpha = mac;
        phalanx(c, L, f, cen[0] - 100, cen[1] + 180 + (1 - mac) * 90, 5, 2, 62, 50, 0.78, "g", t, mac < 0.98 ? 1 : 0, 11, function () { return false; });
        for (var wI = 0; wI < 4; wI++) { (function (wI) { var x = cen[0] + 255 + (wI % 2) * 34, y = cen[1] + 160 + wI * 34 + (1 - mac) * 80; put(L, y, y, function () { at(c, x, y, 0.82, function () { A.shadow(c, 0, 0, 44, 8, 0.25); A.horse(c, { t: t, gait: mac < 0.98 ? 1 : 0.1, ph: wI, col: ["#7a4a22", "#3a2417", "#c9a46a", "#5a3a22"][wI], cloth: "#B3262E", rider: function (cc) { A.soldier(cc, { side: "g", t: t, ph: wI, spear: true, shield: false }); } }); }, true); }); })(wI); }
        c.restore();
        // Alexander's oblique advance: one dashed arrow from the right wing across the field
        var ax0 = cen[0] + 200, ay0 = cen[1] + 150, ax1 = cen[0] + 120, ay1 = cen[1] + 50;
        put(L, 6000, 6000, function () { c.save(); c.globalAlpha = mac * 0.95; c.strokeStyle = "#B3262E"; c.lineWidth = 6; c.setLineDash([16, 10]); c.lineCap = "round"; c.beginPath(); c.moveTo(ax0, ay0); c.lineTo(ax1, ay1); c.stroke(); c.setLineDash([]); c.fillStyle = "#B3262E"; c.beginPath(); c.moveTo(ax1 - 14, ay1 + 8); c.lineTo(ax1 + 3, ay1 - 24); c.lineTo(ax1 + 20, ay1 + 2); c.closePath(); c.fill(); c.restore(); });
      }
      var dxp = cen[0] - 30, dyp = cen[1] - 150 - (1 - form) * 120;
      put(L, dyp, dyp, function () { at(c, dxp, dyp, 1.35, function () { A.shadow(c, 20, 2, 80, 10, 0.3); A.chariot(c, { t: t, speed: 0.1, gold: true, driver: function (cc) { A.darius(cc, { t: t, expr: p > 3.6 ? "grin" : "neutral" }); } }); }); });
      flush(c, L);
    }
  };

  // ================================================================== 5. the charge, the clash, Darius flees again
  SH[5] = {
    cam: camPath([{ t: 0, lon: 43.3, lat: 36.6, P: 250 }, { t: 3.6, lon: 43.5, lat: 36.55, P: 285 }]),
    flags: function () { return { mac: 0, per: 0.5 }; },
    draw: function (c, f, t, p, X) {
      var L = Q(), cen = f(43.4, 36.55), run = smooth(p, 0.0, 1.8);
      var dp = clamp(p / 2.0, 0, 1), dflee = smooth(p, 1.9, 3.5);
      // Darius's chariot: waits, startles at the clash, then leaves up and right
      var dxp = cen[0] + 60 + dflee * 520, dyp = cen[1] - 220 - dflee * 520;
      put(L, dyp, dyp, function () { dust(c, dxp - 40, dyp, t, 6, 1.4, 4, 1); at(c, dxp, dyp, 1.55, function () { A.shadow(c, 20, 2, 80, 10, 0.3); A.chariot(c, { t: t, speed: dflee > 0 ? 1.2 : 0.05, gold: true, driver: function (cc) { A.darius(cc, { t: t, expr: p > 1.5 ? "shock" : "neutral", pose: p > 1.5 ? "flee" : "stand" }); } }); }); });
      if (p > 1.5 && p < 3.2) put(L, dyp + 3, dyp + 3, function () { A.bang(c, dxp + 40, dyp - 225, 1.5, clamp((p - 1.5) / 0.4, 0, 1)); });
      // the Companion cavalry wedge, Alexander at the point
      var lead = [cen[0] - 330 + run * 360, cen[1] + 260 - run * 330];
      var tail = [[-110, 90, 1.12], [-30, 130, 1.12], [-215, 120, 1.0], [-120, 190, 1.0], [-290, 185, 0.95], [-210, 255, 0.9]];
      tail.forEach(function (q, i) { var x = lead[0] + q[0], y = lead[1] + q[1]; put(L, y, y, function () { dust(c, x - 70, y, t, 4, 1.0, 20 + i, 1); at(c, x, y, 1.0 * q[2], function () { A.shadow(c, 0, 0, 44, 8, 0.28); A.horse(c, { t: t, gait: 1, ph: i * 1.3, col: ["#7a4a22", "#3a2417", "#c9a46a", "#5a3a22", "#2b2018", "#8a5a30"][i], cloth: "#B3262E", rider: function (cc) { A.soldier(cc, { side: "g", t: t, ph: i, spear: true, shield: false, expr: "grit" }); } }); }); }); });
      put(L, lead[1], lead[1], function () { dust(c, lead[0] - 90, lead[1], t, 6, 1.5, 3, 1); at(c, lead[0], lead[1], 1.55, function () { A.shadow(c, 0, 0, 44, 8, 0.3); A.horse(c, { t: t, gait: 1, star: true, rider: function (cc) { A.alexander(cc, { t: t, pose: "sword", expr: "grit", cloak: 1 }); } }); }); });
      if (p > 1.4 && p < 3.0) { var kk = clamp((p - 1.4) / 0.5, 0, 1), sx = (lead[0] + dxp) / 2 - 20, sy = (lead[1] + dyp) / 2 - 60; put(L, 5000, 5000, function () { c.save(); c.globalAlpha = 1 - smooth(p, 2.6, 3.0); A.swords(c, sx, sy, 1.5, kk); c.restore(); }); }
      flush(c, L);
    }
  };

  // ================================================================== 6. Babylon opens, Persepolis burns
  SH[6] = {
    cam: function (p, X) { return camPath([{ t: 0, lon: 44.0, lat: 32.8, P: 200 }, { t: X.persep, lon: 44.15, lat: 32.8, P: 215 }, { t: X.persep + 0.0001, lon: 52.9, lat: 30.1, P: 210 }, { t: X.persep + 4, lon: 53.1, lat: 30.1, P: 228 }])(p); },
    flags: function () { return { mac: 0, per: 0.5 }; },
    draw: function (c, f, t, p, X) {
      var L = Q();
      if (p < X.persep) { // Babylon: a blue glazed gate whose doors swing open
        var gp = f(44.42, 32.54), op = out3(clamp((p - 0.3) / 0.9, 0, 1));
        put(L, gp[1], gp[1], function () { c.save(); c.translate(gp[0], gp[1] + 10);
          A.rrect(c, -170, -230, 90, 230, 4); c.fillStyle = A.gloss(c, -150, -170, 160, "#2f6fa8"); c.fill(); c.strokeStyle = A.OUT; c.lineWidth = 2; c.stroke();
          A.rrect(c, 80, -230, 90, 230, 4); c.fill(); c.stroke();
          A.rrect(c, -175, -250, 100, 24, 3); c.fillStyle = "#e7c76a"; c.fill(); c.stroke(); A.rrect(c, 75, -250, 100, 24, 3); c.fill(); c.stroke();
          A.rrect(c, -80, -190, 160, 190, 4); c.fillStyle = "#2b1d14"; c.fill(); c.stroke();
          [[-125, -160], [-125, -90], [125, -160], [125, -90]].forEach(function (q) { c.fillStyle = "#e7c76a"; c.beginPath(); c.moveTo(q[0], q[1] - 18); c.lineTo(q[0] + 14, q[1] + 10); c.lineTo(q[0] - 14, q[1] + 10); c.closePath(); c.fill(); c.stroke(); });
          // two doors swinging open
          [-1, 1].forEach(function (s) { c.save(); c.translate(s * 80, 0); c.scale(1 - op * 0.82, 1); A.rrect(c, s > 0 ? -80 : 0, -190, 80, 190, 4); c.fillStyle = A.gloss(c, 0, -100, 140, "#8a5a2b"); c.fill(); c.strokeStyle = A.OUT; c.lineWidth = 2; c.stroke(); c.restore(); });
          c.restore(); });
        var ax = lerp(gp[0] - 330, gp[0] - 40, smooth(p, 0.0, 1.5)), ay = gp[1] + 130;
        put(L, ay, ay, function () { at(c, ax, ay, 1.6, function () { A.shadow(c, 0, 0, 30, 6, 0.3); A.alexander(c, { t: t, moving: p < 1.5 ? 1 : 0, expr: "grin", pose: p > 1.4 ? "point" : "stand", cloak: 0.6 }); }); });
        [[-110, 60], [-180, 20]].forEach(function (q, i) { var sx = ax + q[0], sy = ay + q[1]; put(L, sy, sy, function () { at(c, sx, sy, 1.0, function () { A.shadow(c, 0, 0, 24, 5, 0.25); A.soldier(c, { side: "g", t: t, ph: i, march: p < 1.5 ? 1 : 0 }); }); }); });
      } else { // Persepolis: the terrace palace on fire
        var pp = f(52.9, 29.94), q = p - X.persep;
        put(L, pp[1], pp[1], function () { c.save(); c.translate(pp[0], pp[1] + 60);
          A.rrect(c, -230, -30, 460, 50, 6); c.fillStyle = A.gloss(c, -100, -20, 400, "#d8c79e"); c.fill(); c.strokeStyle = A.OUT; c.lineWidth = 2; c.stroke();
          for (var s = 0; s < 8; s++) { c.fillStyle = s % 2 ? "#cdbb8c" : "#e0d0a6"; c.fillRect(-60 + s * 15, 20, 15, 22); } c.strokeRect(-60, 20, 120, 22);
          for (var i = 0; i < 7; i++) A.column(c, -180 + i * 60, -30, 150, 24, t);
          A.rrect(c, -210, -196, 420, 22, 4); c.fillStyle = A.gloss(c, -60, -190, 420, "#9a6a3a"); c.fill(); c.stroke();
          var rg = rng(5); for (var j = 0; j < 6; j++) { var fx = -170 + j * 66 + (rg() - 0.5) * 20, grow = out3(clamp((q - j * 0.12) / 0.6, 0, 1)); if (grow > 0) A.flame(c, fx, -150 + 30, 34 * grow * (0.9 + 0.3 * rg()), t + j, 40 + j); }
          c.restore(); });
        put(L, pp[1] + 5000, pp[1] + 5000, function () { A.smoke(c, pp[0] - 60, pp[1] - 80, t, 8, 4, 1.4); A.smoke(c, pp[0] + 80, pp[1] - 90, t + 0.4, 7, 9, 1.2); });
        var ax = pp[0] - 190, ay = pp[1] + 215;
        put(L, ay, ay, function () { at(c, ax, ay, 1.5, function () { A.shadow(c, 0, 0, 30, 6, 0.3); A.alexander(c, { t: t, pose: "stand", expr: "neutral", cloak: 0.7 }); }); });
        // sparks
        var rs = rng(77); c.save(); for (var sI = 0; sI < 26; sI++) { var u = ((t * 0.6 + sI / 26) % 1), sx = pp[0] - 200 + rs() * 400 + Math.sin(u * 7 + sI) * 16, sy = pp[1] - 120 - u * 320; c.fillStyle = "rgba(255," + Math.round(150 + 90 * (1 - u)) + ",60," + (1 - u) + ")"; c.beginPath(); c.arc(sx, sy, 2.4 + rs() * 2, 0, TAU); c.fill(); } c.restore();
      }
      flush(c, L);
    }
  };

  // ================================================================== 7. Darius dies in an ox-cart, Bessus runs
  SH[7] = {
    cam: camPath([{ t: 0, lon: 54.2, lat: 36.0, P: 200 }, { t: 3.4, lon: 54.5, lat: 36.0, P: 220 }]),
    flags: function () { return { mac: 0, per: 0.5 }; },
    draw: function (c, f, t, p, X) {
      var L = Q(), cp = f(54.7, 36.2), cx = cp[0] + 40, cy = cp[1] + 150;
      var thrown = clamp((p - 0.55) / 0.5, 0, 1), hit = thrown >= 1;
      // the ox-cart: Darius sits inside it (drawn first), the front board and wheels over his legs
      put(L, cy, cy, function () { c.save(); c.translate(cx, cy); c.scale(1.45, 1.45);
        A.blob(c, 0, 4, 190, 16, "rgba(48,28,10,0.25)", 0);
        c.save(); c.translate(-10, -64); c.scale(1.2, 1.2); A.darius(c, { t: t, expr: hit ? "sad" : "shock", scepter: false, pose: hit ? "stand" : "flee" }); c.restore();
        A.rrect(c, -110, -70, 220, 40, 8); c.fillStyle = A.gloss(c, -40, -60, 240, "#8a5a2b"); c.fill(); c.strokeStyle = A.OUT; c.lineWidth = 2; c.stroke();
        c.strokeStyle = "rgba(60,38,16,0.5)"; c.lineWidth = 2; c.beginPath(); for (var i = -3; i <= 3; i++) { c.moveTo(i * 30, -70); c.lineTo(i * 30, -30); } c.stroke();
        [[-70, 0], [70, 0]].forEach(function (w) { c.save(); c.translate(w[0], -30); c.rotate(p * 0.1); c.strokeStyle = A.OUT; c.lineWidth = 9; c.beginPath(); c.arc(0, 0, 32, 0, TAU); c.stroke(); c.strokeStyle = "#a9753a"; c.lineWidth = 6; c.stroke(); c.lineWidth = 3; c.strokeStyle = "#7a4a22"; c.beginPath(); for (var i = 0; i < 6; i++) { var a = i * TAU / 6; c.moveTo(0, 0); c.lineTo(Math.cos(a) * 31, Math.sin(a) * 31); } c.stroke(); c.restore(); });
        c.restore(); });
      // the crown tips off and rolls
      var cr = clamp((p - 1.1) / 0.9, 0, 1); put(L, cy + 100, cy + 100, function () { c.save(); c.translate(cx + 90 + cr * 110, cy - 150 + 140 * cr * cr * 1.1); c.rotate(cr * 9); A.rrect(c, -22, -16, 44, 28, 5); c.fillStyle = A.gloss(c, -6, -8, 40, "#F2C46B"); c.fill(); c.strokeStyle = A.OUT; c.lineWidth = 1.6; c.stroke(); c.beginPath(); c.moveTo(-22, -16); c.lineTo(-12, -32); c.lineTo(0, -18); c.lineTo(12, -32); c.lineTo(22, -16); c.fillStyle = "#F2C46B"; c.fill(); c.stroke(); c.restore(); });
      // Bessus in dark robes: raises a javelin, throws it, then runs off up and to the right
      var run = smooth(p, 1.5, 3.1), bx = cx - 250 + run * 520, by = cy + 50 - run * 340; X.bessus = [bx, by];
      put(L, by, by, function () { at(c, bx, by, 1.5, function () { A.shadow(c, 0, 0, 28, 6, 0.3); A.noble(c, { t: t, march: run > 0.02 ? 1 : 0, expr: "grit", col: "#2a2030" }); }); });
      put(L, 4000, 4000, function () { // the javelin
        var jx, jy, ang; if (thrown < 1) { var k = thrown; jx = lerp(bx + 30, cx - 30, k); jy = lerp(by - 70, cy - 150, k) - Math.sin(k * Math.PI) * 40; ang = lerp(-0.2, 0.15, k) - 0.3; } else { jx = cx - 40; jy = cy - 140; ang = 0.12; }
        if (p < 0.5) { jx = bx + 36; jy = by - 120; ang = -1.0; }
        if (p > 1.9) return;
        c.save(); c.translate(jx, jy); c.rotate(ang); c.strokeStyle = "#7a4a22"; c.lineWidth = 5; c.lineCap = "round"; c.beginPath(); c.moveTo(-60, 0); c.lineTo(52, 0); c.stroke(); c.fillStyle = "#f3f1ec"; c.beginPath(); c.moveTo(70, 0); c.lineTo(48, -7); c.lineTo(48, 7); c.closePath(); c.fill(); c.strokeStyle = A.OUT; c.lineWidth = 1.6; c.stroke(); c.restore(); });
      if (hit && p < 1.9) put(L, 4001, 4001, function () { A.bang(c, cx - 10, cy - 330, 1.6, clamp((p - 1.05) / 0.35, 0, 1)); });
      // Alexander rides in, a moment too late, head bowed
      var ax = lerp(cp[0] - 480, cp[0] - 260, smooth(p, 1.6, 3.4)), ay = cp[1] + 330 - smooth(p, 1.6, 3.4) * 40;
      put(L, ay, ay, function () { at(c, ax, ay, 1.35, function () { A.shadow(c, 0, 0, 44, 8, 0.3); A.horse(c, { t: t, gait: p < 3.4 ? 1 : 0, star: true, rider: function (cc) { A.alexander(cc, { t: t, pose: "stand", expr: "sad", cloak: 1 }); } }); }); });
      flush(c, L);
    }
  };

  // ================================================================== 8. east, toward India
  SH[8] = {
    cam: camPath([{ t: 0, lon: 50.0, lat: 35.6, P: 64 }, { t: 1.2, lon: 52.6, lat: 35.6, P: 52 }, { t: 4.5, lon: 57.0, lat: 35.6, P: 46 }]),
    flags: function (t, p) { return { mac: 1, per: 0.5 - 0.5 * smooth(p, 0.2, 1.4) }; },
    draw: function (c, f, t, p, X) {
      var L = Q(), pen = penAt(t), ap = f(pen.ll[0], pen.ll[1]);
      var ay = clamp(ap[1] + 120, 560, 800), ax = clamp(ap[0], 160, 520);
      put(L, ay, ay, function () { at(c, ax, ay, 1.9, function () { A.shadow(c, 0, 0, 30, 6, 0.3); A.alexander(c, { t: t, moving: 1, expr: "grin", pose: "sword", cloak: 1 }); }); });
      [[-90, 40, 1], [-150, -10, 2], [-60, 110, 3], [-190, 70, 4]].forEach(function (q, i) { var sx = ax + q[0], sy = ay + q[1]; put(L, sy, sy, function () { at(c, sx, sy, 1.15, function () { A.shadow(c, 0, 0, 24, 5, 0.25); A.soldier(c, { side: "g", t: t, ph: q[2], march: 1 }); }); }); });
      flush(c, L);
    }
  };


  // ------------------------------------------------------------------ the generic kit: four shot kinds a new film is built from (see the style skill)
  function setNodes(arr) { NODES.length = 0; arr.forEach(function (n) { NODES.push(n); }); }
  function camKeys(keys) { var fn = camPath(keys); return function (p) { return fn(p); }; }
  // spec: { kind, cam:[{t,lon,lat,P}], terr:{mac,per}, rival:[lon,lat], shockAt, at:[lon,lat], hitAt, prop:"house|column|tent", fire:bool }
  function shot(spec) {
    var terr = spec.terr || {};
    return {
      cam: camKeys(spec.cam),
      flags: function () { return { mac: terr.mac || 0, per: terr.per || 0 }; },
      draw: function (c, f, t, p) {
        var L = Q(), pen = penAt(t), ap = f(pen.ll[0], pen.ll[1]);
        if (spec.kind === "hook") {
          var rp = f(spec.rival[0], spec.rival[1]), shock = p > (spec.shockAt || 1.5), ax = ap[0], ay = Math.min(ap[1], 800);
          put(L, rp[1], rp[1], function () { at(c, rp[0], rp[1], 1.62, function () { A.shadow(c, 0, 0, 30, 6, 0.3); A.darius(c, { t: t, expr: shock ? "shock" : "neutral", scepter: !shock }); }); });
          if (shock) { var k = (p - (spec.shockAt || 1.5)) / 0.5; put(L, rp[1] + 1, rp[1] + 1, function () { A.bang(c, rp[0] + 40, rp[1] - 190, 1.4, clamp(k, 0, 1)); }); }
          put(L, ay, ay, function () { at(c, ax, ay, 1.62, function () { A.shadow(c, 0, 0, 30, 6, 0.3); A.alexander(c, { t: t, moving: 1, expr: "grin", pose: p > 1.2 ? "sword" : "stand", cloak: 0.9 }); }); });
          [[-70, 30, 0.6], [-120, -6, 2.0]].forEach(function (q) { var sx = ax + q[0], sy = ay + q[1]; put(L, sy, sy, function () { at(c, sx, sy, 1.0, function () { A.shadow(c, 0, 0, 24, 5, 0.25); A.soldier(c, { side: "g", t: t, ph: q[2], march: 1 }); }); }); });
        } else if (spec.kind === "march") {
          var my = clamp(ap[1] + 120, 560, 800), mx = clamp(ap[0], 160, 520);
          put(L, my, my, function () { at(c, mx, my, 1.9, function () { A.shadow(c, 0, 0, 30, 6, 0.3); A.alexander(c, { t: t, moving: 1, expr: "grin", pose: "sword", cloak: 1 }); }); });
          [[-90, 40, 1], [-150, -10, 2], [-60, 110, 3], [-190, 70, 4]].forEach(function (q) { var sx = mx + q[0], sy = my + q[1]; put(L, sy, sy, function () { at(c, sx, sy, 1.15, function () { A.shadow(c, 0, 0, 24, 5, 0.25); A.soldier(c, { side: "g", t: t, ph: q[2], march: 1 }); }); }); });
        } else if (spec.kind === "clash") {
          var cp = f(spec.at[0], spec.at[1]), hitAt = spec.hitAt || 1.6, mv = smooth(p, 0.1, hitAt);
          phalanx(c, L, f, cp[0] - 330 + mv * 190, cp[1] - 40, 3, 3, 64, 52, 1.0, "g", t, mv < 0.98 ? 1 : 0, 3);
          phalanx(c, L, f, cp[0] + 330 - mv * 190 - 130, cp[1] - 40, 3, 3, 64, 52, 1.0, "p", t, mv < 0.98 ? 1 : 0, 5);
          if (p > hitAt) { var hk = clamp((p - hitAt) / 0.5, 0, 1); put(L, 4000, 4000, function () { A.swords(c, cp[0], cp[1] - 110, 1.7, hk); }); }
        } else if (spec.kind === "place") {
          var pp = f(spec.at[0], spec.at[1]), px = pp[0], py = Math.min(pp[1], 640);
          put(L, py, py, function () { c.save(); c.translate(px, py); c.scale(1.7, 1.7); if (spec.prop === "column") A.column(c, 0, 0, 100, 18, t); else if (spec.prop === "tent") A.tent(c, 0, 0, 120, 100, "#6a3f8f", t); else A.house(c, 0, 0, 110, 90, "#e9d9b0", "#b3262e"); if (spec.fire) A.flame(c, 0, -60, 1.2, t, 3); c.restore(); });
          var hx = px - 120, hy = py + 170;
          put(L, hy, hy, function () { at(c, hx, hy, 1.9, function () { A.shadow(c, 0, 0, 30, 6, 0.3); A.alexander(c, { t: t, moving: 0, expr: "grin", pose: "stand", cloak: 1 }); }); });
        }
        flush(c, L);
      }
    };
  }

  g.PWS = { setNodes: setNodes, shot: shot, foreground: foreground, SH: SH, setupRoute: setupRoute, penAt: penAt, drawRoute: drawRoute, compass: compass, NODES: NODES };
})(window);
