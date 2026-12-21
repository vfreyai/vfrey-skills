/* ct-art.js: the people (Dong Ho proportions: big round head, sturdy robe, wide sleeves, drawn hands) and the animals.
   Local figure space: feet at (0,0), y up is negative, a person is about 262 units tall at scale 1. */
(function () {
  const { C, ink, tube, P, line, dot, TAU, rng } = CT;
  const D = Math.PI / 180;
  function offLocal(c, plate) { const o = CT.OFF[plate], m = c.getTransform(), d = m.a * m.d - m.b * m.c || 1, vx = o[0] * 1.5, vy = o[1] * 1.5; return [(m.d * vx - m.c * vy) / d, (-m.b * vx + m.a * vy) / d]; }
  // a colour-only stroke (pattern lines, ribbons) printed from its own block
  function cstroke(c, d, w, col, alpha) { const l = offLocal(c, CT.PLATE[col]); c.save(); c.translate(l[0], l[1]); c.strokeStyle = C[col]; c.lineWidth = w; c.lineCap = "round"; c.lineJoin = "round"; if (alpha != null) c.globalAlpha = alpha; c.stroke(typeof d === "string" ? new Path2D(d) : d); c.restore(); }
  function cfill(c, d, col) { const l = offLocal(c, CT.PLATE[col]); c.save(); c.translate(l[0], l[1]); c.fillStyle = C[col]; c.fill(typeof d === "string" ? new Path2D(d) : d); c.restore(); }

  // ---------------------------------------------------------------- hands: palm, four fingers and a thumb, outlined
  function hand(c, pose, sc) {
    sc = sc || 1; c.save(); c.scale(sc, sc);
    const fing = (x, y, ang, len, w) => { c.save(); c.translate(x, y); c.rotate(ang * D); c.strokeStyle = C.black; c.lineCap = "round"; c.lineWidth = w + 4.6; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, len); c.stroke(); c.strokeStyle = C.paper; c.lineWidth = w; c.stroke(); c.restore(); };
    if (pose === "open") {
      [[-30, 13], [-11, 17], [9, 16], [27, 12]].forEach((f) => fing(0, 12, f[0], f[1], 6)); fing(-9, 6, -68, 12, 6.4);
    } else if (pose === "point") {
      fing(0, 12, -4, 25, 6); [[18, 7], [32, 7]].forEach((f) => fing(0, 12, f[0], f[1], 6)); fing(-9, 6, -52, 10, 6.4);
    } else if (pose === "up") { // palm up, fingers up: the hand points from the wrist, so the figure rotates it
      [[-30, 13], [-11, 17], [9, 16], [27, 12]].forEach((f) => fing(0, 12, f[0], f[1], 6)); fing(-9, 6, -68, 12, 6.4);
    }
    const palm = new Path2D(); palm.ellipse(0, 9, 12, 11, 0, 0, TAU); ink(c, palm, "paper", 3.6);
    if (pose === "fist" || pose === "hold") { const k = new Path2D("M-8,14 Q-3,20 2,14 M-1,16 Q4,22 9,14"); line(c, k, 2.4); }
    c.restore();
  }

  // ---------------------------------------------------------------- one limb from the shoulder: absolute angles from straight down, outward positive
  const L1 = 54, L2 = 52;
  function armPts(x0, y0, a1, a2, sg) { const ex = x0 + sg * Math.sin(a1 * D) * L1, ey = y0 + Math.cos(a1 * D) * L1; return [[x0, y0], [ex, ey], [ex + sg * Math.sin(a2 * D) * L2, ey + Math.cos(a2 * D) * L2]]; }
  function drawArm(c, pts, sg, a2, K, pose, hc) {
    tube(c, [pts[0], pts[1]], 25, K.robe, 3.6); tube(c, [pts[1], pts[2]], 32, K.robe, 3.6);
    // cuff band
    const w = pts[2], e = pts[1], dx = w[0] - e[0], dy = w[1] - e[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
    tube(c, [[w[0] - ux * 7, w[1] - uy * 7], [w[0] - ux * 1, w[1] - uy * 1]], 34, K.trim, 3.2);
    c.save(); c.translate(w[0], w[1]); c.rotate(-sg * a2 * D); hand(c, pose || "open"); c.restore();
  }

  // ---------------------------------------------------------------- kinds: robe colours, hat, beard
  const KINDS = {
    son: { robe: "ochre", trim: "red", sash: "red", pat: "lozenge", patC: "red", hat: "crown3", beard: "long", sh: 40, hem: 62 },
    thuy: { robe: "indigo", trim: "ochre", sash: "ochre", pat: "wave", patC: "ochreL", hat: "dragon", beard: "whisk", sh: 42, hem: 66, cape: true },
    mi: { robe: "red", trim: "ochre", sash: "indigo", pat: "flower", patC: "ochre", hat: "bun", fem: true, sh: 33, hem: 46 },
    king: { robe: "red", trim: "ochre", sash: "ochre", pat: "roundel", patC: "ochre", hat: "board", beard: "short", sh: 42, hem: 68 },
    herald: { robe: "ochre", trim: "indigo", sash: "indigo", pat: "dots", patC: "red", hat: "black", sh: 38, hem: 58 },
    guard: { robe: "indigo", trim: "red", sash: "red", pat: "dots", patC: "ochreL", hat: "black", sh: 38, hem: 58 },
    farmer: { robe: "indigoL", trim: "indigo", sash: "red", pat: "none", hat: "cone", sh: 36, hem: 52, short: true },
    woman: { robe: "ochre", trim: "red", sash: "indigo", pat: "dots", patC: "red", hat: "scarf", fem: true, sh: 31, hem: 44 }
  };

  function robePath(K, sway) {
    const s = K.sh, h = K.hem;
    if (K.fem) return new Path2D("M" + -s + ",-150 C" + -s + ",-128 -26,-110 -26,-96 C-28,-60 " + (-h - sway) + ",-30 " + (-h - sway * 2) + ",-6 Q0," + (3 + sway) + " " + (h - sway * 2) + ",-6 C" + (h - sway) + ",-30 28,-60 26,-96 C26,-110 " + s + ",-128 " + s + ",-150 C18,-158 -18,-158 " + -s + ",-150 Z");
    const hy = K.short ? -66 : -6;
    return new Path2D("M" + -s + ",-152 C" + (-s - 8) + ",-118 " + (-h + 6) + "," + (hy * 0.5 - 20) + " " + (-h - sway) + "," + hy + " Q0," + (hy + 8 + sway) + " " + (h - sway) + "," + hy + " C" + (h - 6) + "," + (hy * 0.5 - 20) + " " + (s + 8) + ",-118 " + s + ",-152 C20,-160 -20,-160 " + -s + ",-152 Z");
  }
  function pattern(c, K, rp) {
    c.save(); c.clip(rp);
    if (K.pat === "lozenge") { for (let r = 0; r < 5; r++) for (let q = -3; q <= 3; q++) { const x = q * 24 + (r % 2) * 12, y = -128 + r * 26; cfill(c, "M" + x + "," + (y - 8) + " L" + (x + 6) + "," + y + " L" + x + "," + (y + 8) + " L" + (x - 6) + "," + y + " Z", K.patC); } }
    else if (K.pat === "wave") { for (let r = 0; r < 6; r++) for (let q = -4; q <= 4; q++) { const x = q * 22 + (r % 2) * 11, y = -132 + r * 22; cstroke(c, "M" + (x - 8) + "," + y + " Q" + (x - 8) + "," + (y - 9) + " " + x + "," + (y - 9) + " Q" + (x + 8) + "," + (y - 9) + " " + (x + 8) + "," + y, 3.4, K.patC); } }
    else if (K.pat === "flower") { for (let r = 0; r < 5; r++) for (let q = -2; q <= 2; q++) { const x = q * 26 + (r % 2) * 13, y = -128 + r * 26; for (let k = 0; k < 5; k++) { const a = k * TAU / 5; cfill(c, "M" + (x + Math.cos(a) * 6 - 3.4) + "," + (y + Math.sin(a) * 6) + " a3.4,3.4 0 1,0 6.8,0 a3.4,3.4 0 1,0 -6.8,0", K.patC); } } }
    else if (K.pat === "dots") { for (let r = 0; r < 5; r++) for (let q = -3; q <= 3; q++) { const x = q * 22 + (r % 2) * 11, y = -128 + r * 24; cfill(c, "M" + (x - 4) + "," + y + " a4,4 0 1,0 8,0 a4,4 0 1,0 -8,0", K.patC); } }
    else if (K.pat === "roundel") { cfill(c, "M-26,-118 a26,26 0 1,0 52,0 a26,26 0 1,0 -52,0", K.patC); cstroke(c, "M-14,-118 a14,14 0 1,0 28,0 a9,9 0 1,0 -18,0", 4, "red"); }
    c.restore();
  }

  // ---------------------------------------------------------------- the face: almond eyes with a pupil, thick brows, small L nose, vermilion mouth, vermilion cheek spots
  function face(c, o, K) {
    const ex = o.expr || "calm", lk = (o.look || 0) * 3;
    const head = new Path2D(); head.ellipse(0, -196, 33, 36, 0, 0, TAU);
    [-1, 1].forEach((sg) => { const e = new Path2D(); e.ellipse(sg * 33, -194, 6, 10, 0, 0, TAU); ink(c, e, "paper", 3.4); });
    ink(c, head, "paper", 4.6);
    // cheeks
    [-1, 1].forEach((sg) => { dot(c, sg * 21, -184, 8, "redL", 0); });
    // brows and eyes
    [-1, 1].forEach((sg) => {
      const bx = sg * 14; let b;
      if (ex === "angry") b = "M" + (bx + sg * 12) + ",-221 L" + (bx - sg * 9) + ",-209"; else if (ex === "sad") b = "M" + (bx + sg * 12) + ",-209 L" + (bx - sg * 9) + ",-221"; else if (ex === "joy") b = "M" + (bx - 10) + ",-213 Q" + bx + ",-222 " + (bx + 10) + ",-213"; else b = "M" + (bx - 10) + ",-214 Q" + bx + ",-221 " + (bx + 10) + ",-214";
      line(c, b, ex === "angry" ? 6.6 : 5.2);
      if (ex === "joy") { line(c, "M" + (bx - 9) + ",-199 Q" + bx + ",-209 " + (bx + 9) + ",-199", 4); }
      else { const e = new Path2D("M" + (bx - 10) + ",-200 Q" + bx + ",-" + (ex === "angry" ? 207 : 210) + " " + (bx + 10) + ",-200 Q" + bx + ",-192 " + (bx - 10) + ",-200 Z"); ink(c, e, "paper", 3); dot(c, bx + lk, -200, 3.8, "black", 0); }
    });
    line(c, "M0,-198 Q-5,-187 2,-184", 3);
    // mouth
    const mo = ex === "shout" || ex === "angry" ? new Path2D("M-9,-173 Q0,-182 9,-173 Q0,-160 -9,-173 Z") : ex === "joy" ? new Path2D("M-10,-177 Q0,-166 10,-177 Q0,-173 -10,-177 Z") : ex === "sad" ? new Path2D("M-8,-172 Q0,-179 8,-172 Q0,-175 -8,-172 Z") : new Path2D("M-8,-176 Q0,-172 8,-176 Q0,-180 -8,-176 Z");
    ink(c, mo, "red", 2.6);
  }
  function hairBack(c, K) { if (K.fem) { const h = new Path2D("M-34,-212 Q-52,-160 -44,-84 Q-24,-70 -16,-96 L16,-96 Q24,-70 44,-84 Q52,-160 34,-212 Z"); ink(c, h, "black", 0); } }
  function hat(c, K) {
    const h = K.hat;
    if (h === "crown3") {
      ink(c, P("M-33,-226 Q0,-238 33,-226 L36,-206 Q0,-216 -36,-206 Z"), "ochre", 4);
      ink(c, P("M-32,-232 L-26,-292 L-12,-250 L0,-312 L12,-250 L26,-292 L32,-232 Q0,-242 -32,-232 Z"), "ochre", 4.4);
      dot(c, 0, -268, 7, "red", 3); dot(c, -22, -246, 4.6, "red", 2.4); dot(c, 22, -246, 4.6, "red", 2.4);
      tube(c, [[-36, -212], [-48, -188], [-46, -160]], 7, "red", 2.6); tube(c, [[36, -212], [48, -188], [46, -160]], 7, "red", 2.6);
    } else if (h === "dragon") {
      [-1, 1].forEach((sg) => { tube(c, [[sg * 22, -246], [sg * 40, -270], [sg * 52, -304]], 10, "ochre", 3.2); tube(c, [[sg * 44, -282], [sg * 62, -286]], 6, "ochre", 2.6); tube(c, [[sg * 38, -266], [sg * 20, -282]], 6, "ochre", 2.6); });
      ink(c, P("M-35,-224 L-36,-252 Q-20,-266 0,-262 Q20,-266 36,-252 L35,-224 Q0,-236 -35,-224 Z"), "indigo", 4.4);
      cstroke(c, "M-12,-246 q0,-10 10,-8 q10,2 4,10 q-7,4 -9,-3", 3.2, "ochreL"); cstroke(c, "M12,-246 q0,-10 -10,-8", 3.2, "ochreL");
      dot(c, 0, -273, 7, "red", 3); tube(c, [[-34, -228], [-40, -200]], 6, "ochre", 2.4); tube(c, [[34, -228], [40, -200]], 6, "ochre", 2.4);
    } else if (h === "bun") {
      ink(c, P("M-35,-206 Q-37,-246 0,-246 Q37,-246 35,-206 Q22,-228 0,-228 Q-22,-228 -35,-206 Z"), "black", 0);
      dot(c, 0, -258, 19, "black", 0); tube(c, [[-24, -262], [24, -254]], 5, "ochre", 2.4); tube(c, [[0, -244], [0, -278]], 5, "ochre", 2.2);
      dot(c, 22, -262, 8, "red", 2.8); dot(c, -20, -250, 6, "ochreL", 2.2);
    } else if (h === "board") {
      ink(c, P("M-30,-228 L30,-228 L30,-244 L-30,-244 Z"), "black", 3);
      ink(c, P("M-52,-250 L52,-250 L46,-236 L-46,-236 Z"), "black", 3.6);
      cstroke(c, "M-44,-246 L44,-246", 3, "ochre"); for (let i = -4; i <= 4; i++) { tube(c, [[i * 11, -236], [i * 11, -222]], 3.4, "ochre", 1.6); }
    } else if (h === "black") {
      ink(c, P("M-34,-222 Q-36,-252 0,-252 Q36,-252 34,-222 Q0,-232 -34,-222 Z"), "black", 3); cstroke(c, "M-30,-232 Q0,-241 30,-232", 3, "red");
    } else if (h === "cone") {
      ink(c, P("M-70,-216 Q0,-306 70,-216 Q0,-202 -70,-216 Z"), "ochreL", 4.4); cstroke(c, "M-34,-244 L-18,-210 M0,-262 L0,-208 M34,-244 L18,-210", 2.4, "ochre"); line(c, "M-28,-213 Q-34,-186 -30,-176 M28,-213 Q34,-186 30,-176", 3, C.red);
    } else if (h === "scarf") {
      ink(c, P("M-36,-206 Q-38,-250 0,-250 Q38,-250 36,-206 Q22,-230 0,-230 Q-22,-230 -36,-206 Z"), "red", 3.6);
    }
  }
  function beard(c, K) {
    if (K.beard === "long") { ink(c, P("M-26,-178 Q-22,-134 0,-118 Q22,-134 26,-178 Q14,-158 0,-158 Q-14,-158 -26,-178 Z"), "black", 2.8); line(c, "M-10,-160 Q-6,-138 0,-126 M10,-160 Q6,-138 0,-126 M0,-158 L0,-130", 2.2, C.paper); }
    else if (K.beard === "short") { ink(c, P("M-22,-176 Q-18,-150 0,-146 Q18,-150 22,-176 Q10,-164 0,-164 Q-10,-164 -22,-176 Z"), "black", 2.6); }
    else if (K.beard === "whisk") {
      ink(c, P("M-6,-182 Q-30,-176 -62,-150 Q-40,-170 -6,-176 Z"), "black", 2); ink(c, P("M6,-182 Q30,-176 62,-150 Q40,-170 6,-176 Z"), "black", 2);
      ink(c, P("M-20,-172 Q-14,-132 0,-120 Q14,-132 20,-172 Q10,-162 0,-162 Q-10,-162 -20,-172 Z"), "black", 2.6); line(c, "M-8,-158 Q-4,-136 0,-128 M8,-158 Q4,-136 0,-128", 2, C.paper);
    }
  }

  // ---------------------------------------------------------------- the person
  // o: { kind, x, y, s, flip, rot, t, ph, sway, expr, look, tilt, armR:[a1,a2,pose], armL:[a1,a2,pose], crop, held:(c, wristR, wristL)=>{}, walk, shadow }
  function person(c, o) {
    const K = KINDS[o.kind], t = o.t || 0, ph = o.ph || 0, sway = Math.sin(t * 2.4 + ph) * (o.sway == null ? (o.walk ? 4.2 : 2.2) : o.sway);
    c.save(); c.translate(o.x, o.y); if (o.rot) c.rotate(o.rot); c.scale((o.flip ? -1 : 1) * (o.s || 1), o.s || 1);
    if (o.crop != null) { c.beginPath(); c.rect(-320, -420, 640, 420 + o.crop); c.clip(); }
    if (o.shadow !== false && o.crop == null) { c.save(); c.globalAlpha = 0.2; c.fillStyle = C.black; c.beginPath(); c.ellipse(0, 2, K.hem + 10, 9, 0, 0, TAU); c.fill(); c.restore(); }
    const bob = o.walk ? Math.abs(Math.sin(t * 6 + ph)) * -6 : Math.sin(t * 1.9 + ph) * -1.2; c.translate(0, bob); c.rotate(o.walk ? Math.sin(t * 6 + ph) * 0.035 : Math.sin(t * 1.5 + ph) * 0.012);
    if (K.cape) { ink(c, P("M-46,-150 Q-96,-110 -90,-30 Q-70,-6 -60,-26 Q-46,-8 -36,-28 L36,-28 Q46,-8 60,-26 Q70,-6 90,-30 Q96,-110 46,-150 Z"), "indigoL", 4); for (let i = -2; i <= 2; i++) cstroke(c, "M" + (i * 30) + ",-120 L" + (i * 34) + ",-40", 2.4, "indigo"); }
    hairBack(c, K);
    // shoes
    if (!K.short) { const sw = o.walk ? Math.sin(t * 6 + ph) * 14 : 0, lf = o.walk ? Math.max(0, Math.sin(t * 6 + ph)) * 10 : 0, lf2 = o.walk ? Math.max(0, -Math.sin(t * 6 + ph)) * 10 : 0;
      ink(c, P("M" + (-30 + sw) + "," + (-10 - lf) + " L" + (-10 + sw) + "," + (-10 - lf) + " Q" + (-4 + sw) + "," + (4 - lf) + " " + (-34 + sw) + "," + (4 - lf) + " Z"), "red", 3.4);
      ink(c, P("M" + (10 - sw) + "," + (-10 - lf2) + " L" + (30 - sw) + "," + (-10 - lf2) + " Q" + (36 - sw) + "," + (4 - lf2) + " " + (6 - sw) + "," + (4 - lf2) + " Z"), "red", 3.4); }
    else { [-1, 1].forEach((sg) => { tube(c, [[sg * 16, -66], [sg * 16, -8]], 17, "paper", 3.4); ink(c, P("M" + (sg * 16 - 12) + ",-2 L" + (sg * 16 + 12) + ",-2 L" + (sg * 16 + 14) + ",6 L" + (sg * 16 - 14) + ",6 Z"), "paper", 3); }); }
    // robe
    const rp = robePath(K, sway); ink(c, rp, K.robe, 4.8); pattern(c, K, rp);
    // hem band
    if (!K.short) { const hb = K.fem ? "M" + (-K.hem + 2) + ",-14 Q0,-2 " + (K.hem - 2) + ",-14" : "M" + (-K.hem + 2) + ",-16 Q0,-4 " + (K.hem - 2) + ",-16"; cstroke(c, hb, 9, K.trim); }
    // collar V and sash
    ink(c, P("M-24,-160 L2,-114 L26,-160 L17,-160 L2,-134 L-14,-160 Z"), K.trim, 3.4);
    if (K.fem) { ink(c, P("M-26,-100 Q0,-92 26,-100 L26,-84 Q0,-76 -26,-84 Z"), K.sash, 3.6); }
    else { ink(c, P("M" + (-K.sh + 4) + ",-98 Q0,-88 " + (K.sh - 4) + ",-98 L" + (K.sh - 4) + ",-80 Q0,-70 " + (-K.sh + 4) + ",-80 Z"), K.sash, 3.8); ink(c, P("M-4,-84 L-14,-46 L-2,-50 Z M4,-84 L16,-48 L4,-52 Z"), K.sash, 2.8); }
    // arms: right arm of the figure is screen right before flip
    let aR = (o.armR || [8, 6, "open"]).slice(), aL = (o.armL || [8, 6, "open"]).slice(); const sy = -142, sx = K.sh - 4;
    // life in the limbs: a breathing idle (shoulder and elbow drift on different phases) and, when walking, arms swinging against the legs; poses stay the shot's own
    if (o.walk) { const sw2 = Math.sin(t * 6 + ph); aR[0] += sw2 * 16; aR[1] += sw2 * 10; aL[0] -= sw2 * 16; aL[1] -= sw2 * 10; }
    else { aR[0] += Math.sin(t * 1.9 + ph) * 3.2; aR[1] += Math.sin(t * 2.4 + ph + 1.3) * 4.5; aL[0] += Math.sin(t * 1.7 + ph + 2.1) * 3.2; aL[1] += Math.sin(t * 2.2 + ph + 0.6) * 4.5; }
    const pL = armPts(-sx, sy, aL[0], aL[1], -1), pR = armPts(sx, sy, aR[0], aR[1], 1);
    drawArm(c, pL, -1, aL[1], K, aL[2], 0); drawArm(c, pR, 1, aR[1], K, aR[2], 0);
    if (o.held) o.held(c, pR[2], pL[2]);
    // head
    c.save(); c.translate(0, -165); if (o.tilt) c.rotate(o.tilt + Math.sin(t * 1.8 + ph) * 0.012); else c.rotate(Math.sin(t * 1.8 + ph) * 0.012); c.translate(0, 165);
    ink(c, P("M-11,-168 L11,-168 L13,-152 L-13,-152 Z"), "paper", 3);
    face(c, o, K); beard(c, K); hat(c, K);
    c.restore();
    c.restore();
  }

  window.CTA = { person, hand, KINDS, cstroke, cfill, offLocal, D };
})();
