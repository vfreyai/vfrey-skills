/* ct-shots.js: nine staged shots, one per script line. Each shot: draw(c, t, p, X) with p = seconds since the shot started.
   Coordinates are 720x1280 design px. The caption plate covers about y 826 to 968, so every ground and foreground continues under it. */
(function () {
  const { C, ink, tube, P, line, dot, TAU, clamp, lerp, smooth, out4, out3, in3, sine } = CT;
  const A = CTA, B = CTB, S = CTS, cstroke = A.cstroke, cfill = A.cfill;
  const E = (p, t0, d) => out3((p - t0) / d);           // 0..1 entrance, decelerating
  const L = (a, b, f) => lerp(a, b, f);
  const person = A.person;
  const W = 720, H = 1280;

  // ---------- shared scenery
  function sky(c, o) { // paper sky with a few scroll clouds; o.dark -> storm
    o = o || {};
    if (o.tint) { c.fillStyle = C[o.tint]; c.fillRect(-60, -60, 840, o.h || 700); }
  }
  function ground(c, y, fill, t, o) { // a curved land mass from y down, hill edge, pines optional
    o = o || {}; const p = new Path2D(); p.moveTo(-80, 1400); p.lineTo(-80, y + 10);
    for (let x = -80; x <= 800; x += 20) p.lineTo(x, y + Math.sin(x * (o.fq || 0.012) + (o.ph || 0)) * (o.amp || 10));
    p.lineTo(800, 1400); p.closePath(); ink(c, p, fill, 4.6);
    for (let i = 0; i < (o.hatch || 0); i++) { const hx = ((i * 97 + 31) % 700), hy = y + 40 + ((i * 53) % 180); line(c, "M" + hx + "," + hy + " q10,-8 22,0 M" + (hx + 6) + "," + (hy + 8) + " q10,-8 22,0", 2.4); }
  }
  function tuft(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); line(c, "M0,0 q-6,-14 -14,-18 M0,0 q0,-18 2,-26 M0,0 q8,-12 16,-14", 3); c.restore(); }

  // ---------- name tags are DOM; this registry says which shot shows which
  const TAGS = [
    { shot: 1, text: "MỊ NƯƠNG", x: 236, y: 716, rot: 2.2, from: 0.9, to: 99, id: "mi" },
    { shot: 1, text: "HÙNG VƯƠNG", x: 494, y: 716, rot: -2, from: 0.5, to: 99, id: "king" },
    { shot: 3, text: "NINE TUSKS", x: 176, y: 150, rot: -2, from: 0.0, to: 99, id: "tusk", word: [/tusks/i, 3] },
    { shot: 3, text: "NINE SPURS", x: 186, y: 700, rot: 2, from: 0.0, to: 99, id: "spur", word: [/spurs/i, 3] },
    { shot: 3, text: "NINE RED MANES", x: 478, y: 456, rot: -1.5, from: 0.0, to: 99, id: "mane", word: [/manes/i, 3] }
  ];

  const SH = [];
  // ======================================================================== 0: the hook, both gods and the princess
  SH[0] = { cam: (p) => ({ z: 1 + 0.035 * sine(p / 4), x: 0, y: 0 }), draw(c, t, p, X) {
    sky(c); S.sun(c, 360, 420, 118, t);
    S.cloud(c, 112, 292, 1.1, "ochre", t, { ph: 0 }); S.cloud(c, 622, 270, 1.0, "indigoL", t, { flip: true, ph: 2 });
    S.mountain(c, 120, 850, 520, 470);
    S.waveRow(c, { t, y: 770, bottom: 1400, uw: 230, h: 120, fill: "indigoM", band: "indigoL", speed: -16, seed: 1, lw: 3.2, claws: 3, x0: 300 });
    // princess floats on a vermilion cloud between them
    const fl = Math.sin(t * 1.5) * 6;
    S.cloud(c, 360, 722 + fl, 1.5, "red", t, { ph: 4 });
    person(c, { kind: "mi", x: 360, y: 696 + fl, s: 0.8, t, expr: "calm", armR: [24, -104, "open"], armL: [24, -104, "open"], held: (cc, wr) => { cc.save(); cc.translate(wr[0], wr[1]); const fan = P("M0,0 L-40,-36 Q0,-62 40,-36 Z"); ink(cc, fan, "ochre", 3.6); for (let i = -2; i <= 2; i++) cstroke(cc, "M0,0 L" + (i * 15) + ",-48", 2.2, "red"); cc.restore(); } });
    const lean = Math.sin(t * 1.6) * 0.012;
    person(c, { kind: "son", x: 112, y: 840, s: 1.2, t, rot: lean, expr: "calm", look: 0.8, armR: [76 + Math.sin(t * 2) * 4, 156, "open"], armL: [12, 14, "fist"] });
    person(c, { kind: "thuy", x: 606, y: 856, s: 1.2, t, rot: -lean, expr: "angry", look: -0.8, armL: [78 + Math.sin(t * 2 + 1) * 4, 156, "open"], armR: [60, 150, "open"], crop: -6 });
    S.waveRow(c, { t, y: 872, bottom: 1400, uw: 250, h: 150, fill: "indigo", band: "indigoM", speed: -20, seed: 3, lw: 3.8, claws: 4, x0: 380 });
    ink(c, P("M-80,846 L300,846 C360,864 372,910 336,966 C306,1010 250,1030 196,1060 L-80,1070 Z"), "ochre", 4.6); for (let i = 0; i < 4; i++) tuft(c, 40 + i * 62, 920 + (i % 2) * 38, 1.2);
    S.waveRow(c, { t, y: 1060, bottom: 1400, uw: 290, h: 160, fill: "indigo", band: "indigo", speed: 24, seed: 9, lw: 4, claws: 4 });
    S.waveRow(c, { t, y: 1170, bottom: 1400, uw: 300, h: 150, fill: "indigo", band: "indigo", speed: -22, seed: 6, lw: 4, claws: 4 });
  } };

  // ======================================================================== 1: the king cannot choose
  SH[1] = { cam: (p) => ({ z: 1 + 0.03 * sine(p / 2.6), x: 0, y: 0 }), draw(c, t, p, X) {
    sky(c);
    // back wall of the hall: panels, a big roundel, curtains, pillars, eaves
    ink(c, P("M-60,60 L780,60 L780,640 L-60,640 Z"), "ochreL", 0); for (let i = 0; i < 9; i++) line(c, "M" + (i * 90 - 10) + ",120 L" + (i * 90 - 10) + ",640", 2.6);
    S.sun(c, 372, 330, 150, t);
    ink(c, P("M-80,40 Q360,120 800,40 L800,170 Q360,250 -80,170 Z"), "indigo", 5); for (let i = -2; i < 12; i++) cstroke(c, "M" + (i * 70) + ",90 Q" + (i * 70 + 10) + ",150 " + (i * 70 + 18) + ",214", 3, "indigoL");
    ink(c, P("M-80,160 Q360,236 800,160 L800,184 Q360,262 -80,184 Z"), "ochre", 4);
    [-1, 1].forEach((sg) => { ink(c, P("M" + (360 + sg * 292) + ",170 L" + (360 + sg * 292) + ",720 L" + (360 + sg * 330) + ",720 L" + (360 + sg * 330) + ",170 Z"), "red", 4.6); ink(c, P("M" + (360 + sg * 200) + ",210 Q" + (360 + sg * 270) + ",400 " + (360 + sg * 292) + ",640 L" + (360 + sg * 330) + ",640 L" + (360 + sg * 330) + ",210 Z"), "ochre", 4.4); });
    // floor, carpet, dais
    ink(c, P("M-60,720 L780,720 L780,1400 L-60,1400 Z"), "ochreL", 0);
    for (let i = 0; i < 6; i++) line(c, "M-60," + (760 + i * 80) + " L780," + (760 + i * 80), 2.4);
    for (let i = -4; i < 12; i++) line(c, "M" + (360 + i * 90) + ",720 L" + (360 + (i - 3) * 200) + ",1400", 2.4);
    ink(c, P("M120,1400 L248,640 L492,640 L620,1400 Z"), "red", 4.4);
    for (let i = 0; i < 6; i++) { const yy = 760 + i * 100; cfill(c, "M360," + yy + " l22,14 l-22,14 l-22,-14 z", "ochre"); }
    ink(c, P("M196,648 L544,648 L560,704 L180,704 Z"), "ochre", 4.4); ink(c, P("M228,606 L512,606 L526,648 L214,648 Z"), "ochreL", 4.4);
    // people: guards at the back, princess left of the king, the king on the dais, suitors bowing in front at each side
    const sh = Math.sin(t * 1.5);
    person(c, { kind: "guard", x: 96, y: 650, s: 0.8, t, expr: "calm" }); person(c, { kind: "guard", x: 624, y: 650, s: 0.8, t, expr: "calm", flip: true });
    person(c, { kind: "mi", x: 258, y: 640, s: 1.0, t, expr: "sad", tilt: 0.05, armR: [18, -96, "open"], armL: [18, -96, "open"] });
    person(c, { kind: "king", x: 392, y: 622, s: 1.18, t, expr: "sad", look: sh, tilt: sh * 0.12, armR: [44, -150, "point"], armL: [10, 8, "open"] });
    const bow = Math.max(0, Math.sin(t * 1.3)) * 0.05;
    person(c, { kind: "son", x: 78, y: 824, s: 1.0, t, rot: bow, expr: "calm", look: 0.8, armR: [20, -98, "open"], armL: [20, -98, "open"] });
    person(c, { kind: "thuy", x: 642, y: 824, s: 1.0, t, rot: -bow, expr: "angry", look: -0.8, armR: [20, -98, "open"], armL: [20, -98, "open"] });
  } };

  // ======================================================================== 2: the race for the wedding gifts
  SH[2] = { cam: (p) => ({ z: 1 + 0.03 * sine(p / 4), x: 0, y: 0 }), draw(c, t, p, X) {
    sky(c); S.sun(c, 360, 250, 90, t);
    S.cloud(c, 104, 190, 1.0, "indigoL", t, { ph: 1 }); S.cloud(c, 622, 168, 0.9, "ochre", t, { flip: true, ph: 3 });
    S.mountain(c, 120, 700, 300, 240, { fill: "ochre" }); S.mountain(c, 620, 700, 280, 220, { fill: "indigoL", shade: "indigoM" });
    ground(c, 700, "ochreL", t, { amp: 5, ph: 2, fq: 0.015 });
    S.hall(c, 360, 690, 330, 270);
    // the land road from the lower left and the river from the lower right, both running to the gate
    ink(c, P("M-30,1400 L120,1400 L330,700 L290,700 Z"), "ochre", 4.6); ink(c, P("M750,1400 L600,1400 L390,700 L430,700 Z"), "indigoM", 4.6);
    for (let i = 0; i < 6; i++) { const f = i / 5; tuft(c, L(40, 210, f) - 26, 1180 - f * 400, 1.3 - f * 0.6); tuft(c, L(690, 520, f) + 30, 1180 - f * 400, 1.3 - f * 0.6); }
    S.waveRow(c, { t, y: 960, bottom: 1400, uw: 200, h: 100, fill: "indigo", band: "indigoM", speed: -16, seed: 2, lw: 3, claws: 3, x0: 440, x1: 900 });
    // the princess waits at the gate
    person(c, { kind: "mi", x: 360, y: 690, s: 0.54, t, expr: "joy", armR: [90, 160, "open"], armL: [14, 12, "open"] });
    const k = smooth(p, 0, 3.8);
    const trayS = (cc, wr) => { cc.save(); cc.translate(wr[0], wr[1] - 12); ink(cc, P("M-34,0 L34,0 L28,14 L-28,14 Z"), "red", 3.6); ink(cc, P("M-22,-26 L-4,-26 L-4,0 L-22,0 Z"), "ochre", 3); ink(cc, P("M4,-30 L22,-30 L22,0 L4,0 Z"), "indigo", 3); cc.restore(); };
    person(c, { kind: "son", x: L(110, 250, k), y: L(930, 790, k), s: L(1.15, 0.82, k), t, walk: true, expr: "joy", look: 0.8, armR: [100, 160, "fist"], armL: [100, 160, "fist"], held: trayS });
    person(c, { kind: "thuy", x: L(612, 470, k), y: L(940, 800, k), s: L(1.15, 0.82, k), t, walk: true, flip: true, expr: "angry", look: -0.8, armR: [100, 160, "fist"], armL: [100, 160, "fist"], held: trayS });
    for (let i = 0; i < 4; i++) { const f = ((t * 1.3 + i * 0.25) % 1), py = L(930, 790, k) - f * 22; dot(c, L(110, 250, k) - 56 - f * 46, py, 7 + f * 7, "paper", 3); dot(c, L(612, 470, k) + 56 + f * 46, py + 4, 7 + f * 7, "paper", 3); }
    ink(c, P("M-60,1010 Q360,980 780,1010 L780,1400 L-60,1400 Z"), "ochreL", 0);
    S.waveRow(c, { t, y: 1120, bottom: 1400, uw: 300, h: 150, fill: "indigo", band: "indigo", speed: 20, seed: 4, lw: 4, claws: 4 });
  } };

  // ======================================================================== 3: the three gifts
  SH[3] = { cam: (p) => ({ z: 1 + 0.025 * sine(p / 5.5), x: 0, y: 0 }), draw(c, t, p, X) {
    c.save(); c.translate(360, 330); for (let i = 0; i < 24; i++) { const a = i * TAU / 24 + 0.04 * Math.sin(t * 0.3); const q = new Path2D(); q.moveTo(0, 0); q.lineTo(Math.cos(a) * 1100, Math.sin(a) * 1100); q.lineTo(Math.cos(a + TAU / 48) * 1100, Math.sin(a + TAU / 48) * 1100); q.closePath(); if (i % 2) cfill(c, q, "ochreL"); } c.restore();
    S.sun(c, 560, 140, 52, t);
    const eT = X.tuskT - X.st[3], rT = X.spurT - X.st[3], hT = X.maneT - X.st[3];
    const e1 = E(p, Math.max(0.05, eT - 0.5), 0.7);
    c.save(); c.translate(-(1 - e1) * 560, 0); ink(c, P("M100,432 Q340,404 620,430 Q660,448 600,460 L110,460 Q60,450 100,432 Z"), "ochre", 4.4); c.restore();
    B.elephant(c, { x: 290 - (1 - e1) * 560, y: 430, s: 1.16, t, walk: e1 < 0.98, trunk: "up" });
    const e2 = E(p, Math.max(0.1, Math.min(rT - 0.5, 1.1)), 0.7);
    c.save(); c.translate(-(1 - e2) * 420, 0); ink(c, P("M30,660 Q150,636 300,658 Q330,676 290,688 L50,688 Q10,676 30,660 Z"), "indigoM", 4.4); c.restore();
    B.rooster(c, { x: 168 - (1 - e2) * 420, y: 660, s: 1.5, t, peck: false });
    const e3 = E(p, Math.max(0.15, Math.min(hT - 0.5, 1.9)), 0.7);
    c.save(); c.translate((1 - e3) * 560, 0); ink(c, P("M330,816 Q500,792 700,814 Q730,832 690,842 L350,842 Q310,832 330,816 Z"), "red", 4.4); c.restore();
    B.horse(c, { x: 512 + (1 - e3) * 560, y: 816, s: 1.0, t, walk: e3 < 0.98 });
    const tally = (x, y, dx, col, t0, sc) => { for (let i = 0; i < 9; i++) { const k = out3((p - (t0 + 0.2 + i * 0.13)) / 0.25); if (k <= 0) continue; c.save(); c.translate(x + i * dx, y); c.scale(sc * k, sc * k); ink(c, P("M0,0 Q10,-16 4,-46 Q-3,-18 -7,0 Z"), col, 3); c.restore(); } };
    tally(40, 262, 17, "paper", eT, 0.95); tally(52, 842, 22, "ochre", rT, 1.1); tally(400, 560, 28, "red", hT, 1.1);
    for (let i = 0; i < 5; i++) tuft(c, 40 + i * 150, 930 + (i % 2) * 46, 1.4);
    ground(c, 960, "ochre", t, { amp: 7, ph: 3, hatch: 6 });
    S.waveRow(c, { t, y: 1120, bottom: 1400, uw: 300, h: 150, fill: "indigo", band: "indigo", speed: -20, seed: 4, lw: 4, claws: 4 });
  } };

  // ======================================================================== 4: Son Tinh carries her up the mountain
  const PATH = [[-30, 800], [560, 760], [150, 672], [540, 590], [220, 506], [470, 430], [290, 360], [372, 296]];
  function pathAt(u) { const seg = []; let tot = 0; for (let i = 0; i < PATH.length - 1; i++) { const l = Math.hypot(PATH[i + 1][0] - PATH[i][0], PATH[i + 1][1] - PATH[i][1]); seg.push(l); tot += l; } let d = u * tot; for (let i = 0; i < seg.length; i++) { if (d <= seg[i]) { const f = d / seg[i]; return [L(PATH[i][0], PATH[i + 1][0], f), L(PATH[i][1], PATH[i + 1][1], f), PATH[i + 1][0] > PATH[i][0] ? 1 : -1]; } d -= seg[i]; } const q = PATH[PATH.length - 1]; return [q[0], q[1], 1]; }
  SH[4] = { cam: (p) => ({ z: 1 + 0.035 * sine(p / 4.4), x: 0, y: 0 }), draw(c, t, p, X) {
    sky(c); S.sun(c, 126, 196, 78, t); S.cloud(c, 560, 168, 1.1, "ochre", t, { ph: 5 }); S.cloud(c, 560, 360, 0.8, "indigoL", t, { ph: 2 });
    S.mountain(c, 360, 900, 800, 640);
    // winding road up the three-peaked mountain
    c.save(); c.setLineDash([26, 14]); c.lineDashOffset = -t * 18; c.strokeStyle = C.red; c.lineWidth = 9; c.lineCap = "round"; c.beginPath(); PATH.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.stroke(); c.restore();
    c.save(); c.strokeStyle = C.paper; c.lineWidth = 30; c.lineJoin = "round"; c.globalAlpha = 0.55; c.beginPath(); PATH.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.stroke(); c.restore();
    // a banner on the peak
    tube(c, [[372, 256], [372, 316]], 6, "black", 0); ink(c, P("M376,258 L430,266 L376,282 Z"), "red", 3.4);
    const u = 0.03 + 0.92 * smooth(p, 0.0, 4.2), q = pathAt(u), sc = L(0.82, 0.42, u), fl = q[2] < 0 ? true : false;
    // followers (horse and rooster) a little behind
    const u2 = Math.max(0, u - 0.07), q2 = pathAt(u2), u3 = Math.max(0, u - 0.13), q3 = pathAt(u3);
    B.horse(c, { x: q3[0], y: q3[1], s: L(0.5, 0.26, u3), t, walk: true, flip: q3[2] < 0 });
    B.rooster(c, { x: q2[0], y: q2[1], s: L(0.56, 0.28, u2), t, flip: q2[2] < 0 });
    // the elephant bearing the two of them in a howdah
    const o = { x: q[0], y: q[1], s: sc, t, walk: true, trunk: "down", flip: fl };
    B.elephant(c, o);
    B.howdah(c, o, (cc) => {
      cc.save(); cc.translate(-16, 6); person(cc, { kind: "son", x: 0, y: 34, s: 0.66, t, expr: "joy", crop: -76, shadow: false, flip: fl, armR: [10, 12, "open"], armL: [10, 12, "open"] }); cc.restore();
      cc.save(); cc.translate(24, 6); person(cc, { kind: "mi", x: 0, y: 34, s: 0.66, t, ph: 1, expr: "joy", crop: -76, shadow: false, flip: fl, armR: [10, 12, "open"], armL: [10, 12, "open"] }); cc.restore();
    });
    ground(c, 900, "ochre", t, { amp: 8, ph: 2, hatch: 8 }); for (let i = 0; i < 5; i++) tuft(c, 50 + i * 150, 1010 + (i % 2) * 40, 1.4);
    S.waveRow(c, { t, y: 1130, bottom: 1400, uw: 280, h: 130, fill: "indigo", band: "indigo", speed: -22, seed: 5, lw: 3.8, claws: 4 });
  } };

  // ======================================================================== 5: the water god raises a storm
  SH[5] = { cam: (p) => ({ z: 1 + 0.035 * sine(p / 3.3), x: 0, y: 0 }), draw(c, t, p, X) {
    sky(c); S.sun(c, 580, 212, 64, t);
    // storm clouds
    const dk = (x, y, s, fl, ph) => S.cloud(c, x, y, s, "indigo", t, { flip: fl, ph: ph });
    dk(130, 200, 1.9, false, 0); dk(440, 150, 2.1, true, 1); dk(640, 300, 1.5, false, 2); dk(270, 360, 1.5, true, 3);
    const fl = Math.floor(t * 2.4) % 3; S.bolt(c, 190, 300, 1.55, fl === 0 ? 1 : 0); S.bolt(c, 560, 380, 1.3, fl === 1 ? 1 : 0);
    // a tiny far mountain on the left (the thing he is too late for)
    S.mountain(c, 90, 760, 240, 200, { fill: "ochre" });
    S.waveRow(c, { t, y: 760, bottom: 1400, uw: 240, h: 110, fill: "indigoM", band: "indigoL", speed: 18, seed: 1, lw: 3, claws: 3 });
    // the water court rises on the crests
    const ph = t * 1.4;
    B.crab(c, { x: 110, y: 868 + Math.sin(ph) * 8, s: 1.7, t }); B.shrimp(c, { x: 628, y: 866 + Math.sin(ph + 2) * 8, s: 1.7, t, flip: true });
    const up = E(p, 0.1, 0.9);
    person(c, { kind: "thuy", x: 360, y: 930 + (1 - up) * 70, s: 1.5, t, expr: "shout", armR: [98 + Math.sin(t * 3) * 6, 168, "open"], armL: [98 + Math.sin(t * 3 + 1) * 6, 168, "open"], look: 0, crop: -4 });
    S.waveRow(c, { t, y: 962, bottom: 1400, uw: 300, h: 190, fill: "indigo", band: "indigo", speed: -28, seed: 7, lw: 4.2, claws: 5, curlA: 0.5, curlB: 0.5 });
    S.waveRow(c, { t, y: 1110, bottom: 1400, uw: 320, h: 170, fill: "indigo", band: "indigo", speed: 30, seed: 8, lw: 4.2, claws: 5 });
    S.rain(c, t, { n: 90, seed: 7, alpha: 0.75, w: 3.4 });
  } };

  // ======================================================================== 6: the waves climb, the hills rise
  SH[6] = { cam: (p) => ({ z: 1 + 0.03 * sine(p / 4.7), x: 0, y: 0 }), draw(c, t, p, X) {
    sky(c); S.cloud(c, 130, 130, 1.8, "indigo", t, { ph: 0 }); S.cloud(c, 580, 120, 1.9, "indigo", t, { flip: true, ph: 2 });
    S.bolt(c, 330, 190, 1.1, Math.floor(t * 2.2) % 3 === 0 ? 1 : 0);
    const rise = X.hillsT - X.st[6], r1 = smooth(p, 0.2, 4.4);
    const hills = [[96, 940, 280, 230], [640, 960, 300, 250]]; hills.forEach((h, i) => { const k = out3((p - (rise + i * 0.18)) / 0.7); S.mountain(c, h[0], h[1] + (1 - k) * 360, h[2], h[3], { fill: "ochre" }); });
    const hh = 560 + 90 * r1, my = L(1020, 880, r1);
    S.mountain(c, 330, my, 700, hh);
    const pk = my - hh + 12;
    person(c, { kind: "son", x: 322, y: pk + 6, s: 0.74, t, expr: "angry", armR: [112, 172, "open"], armL: [112, 172, "open"], look: 1 });
    person(c, { kind: "mi", x: 392, y: pk + 34, s: 0.46, t, expr: "sad", armR: [14, -90, "open"], armL: [14, -90, "open"] });
    // the water climbs the right slope: a huge crest rolls in, rows rise behind it
    const wy = L(1110, 930, smooth(p, 0.0, 3.2));
    S.waveRow(c, { t, y: wy - 70, bottom: 1400, uw: 360, h: 220, fill: "indigoM", band: "indigoL", speed: -16, seed: 3, lw: 3.4, claws: 4, x0: 330, noBand: true });
    S.waveRow(c, { t, y: wy - 20, bottom: 1400, uw: 440, h: 420, fill: "indigo", band: "indigo", speed: -26, seed: 9, lw: 4.8, claws: 5, curlA: 0.6, curlB: 0.4, x0: 380, noBand: true });
    S.waveRow(c, { t, y: wy + 120, bottom: 1400, uw: 340, h: 200, fill: "indigo", band: "indigo", speed: 26, seed: 4, lw: 4.4, claws: 5 });
    S.rain(c, t, { n: 80, seed: 11, alpha: 0.72, w: 3.2 });
  } };

  // ======================================================================== 7: the water god wearies and sinks back
  SH[7] = { cam: (p) => ({ z: 1 + 0.03 * sine(p / 3.3), x: 0, y: 0 }), draw(c, t, p, X) {
    sky(c); S.sun(c, 548, 360 + (1 - smooth(p, 0, 3.2)) * 160, 96, t);
    S.cloud(c, 130, 190, 1.2, "indigoL", t, { ph: 0 }); S.cloud(c, 450, 120, 1.0, "ochre", t, { ph: 3, flip: true });
    S.mountain(c, 548, 790, 340, 300);
    person(c, { kind: "son", x: 548, y: 560, s: 0.4, t, expr: "joy", armR: [90, 160, "open"] }); person(c, { kind: "mi", x: 588, y: 566, s: 0.3, t, ph: 1, expr: "joy", armR: [90, 160, "open"] });
    const sink = smooth(p, 0.2, 3.0);
    S.waveRow(c, { t, y: 800 + sink * 40, bottom: 1400, uw: 260, h: 120, fill: "indigoM", band: "indigoL", speed: 12, seed: 2, lw: 3, claws: 3 });
    person(c, { kind: "thuy", x: 214, y: 900 + sink * 190, s: 1.5, t, expr: "sad", tilt: 0.22 * sink, armR: [10, 10 + 20 * sink, "open"], armL: [12, 14, "open"], look: 0, crop: -4 });
    S.waveRow(c, { t, y: 920 + sink * 20, bottom: 1400, uw: 300, h: 150, fill: "indigo", band: "indigo", speed: -16, seed: 6, lw: 4, claws: 3, curlA: 0.3, curlB: 0.3 });
    S.waveRow(c, { t, y: 1090 + sink * 10, bottom: 1400, uw: 320, h: 150, fill: "indigo", band: "indigo", speed: 18, seed: 5, lw: 4, claws: 3, curlA: 0.2, curlB: 0.2 });
    // a few bubbles from where he went down
    for (let i = 0; i < 5; i++) { const f = ((t * 0.5 + i * 0.2) % 1); dot(c, 214 + Math.sin(i * 3 + t) * 20, 960 - f * 120 + sink * 120, 5 + i, "paper", 2.6); }
  } };

  // ======================================================================== 8: the floods return every year
  SH[8] = { cam: (p) => ({ z: 1 + 0.035 * sine(p / 5.3), x: 0, y: 0 }), draw(c, t, p, X) {
    sky(c);
    S.cloud(c, 130, 250, 2.0, "indigo", t, { ph: 0 }); S.cloud(c, 600, 230, 2.0, "indigo", t, { flip: true, ph: 2 });
    person(c, { kind: "thuy", x: 360, y: 470, s: 1.15, t, expr: "angry", look: 0, armR: [70, 150, "open"], armL: [70, 150, "open"], shadow: false });
    S.cloud(c, 360, 600, 2.3, "indigo", t, { ph: 4 });
    S.bolt(c, 180, 330, 1.0, Math.floor(t * 1.6) % 3 === 0 ? 1 : 0); S.bolt(c, 590, 350, 0.9, Math.floor(t * 1.6) % 3 === 1 ? 1 : 0);
    // the delta: far hills, houses, bamboo and banana, a dike with two people on it
    S.mountain(c, 110, 700, 300, 190, { fill: "indigoL", shade: "indigoM" }); S.mountain(c, 640, 700, 300, 170, { fill: "indigoL", shade: "indigoM" });
    ground(c, 700, "ochre", t, { amp: 4, ph: 0.5, fq: 0.01 });
    S.house(c, 112, 790, 1.35); S.house(c, 590, 782, 1.2, { roof: "indigoM" }); S.house(c, 352, 756, 0.78, { wall: "paper" });
    S.bamboo(c, 690, 800, 0.72, t, 0); S.palm(c, 24, 800, 0.74, t); S.palm(c, 250, 800, 0.5, t);
    ink(c, P("M-40,826 Q360,792 760,826 L760,880 Q360,846 -40,880 Z"), "ochreL", 4.6);
    for (let i = 0; i < 5; i++) tuft(c, 40 + i * 150, 820 + (i % 2) * 16, 0.9);
    person(c, { kind: "farmer", x: 170 + p * 22, y: 868, s: 0.8, t, walk: true, expr: "calm", armR: [60, 140, "fist"], armL: [14, 18, "open"] });
    person(c, { kind: "woman", x: 500 - p * 14, y: 868, s: 0.72, t, walk: true, flip: true, ph: 2, expr: "calm", armR: [20, 30, "open"], armL: [20, 30, "open"] });
    S.waveRow(c, { t, y: 990 - 20 * smooth(p, 0, 5), bottom: 1400, uw: 300, h: 150, fill: "indigoM", band: "indigoM", speed: -18, seed: 3, lw: 3.6, claws: 4 });
    S.waveRow(c, { t, y: 1130 - 30 * smooth(p, 0, 5), bottom: 1400, uw: 340, h: 190, fill: "indigo", band: "indigo", speed: 22, seed: 8, lw: 4.2, claws: 5 });
    S.rain(c, t, { n: 70, seed: 13, alpha: 0.65, w: 3 });
  } };


  // ======================================================================== generic kinds for starter.html: CFG.shots[i] = { kind, ...options }
  const KD = {
    // one big figure on a hill under a sun, sea below. o: who, expr, sun ("left"|"right"), mount
    hero: (o) => ({ cam: (p) => ({ z: 1 + 0.03 * sine(p / 4.5), x: 0, y: 0 }), draw(c, t, p) {
      sky(c); S.sun(c, o.sun === "left" ? 190 : 530, 250, 92, t); S.cloud(c, o.sun === "left" ? 560 : 160, 190, 1.4, "ochre", t, { ph: 1 });
      if (o.mount !== false) S.mountain(c, o.sun === "left" ? 560 : 160, 940, 520, 430);
      const e = E(p, 0.1, 0.8);
      person(c, { kind: o.who || "farmer", x: 360 + (1 - e) * 200, y: 900, s: 1.35, t, expr: o.expr || "calm", armR: [40, 120, "open"], armL: [30, 40, "fist"] });
      ground(c, 880, "ochre", t, { amp: 6, ph: 1, hatch: 5 });
      S.waveRow(c, { t, y: 1080, bottom: 1400, uw: 300, h: 150, fill: "indigo", band: "indigo", speed: -20, seed: 2, lw: 4, claws: 4 });
    } }),
    // two figures facing each other, a cloud and a bolt between. o: who, who2, expr, expr2
    pair: (o) => ({ cam: (p) => ({ z: 1 + 0.03 * sine(p / 4.5), x: 0, y: 0 }), draw(c, t, p) {
      sky(c); S.cloud(c, 360, 190, 2.0, "indigo", t, { ph: 2 }); S.bolt(c, 360, 280, 1.0, Math.floor(t * 2) % 3 === 0 ? 1 : 0);
      const e = E(p, 0.05, 0.7);
      person(c, { kind: o.who || "son", x: 150 - (1 - e) * 300, y: 900, s: 1.3, t, expr: o.expr || "calm", look: 0.8, armR: [76, 156, "open"], armL: [12, 14, "fist"] });
      person(c, { kind: o.who2 || "guard", x: 580 + (1 - e) * 300, y: 900, s: 1.2, t, expr: o.expr2 || "angry", look: -0.8, armL: [78, 156, "open"], armR: [60, 150, "open"] });
      ground(c, 880, "ochre", t, { amp: 6, ph: 2, hatch: 5 });
      S.waveRow(c, { t, y: 1080, bottom: 1400, uw: 300, h: 150, fill: "indigo", band: "indigo", speed: 22, seed: 6, lw: 4, claws: 4 });
      S.rain(c, t, { n: 40, seed: 5, alpha: 0.6, w: 3 });
    } }),
    // a beast on a ledge before a sunburst. o: animal ("horse"|"elephant"|"rooster")
    beast: (o) => ({ cam: (p) => ({ z: 1 + 0.025 * sine(p / 5), x: 0, y: 0 }), draw(c, t, p) {
      c.save(); c.translate(360, 560); for (let i = 0; i < 24; i++) { const a = i * TAU / 24; const q = new Path2D(); q.moveTo(0, 0); q.lineTo(Math.cos(a) * 1100, Math.sin(a) * 1100); q.lineTo(Math.cos(a + TAU / 48) * 1100, Math.sin(a + TAU / 48) * 1100); q.closePath(); if (i % 2) cfill(c, q, "ochreL"); } c.restore();
      S.sun(c, 560, 150, 52, t);
      const e = E(p, 0.1, 0.8), an = o.animal || "horse";
      c.save(); c.translate((1 - e) * 560, 0); ink(c, P("M60,860 Q360,830 660,858 Q700,876 640,890 L80,890 Q20,880 60,860 Z"), "red", 4.4); c.restore();
      if (an === "elephant") B.elephant(c, { x: 360 + (1 - e) * 560, y: 860, s: 1.6, t, walk: e < 0.98, trunk: "up" });
      else if (an === "rooster") B.rooster(c, { x: 360 + (1 - e) * 560, y: 860, s: 2.2, t, peck: false });
      else B.horse(c, { x: 380 + (1 - e) * 560, y: 860, s: 1.7, t, walk: e < 0.98 });
      S.waveRow(c, { t, y: 1100, bottom: 1400, uw: 300, h: 150, fill: "indigo", band: "indigo", speed: -20, seed: 4, lw: 4, claws: 4 });
    } }),
    // a village by the water and two figures. o: who, who2, storm
    land: (o) => ({ cam: (p) => ({ z: 1 + 0.03 * sine(p / 5), x: 0, y: 0 }), draw(c, t, p) {
      sky(c); S.cloud(c, 130, 230, 2.0, o.storm ? "indigo" : "ochre", t, { ph: 0 }); S.cloud(c, 600, 210, 2.0, o.storm ? "indigo" : "indigoL", t, { flip: true, ph: 2 });
      S.sun(c, 360, 300, 80, t);
      S.mountain(c, 110, 700, 300, 190, { fill: "indigoL", shade: "indigoM" }); S.mountain(c, 640, 700, 300, 170, { fill: "indigoL", shade: "indigoM" });
      ground(c, 700, "ochre", t, { amp: 4, ph: 0.5, fq: 0.01 });
      S.house(c, 112, 790, 1.35); S.house(c, 590, 782, 1.2, { roof: "indigoM" }); S.house(c, 352, 756, 0.78, { wall: "paper" });
      S.bamboo(c, 690, 800, 0.72, t, 0); S.palm(c, 24, 800, 0.74, t);
      ink(c, P("M-40,826 Q360,792 760,826 L760,880 Q360,846 -40,880 Z"), "ochreL", 4.6);
      person(c, { kind: o.who || "farmer", x: 200 + p * 20, y: 868, s: 0.9, t, walk: true, expr: "calm", armR: [60, 140, "fist"], armL: [14, 18, "open"] });
      person(c, { kind: o.who2 || "woman", x: 500 - p * 14, y: 868, s: 0.8, t, walk: true, flip: true, ph: 2, expr: "calm", armR: [20, 30, "open"], armL: [20, 30, "open"] });
      S.waveRow(c, { t, y: 1020, bottom: 1400, uw: 320, h: 160, fill: "indigo", band: "indigo", speed: -18, seed: 3, lw: 3.8, claws: 4 });
    } })
  };
  window.CTKINDS = KD;
  window.CTSHOTS = SH; window.CTTAGS = TAGS;
})();
