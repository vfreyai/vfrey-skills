// Found Tape: one staged shot per script line. Each shot: draw(c, p, t, X) in logical 720 x 1280 space (c is already scaled by K),
// p = seconds since the shot started, t = film time. A shot returns { zoom, step } for the OSD (digital zoom label) and may set flags.
(function (g) {
  "use strict";
  var F = g.FT, A = g.FTA, P = F.PAL, TAU = F.TAU, clamp = F.clamp, smooth = F.smooth, out4 = F.out4, rng = F.rng, hash = F.hash, lerp = F.lerp;
  var S = { SH: [], X: {}, cfg: {} };

  function shake(t, amp) { amp = amp == null ? 1 : amp; return [amp * (1.5 * Math.sin(t * 7.3) + 0.8 * Math.sin(t * 13.1 + 1)), amp * (1.2 * Math.sin(t * 5.9 + 2) + 0.7 * Math.sin(t * 11.7))]; }
  S.shake = shake;
  // camera: world point (cx, cy) goes to the middle of the frame (360, 640)
  function cam(c, cx, cy, z, sx, sy) { c.translate(360 + (sx || 0), 640 + (sy || 0)); c.scale(z, z); c.translate(-cx, -cy); }
  // digital zoom in jerky steps: list of [time, zoom]; returns { z, k (index), since (seconds since the last step) }
  function steps(p, list) { var k = 0; for (var i = 0; i < list.length; i++) if (p >= list[i][0]) k = i; return { z: list[k][1], k: k, since: p - list[k][0] }; }
  S.steps = steps;

  // ---------------------------------------------------------------- shot 0: the farm in the field, wide
  S.SH[0] = { name: "field", draw: function (c, p, t, X, O) {
    var z = 1 + 0.01 * p; c.save(); var sh = shake(t, 0.7); cam(c, 360, 640, z, sh[0], sh[1]);
    A.exterior(c, { lamp: O.lamp == null ? 1 : O.lamp, attic: 0, door: 0, t: t }, { crowGone: p > 0.4 });
    // the crow startles off the wire on the first words and flies up and away
    if (p > 0.4) { var q = p - 0.4, cx0 = 612, cy0 = 275, x = cx0 + q * 120 + 8 * q * q, y = cy0 - q * 130 + 20 * q * q, fl = Math.sin(q * 26) * 12;
      c.save(); c.translate(x, y); c.fillStyle = "#070A08"; c.beginPath(); c.ellipse(0, 0, 11, 5, -0.3, 0, TAU); c.fill(); c.strokeStyle = "#070A08"; c.lineWidth = 4; c.lineCap = "round"; c.beginPath(); c.moveTo(-3, 0); c.quadraticCurveTo(-18, -fl - 4, -30, -fl * 1.3); c.moveTo(3, 0); c.quadraticCurveTo(14, -fl - 4, 26, -fl * 1.3); c.stroke(); c.restore(); }
    c.restore(); return { zoom: 1 };
  } };

  // ---------------------------------------------------------------- shot 1: digital zoom to the porch and its lantern
  var Z1 = [[0, 1], [0.5, 1.5], [1.0, 2.2], [1.5, 3.0]];
  S.SH[1] = { name: "porch", draw: function (c, p, t, X, O) {
    var s = steps(p, Z1), cxw = lerp(360, 388, smooth(s.z, 1, 3)), cyw = lerp(640, 566, smooth(s.z, 1, 3)); var fl = O.lamp == null ? 1 : O.lamp;
    if (fl && p > 2.4 && p < 2.65) fl = 0.45 + 0.4 * Math.sin(p * 70); // one nervous flicker
    c.save(); var sh = shake(t, 0.7 + s.z * 0.2); cam(c, cxw, cyw, s.z, sh[0], sh[1]);
    A.exterior(c, { lamp: fl, attic: 0, door: 0, t: t }, { crowGone: true });
    c.restore(); return { zoom: s.z, step: s.since < 0.08, since: s.since };
  } };

  // ---------------------------------------------------------------- shot 2: the hall wall: coat, switch, a note, nineteen scratches
  var TALLYC = {};
  function tallyOf(n) { if (TALLYC[n]) return TALLYC[n]; var a = [], left = n; for (var gi = 0; left > 0 && gi < 4; gi++) { var gx = 446 + (gi % 2) * 92, gy = 362 + Math.floor(gi / 2) * 98, m = Math.min(5, left); left -= m; for (var k = 0; k < m; k++) { if (k < 4) a.push({ x0: gx + k * 14, y0: gy, x1: gx + k * 14 + (k % 2 ? 1.5 : -1), y1: gy + 78 }); else a.push({ x0: gx - 8, y0: gy + 64, x1: gx + 66, y1: gy + 10 }); } } return (TALLYC[n] = a); }
  S.SH[2] = { name: "hall", draw: function (c, p, t, X, O) {
    var z = 1 + 0.025 * p, W = 720; c.save(); var sh = shake(t, 0.5); c.translate(360 + sh[0], 640 + sh[1]); c.scale(z, z); c.translate(-345, -560);
    // wallpaper: vertical stripes with a woven diamond
    c.fillStyle = "#566253"; c.fillRect(-100, -100, 940, 1180);
    var r = rng(5); for (var x = -100; x < 840; x += 30) { c.fillStyle = (x / 30) % 2 ? "rgba(36,46,36,0.35)" : "rgba(150,164,140,0.12)"; c.fillRect(x, -100, 15, 1180); }
    for (var y = -80; y < 720; y += 46) for (var x2 = -86; x2 < 840; x2 += 60) { c.fillStyle = "rgba(150,164,140,0.17)"; var xx = x2 + ((y / 46) % 2 ? 30 : 0); A.poly(c, [[xx, y - 9], [xx + 7, y], [xx, y + 9], [xx - 7, y]], c.fillStyle); }
    // damp stain and age
    var sg = c.createRadialGradient(630, 90, 10, 630, 150, 230); sg.addColorStop(0, "rgba(18,24,18,0.5)"); sg.addColorStop(1, "rgba(18,24,18,0)"); c.fillStyle = sg; c.fillRect(380, -100, 460, 440);
    // wainscot, chair rail, skirting, floor boards
    c.fillStyle = "#6D7B69"; c.fillRect(-100, 700, 940, 270); c.fillStyle = "#8E9C89"; c.fillRect(-100, 694, 940, 8); c.fillStyle = "rgba(10,14,11,0.4)"; c.fillRect(-100, 702, 940, 3);
    for (var px = -60; px < 840; px += 150) { c.strokeStyle = "rgba(10,14,11,0.45)"; c.lineWidth = 3; c.strokeRect(px, 730, 120, 200); c.strokeStyle = "rgba(200,214,190,0.2)"; c.strokeRect(px + 3, 733, 120, 200); }
    c.fillStyle = "#2D372E"; c.fillRect(-100, 960, 940, 44); c.fillStyle = "rgba(200,214,190,0.18)"; c.fillRect(-100, 960, 940, 3);
    var fg = A.lin(c, 0, 1004, 0, 1500, [[0, "#3B4A3A"], [1, "#171E17"]]); c.fillStyle = fg; c.fillRect(-300, 1004, 1400, 600);
    for (var i = -8; i < 14; i++) { c.strokeStyle = "rgba(10,14,11,0.5)"; c.lineWidth = 2; c.beginPath(); c.moveTo(470 + i * 70, 1004); c.lineTo(470 + i * 130, 1600); c.stroke(); }
    // a worn runner rug, its stripes
    A.poly(c, [[280, 1010], [650, 1010], [820, 1500], [90, 1500]], "#5A4C3C"); c.fillStyle = "#3B352A"; A.poly(c, [[300, 1010], [630, 1010], [790, 1500], [120, 1500]], c.fillStyle);
    // the front door at the left, with its frosted pane glowing with the porch lamp
    c.fillStyle = "#B8C3AE"; c.fillRect(30, 130, 250, 840); c.fillStyle = "#1B211C"; c.fillRect(46, 146, 218, 824); var dg = A.lin(c, 46, 146, 264, 970, [[0, "#4D5A4A"], [1, "#2E382E"]]); c.fillStyle = dg; c.fillRect(46, 146, 218, 824);
    c.strokeStyle = "rgba(10,14,11,0.55)"; c.lineWidth = 3; [[70, 170, 170, 130], [70, 330, 170, 120], [70, 480, 170, 330]].forEach(function (b) { c.strokeRect(b[0], b[1], b[2], b[3]); });
    c.fillStyle = "#EADFA0"; c.fillRect(82, 192, 146, 220); c.fillStyle = "rgba(255,248,216,0.9)"; c.fillRect(100, 208, 110, 188); // the frosted glass
    c.strokeStyle = "rgba(160,140,70,0.6)"; c.lineWidth = 2.5; for (var d = 0; d < 6; d++) { c.beginPath(); c.moveTo(82, 192 + d * 40); c.lineTo(228, 192 + d * 40 - 14); c.stroke(); }
    c.fillStyle = "#C7B15A"; c.beginPath(); c.arc(246, 560, 11, 0, TAU); c.fill(); c.fillStyle = "#6C5E26"; c.fillRect(236, 590, 20, 6); // knob and a chain latch
    c.strokeStyle = "#C7B15A"; c.lineWidth = 3; c.beginPath(); c.moveTo(230, 340); c.lineTo(250, 340); c.moveTo(250, 340); c.bezierCurveTo(262, 360, 252, 392, 232, 392); c.stroke();
    A.glow(c, 155, 300, 330, 0.55, 0.8);
    c.save(); c.globalCompositeOperation = "lighter"; var wg = c.createLinearGradient(30, 0, 470, 0); wg.addColorStop(0, "rgba(242,231,160,0.2)"); wg.addColorStop(1, "rgba(242,231,160,0)"); c.fillStyle = wg; c.fillRect(280, 130, 190, 830); c.restore();
    // coat on a hook, and a flat cap
    c.fillStyle = "#0E1310"; c.fillRect(318, 232, 5, 14); c.fillRect(318, 232, 36, 4); c.beginPath(); c.arc(354, 234, 4, 0, TAU); c.fill();
    // a heavy wool overcoat on a wooden hanger: lighter tweed, wide flared hem, lapels, collar, sleeves swinging free, pocket flaps, belt, buttons; clearly cloth, not a body
    c.save(); c.translate(-14, 0);
    c.fillStyle = "#0E1310"; c.fillRect(342, 226, 5, 18); c.beginPath(); c.arc(344, 228, 6, 3.2, 6.1); c.strokeStyle = "#0E1310"; c.lineWidth = 3; c.stroke();
    // wooden hanger: a hook, then a wide curved bar
    c.strokeStyle = "#6B5A3A"; c.lineWidth = 6; c.lineCap = "round"; c.beginPath(); c.moveTo(344, 246); c.lineTo(344, 258); c.moveTo(286, 292); c.quadraticCurveTo(344, 250, 402, 292); c.stroke();
    // body: wide shoulders, falling to a flared hem with a slight sway
    c.fillStyle = "#4B4A38"; c.strokeStyle = "rgba(205,214,185,0.4)"; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(344, 262); c.quadraticCurveTo(316, 264, 290, 290); c.quadraticCurveTo(276, 380, 262, 520); c.quadraticCurveTo(250, 620, 236, 676); c.quadraticCurveTo(300, 702, 350, 690); c.quadraticCurveTo(410, 706, 462, 668); c.quadraticCurveTo(440, 600, 430, 500); c.quadraticCurveTo(418, 380, 400, 290); c.quadraticCurveTo(374, 264, 344, 262); c.closePath(); c.fill(); c.stroke();
    // tweed flecks
    c.fillStyle = "rgba(212,218,190,0.16)"; var tw = rng(11); for (var fi = 0; fi < 150; fi++) { var fx = 270 + tw() * 170, fy = 300 + tw() * 370; if (fx > 250 + (fy - 300) * -0.06 && fx < 440) c.fillRect(fx, fy, 3, 2); }
    // sleeves: separate cloth tubes hanging a little away from the body, cuffs at the bottom
    c.fillStyle = "#3F3E2F"; c.beginPath(); c.moveTo(292, 292); c.quadraticCurveTo(262, 360, 250, 470); c.lineTo(222, 560); c.lineTo(250, 574); c.quadraticCurveTo(284, 500, 308, 420); c.quadraticCurveTo(318, 350, 322, 300); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(398, 292); c.quadraticCurveTo(430, 360, 440, 470); c.lineTo(456, 566); c.lineTo(428, 578); c.quadraticCurveTo(400, 500, 380, 420); c.quadraticCurveTo(368, 350, 364, 300); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "#2C2B20"; c.fillRect(228, 548, 28, 16); c.save(); c.translate(442, 572); c.rotate(-0.2); c.fillRect(-14, -8, 28, 16); c.restore();
    // lapels, collar, front opening, belt, buttons, pocket flaps
    A.poly(c, [[344, 266], [312, 276], [330, 360], [344, 330]], "#5C5A44", "rgba(205,214,185,0.4)", 1.5); A.poly(c, [[344, 266], [376, 276], [358, 360], [344, 330]], "#5C5A44", "rgba(205,214,185,0.4)", 1.5);
    A.poly(c, [[312, 268], [344, 256], [376, 268], [344, 284]], "#34342A", "rgba(205,214,185,0.35)", 1.5);
    c.strokeStyle = "rgba(205,214,185,0.32)"; c.lineWidth = 2; c.beginPath(); c.moveTo(344, 330); c.quadraticCurveTo(346, 520, 344, 690); c.stroke();
    c.fillStyle = "#2E2D22"; c.fillRect(268, 470, 160, 16); c.fillStyle = "#B9A56A"; c.fillRect(338, 468, 12, 20);
    for (var bi = 0; bi < 3; bi++) { c.fillStyle = "#1F1E16"; c.beginPath(); c.arc(356, 386 + bi * 36, 5, 0, TAU); c.fill(); }
    c.fillStyle = "#3A392B"; c.fillRect(290, 540, 46, 14); c.fillRect(356, 540, 46, 14); c.fillStyle = "rgba(10,12,8,0.35)"; c.fillRect(290, 554, 46, 4); c.fillRect(356, 554, 46, 4);
    // a scarf over one shoulder with fringe
    c.fillStyle = "#7A3A32"; c.beginPath(); c.moveTo(396, 280); c.quadraticCurveTo(418, 300, 404, 372); c.lineTo(388, 372); c.quadraticCurveTo(396, 316, 378, 288); c.closePath(); c.fill(); c.strokeStyle = "#7A3A32"; c.lineWidth = 2; for (var fr = 0; fr < 5; fr++) { c.beginPath(); c.moveTo(390 + fr * 3, 372); c.lineTo(390 + fr * 3, 386); c.stroke(); }
    // hem shadow on the wall behind the coat so it reads as hanging in front of the wall
    c.fillStyle = "rgba(6,9,7,0.28)"; c.beginPath(); c.ellipse(350, 700, 120, 12, 0, 0, TAU); c.fill();
    c.restore();
    // a flat cap on the next hook
    c.fillStyle = "#0E1310"; c.fillRect(434, 238, 5, 14); c.fillRect(434, 238, 34, 4); c.fillStyle = "#1B221C"; c.beginPath(); c.ellipse(456, 280, 30, 12, 0.1, 0, TAU); c.fill(); A.poly(c, [[426, 280], [478, 268], [490, 284], [428, 292]], "#222A23");
    // the switch plate with its worn toggle
    c.fillStyle = "#B5BFAA"; c.fillRect(470, 238, 64, 104); c.fillStyle = "rgba(10,14,11,0.35)"; c.fillRect(470, 332, 64, 10); c.fillStyle = "#222A23"; c.fillRect(494, 264, 16, 52); c.fillStyle = "#8D998A"; c.fillRect(496, 268, 12, 22); c.fillStyle = "#0E120F"; c.beginPath(); c.arc(502, 252, 3, 0, TAU); c.arc(502, 328, 3, 0, TAU); c.fill();
    // the note, taped over the plate: handwritten, big
    c.save(); c.translate(468, 172); c.rotate(0.035); c.fillStyle = "rgba(10,14,11,0.35)"; c.fillRect(-82, -56, 172, 124); c.fillStyle = "#E6E8D4"; c.fillRect(-86, -60, 172, 120); c.fillStyle = "rgba(36,44,34,0.1)"; for (var ln = 0; ln < 5; ln++) c.fillRect(-86, -30 + ln * 24, 172, 1.5);
    c.fillStyle = "#17201A"; c.font = "800 46px 'Baloo 2', sans-serif"; c.textAlign = "center"; c.textBaseline = "alphabetic"; var NT = S.cfg.note || ["LAMP", "ON."]; c.fillText(NT[0], 0, -10); c.fillText(NT[1], 0, 36); c.strokeStyle = "#17201A"; c.lineWidth = 4; c.beginPath(); c.moveTo(-46, 46); c.quadraticCurveTo(0, 54, 50, 42); c.stroke();
    c.fillStyle = "rgba(212,204,150,0.8)"; c.fillRect(-26, -70, 52, 18); c.fillRect(-30, 56, 60, 14); c.restore();
    // nineteen scratches into the wainscot, drawn one by one on the spoken word "nineteen"
    var t0 = X.count || 0.6, per = 0.115;
    c.lineCap = "round"; tallyOf(S.cfg.tally || 19).forEach(function (s, i) { var a = clamp((p - (t0 + i * per)) / 0.1, 0, 1); if (a <= 0) return;
      var x1 = lerp(s.x0, s.x1, a), y1 = lerp(s.y0, s.y1, a); c.strokeStyle = "rgba(8,12,9,0.9)"; c.lineWidth = 5; c.beginPath(); c.moveTo(s.x0, s.y0); c.lineTo(x1, y1); c.stroke(); c.strokeStyle = "rgba(220,232,210,0.55)"; c.lineWidth = 1.8; c.beginPath(); c.moveTo(s.x0 - 2, s.y0); c.lineTo(x1 - 2, y1); c.stroke(); });
    c.restore(); return { zoom: 1 };
  } };

  // ---------------------------------------------------------------- shot 3: the lantern close up: it gutters, goes out, the moths drop
  S.SH[3] = { name: "bulb", draw: function (c, p, t, X, O) {
    var dieAt = X.out || 2.4, lit;
    if (p < dieAt - 1.5) lit = 1; else if (p < dieAt) { var q = dieAt - p; lit = (Math.sin(q * 13) > 0.1 ? 1 : 0.35) * (0.75 + 0.25 * smooth(q, 0, 1.5)); if (q < 0.2) lit *= 0.5 + 2.5 * q; } else lit = 0;
    var z = 1 + 0.03 * p; c.save(); var sh = shake(t, 0.6); c.translate(360 + sh[0], 600 + sh[1]); c.scale(z, z); c.translate(-360, -600);
    // clapboards of the wall, near
    c.fillStyle = "#5C6A5A"; c.fillRect(-100, -100, 940, 1500); var r = rng(7);
    for (var y = -100; y < 1400; y += 58) { c.fillStyle = "rgba(10,14,11,0.45)"; c.fillRect(-100, y, 940, 9); c.fillStyle = "rgba(210,222,200,0.14)"; c.fillRect(-100, y + 9, 940, 5); for (var k = 0; k < 9; k++) { c.fillStyle = "rgba(14,20,14," + (r() * 0.12) + ")"; c.fillRect(r() * 720, y + 14 + r() * 40, 2, 10 + r() * 24); } }
    var wl = c.createRadialGradient(360, 560, 20, 360, 560, 560); wl.addColorStop(0, "rgba(10,14,11," + (0.0 + 0.0 * lit) + ")"); wl.addColorStop(1, "rgba(6,9,7,0.8)"); c.fillStyle = wl; c.fillRect(-100, -100, 940, 1500);
    // darkness when the lamp is out: only the moon is left
    c.fillStyle = "rgba(3,5,4," + (0.52 * (1 - lit)) + ")"; c.fillRect(-100, -100, 940, 1500);
    // a spider web in the bracket
    c.strokeStyle = "rgba(200,212,190,0.2)"; c.lineWidth = 1.2; for (var w = 0; w < 6; w++) { c.beginPath(); c.moveTo(200, 270); c.lineTo(110 + w * 14, 120 + w * 40); c.stroke(); }
    // the lantern, huge
    if (lit > 0.02) { A.glow(c, 360, 560, 520, 0.7 * lit, 0.95); c.fillStyle = "rgba(242,231,160," + 0.1 * lit + ")"; c.fillRect(-100, -100, 940, 1500); }
    A.lantern(c, 330, 330, 9.2, lit, t, true);
    // the filament, visible when lit, a dim afterimage a moment after
    var fil = lit > 0.02 ? lit : 0.5 * Math.max(0, 1 - (p - dieAt) * 1.8);
    if (fil > 0.01) { c.strokeStyle = "rgba(255,244,200," + fil + ")"; c.lineWidth = 6; c.beginPath(); c.moveTo(310, 590); c.lineTo(310, 480); c.quadraticCurveTo(330, 470, 340, 490); c.quadraticCurveTo(350, 470, 360, 490); c.quadraticCurveTo(370, 470, 380, 490); c.lineTo(390, 590); c.stroke(); }
    // moths: around the glass while lit, dropping with gravity after it dies
    var rr = rng(4);
    for (var i = 0; i < 9; i++) { var ph = rr() * TAU, sp = 2 + rr() * 2.4, rad = 150 + rr() * 200, a = t * sp + ph, mx = 330 + Math.cos(a) * rad * (lit > 0.02 ? 1 : 0.9), my = 550 + Math.sin(a * 1.27) * rad * 0.55, s = 11 + rr() * 6, fl = Math.abs(Math.sin(t * 38 + ph)) * 0.9 + 0.1;
      if (p >= dieAt) { var q2 = p - dieAt; var k0 = Math.cos(a) , fx = mx + (i % 2 ? 1 : -1) * 10 * q2; var fy = my + 700 * q2 * q2 + 60 * q2; mx = fx; my = fy; }
      if (my > 1500) continue; var al = lit > 0.02 ? 0.95 : 0.45; A.moth(c, mx, my, s * 1.8, fl, al, a); }
    // a thread of smoke from the dead bulb
    if (p > dieAt) { var q3 = p - dieAt; c.strokeStyle = "rgba(190,200,185," + 0.25 * Math.max(0, 1 - q3 / 1.6) + ")"; c.lineWidth = 5; c.beginPath(); for (var yy = 0; yy < 130; yy += 5) { var xx = 330 + Math.sin(yy * 0.08 + q3 * 3) * (6 + yy * 0.1); yy ? c.lineTo(xx, 470 - yy - q3 * 30) : c.moveTo(xx, 470 - q3 * 30); } c.stroke(); }
    c.restore(); return { zoom: 1 };
  } };

  // ---------------------------------------------------------------- shot 4: the dark house, digital zoom to the attic, the window lights, a figure
  var Z4 = [[0, 1], [0.45, 1.7], [0.9, 2.8], [1.35, 4.4]];
  S.SH[4] = { name: "attic", draw: function (c, p, t, X, O) {
    var s = steps(p, Z4), k = smooth(s.z, 1, 4.4), cxw = 360, cyw = lerp(640, 292, k);
    var onAt = X.lit || 1.7, a = 0; if (p >= onAt) { var q = p - onAt; a = q < 0.5 ? (Math.sin(q * 12.5) > 0.2 ? 1 : 0.45) : 1; }
    var fig = p >= onAt + 0.3 && p < (X.empty || 99);
    var emptyLit = p >= (X.empty || 99);
    c.save(); var sh = shake(t, 0.5 + s.z * 0.25); cam(c, cxw, cyw, s.z, sh[0], sh[1]);
    A.exterior(c, { lamp: O.lamp || 0, attic: a, door: 0, hall: 0.2, t: t, figAttic: fig }, { crowGone: true });
    c.restore(); return { zoom: s.z, step: s.since < 0.08, since: s.since };
  } };

  // ---------------------------------------------------------------- shot 5: the bulletin card (blue), through the same tape layer
  S.SH[5] = { name: "bulletin", bulletin: true, draw: function (c, p, t, X, O) {
    var W = 720, f = "800 ", D = "'Baloo 2', sans-serif";
    c.fillStyle = P.blue; c.fillRect(0, 0, 720, 1280);
    var gr = c.createRadialGradient(360, 500, 60, 360, 600, 900); gr.addColorStop(0, "rgba(90,110,255,0.22)"); gr.addColorStop(1, "rgba(0,0,40,0.35)"); c.fillStyle = gr; c.fillRect(0, 0, 720, 1280);
    // the card slams in: the lines enter with a short overshoot-free scale from 1.2
    var enter = function (d) { return out4((p - d) / 0.22); };
    // warning icon: triangle in a circle, blinking its ring
    var e0 = enter(0); c.save(); c.translate(360, 215); c.globalAlpha = e0; c.strokeStyle = "#fff"; c.lineWidth = 8; c.beginPath(); c.arc(0, 0, 58, 0, TAU); c.stroke();
    A.poly(c, [[0, -34], [36, 28], [-36, 28]], null, "#fff", 8); c.fillStyle = "#fff"; c.fillRect(-4, -14, 8, 24); c.beginPath(); c.arc(0, 19, 4.5, 0, TAU); c.fill();
    if (Math.floor(t * 2) % 2) { c.strokeStyle = "rgba(255,255,255,0.35)"; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 72, 0, TAU); c.stroke(); } c.restore();
    function txt(s, x, y, size, d, align, w) { var e = enter(d); if (e <= 0) return; c.save(); c.globalAlpha = Math.min(1, e * 2); c.translate(x, y); var sc = 1 + 0.18 * (1 - e); c.scale(sc, sc); c.fillStyle = "#fff"; c.font = (w || "800") + " " + size + "px " + D; c.textAlign = align || "center"; c.textBaseline = "alphabetic"; c.fillText(s, 0, 0); c.restore(); }
    var B = S.cfg.bulletin || {}; txt(B.title, 360, 336, 66, 0.1); txt(B.sub, 360, 384, 36, 0.2, "center", "700");
    c.fillStyle = "#fff"; c.fillRect(110 * enter(0.2), 408, 500 * enter(0.2), 3);
    txt(B.cmd1, 360, 548, 172, X.stay || 0.5); txt(B.cmd2, 360, 690, 172, (X.stay || 0.5) + 0.12);
    c.fillStyle = "#fff"; c.fillRect(70, 712, 580 * enter(1.0), 3);
    txt(B.detail, 360, 756, 38, 1.1, "center", "700");
    // the scrolling band (white, blue text), under the caption band
    c.fillStyle = "#fff"; c.fillRect(0, 1010, 720, 58); c.save(); c.beginPath(); c.rect(0, 1010, 720, 58); c.clip(); c.fillStyle = P.blue; c.font = "800 38px " + D; c.textBaseline = "middle"; c.textAlign = "left";
    var line = B.band + "   ", wdt = c.measureText(line).width, off = (p * 190) % wdt; for (var i = -1; i < 3; i++) c.fillText(line, i * wdt - off, 1041); c.restore();
    // colour bars, then the small reverse row under them
    var cols = ["#C0C0C0", "#C0C000", "#00C0C0", "#00C000", "#C000C0", "#C00000", "#0000C0"]; cols.forEach(function (cc, i) { c.fillStyle = cc; c.fillRect(i * 720 / 7, 1100, 720 / 7 + 1, 130); });
    var cols2 = ["#0000C0", "#111", "#C000C0", "#111", "#00C0C0", "#111", "#C0C0C0"]; cols2.forEach(function (cc, i) { c.fillStyle = cc; c.fillRect(i * 720 / 7, 1230, 720 / 7 + 1, 34); });
    // the live light
    if (Math.floor(t * 1.5) % 2 === 0) { c.fillStyle = "#fff"; c.beginPath(); c.arc(640, 90, 9, 0, TAU); c.fill(); }
    return { zoom: 1 };
  } };

  // ---------------------------------------------------------------- shot 6: the doorway seen from INSIDE the dark hall, the lit porch behind a tall figure
  S.SH[6] = { name: "doorway", draw: function (c, p, t, X, O) {
    var z = 1 + 0.035 * Math.min(1, p / 4), sh = shake(t, 0.35), lamp = O.lamp == null ? 1 : O.lamp;
    c.save(); c.translate(360 + sh[0], 640 + sh[1]); c.scale(z, z); c.translate(-360, -640);
    // the hall: dark wall with panel lines, a skirting board and floorboards
    c.fillStyle = "#070A08"; c.fillRect(-40, -40, 800, 1360);
    c.fillStyle = "#0C110E"; c.fillRect(-40, 120, 800, 800);
    c.strokeStyle = "rgba(60,76,58,0.28)"; c.lineWidth = 2; for (var wx = -40; wx < 760; wx += 70) { c.beginPath(); c.moveTo(wx, 140); c.lineTo(wx, 880); c.stroke(); }
    c.fillStyle = "#050806"; c.fillRect(-40, 860, 800, 40);
    // floor: boards converging toward the door
    c.fillStyle = "#0A0E0B"; c.fillRect(-40, 900, 800, 420);
    c.strokeStyle = "rgba(70,86,66,0.30)"; c.lineWidth = 2; for (var fx = -8; fx <= 8; fx++) { c.beginPath(); c.moveTo(360 + fx * 26, 900); c.lineTo(360 + fx * 120, 1320); c.stroke(); }
    // the opening: the porch at night with the lamp lit, grass and boards
    var ox = 232, oy = 250, ow = 256, oh = 650;
    c.save(); c.beginPath(); c.rect(ox, oy, ow, oh); c.clip();
    var g = c.createLinearGradient(0, oy, 0, oy + oh); g.addColorStop(0, "#1A2A30"); g.addColorStop(0.55, "#2C4040"); g.addColorStop(1, "#16201A"); c.fillStyle = g; c.fillRect(ox, oy, ow, oh);
    var lg = c.createRadialGradient(ox + 40, oy + 90, 6, ox + 40, oy + 90, 340); lg.addColorStop(0, "rgba(255,214,130," + (0.85 * lamp) + ")"); lg.addColorStop(0.35, "rgba(240,170,80," + (0.38 * lamp) + ")"); lg.addColorStop(1, "rgba(240,170,80,0)"); c.fillStyle = lg; c.fillRect(ox, oy, ow, oh);
    c.fillStyle = "#0B100D"; c.fillRect(ox, oy + 560, ow, 90); // porch boards
    c.strokeStyle = "rgba(160,150,110,0.25)"; c.lineWidth = 2; for (var bx = 0; bx < 8; bx++) { c.beginPath(); c.moveTo(ox + bx * 36, oy + 560); c.lineTo(ox + bx * 36 - 24 + bx * 6, oy + 650); c.stroke(); }
    c.fillStyle = "rgba(255,222,150," + (0.9 * lamp) + ")"; c.beginPath(); c.arc(ox + 40, oy + 90, 13, 0, TAU); c.fill(); // the lamp, off to the side
    // the figure stands in the opening
    A.figure(c, ox + ow / 2 + 6, oy + 590, 470, { tilt: 0.12, rim: 0.0, ink: "#020302" });
    c.restore();
    // door frame and the open leaf on the left
    c.fillStyle = "#050806"; c.fillRect(ox - 26, oy - 26, ow + 52, 26); c.fillRect(ox - 26, oy, 26, oh); c.fillRect(ox + ow, oy, 26, oh);
    c.fillStyle = "#0A0F0C"; c.beginPath(); c.moveTo(ox - 26, oy - 26); c.lineTo(ox - 120, oy + 20); c.lineTo(ox - 120, oy + oh + 30); c.lineTo(ox - 26, oy + oh); c.closePath(); c.fill();
    c.strokeStyle = "rgba(90,104,86,0.35)"; c.lineWidth = 2; c.strokeRect(ox - 108, oy + 70, 70, 140); c.strokeRect(ox - 108, oy + 270, 70, 260);
    // a light switch and a coat hook on the right wall
    c.fillStyle = "#1A211B"; c.fillRect(560, 470, 34, 54); c.fillStyle = "#2D372D"; c.fillRect(570, 482, 14, 18);
    c.strokeStyle = "#1A211B"; c.lineWidth = 6; c.beginPath(); c.moveTo(610, 300); c.lineTo(610, 330); c.stroke();
    // lamp light spilling over the floor, the figure's shadow stretched toward us
    var fg = c.createLinearGradient(0, 900, 0, 1320); fg.addColorStop(0, "rgba(240,180,90," + (0.34 * lamp) + ")"); fg.addColorStop(1, "rgba(240,180,90,0)");
    c.fillStyle = fg; c.beginPath(); c.moveTo(ox, 900); c.lineTo(ox + ow, 900); c.lineTo(640, 1320); c.lineTo(80, 1320); c.closePath(); c.fill();
    c.fillStyle = "rgba(0,0,0,0.65)"; c.beginPath(); c.moveTo(360 - 22, 900); c.lineTo(360 + 28, 900); c.lineTo(360 + 70, 1320); c.lineTo(360 - 40, 1320); c.closePath(); c.fill();
    // dust drifting in the beam
    var r = rng(41); c.fillStyle = "rgba(255,226,170,0.35)"; for (var i = 0; i < 26; i++) { var dx = ox + 20 + r() * 220 + Math.sin(t * 0.7 + i) * 8, dy = oy + 40 + ((r() * 600 + t * 18) % 640); c.fillRect(dx, dy, 3, 3); }
    c.restore(); c.fillStyle = "rgba(3,5,4," + (0.22) + ")"; c.fillRect(0, 0, 720, 1280); return { zoom: z, since: p };
  } };

  // ---------------------------------------------------------------- shot 7: the tail after the voice: darker, door shut, the attic lit, three knocks
  S.SH[7] = { name: "knock", draw: function (c, p, t, X, O) {
    var z = 2.0; c.save(); var sh = shake(t, 0.25); var kn = [1.45, 2.1, 2.75], kk = 0; kn.forEach(function (k) { if (p > k && p < k + 0.1) kk = (p - k < 0.05 ? 3 : -2); });
    cam(c, 378, 440, z, sh[0] + kk * 0.4, sh[1] + kk * 0.3);
    A.exterior(c, { lamp: O.lamp == null ? 1 : O.lamp, attic: 1, door: 0, hall: 1, dim: 0.42, t: t, figAttic: true }, { crowGone: true });
    c.restore(); c.fillStyle = "rgba(3,5,4,0.4)"; c.fillRect(0, 0, 720, 1280); if (p > 2.9) { c.fillStyle = "rgba(3,5,4," + clamp((p - 2.9) / 0.9, 0, 0.94) + ")"; c.fillRect(0, 0, 720, 1280); } return { zoom: z, since: p };
  } };

  S.TYPES = { field: S.SH[0], porch: S.SH[1], hall: S.SH[2], bulb: S.SH[3], attic: S.SH[4], bulletin: S.SH[5], doorway: S.SH[6], knock: S.SH[7] };
  g.FTS = S;
})(window);
