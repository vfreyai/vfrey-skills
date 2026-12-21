// The wall paintings, drawn once into two 3072x3072 atlases (4 channels each) from seeded strokes.
// Atlas 0:  R charcoal    G red ochre     B engraved groove depth   A scraped (pale) patch
// Atlas 1:  R ghost set 1 G ghost set 2   B ghost set 3             A red ghost
// Every figure follows what is on the walls of Chauvet-Pont d'Arc (see NOTES.md): horse heads in charcoal with smudged
// cheeks, a bison drawn twice in two stances (eight legs), lions with ears back, a small red mammoth, red hand
// stencils and palm dots, 4-line bear claw rakes, torch wipes.
(function (G) {
  const { TAU, rng, clamp, lerp, sm, vnoise, fbm1, spline } = G.CW;
  const AS = 3072;
  // panel rectangles in the atlases (texel = world px at zoom 1); world placement is in gl.js
  const PANELS = {
    horses: { x: 0, y: 0, w: 1150, h: 1050 },
    lions: { x: 1150, y: 0, w: 1250, h: 900 },
    bison: { x: 0, y: 1050, w: 1350, h: 820 },
    hands: { x: 1350, y: 1050, w: 1000, h: 900 }, // unused spare
    marks: { x: 0, y: 1870, w: 1150, h: 1000 },
    mammoth: { x: 1150, y: 1870, w: 760, h: 760 },
  };

  // ---- primitives (white on black; the caller picks the channel) ----
  function T(x, y, s, rot, flip) { const c = Math.cos(rot), sn = Math.sin(rot); return (p) => { const lx = p[0] * s * (flip ? -1 : 1), ly = p[1] * s; return [x + lx * c - ly * sn, y + lx * sn + ly * c]; }; }
  function pathLen(pts) { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return L; }
  // a dry stroke: dense overlapping stamps with jitter, pressure wobble, tapered ends, dropout speckle
  function stroke(ctx, pts, o) {
    const r = rng(o.seed || 1), w0 = (o.w || 8) * 1.4, A = o.a == null ? 0.9 : o.a, taper = o.taper == null ? 0.18 : o.taper, wob = o.wob == null ? 0.35 : o.wob;
    const L = pathLen(pts), total = L[L.length - 1]; if (total < 1) return;
    const step = Math.max(1.2, w0 * 0.22); let seg = 1; const ph = r() * 100;
    for (let d = 0; d <= total; d += step) {
      while (seg < L.length - 1 && L[seg] < d) seg++;
      const f = (d - L[seg - 1]) / Math.max(1e-6, L[seg] - L[seg - 1]), a = pts[seg - 1], b = pts[seg];
      const x = lerp(a[0], b[0], f), y = lerp(a[1], b[1], f), u = d / total;
      const tp = Math.min(1, u / taper, (1 - u) / taper), tw = o.noTaper ? 1 : (0.25 + 0.75 * Math.sqrt(clamp(tp)));
      const w = w0 * tw * (1 - wob * 0.5 + wob * vnoise(d / 38 + ph, o.seed || 1));
      const nx = -(b[1] - a[1]), ny = b[0] - a[0], nl = Math.hypot(nx, ny) || 1;
      for (let k = 0; k < 2; k++) {
        const j = (r() - 0.5) * w * 0.55;
        ctx.fillStyle = "rgba(255,255,255," + (A * (0.5 + 0.35 * r())).toFixed(3) + ")";
        ctx.beginPath(); ctx.arc(x + nx / nl * j, y + ny / nl * j, w * (0.42 + 0.18 * r()), 0, TAU); ctx.fill();
      }
      if (o.grain !== 0) { // chalky specks on the margin
        for (let k = 0; k < 2; k++) { const aa = r() * TAU, rr = w * (0.45 + 0.35 * r()); ctx.fillStyle = "rgba(255,255,255," + (0.35 * A).toFixed(3) + ")"; ctx.fillRect(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr, 1.6, 1.6); }
      }
    }
  }
  function blurFill(ctx, poly, a, blur) { ctx.save(); ctx.filter = "blur(" + blur + "px)"; ctx.fillStyle = "rgba(255,255,255," + a + ")"; ctx.beginPath(); poly.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.fill(); ctx.restore(); }
  function dab(ctx, x, y, rx, ry, a, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(1, ry / rx); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, "rgba(255,255,255," + a + ")"); g.addColorStop(0.65, "rgba(255,255,255," + a * 0.55 + ")"); g.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, TAU); ctx.fill(); ctx.restore(); }
  function ell(ctx, x, y, rx, ry, a, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.fillStyle = "rgba(255,255,255," + a + ")"; ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  const jitter = (pts, r, amt) => pts.map((p) => [p[0] + (r() - 0.5) * amt, p[1] + (r() - 0.5) * amt]);

  // ---- the horse head (local coords, facing right, poll at 0,0, head 370 long); head(ctx, tf, seed, opt) ----
  const H = {
    front: [[0, 0], [40, 10], [100, 28], [170, 58], [236, 100], [292, 152], [330, 206], [352, 252], [358, 286]],
    lipTop: [[358, 286], [344, 296], [318, 298]],
    jaw: [[358, 286], [352, 318], [332, 336], [298, 340], [252, 326], [200, 302], [150, 276], [106, 256], [76, 232], [62, 208]],
    jawOpen: [[358, 286], [372, 330], [366, 372], [338, 392], [296, 390], [246, 360], [194, 318], [144, 284], [100, 258], [76, 232], [62, 208]],
    crest: [[0, 0], [-6, 30], [-36, 96], [-84, 172], [-132, 236]],
    throat: [[62, 208], [42, 250], [14, 300], [-20, 350]],
    ear: [[8, 2], [0, -36], [8, -80], [32, -46], [46, 12]],
  };
  function horseHead(ctx, tf, seed, o) {
    o = o || {}; const r = rng(seed), W = (o.w || 9) * (o.thin || 1), a = o.a == null ? 0.92 : o.a;
    const L = (pts, ow, oa, sd) => stroke(ctx, spline(jitter(pts, r, 3.5).map(tf), false, 8), { w: ow, a: oa, seed: sd || (seed + 1), wob: 0.4 });
    L(H.front, W * 1.25, a, seed + 2); L(o.open ? H.jawOpen : H.jaw, W, a, seed + 3); L(H.crest, W * 1.0, a * 0.85, seed + 4); L(H.throat, W * 0.95, a * 0.8, seed + 5);
    L(H.ear, W * 0.9, a * 0.9, seed + 6);
    if (!o.open) L(H.lipTop, W * 0.8, a * 0.9, seed + 7); else { L([[362, 254], [348, 266], [320, 270], [290, 286], [262, 306]], W * 0.7, a * 0.8, seed + 7); }
    if (o.double) { L(H.front.map((p) => [p[0] + 5, p[1] + 7]), W * 0.55, a * 0.5, seed + 8); }
    // eye: a dense almond with a lid line, nostril, cheek (jaw-bone) curve
    const e = tf([138, 92]); ell(ctx, e[0], e[1], 10 * o.s, 7 * o.s, 0.95, o.rot || 0); stroke(ctx, spline([[122, 86], [138, 78], [158, 84]].map(tf), false, 6), { w: W * 0.45, a: 0.7, seed: seed + 9 });
    stroke(ctx, spline([[322, 226], [338, 236], [344, 254]].map(tf), false, 6), { w: W * 0.9, a: a, seed: seed + 10 });
    stroke(ctx, spline([[92, 140], [96, 190], [128, 240], [178, 272]].map(tf), false, 8), { w: W * 0.8, a: a * 0.6, seed: seed + 11 });
    // the mane: short bristle strokes along the crest, erect
    for (let i = 0; i < 6; i++) { const t = i / 5, c = [lerp(-6, -112, t) + (r() - 0.5) * 6, lerp(10, 214, t) + (r() - 0.5) * 6], len = lerp(34, 20, t) * (0.8 + 0.4 * r()); stroke(ctx, [tf([c[0], c[1]]), tf([c[0] - len * 0.5, c[1] - len * 0.7])], { w: W * 0.5, a: a * 0.7, seed: seed + 20 + i, taper: 0.3, grain: 0 }); }
    // smudged shading: the cheek, the jaw, the neck, the muzzle: charcoal rubbed with a finger
    const sd = (pts, al, bl) => blurFill(ctx, pts.map(tf), al, bl);
    sd([[90, 130], [196, 150], [268, 232], [240, 300], [160, 290], [100, 250]], 0.34 * (o.smudge == null ? 1 : o.smudge), 17);
    sd([[290, 210], [350, 262], [356, 304], [322, 306], [290, 260]], 0.34 * (o.smudge == null ? 1 : o.smudge), 11);
    sd([[0, 40], [58, 220], [10, 340], [-100, 230]], 0.26 * (o.smudge == null ? 1 : o.smudge), 24);
    sd([[70, 240], [250, 320], [320, 332], [150, 270]], 0.3 * (o.smudge == null ? 1 : o.smudge), 12);
  }

  // a limb: centre polyline with a half-width at each point, drawn as two edge lines and a hoof/paw cap
  function limb(ctx, tf, center, widths, o) {
    const c = spline(center, false, 8), n = c.length, w = widths, L = [], R = [];
    const wAt = (i) => { const f = i / (n - 1) * (w.length - 1), k = Math.min(w.length - 2, Math.floor(f)); return lerp(w[k], w[k + 1], f - k); };
    for (let i = 0; i < n; i++) { const a = c[Math.max(0, i - 1)], b = c[Math.min(n - 1, i + 1)]; let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; const hw = wAt(i); L.push([c[i][0] + nx * hw, c[i][1] + ny * hw]); R.push([c[i][0] - nx * hw, c[i][1] - ny * hw]); }
    const cap = o.cap || 0; const end = c[n - 1], dir = [c[n - 1][0] - c[n - 2][0], c[n - 1][1] - c[n - 2][1]], dl = Math.hypot(dir[0], dir[1]) || 1;
    const toe = [end[0] + dir[0] / dl * cap + (o.toe || 0), end[1] + dir[1] / dl * cap * 0.2];
    const E = (pts, sd, wd, a) => stroke(ctx, pts.map(tf), { w: wd, a: a, seed: sd, wob: 0.4, taper: 0.1 });
    E(L, o.seed, o.w, o.a); E(R.concat([toe]).concat(L.slice(-1)), o.seed + 1, o.w * 0.9, o.a);
  }
  // ---- the bison (local, facing left; body 700 long, ground at y 470) ----
  const BI = {
    back: [[4, 262], [10, 236], [40, 212], [76, 186], [118, 162], [160, 130], [204, 90], [252, 54], [304, 40], [360, 52], [430, 82], [500, 108], [570, 122], [630, 130], [676, 150], [704, 194], [706, 236], [694, 280]],
    belly: [[694, 280], [660, 304], [624, 312], [580, 322], [500, 338], [420, 356], [330, 372], [250, 384], [190, 388], [140, 372], [104, 338], [74, 308], [42, 288], [12, 272], [4, 262]],
    horn: [[94, 176], [84, 148], [94, 122], [118, 110], [142, 118]],
    horn2: [[120, 160], [116, 132], [132, 116], [152, 116]],
    tail: [[702, 190], [722, 244], [724, 310], [716, 350]],
    legA: [ // [center line, half widths]: stance A, fore legs planted, hind legs under the body
      [[[220, 340], [214, 404], [208, 446], [206, 470]], [30, 18, 12, 11]], [[286, 350], [290, 410], [298, 450], [302, 470]], 
      [[[626, 296], [650, 366], [636, 422], [644, 470]], [34, 20, 12, 11]], [[[672, 290], [692, 360], [690, 420], [700, 468]], [30, 17, 11, 10]]],
    legB: [ // stance B: a second stride, fore legs swung forward, hind legs back
      [[[220, 340], [188, 400], [150, 446], [120, 478]], [30, 18, 12, 11]], [[[286, 350], [256, 410], [222, 452], [190, 482]], [28, 16, 11, 10]],
      [[[626, 296], [676, 362], [716, 420], [748, 474]], [34, 20, 12, 11]], [[[672, 290], [722, 356], [760, 414], [792, 468]], [30, 17, 11, 10]]],
  };
  BI.legA[1] = [[[286, 350], [290, 410], [298, 450], [302, 470]], [28, 16, 11, 10]];
  function bison(ctx, tf, seed, part, o) {
    o = o || {}; const r = rng(seed), W = o.w || 10, a = o.a == null ? 0.92 : o.a;
    const L = (pts, ow, oa, sd, tp) => stroke(ctx, spline(jitter(pts, r, 3.2).map(tf), false, 8), { w: ow, a: oa, seed: sd, wob: 0.45, taper: tp == null ? 0.1 : tp });
    if (part === "body") {
      L(BI.back, W * 1.2, a, seed + 1); L(BI.belly, W * 1.05, a, seed + 2); L(BI.horn, W * 1.0, a, seed + 3); L(BI.horn2, W * 0.75, a * 0.85, seed + 4); L(BI.tail, W * 0.8, a * 0.9, seed + 5);
      stroke(ctx, spline([[716, 350], [706, 372], [722, 392], [712, 408]].map(tf), false, 6), { w: W * 1.1, a: a * 0.9, seed: seed + 8, taper: 0.1 });
      const e = tf([78, 204]); ell(ctx, e[0], e[1], 10, 7, 0.95, 0); stroke(ctx, spline([[10, 262], [34, 272], [66, 262]].map(tf), false, 6), { w: W * 0.6, a: a * 0.8, seed: seed + 6 });
      stroke(ctx, spline([[14, 246], [28, 250]].map(tf), false, 4), { w: W * 0.7, a: a, seed: seed + 7 });
      // beard and chest mane: long hanging strokes; hump hair: bristles that stand along the crest
      for (let i = 0; i < 17; i++) { const t = i / 16, x0 = lerp(34, 196, t), y0 = lerp(286, 380, Math.pow(t, 0.8)), len = lerp(44, 86, Math.sin(Math.min(1, t * 1.3) * Math.PI * 0.5)) * (0.75 + 0.5 * r()); stroke(ctx, [tf([x0, y0]), tf([x0 + 4 + r() * 10, y0 + len])], { w: W * 0.55, a: a * 0.78, seed: seed + 30 + i, taper: 0.4, grain: 0 }); }
      for (let i = 0; i < 20; i++) { const t = i / 19, x0 = lerp(130, 420, t), yb = [[130, 158], [204, 92], [252, 56], [304, 42], [360, 54], [430, 84]], k = Math.min(4, Math.floor(t * 5)), f = t * 5 - k, y0 = lerp(yb[k][1], yb[k + 1][1], f), len = 38 * (0.7 + 0.6 * r()); stroke(ctx, [tf([x0, y0 + 10]), tf([x0 - 8 + r() * 6, y0 - len + 10])], { w: W * 0.5, a: a * 0.7, seed: seed + 60 + i, taper: 0.4, grain: 0 }); }
      for (let i = 0; i < 8; i++) { const x0 = 170 + i * 56, y0 = 190 + 50 * Math.sin(i * 0.6 + 0.2); stroke(ctx, [tf([x0, y0]), tf([x0 + 22 + r() * 10, y0 + 46 + r() * 20])], { w: W * 0.5, a: a * 0.42, seed: seed + 80 + i, taper: 0.4, grain: 0 }); }
      blurFill(ctx, [[110, 210], [210, 110], [330, 62], [390, 150], [340, 330], [220, 376], [130, 350]].map(tf), 0.52, 28);
      blurFill(ctx, [[20, 270], [86, 214], [136, 262], [96, 310], [40, 292]].map(tf), 0.3, 14);
      blurFill(ctx, [[560, 132], [680, 164], [696, 262], [610, 300]].map(tf), 0.16, 30);
    } else {
      const legs = (part === "legA" ? BI.legA : BI.legB).map((lg) => [lg[0].map((p) => [p[0], p[1] > 330 ? 330 + (p[1] - 330) * 1.6 : p[1]]), lg[1]]);
      legs.forEach((lg, i) => limb(ctx, tf, lg[0], lg[1], { seed: seed + 90 + i * 7, w: W * (i % 2 ? 0.8 : 1), a: a * (i % 2 ? 0.8 : 1), cap: 16, toe: -10 }));
    }
  }

  // ---- the lion (local, facing left, stalking; nose to rump 620, ground at y 440) ----
  const LI = {
    back: [[0, 210], [14, 186], [40, 170], [84, 154], [112, 134], [140, 118], [190, 132], [250, 152], [320, 160], [400, 158], [470, 150], [530, 156], [566, 180], [584, 210]],
    belly: [[584, 210], [570, 256], [540, 284], [490, 288], [430, 284], [370, 290], [320, 300], [270, 312], [230, 306], [180, 290], [150, 268], [126, 250], [90, 242], [48, 250], [18, 244], [2, 226], [0, 210]],
    ear: [[112, 138], [118, 108], [136, 100], [148, 118]],
    tail: [[580, 190], [620, 176], [660, 196], [676, 250], [668, 312], [672, 340]],
    legA: [[[[250, 296], [240, 352], [220, 396], [210, 432]], [28, 17, 14, 13]], [[[292, 304], [300, 358], [318, 398], [332, 432]], [26, 16, 13, 12]],
           [[[510, 262], [524, 326], [506, 388], [516, 434]], [34, 20, 14, 13]], [[[556, 240], [580, 312], [566, 378], [580, 434]], [30, 18, 13, 12]]],
    legB: [[[[250, 296], [210, 344], [160, 372], [118, 380]], [28, 17, 14, 13]], [[[292, 304], [262, 352], [226, 392], [188, 408]], [26, 16, 13, 12]],
           [[[510, 262], [566, 318], [620, 358], [664, 376]], [34, 20, 14, 13]], [[[556, 240], [616, 296], [666, 332], [712, 350]], [30, 18, 13, 12]]],
  };
  function lion(ctx, tf, seed, part, o) {
    o = o || {}; const r = rng(seed), W = o.w || 9, a = o.a == null ? 0.9 : o.a;
    const L = (pts, ow, oa, sd, tp) => stroke(ctx, spline(jitter(pts, r, 3).map(tf), false, 8), { w: ow, a: oa, seed: sd, wob: 0.4, taper: tp == null ? 0.1 : tp });
    if (part === "body") {
      L(LI.back, W * 1.1, a, seed + 1); L(LI.belly, W, a, seed + 2); L(LI.ear, W * 0.85, a, seed + 3); L(LI.tail, W * 0.8, a * 0.9, seed + 4);
      dab(ctx, tf([672, 346])[0], tf([672, 346])[1], 22 * (o.sc || 1), 34 * (o.sc || 1), 0.8, 0.1);
      const e = tf([66, 190]); ell(ctx, e[0], e[1], 8, 5.5, 0.95, 0); stroke(ctx, spline([[2, 226], [30, 236], [64, 232]].map(tf), false, 6), { w: W * 0.6, a: a * 0.85, seed: seed + 6 });
      stroke(ctx, spline([[2, 204], [14, 206]].map(tf), false, 4), { w: W * 0.7, a: a, seed: seed + 7 });
      stroke(ctx, spline([[104, 176], [124, 214], [160, 246]].map(tf), false, 6), { w: W * 0.6, a: a * 0.6, seed: seed + 8 });
      blurFill(ctx, [[40, 176], [120, 160], [150, 230], [96, 244], [40, 226]].map(tf), 0.3, 14);
      blurFill(ctx, [[220, 150], [440, 152], [530, 190], [400, 232], [260, 230]].map(tf), 0.16, 26);
      blurFill(ctx, [[130, 130], [210, 140], [260, 230], [190, 280], [140, 240]].map(tf), 0.3, 20);
    } else { const legs = part === "legA" ? LI.legA : LI.legB; legs.forEach((lg, i) => limb(ctx, tf, lg[0], lg[1], { seed: seed + 20 + i * 7, w: W * (i % 2 ? 0.82 : 1), a: a * (i % 2 ? 0.78 : 1), cap: 14, toe: -12 })); }
  }

  // ---- the mammoth (local, facing left, red ochre; about 360 wide, ground at y 300) ----
  const MA = {
    outline: [[36, 246], [28, 212], [26, 174], [32, 138], [42, 104], [62, 70], [96, 42], [136, 32], [168, 48], [182, 80], [214, 84], [262, 96], [308, 120], [340, 160], [352, 206], [348, 250], [342, 300], [316, 300], [310, 250], [286, 242], [262, 250], [258, 300], [232, 300], [226, 250], [168, 246], [150, 252], [142, 300], [114, 300], [106, 248], [90, 240], [72, 250], [66, 290], [50, 304]],
    trunk: [[54, 160], [50, 200], [56, 238], [50, 270], [44, 296]],
    tusk: [[56, 170], [34, 190], [20, 214], [30, 236]],
  };
  function mammoth(ctx, tf, seed, o) {
    o = o || {}; const r = rng(seed), W = o.w || 11, a = o.a == null ? 0.9 : o.a;
    stroke(ctx, spline(jitter(MA.outline, r, 3).map(tf), false, 8), { w: W, a: a, seed: seed + 1, wob: 0.55, taper: 0.03 });
    stroke(ctx, spline(MA.trunk.map(tf), false, 8), { w: W * 0.8, a: a, seed: seed + 3, taper: 0.1 });
    stroke(ctx, spline(MA.tusk.map(tf), false, 8), { w: W * 0.8, a: a, seed: seed + 2 });
    const e = tf([78, 92]); ell(ctx, e[0], e[1], 5.5, 5.5, 0.95, 0);
    for (let i = 0; i < 4; i++) stroke(ctx, [tf([50 + i * 1.5, 172 + i * 26]), tf([40 + i * 2, 178 + i * 26])], { w: W * 0.45, a: a * 0.7, seed: seed + 5 + i, taper: 0.4, grain: 0 });
    for (let i = 0; i < 16; i++) { const t = i / 15, x0 = lerp(190, 336, t), y0 = lerp(84, 168, Math.pow(t, 1.6)) + 4 * Math.sin(i); stroke(ctx, [tf([x0, y0 + 6]), tf([x0 + 2, y0 + 30 + r() * 12])], { w: W * 0.5, a: a * 0.62, seed: seed + 20 + i, taper: 0.4, grain: 0 }); }
    for (let i = 0; i < 24; i++) { const p = tf([lerp(100, 330, r()), lerp(110, 230, r())]); dab(ctx, p[0], p[1], 15 + r() * 12, 9 + r() * 8, 0.3, r() * 3); }
  }

  // ---- red hand stencils and palm dots ----
  function handShape(ctx, tf, o) { // build the silhouette as a sum of rounded capsules (local units ~ px, hand about 150 tall)
    const rc = (x1, y1, x2, y2, w) => { ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.lineWidth = w * o.s; const a = tf([x1, y1]), b = tf([x2, y2]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); };
    const sp = o.spread == null ? 1 : o.spread;
    rc(0, 40, 0, 4, 76); // palm
    rc(-22, 0, -30 - 6 * sp, -52, 17); rc(-8, -4, -12 - 3 * sp, -72, 18); rc(8, -4, 12 + 3 * sp, -76, 18); rc(24, 0, 36 + 6 * sp, -58, 16); // fingers
    rc(-36, 34, -74 - 8 * sp, 4, 21); // thumb
    rc(0, 44, 0, 96, 56); // wrist
  }
  function handStencil(ctx, x, y, s, rot, flip, seed, spread) {
    const r = rng(seed), tf = T(x, y, 1, rot, flip);
    // spray halo: the silhouette blurred wide, then speckled; then the hand itself is carved out
    const c2 = document.createElement("canvas"); c2.width = c2.height = 420; const g = c2.getContext("2d");
    const tf2 = T(210, 190, 1, rot, flip);
    g.strokeStyle = "#fff"; g.filter = "blur(15px)"; handShape(g, tf2, { s: s * 1.42, spread }); handShape(g, tf2, { s: s * 1.42, spread }); g.filter = "none";
    ctx.save(); ctx.globalAlpha = 1.0; ctx.drawImage(c2, x - 210, y - 190); ctx.drawImage(c2, x - 210, y - 190); ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = "destination-out"; ctx.strokeStyle = "#000"; handShape(ctx, tf, { s: s, spread }); ctx.restore();
    // dust of pigment scattered around the halo edge
    for (let i = 0; i < 300; i++) { const a = r() * TAU, rr = 40 + r() * 120 * s; ctx.fillStyle = "rgba(255,255,255," + (0.35 * r()).toFixed(2) + ")"; ctx.fillRect(x + Math.cos(a) * rr * 0.9, y - 10 + Math.sin(a) * rr * 1.1, 2, 2); }
  }
  function palmDot(ctx, x, y, s, seed) { const r = rng(seed); dab(ctx, x, y, 34 * s, 36 * s, 0.9, 0); ell(ctx, x, y, 28 * s, 30 * s, 0.86, 0); for (let i = 0; i < 4; i++) ell(ctx, x - 22 * s + i * 14.5 * s, y - 32 * s, 6.4 * s, 9 * s, 0.82, (i - 1.5) * 0.12); for (let i = 0; i < 26; i++) { ctx.fillStyle = "rgba(0,0,0," + (0.3 * r()).toFixed(2) + ")"; ctx.fillRect(x + (r() - 0.5) * 52 * s, y + (r() - 0.5) * 54 * s, 2 + r() * 3, 2 + r() * 3); } }
  function clawRake(ctx, x, y, len, curve, rot, seed, w) { const r = rng(seed); for (let k = 0; k < 4; k++) { const pts = []; for (let i = 0; i <= 14; i++) { const t = i / 14; const px = t * len, py = (k - 1.5) * 26 + curve * Math.sin(t * Math.PI) * 30 + (r() - 0.5) * 2; pts.push([x + px * Math.cos(rot) - py * Math.sin(rot), y + px * Math.sin(rot) + py * Math.cos(rot)]); } stroke(ctx, pts, { w: w || 9, a: 0.9, seed: seed + k, taper: 0.28, grain: 0, wob: 0.25 }); } }

  // ---- torch wipes and spots ----
  function torchMarks(ctx, P, seed) {
    const r = rng(seed);
    for (let i = 0; i < 90; i++) {
      const cx = 20 + r() * (P.w - 40), cy = 20 + r() * (P.h - 40), k = r();
      const x = P.x + cx, y = P.y + cy;
      if (k < 0.45) { // a smear: the burnt end of a torch dragged to rekindle it
        const len = 50 + r() * 100, ang = -0.7 + r() * 1.0, w = 15 + r() * 16;
        const pts = [[x, y], [x + Math.cos(ang) * len * 0.5 + (r() - 0.5) * 12, y + Math.sin(ang) * len * 0.5], [x + Math.cos(ang) * len, y + Math.sin(ang) * len]];
        stroke(ctx, spline(pts, false, 8), { w: w, a: 0.4 + 0.35 * r(), seed: seed + i, taper: 0.45, wob: 0.7 });
        blurFill(ctx, [[x - 8, y - 14], [x + Math.cos(ang) * len + 8, y + Math.sin(ang) * len - 10], [x + Math.cos(ang) * len, y + Math.sin(ang) * len + 18], [x - 4, y + 16]], 0.14, 12);
      } else if (k < 0.85) { const rr = 6 + r() * 11; dab(ctx, x, y, rr, rr * (0.7 + 0.5 * r()), 0.6 + 0.2 * r(), r() * 3); ell(ctx, x, y, rr * 0.45, rr * 0.4, 0.5, r() * 3); }
      else { const pts = [[x, y], [x + 40 + r() * 40, y + 8 + r() * 20]]; stroke(ctx, pts, { w: 12, a: 0.8, seed: seed + i, taper: 0.4 }); dab(ctx, pts[1][0] + 8, pts[1][1] + 4, 14, 12, 0.5, 0); } // a spot where a torch brushed past
    }
  }
  const patch = (ctx, cx, cy, rx, ry, seed) => { const r = rng(seed), pts = []; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, k = 0.78 + 0.3 * r(); pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); } blurFill(ctx, spline(pts, true, 6), 1, 26); };

  // ---- build both atlases ----
  function build() {
    const cv = document.createElement("canvas"); cv.width = cv.height = AS; const ctx = cv.getContext("2d", { willReadFrequently: true });
    const out0 = new Uint8Array(AS * AS * 4), out1 = new Uint8Array(AS * AS * 4);
    const take = (out, ch) => { const d = ctx.getImageData(0, 0, AS, AS).data; for (let i = 0, n = AS * AS; i < n; i++) out[i * 4 + ch] = d[i * 4]; };
    const fresh = () => { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = "source-over"; ctx.filter = "none"; ctx.globalAlpha = 1; ctx.fillStyle = "#000"; ctx.fillRect(0, 0, AS, AS); };
    const P = PANELS, PH = P.horses, PL = P.lions, PB = P.bison, PN = P.hands, PM = P.marks, PA = P.mammoth;
    // the placements of each figure (kept in one table: the driver reads the ghost weights per animal from it)
    const horses = [ // x, y of the poll in panel coords, scale, rotation, flip(left facing)
      { x: 900, y: 130, s: 1.0, rot: 0.38, open: false, seed: 301 }, { x: 800, y: 340, s: 0.92, rot: 0.42, open: true, seed: 311 },
      { x: 700, y: 550, s: 0.84, rot: 0.46, open: false, seed: 321 }, { x: 610, y: 750, s: 0.76, rot: 0.5, open: false, seed: 331 },
    ];
    // channel R of atlas 0: charcoal
    fresh();
    horses.forEach((h, i) => horseHead(ctx, T(PH.x + h.x, PH.y + h.y, h.s, h.rot, true), h.seed, { open: h.open, s: h.s, rot: h.rot, w: 10.5, smudge: 0.75 }));
    bison(ctx, T(PB.x + 210, PB.y + 120, 1.0, -0.02, false), 401, "body", { w: 11 });
    lion(ctx, T(PL.x + 40, PL.y + 400, 0.95, 0.02, false), 501, "body", { w: 10 });
    lion(ctx, T(PL.x + 650, PL.y + 450, 0.74, -0.02, false), 511, "body", { w: 9, sc: 0.8 });
    torchMarks(ctx, PM, 701);
    // claw rakes belong to the engraving channel; a small rhino head is left for the panel edge (not drawn: keep the sourced figures)
    take(out0, 0);
    // G: red ochre
    fresh();
    mammoth(ctx, T(PA.x + 150, PA.y + 190, 1.25, 0.0, false), 801, { w: 12.5 });
    handStencil(ctx, PL.x + 760, PL.y + 190, 0.95, -0.12, false, 901, 1.0); handStencil(ctx, PL.x + 980, PL.y + 150, 0.88, 0.12, true, 902, 0.8); handStencil(ctx, PL.x + 1130, PL.y + 290, 0.9, 0.2, false, 903, 1.1);
    for (let i = 0; i < 7; i++) { const a = i / 6, x = PL.x + 120 + a * 480, y = PL.y + 250 - Math.sin(a * Math.PI) * 70 + (i % 2) * 18; palmDot(ctx, x, y, 0.62 + 0.1 * Math.sin(i * 1.7), 950 + i); }
    take(out0, 1);
    // B: engraved grooves (claw rakes, finger meanders) in white
    fresh();
    clawRake(ctx, PB.x + 980, PB.y + 560, 300, 0.7, 0.35, 1001, 8); clawRake(ctx, PM.x + 700, PM.y + 780, 330, -0.5, -0.4, 1011, 8); clawRake(ctx, PL.x + 180, PL.y + 800, 380, 0.5, -0.12, 1021, 8);
    for (let k = 0; k < 3; k++) { const pts = []; for (let i = 0; i <= 24; i++) pts.push([PL.x + 580 + i * 24 + 6 * Math.sin(i * 0.5), PL.y + 810 + k * 20 + 30 * Math.sin(i * 0.4 + k)]); stroke(ctx, pts, { w: 13, a: 0.8, seed: 1100 + k, taper: 0.15, grain: 0, wob: 0.2 }); }
    take(out0, 2);
    // A: scraped patches (paler, smoother wall under the painters' hands)
    fresh();
    patch(ctx, PH.x + 560, PH.y + 400, 520, 480, 1201); patch(ctx, PL.x + 620, PL.y + 440, 620, 420, 1202); patch(ctx, PB.x + 640, PB.y + 340, 620, 340, 1203);  patch(ctx, PA.x + 380, PA.y + 360, 280, 260, 1205);
    take(out0, 3);
    // atlas 1: ghost sets. R = set 1, G = set 2, B = set 3, A = red ghost (unused here)
    fresh(); bison(ctx, T(PB.x + 210, PB.y + 120, 1.0, -0.02, false), 401, "legA", { w: 10.5 }); lion(ctx, T(PL.x + 40, PL.y + 400, 0.95, 0.02, false), 501, "legA", { w: 9.5 }); lion(ctx, T(PL.x + 650, PL.y + 450, 0.74, -0.02, false), 511, "legA", { w: 8.5 });
    horses.forEach((h, i) => { if (i === 0 || i === 2) horseHead(ctx, T(PH.x + h.x + 12, PH.y + h.y - 8, h.s, h.rot - 0.1, true), h.seed + 500, { open: !h.open, s: h.s, rot: h.rot - 0.1, w: 10, thin: 0.9, a: 0.9 }); });
    take(out1, 0);
    fresh(); bison(ctx, T(PB.x + 210, PB.y + 120, 1.0, -0.02, false), 411, "legB", { w: 10.5 }); lion(ctx, T(PL.x + 40, PL.y + 400, 0.95, 0.02, false), 521, "legB", { w: 9.5 }); lion(ctx, T(PL.x + 650, PL.y + 450, 0.74, -0.02, false), 531, "legB", { w: 8.5 });
    horses.forEach((h, i) => { if (i === 1 || i === 3) horseHead(ctx, T(PH.x + h.x - 14, PH.y + h.y + 10, h.s, h.rot + 0.12, true), h.seed + 600, { open: !h.open, s: h.s, rot: h.rot + 0.12, w: 10, thin: 0.9 }); });
    take(out1, 1);
    fresh(); take(out1, 2); take(out1, 3);
    return { a0: out0, a1: out1, size: AS };
  }
  G.CaveArt = { build, PANELS, AS, parts: { horseHead, bison, lion, mammoth, handStencil, palmDot, clawRake, torchMarks, T, stroke } };
})(window);
