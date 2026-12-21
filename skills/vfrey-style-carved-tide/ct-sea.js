/* ct-sea.js: waves with curling, foam-clawed crests; scroll clouds; the three-peaked mountain; rain, lightning, sun, houses, trees, halls. */
(function () {
  const { C, ink, tube, P, line, dot, TAU, rng, clamp, smooth, sine } = CT;
  const { cstroke, cfill } = CTA, D = Math.PI / 180;

  // ---------------------------------------------------------------- one crest: a leaning swell whose tip hooks over (curl 0..1 rolls the hook), a hollow under it, separate foam claws along the lip
  function crest(c, x, y, w, h, curl, fill, o) {
    o = o || {};
    c.save(); c.translate(x, y);
    const k = curl - 0.5, tx = (0.86 + 0.1 * k) * w, ty = (-0.55 - 0.12 * k) * h, rx = (0.97 + 0.02 * k) * w, ry = (-0.72 - 0.06 * k) * h;
    const body = new Path2D();
    body.moveTo(0, 0);
    body.bezierCurveTo(0.30 * w, -0.02 * h, 0.34 * w, -0.62 * h, 0.56 * w, -0.92 * h);
    body.bezierCurveTo(0.70 * w, -1.10 * h, 0.96 * w, -1.04 * h, rx, ry);
    body.bezierCurveTo(rx + 0.02 * w, ry + 0.12 * h, tx + 0.07 * w, ty - 0.03 * h, tx, ty);
    body.bezierCurveTo(tx - 0.04 * w, ty - 0.05 * h, 0.74 * w, -0.72 * h, 0.70 * w, -0.78 * h);
    body.bezierCurveTo(0.58 * w, -0.60 * h, 0.70 * w, -0.18 * h, w, 0);
    body.closePath();
    ink(c, body, fill, o.lw || 4.4);
    if (!o.plain) {
      const lc = fill === "indigo" ? "indigoM" : "indigo";
      [[0.10, 0.0, 0.26, -0.5], [0.20, 0.0, 0.36, -0.42], [0.31, -0.02, 0.44, -0.3]].forEach((q, i) => { const p = new Path2D(); p.moveTo(q[0] * w, q[1] * h); p.bezierCurveTo((q[0] + 0.1) * w, (q[1] - 0.04) * h, (q[2] - 0.02) * w, (q[3] + 0.2) * h, q[2] * w, q[3] * h); cstroke(c, p, 3.2, lc); });
      const sp = new Path2D(); sp.moveTo(0.64 * w, -0.9 * h); sp.bezierCurveTo(0.78 * w, -0.98 * h, 0.9 * w, -0.9 * h, 0.9 * w, -0.74 * h); cstroke(c, sp, 3, lc);
    }
    // foam claws along the lip: paper fingers leaning forward
    const bz = (u) => { const p0 = [0.56 * w, -0.92 * h], p1 = [0.70 * w, -1.10 * h], p2 = [0.96 * w, -1.04 * h], p3 = [rx, ry], v = 1 - u; return [v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0], v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1], 3 * v * v * (p1[0] - p0[0]) + 6 * v * u * (p2[0] - p1[0]) + 3 * u * u * (p3[0] - p2[0]), 3 * v * v * (p1[1] - p0[1]) + 6 * v * u * (p2[1] - p1[1]) + 3 * u * u * (p3[1] - p2[1])]; };
    const nf = o.claws == null ? 4 : Math.min(o.claws, 5);
    for (let i = 0; i < nf; i++) {
      const u = 0.12 + i * (0.8 / Math.max(1, nf - 1)), q = bz(u), tl = Math.hypot(q[2], q[3]) || 1, T = [q[2] / tl, q[3] / tl], N = [T[1], -T[0]], len = 0.2 * h * (0.85 + 0.15 * Math.sin(i * 2.1));
      let dx = N[0] + 0.9 * T[0], dy = N[1] + 0.9 * T[1]; const dl = Math.hypot(dx, dy); dx /= dl; dy /= dl;
      tube(c, [[q[0], q[1]], [q[0] + dx * len * 0.5 + N[0] * 3, q[1] + dy * len * 0.5 + N[1] * 3], [q[0] + dx * len, q[1] + dy * len]], 0.042 * h + 2.4, "paper", 2.4);
    }
    c.restore();
  }

  // ---------------------------------------------------------------- a row of crests that scroll and roll, over a band that runs down to `bottom`
  // o: { y, bottom, uw, h, t, speed, fill, band, seed, lw, claws, curlA, curlB, phase }
  function waveRow(c, o) {
    const t = o.t || 0, uw = o.uw || 150, h = o.h || 90, fill = o.fill || "indigo", W = 720, x0 = o.x0 == null ? -uw : o.x0, x1 = o.x1 == null ? 720 + uw : o.x1;
    const sc = ((t * (o.speed || 14)) % uw + uw) % uw;
    // band under the crests
    const band = new Path2D(); band.moveTo(x0 - 10, o.bottom || 1400); band.lineTo(x0 - 10, o.y);
    for (let x = x0; x <= x1 + 10; x += 20) band.lineTo(x, o.y + Math.sin((x - sc * 0.5) * 0.03 + (o.seed || 0)) * 5);
    band.lineTo(x1 + 10, o.bottom || 1400); band.closePath(); if (!o.noBand) ink(c, band, o.band || fill, 0);
    if (!o.noBand) { c.save(); c.strokeStyle = C.black; c.globalAlpha = 0.4; c.lineWidth = 1.8; c.beginPath(); for (let x = x0; x <= x1; x += 20) { const yy = o.y + Math.sin((x - sc * 0.5) * 0.03 + (o.seed || 0)) * 5; x === x0 ? c.moveTo(x, yy) : c.lineTo(x, yy); } c.stroke(); c.restore(); }
    const n = Math.ceil((x1 - x0) / uw) + 2;
    for (let i = -1; i < n; i++) {
      const x = x0 + i * uw + sc, ph = (o.phase || 0) + i * 1.7 + (o.seed || 0), curl = (o.curlA == null ? 0.35 : o.curlA) + (o.curlB == null ? 0.55 : o.curlB) * (0.5 + 0.5 * Math.sin(t * 1.1 + ph));
      const bob = Math.sin(t * 1.3 + ph) * 4 * (h / 90);
      crest(c, x, o.y + bob, uw * 0.9, h * (0.9 + 0.2 * Math.sin(i * 2.3 + (o.seed || 0))), curl, fill, { lw: o.lw, claws: o.claws, plain: o.plain });
    }
  }
  // a whole sea: rows back to front, each lower row bigger and darker
  function sea(c, o) {
    const t = o.t || 0, y0 = o.y0, rows = o.rows || 5, tint = o.tint || 0;
    for (let i = 0; i < rows; i++) {
      const f = i / Math.max(1, rows - 1), y = y0 + (o.span || 360) * Math.pow(f, 1.15);
      waveRow(c, { t, y, bottom: 1400, uw: 190 + f * 150, h: 90 + f * 140, fill: f < 0.45 ? "indigoM" : "indigo", band: f < 0.3 ? "indigoL" : f < 0.75 ? "indigoM" : "indigo", speed: (o.dir || 1) * (8 + f * 22), seed: i * 1.9 + (o.seed || 0), phase: i, lw: 2.4 + f * 1.8, claws: 3 + Math.round(f * 1.5), plain: f < 0.3 });
    }
  }

  // ---------------------------------------------------------------- scroll clouds (ochre, indigo-thin or red) with a spiral tail
  function cloud(c, x, y, s, fill, t, o) {
    o = o || {}; c.save(); c.translate(x + Math.sin((t || 0) * 0.35 + (o.ph || 0)) * 10, y); c.scale((o.flip ? -1 : 1) * s, s);
    const bump = [[-44, 0, 30], [-8, -18, 38], [38, -4, 30], [66, 8, 20]];
    c.save(); c.strokeStyle = C.black; c.lineWidth = 9; c.lineJoin = "round"; bump.forEach((b) => { c.beginPath(); c.arc(b[0], b[1], b[2], 0, TAU); c.stroke(); }); c.beginPath(); c.rect(-70, 0, 150, 30); c.stroke(); c.restore();
    const f = new Path2D(); bump.forEach((b) => { f.moveTo(b[0] + b[2], b[1]); f.arc(b[0], b[1], b[2], 0, TAU); }); f.rect(-70, 0, 150, 30); ink(c, f, fill, 0);
    cstroke(c, "M-46,-14 q10,-14 24,-6 M-14,-38 q16,-6 26,8 M26,-26 q14,-2 18,10", 3.4, fill === "indigoL" ? "indigo" : "indigoL");
    const sp = new Path2D("M-72,24 q-30,2 -34,-18 q0,-20 22,-16 q16,4 8,18 q-6,8 -14,0"); ink(c, sp, null, 4.6);
    c.restore();
  }

  // ---------------------------------------------------------------- the three-peaked mountain (the Mountain God's Tan Vien, three peaks)
  function mountain(c, x, y, w, h, o) {
    o = o || {}; const fill = o.fill || "ochre", sh = o.shade || "indigoL";
    c.save(); c.translate(x, y);
    const pk = [[-0.5, 0], [-0.4, -0.36], [-0.31, -0.74], [-0.21, -0.52], [-0.1, -0.84], [0.0, -1.0], [0.1, -0.7], [0.19, -0.56], [0.3, -0.8], [0.39, -0.42], [0.5, 0]];
    const body = new Path2D(); pk.forEach((p, i) => (i ? body.lineTo(p[0] * w, p[1] * h) : body.moveTo(p[0] * w, p[1] * h))); body.closePath(); ink(c, body, fill, 5);
    // shaded flank of every peak (the right side, narrow)
    [[-0.31, -0.74, -0.21, -0.52, -0.255, -0.3], [0.0, -1.0, 0.1, -0.7, 0.05, -0.34], [0.3, -0.8, 0.39, -0.42, 0.345, -0.2], [-0.1, -0.84, -0.04, -0.62, -0.07, -0.36]].forEach((f) => { const p = new Path2D(); p.moveTo(f[0] * w, f[1] * h); p.lineTo(f[2] * w, f[3] * h); p.lineTo(f[4] * w, f[5] * h); p.closePath(); ink(c, p, sh, 3); });
    // ribs
    for (let i = 0; i < 12; i++) { const px = (-0.38 + i * 0.07) * w, py = -(0.2 + 0.4 * Math.abs(Math.sin(i * 1.7))) * h; line(c, "M" + px + "," + py + " q" + (-0.01 * w) + "," + (0.12 * h) + " " + (0.005 * w) + "," + (0.26 * h), 2.6); }
    // pines along the base: two stacked triangles on a trunk
    for (let i = 0; i < 11; i++) { const tx = (-0.45 + i * 0.09) * w, ty = -(0.01 + 0.04 * Math.sin(i * 2.3)) * h, k = 0.5 + 0.2 * Math.sin(i * 1.3); c.save(); c.translate(tx, ty); c.scale(k, k); tube(c, [[0, 0], [0, -22]], 7, "black", 0); ink(c, P("M-20,-18 L0,-54 L20,-18 Z"), "indigo", 3.4); ink(c, P("M-15,-42 L0,-72 L15,-42 Z"), "indigo", 3.4); c.restore(); }
    c.restore();
  }

  // ---------------------------------------------------------------- weather
  function rain(c, t, o) {
    o = o || {}; const n = o.n || 70, sp = o.speed || 760, r = rng(o.seed || 5), L = o.len || 30;
    c.save(); c.strokeStyle = o.col || C.black; c.globalAlpha = o.alpha == null ? 0.7 : o.alpha; c.lineWidth = o.w || 3; c.lineCap = "round"; c.beginPath();
    for (let i = 0; i < n; i++) { const bx = r() * 840 - 60, by = r() * 1400, ph = r(); const y = ((by + t * sp * (0.8 + ph * 0.4)) % 1400) - 60, x = bx - y * 0.28; c.moveTo(x, y); c.lineTo(x - L * 0.28, y + L); }
    c.stroke(); c.restore();
  }
  function bolt(c, x, y, s, on) {
    if (on <= 0) return; c.save(); c.translate(x, y); c.scale(s, s); const p = P("M0,0 L-22,70 L-4,70 L-34,150 L28,56 L8,56 L26,0 Z"); ink(c, p, "ochre", 4.4); c.restore();
  }
  function sun(c, x, y, r, t) {
    c.save(); c.translate(x, y); const d = new Path2D(); d.arc(0, 0, r, 0, TAU); ink(c, d, "red", 5);
    for (let i = 1; i <= 2; i++) { const q = new Path2D(); q.arc(0, 0, r * (1 - i * 0.2), 0, TAU); cstroke(c, q, 3, "ochreL"); }
    for (let i = 0; i < 16; i++) { const a = i * TAU / 16 + (t || 0) * 0.05, q = new Path2D(); q.moveTo(Math.cos(a) * (r + 12), Math.sin(a) * (r + 12)); q.lineTo(Math.cos(a) * (r + 12 + (i % 2 ? 18 : 34)), Math.sin(a) * (r + 12 + (i % 2 ? 18 : 34))); cstroke(c, q, 6, "ochre"); }
    c.restore();
  }

  // ---------------------------------------------------------------- buildings and plants
  function hall(c, x, y, w, h, o) { // a royal hall front: red pillars, indigo curved roof with ochre ridge
    o = o || {}; c.save(); c.translate(x, y);
    ink(c, P("M" + (-w / 2) + ",0 L" + (w / 2) + ",0 L" + (w / 2) + "," + -h * 0.64 + " L" + (-w / 2) + "," + -h * 0.64 + " Z"), "ochreL", 4.4);
    for (let i = 0; i < 5; i++) { const px = -w / 2 + 12 + i * (w - 24) / 4; tube(c, [[px, -2], [px, -h * 0.64]], 17, "red", 3.6); }
    ink(c, P("M" + (-w / 2 - 36) + "," + (-h * 0.62) + " Q" + (-w / 2 + 10) + "," + (-h * 0.64) + " " + (-w * 0.3) + "," + (-h * 0.94) + " L" + (w * 0.3) + "," + (-h * 0.94) + " Q" + (w / 2 - 10) + "," + (-h * 0.64) + " " + (w / 2 + 36) + "," + (-h * 0.62) + " Q" + (w * 0.2) + "," + (-h * 0.7) + " 0," + (-h * 0.7) + " Q" + (-w * 0.2) + "," + (-h * 0.7) + " " + (-w / 2 - 36) + "," + (-h * 0.62) + " Z"), "indigo", 5);
    for (let i = -4; i <= 4; i++) cstroke(c, "M" + (i * w * 0.07) + "," + (-h * 0.72) + " L" + (i * w * 0.1) + "," + (-h * 0.64), 3, "indigoL");
    ink(c, P("M" + (-w * 0.3) + "," + (-h * 0.94) + " L" + (w * 0.3) + "," + (-h * 0.94) + " L" + (w * 0.3) + "," + (-h * 1.0) + " L" + (-w * 0.3) + "," + (-h * 1.0) + " Z"), "ochre", 4);
    dot(c, 0, -h * 1.04, 9, "ochre", 3.4);
    ink(c, P("M" + (-w * 0.12) + ",-2 L" + (-w * 0.12) + "," + (-h * 0.3) + " Q0," + (-h * 0.4) + " " + (w * 0.12) + "," + (-h * 0.3) + " L" + (w * 0.12) + ",-2 Z"), "black", 3.4);
    c.restore();
  }
  function house(c, x, y, s, o) { // a delta house: thatched hip roof, plank wall, door
    o = o || {}; c.save(); c.translate(x, y); c.scale(s, s);
    ink(c, P("M-52,0 L-52,-60 L52,-60 L52,0 Z"), o.wall || "paper", 4.4); [-26, 0, 26].forEach((px) => line(c, "M" + px + ",-58 L" + px + ",-2", 2.2));
    ink(c, P("M-70,-58 L-34,-112 L34,-112 L70,-58 Z"), o.roof || "ochre", 4.8); for (let i = -3; i <= 3; i++) cstroke(c, "M" + (i * 18) + ",-60 L" + (i * 10) + ",-108", 2.6, "red");
    ink(c, P("M-14,0 L-14,-38 L14,-38 L14,0 Z"), "black", 3);
    c.restore();
  }
  function bamboo(c, x, y, s, t, ph) {
    c.save(); c.translate(x, y); c.scale(s, s);
    for (let i = 0; i < 4; i++) { const lean = (i - 1.5) * 0.06 + Math.sin(t * 0.9 + (ph || 0) + i) * 0.015, hgt = 200 + i * 22; c.save(); c.rotate(lean); tube(c, [[i * 12 - 18, 0], [i * 12 - 18, -hgt]], 11, "ochre", 3); for (let k = 1; k < 6; k++) line(c, "M" + (i * 12 - 25) + "," + (-k * hgt / 6) + " l14,0", 2.6);
      for (let k = 0; k < 3; k++) { const ly = -hgt + 10 + k * 26; ink(c, P("M" + (i * 12 - 18) + "," + ly + " q26,-12 50,-4 q-24,16 -50,4 z"), "indigo", 3); ink(c, P("M" + (i * 12 - 18) + "," + (ly + 8) + " q-26,-12 -50,-4 q24,16 50,4 z"), "indigo", 3); } c.restore(); }
    c.restore();
  }
  function palm(c, x, y, s, t) { // banana plant: broad indigo leaves
    c.save(); c.translate(x, y); c.scale(s, s); tube(c, [[0, 0], [4, -90]], 16, "ochreL", 3.4);
    for (let i = 0; i < 5; i++) { const a = (-150 + i * 30) * D + Math.sin((t || 0) * 1.2 + i) * 0.03; c.save(); c.translate(4, -90); c.rotate(a + Math.PI / 2); ink(c, P("M0,0 C20,-14 60,-14 96,0 C60,16 20,14 0,0 Z"), i % 2 ? "indigo" : "indigoL", 3.6); line(c, "M0,0 L90,0", 2.2); c.restore(); }
    c.restore();
  }
  window.CTS = { crest, waveRow, sea, cloud, mountain, rain, bolt, sun, hall, house, bamboo, palm };
})();
