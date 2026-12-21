/* ct-base.js: utilities, palette, colour plates (misregistration), the ink primitive, paper and ink-texture baking.
   Carved Tide: a folk woodblock print on handmade shell-powder paper. Pure functions of time; all randomness is seeded. */
(function () {
  const TAU = Math.PI * 2;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (x, a, b) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const out4 = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 4);
  const out3 = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  const in3 = (t) => Math.pow(clamp(t, 0, 1), 3);
  const sine = (t) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(t, 0, 1));
  const rng = (seed) => { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
  const hash = (a, b, seed) => { let h = (a * 374761393 + b * 668265263 + seed * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const vnoise = (x, y, seed) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi; const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    return lerp(lerp(hash(xi, yi, seed), hash(xi + 1, yi, seed), u), lerp(hash(xi, yi + 1, seed), hash(xi + 1, yi + 1, seed), u), v); };

  // the palette: four inks on warm paper. The "L" tints are the same block printed with thin ink.
  const C = { paper: "#ECDDB6", paperD: "#D8C48E", black: "#1B1613", indigo: "#1F3B66", indigoL: "#8CA0B8", indigoM: "#4E6A93", red: "#C4301E", redL: "#DB7C64", ochre: "#D9A233", ochreL: "#EBCB7C" };
  const PLATE = { paper: "p", black: "k", indigo: "i", indigoL: "i", indigoM: "i", red: "r", redL: "r", ochre: "o", ochreL: "o" };
  // each colour block is carved and printed separately, so each sits a few px off the black keyline (fixed per print, never per frame)
  let OFF = { o: [3.4, -2.6], i: [-2.8, 2.4], r: [2.4, 3.6], p: [0, 0], k: [0, 0] };
  const setReg = (seed) => { const r = rng(seed * 17 + 5); const j = () => (r() - 0.5) * 1.6; OFF = { o: [3.4 + j(), -2.6 + j()], i: [-2.8 + j(), 2.4 + j()], r: [2.4 + j(), 3.6 + j()], p: [0, 0], k: [0, 0] }; };

  // ink primitive: a Path2D, a fill colour name (or null) and a keyline width (0 for none). The fill is shifted by its plate offset
  // (converted into the current local transform), then the black keyline is drawn on top with an uneven second pass.
  function ink(c, path, fill, lw, o) {
    o = o || {};
    if (fill) {
      const pl = PLATE[fill], off = OFF[pl], m = c.getTransform(), d = m.a * m.d - m.b * m.c || 1;
      const sc = o.reg == null ? 1 : o.reg, vx = off[0] * sc * (m.a > 0 ? 1 : 1) * 1.5, vy = off[1] * sc * 1.5;
      const lx = (m.d * vx - m.c * vy) / d, ly = (-m.b * vx + m.a * vy) / d;
      c.save(); c.translate(lx, ly); c.fillStyle = o.alpha != null ? C[fill] : C[fill]; if (o.alpha != null) c.globalAlpha = o.alpha; c.fill(path, o.rule || "nonzero"); c.restore();
    }
    if (lw > 0) {
      c.save(); c.strokeStyle = o.line || C.black; c.lineJoin = "round"; c.lineCap = "round"; c.lineWidth = lw; c.stroke(path);
      if (lw >= 3) { c.translate(0.9, -0.7); c.lineWidth = lw * 0.5; c.stroke(path); }
      c.restore();
    }
  }
  // a fat round-capped polyline (sleeve, trunk, leg): outline pass then colour pass
  function tubeOutline(c, pts, w, lw) { c.save(); c.strokeStyle = C.black; c.lineCap = "round"; c.lineJoin = "round"; c.lineWidth = w + lw * 2; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); c.restore(); }
  function tubeFill(c, pts, w, fill) { const pl = PLATE[fill], off = OFF[pl]; c.save(); const m = c.getTransform(), d = m.a * m.d - m.b * m.c || 1; const vx = off[0] * 1.5, vy = off[1] * 1.5; c.translate((m.d * vx - m.c * vy) / d, (-m.b * vx + m.a * vy) / d); c.strokeStyle = C[fill]; c.lineCap = "round"; c.lineJoin = "round"; c.lineWidth = w; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); c.restore(); }
  function tube(c, pts, w, fill, lw) { tubeOutline(c, pts, w, lw || 3.5); tubeFill(c, pts, w, fill); }
  const P = (s) => new Path2D(s);
  function line(c, d, w, col) { c.save(); c.strokeStyle = col || C.black; c.lineWidth = w || 3; c.lineCap = "round"; c.lineJoin = "round"; c.stroke(typeof d === "string" ? new Path2D(d) : d); c.restore(); }
  function dot(c, x, y, r, fill, lw) { const p = new Path2D(); p.arc(x, y, r, 0, TAU); ink(c, p, fill, lw == null ? 0 : lw); }

  // ---------------------------------------------------------------- baked paper and ink texture (once, seeded, fixed to the frame)
  function bake(W, H, K) {
    const mk = (w, h) => { const cv = document.createElement("canvas"); cv.width = w; cv.height = h; return cv; };
    const mult = mk(W, H), norm = mk(W, H), mc = mult.getContext("2d"), nc = norm.getContext("2d");
    const r = rng(77);
    // multiply layer: low-frequency tone blotches, fibres, stains, aged edge
    mc.fillStyle = "#ffffff"; mc.fillRect(0, 0, W, H);
    const lo = mk(54, 96), lc = lo.getContext("2d"), id = lc.createImageData(54, 96);
    for (let y = 0; y < 96; y++) for (let x = 0; x < 54; x++) { const n = vnoise(x / 9, y / 9, 3) * 0.6 + vnoise(x / 3.5, y / 3.5, 8) * 0.4; const v = Math.round(255 * (0.86 + 0.14 * n)); const k = (y * 54 + x) * 4; id.data[k] = v; id.data[k + 1] = Math.round(v * 0.97); id.data[k + 2] = Math.round(v * 0.9); id.data[k + 3] = 255; }
    lc.putImageData(id, 0, 0); mc.imageSmoothingEnabled = true; mc.drawImage(lo, 0, 0, W, H);
    // paper fibres: short curved hairs, light and dark
    for (let i = 0; i < 1500; i++) { const x = r() * W, y = r() * H, a = r() * TAU, l = (6 + r() * 26) * K; mc.strokeStyle = r() < 0.55 ? "rgba(120,86,40,0.16)" : "rgba(255,255,245,0.5)"; mc.lineWidth = (0.5 + r() * 0.9) * K; mc.beginPath(); mc.moveTo(x, y); mc.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + (r() - 0.5) * 6 * K, y + Math.sin(a) * l * 0.5 + (r() - 0.5) * 6 * K, x + Math.cos(a) * l, y + Math.sin(a) * l); mc.stroke(); }
    // faint foxing stains
    for (let i = 0; i < 9; i++) { const x = r() * W, y = r() * H, rr = (30 + r() * 70) * K; const g = mc.createRadialGradient(x, y, 0, x, y, rr); g.addColorStop(0, "rgba(150,105,50,0.10)"); g.addColorStop(1, "rgba(150,105,50,0)"); mc.fillStyle = g; mc.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
    // aged edge
    const eg = mc.createRadialGradient(W / 2, H / 2, H * 0.34, W / 2, H / 2, H * 0.72); eg.addColorStop(0, "rgba(120,80,35,0)"); eg.addColorStop(1, "rgba(120,80,35,0.34)"); mc.fillStyle = eg; mc.fillRect(0, 0, W, H);
    // normal layer: paper-colour ink dropouts (specks the ink missed), wood-grain streaks of the carved block, shell-powder sparkle
    nc.clearRect(0, 0, W, H);
    for (let i = 0; i < 2300; i++) { const x = r() * W, y = r() * H, s = (0.5 + Math.pow(r(), 3) * 2.4) * K; nc.fillStyle = "rgba(236,221,182," + (0.35 + r() * 0.6).toFixed(2) + ")"; nc.beginPath(); nc.ellipse(x, y, s, s * (0.5 + r() * 0.7), r() * TAU, 0, TAU); nc.fill(); }
    for (let i = 0; i < 520; i++) { // grain streaks: long, nearly horizontal, slightly wavy; stronger in clusters like growth rings
      const x = r() * W * 1.1 - W * 0.05, y = r() * H, l = (80 + r() * 520) * K, amp = (2 + r() * 8) * K, ph = r() * TAU; nc.strokeStyle = "rgba(236,221,182," + (0.06 + r() * 0.2).toFixed(2) + ")"; nc.lineWidth = (0.6 + r() * 1.8) * K; nc.beginPath();
      for (let s = 0; s <= 12; s++) { const px = x + l * s / 12, py = y + Math.sin(s * 0.5 + ph) * amp + s * 0.4 * K; s ? nc.lineTo(px, py) : nc.moveTo(px, py); } nc.stroke(); }
    // block gouges: small bold paper-coloured scratches, a few diagonal
    for (let i = 0; i < 160; i++) { const x = r() * W, y = r() * H, a = -0.5 + r() * 1.0, l = (6 + r() * 24) * K; nc.strokeStyle = "rgba(236,221,182,0.85)"; nc.lineWidth = (1 + r() * 2) * K; nc.lineCap = "round"; nc.beginPath(); nc.moveTo(x, y); nc.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); nc.stroke(); }
    for (let i = 0; i < 700; i++) { const x = r() * W, y = r() * H, s = (0.5 + r() * 1.1) * K; nc.fillStyle = "rgba(255,252,236," + (0.25 + r() * 0.5).toFixed(2) + ")"; nc.fillRect(x, y, s, s); }
    return { mult, norm };
  }
  // the carved print border: heavy black frame, thin ochre inner rule, notched corners
  function border(c, x0, y0, x1, y1) {
    c.save();
    c.strokeStyle = C.black; c.lineJoin = "miter"; c.lineWidth = 9; c.strokeRect(x0, y0, x1 - x0, y1 - y0);
    c.lineWidth = 2.5; c.strokeRect(x0 + 13, y0 + 13, x1 - x0 - 26, y1 - y0 - 26);
    c.fillStyle = C.black; [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].forEach((p) => { c.fillRect(p[0] - 14, p[1] - 14, 28, 28); });
    c.fillStyle = C.red; [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].forEach((p) => { c.fillRect(p[0] - 7 + 2, p[1] - 7 + 3, 14, 14); });
    c.restore();
  }
  window.CT = { TAU, clamp, lerp, smooth, out4, out3, in3, sine, rng, hash, vnoise, C, PLATE, setReg, ink, tube, tubeOutline, tubeFill, P, line, dot, bake, border, get OFF() { return OFF; } };
})();
