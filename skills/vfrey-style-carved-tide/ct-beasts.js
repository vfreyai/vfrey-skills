/* ct-beasts.js: elephant (nine tusks), rooster (nine spurs), horse (nine red manes), crab and shrimp of the water court, buffalo.
   Side views facing right at local scale 1; feet on y = 0. */
(function () {
  const { C, ink, tube, P, line, dot, TAU } = CT;
  const { cstroke, cfill } = CTA, D = Math.PI / 180;
  const frame = (c, o, fn) => { c.save(); c.translate(o.x, o.y); if (o.rot) c.rotate(o.rot); c.scale((o.flip ? -1 : 1) * (o.s || 1), o.s || 1); fn(); c.restore(); };
  const along = (pts, f) => { const n = pts.length - 1, i = Math.min(n - 1, Math.floor(f * n)), u = f * n - i; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u, Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0])]; };

  // ---------------------------------------------------------------- elephant: 9 tusks fanned from the mouth, trunk up (trumpeting) or curled forward
  function elephant(c, o) {
    const t = o.t || 0, wk = o.walk ? 1 : 0;
    frame(c, o, () => {
      c.save(); c.globalAlpha = 0.2; c.fillStyle = C.black; c.beginPath(); c.ellipse(10, 2, 130, 11, 0, 0, TAU); c.fill(); c.restore();
      const bob = wk ? Math.abs(Math.sin(t * 3.2)) * -3 : 0; c.translate(0, bob);
      // legs
      [[-92, 0], [-58, Math.PI], [58, 0], [92, Math.PI]].forEach((L, i) => {
        const sw = wk ? Math.sin(t * 3.2 + L[1]) * 9 : 0, lift = wk ? Math.max(0, Math.cos(t * 3.2 + L[1])) * 7 : 0, x = L[0] + sw;
        tube(c, [[x, -70], [x, -14 - lift]], 40, "indigoL", 4);
        ink(c, P("M" + (x - 17) + "," + (-9 - lift) + " L" + (x + 17) + "," + (-9 - lift) + " L" + (x + 19) + "," + (-lift) + " L" + (x - 19) + "," + (-lift) + " Z"), "paper", 3);
        [-9, 0, 9].forEach((d) => line(c, "M" + (x + d) + "," + (-9 - lift) + " L" + (x + d) + "," + (-lift), 2));
      });
      // tail
      const tw = Math.sin(t * 2.4) * 6; tube(c, [[-114, -128], [-134, -104 + tw * 0.3], [-132 + tw, -62]], 8, "indigoL", 3); ink(c, P("M" + (-132 + tw) + ",-66 q-8,18 0,28 q8,-10 8,-28 z"), "black", 0);
      // body
      ink(c, P("M-118,-62 C-134,-140 -86,-182 -14,-180 C56,-180 104,-160 116,-114 C122,-82 118,-54 112,-44 L-108,-44 Z"), "indigoL", 5);
      for (let i = 0; i < 6; i++) { const x = -90 + i * 36; line(c, "M" + x + ",-66 q10,-8 22,-2", 2.2); }
      line(c, "M-100,-130 q30,-26 70,-14 M-60,-96 q30,-12 62,-2", 2.2);
      // saddle blanket
      ink(c, P("M-74,-176 Q-10,-192 56,-172 L64,-96 L46,-86 L32,-100 L14,-86 L-4,-100 L-22,-86 L-40,-100 L-58,-86 L-78,-98 Z"), "ochre", 4.4);
      cstroke(c, "M-62,-164 Q-10,-178 48,-160 L54,-110 M-66,-150 L-68,-110", 4.4, "red");
      for (let i = 0; i < 5; i++) { const x = -48 + i * 22; cfill(c, "M" + x + ",-138 l9,12 l-9,12 l-9,-12 z", i % 2 ? "indigo" : "red"); }
      // ear, head
      const ear = new Path2D(); ear.ellipse(104, -132, 36, 56, -0.12, 0, TAU); ink(c, ear, "indigoL", 4.4);
      const ear2 = new Path2D(); ear2.ellipse(104, -130, 22, 38, -0.12, 0, TAU); ink(c, ear2, "redL", 0);
      const head = new Path2D(); head.ellipse(132, -128, 58, 62, 0, 0, TAU); ink(c, head, "indigoL", 5);
      ink(c, P("M98,-172 Q130,-196 164,-172 L156,-148 Q130,-162 106,-150 Z"), "ochre", 4); [0, 1, 2].forEach((i) => cfill(c, "M" + (116 + i * 17) + ",-170 l6,8 l-6,8 l-6,-8 z", "red")); tube(c, [[130, -150], [130, -128]], 5, "red", 2);
      // eye and mouth
      const eye = new Path2D(); eye.ellipse(152, -146, 7, 6, 0, 0, TAU); ink(c, eye, "paper", 2.6); dot(c, 153, -146, 3, "black", 0);
      line(c, "M162,-96 Q172,-90 182,-96", 2.6); line(c, "M146,-160 q8,-5 16,0", 4);
      // trunk
      const up = o.trunk === "up", sw = Math.sin(t * 2.2) * (up ? 5 : 3);
      const pts = up ? [[176, -112], [206, -118], [226, -150 + sw], [226, -192 + sw], [244, -214 + sw * 1.4]] : [[176, -112], [196, -88], [204, -56], [196, -26 + sw], [214, -16 + sw]];
      tube(c, pts, 34, "indigoL", 4.6);
      for (let i = 1; i < 6; i++) { const q = along(pts, i / 6.5), nx = -Math.sin(q[2]), ny = Math.cos(q[2]); line(c, "M" + (q[0] - nx * 13) + "," + (q[1] - ny * 13) + " L" + (q[0] + nx * 13) + "," + (q[1] + ny * 13), 2.2); }
      const tip = pts[4]; tube(c, [pts[3], tip], 22, "indigoL", 3.6);
      // nine tusks: a splayed fan, each its own curve, bases spread along the jaw
      // nine tusks: curved, tapering ivory horns (thick at the jaw, a point at the tip), fanned so each one is separate and the count reads without a tag
      for (let i = 0; i < 9; i++) {
        const f = i / 8, a = (-50 + i * 10.5) * D, len = 96 + (i % 2 ? -10 : 8) + Math.sin(f * Math.PI) * 14, bx = 158 + i * 3, by = -96 + i * 1.6, w0 = 30;
        const cx = bx + Math.cos(a) * len * 0.55, cy = by + Math.sin(a) * len * 0.55 + 6, ex = bx + Math.cos(a) * len + 18, ey = by + Math.sin(a) * len - 34 - f * 6;
        const nx = -Math.sin(a), ny = Math.cos(a);
        ink(c, P("M" + (bx - nx * w0 * 0.5) + "," + (by - ny * w0 * 0.5) + " Q" + (cx - nx * w0 * 0.32) + "," + (cy - ny * w0 * 0.32) + " " + ex + "," + ey + " Q" + (cx + nx * w0 * 0.4) + "," + (cy + ny * w0 * 0.4) + " " + (bx + nx * w0 * 0.5) + "," + (by + ny * w0 * 0.5) + " Z"), "paper", 3.8);
        line(c, "M" + (bx + nx * 1) + "," + (by + ny * 1) + " Q" + (cx + nx * 1) + "," + (cy + ny * 1) + " " + (ex - 2) + "," + (ey + 3), 1.6);
      }
    });
  }
  // the seat on the elephant's back: a canopied howdah that hides the riders' legs
  function howdah(c, o, riders) {
    frame(c, o, () => {
      c.save(); c.translate(-6, -176);
      riders && riders(c);
      ink(c, P("M-46,-6 L46,-6 L40,34 L-40,34 Z"), "red", 4.2); cfill(c, "M-34,10 l8,8 l-8,8 l-8,-8 z M-8,10 l8,8 l-8,8 l-8,-8 z M18,10 l8,8 l-8,8 l-8,-8 z", "ochre");
      tube(c, [[-46, -6], [-46, -100]], 7, "black", 0); tube(c, [[46, -6], [46, -100]], 7, "black", 0);
      ink(c, P("M-64,-100 Q0,-142 64,-100 L56,-92 Q0,-124 -56,-92 Z"), "ochre", 4); tube(c, [[-52, -92], [-52, -80]], 3, "red", 1.6); tube(c, [[52, -92], [52, -80]], 3, "red", 1.6);
      c.restore();
    });
  }

  // ---------------------------------------------------------------- rooster: fan tail, nine spurs on the near leg
  function rooster(c, o) {
    const t = o.t || 0, peck = o.peck ? Math.max(0, Math.sin(t * 5)) : 0, wag = Math.sin(t * 3) * 0.05;
    frame(c, o, () => {
      c.save(); c.globalAlpha = 0.18; c.fillStyle = C.black; c.beginPath(); c.ellipse(4, 2, 58, 7, 0, 0, TAU); c.fill(); c.restore();
      // far leg
      tube(c, [[-14, -46], [-12, -8]], 9, "ochre", 2.6); [-1, 0, 1].forEach((k) => tube(c, [[-12, -8], [-12 + 14 + k * 4, -2 + k * 2]], 4.4, "ochre", 1.8));
      c.translate(0, 18);
      // tail fan
      const fe = [["indigo", -150], ["red", -128], ["ochre", -106], ["indigo", -84], ["red", -62]];
      fe.forEach((f, i) => { c.save(); c.translate(-36, -92); c.rotate((f[1] + 90 + wag * (i - 2) * 6) * D + wag); ink(c, P("M0,0 C-16,-34 -18,-80 0,-112 C18,-80 16,-34 0,0 Z"), f[0], 3.8); cstroke(c, "M0,-16 L0,-96", 2.4, f[0] === "indigo" ? "ochreL" : "indigo"); c.restore(); });
      // body, wing
      ink(c, P("M-44,-92 C-52,-134 -8,-156 32,-138 C48,-130 58,-118 62,-102 C60,-70 22,-52 -20,-58 C-36,-62 -44,-76 -44,-92 Z"), "ochre", 4.6);
      ink(c, P("M40,-112 C52,-108 62,-102 62,-92 C56,-72 30,-62 6,-62 C26,-72 36,-92 40,-112 Z"), "red", 3.6);
      ink(c, P("M-22,-98 C-12,-124 30,-122 38,-98 C34,-80 10,-70 -10,-78 Z"), "indigo", 4); for (let i = 0; i < 3; i++) cstroke(c, "M" + (-8 + i * 14) + ",-110 q-4,14 4,26", 2.6, "ochreL");
      // neck, head (dips when pecking)
      c.save(); c.translate(0, 0); c.translate(peck * 12, peck * 26); c.rotate(peck * 0.5);
      tube(c, [[34, -116], [52, -142]], 28, "ochre", 3.6); tube(c, [[40, -120], [54, -134]], 20, "red", 0);
      ink(c, P("M44,-160 q4,-22 14,-4 q4,-24 14,-2 q6,-18 12,4 q-8,10 -20,10 z"), "red", 3.2);
      const hd = new Path2D(); hd.ellipse(62, -142, 19, 17, 0, 0, TAU); ink(c, hd, "ochre", 4);
      ink(c, P("M78,-146 L100,-138 L78,-132 Z"), "ochre", 3.2); ink(c, P("M70,-128 q10,6 6,22 q-12,-4 -14,-18 z"), "red", 3);
      dot(c, 66, -146, 6, "paper", 2.4); dot(c, 67, -146, 3, "black", 0);
      c.restore();
      // near leg with nine spurs along its back edge
      c.translate(0, -18); const lx0 = 8, lx1 = 6; tube(c, [[lx0, -44], [lx1, -8]], 12, "ochre", 3.4);
      for (let i = 0; i < 9; i++) { const y = -42 + i * 3.6, x = lx0 + (lx1 - lx0) * (y + 44) / 36 - 6; ink(c, P("M" + x + "," + (y - 1.8) + " L" + (x - 9) + "," + (y + 0.6) + " L" + x + "," + (y + 1.8) + " Z"), "black", 0); }
      [-1, 0, 1].forEach((k) => tube(c, [[lx1, -8], [lx1 + 18 + k * 3, -2 + k * 3]], 5, "ochre", 2)); tube(c, [[lx1, -8], [lx1 - 12, -2]], 5, "ochre", 2);
    });
  }

  // ---------------------------------------------------------------- horse: white, nine red mane locks along the crest
  function horse(c, o) {
    const t = o.t || 0, wk = o.walk ? 1 : 0;
    frame(c, o, () => {
      c.save(); c.globalAlpha = 0.18; c.fillStyle = C.black; c.beginPath(); c.ellipse(10, 2, 120, 10, 0, 0, TAU); c.fill(); c.restore();
      const bob = wk ? Math.abs(Math.sin(t * 4)) * -2 : 0; c.translate(0, bob);
      const leg = (x, ph, front) => { const s = wk ? Math.sin(t * 4 + ph) * 13 : 0, l = wk ? Math.max(0, Math.cos(t * 4 + ph)) * 11 : 0, k = front ? 7 : -9;
        tube(c, [[x, -100], [x + k * 0.5 + s * 0.5, -54 - l * 0.4], [x + s, -14 - l]], 21, "ochreL", 3.6);
        ink(c, P("M" + (x + s - 12) + "," + (-16 - l) + " L" + (x + s + 12) + "," + (-16 - l) + " L" + (x + s + 14) + "," + (-l) + " L" + (x + s - 14) + "," + (-l) + " Z"), "black", 2); };
      leg(-62, Math.PI, false); leg(62, 0, true);
      const tw = Math.sin(t * 2.6) * 6;
      ink(c, P("M-90,-156 C-134,-146 -150,-96 " + (-132 + tw) + ",-30 C-122,-70 -110,-110 -88,-132 Z"), "black", 3); line(c, "M-104,-126 Q-124,-90 " + (-122 + tw) + ",-50", 2, C.paper);
      ink(c, P("M-92,-120 C-96,-170 -40,-182 10,-178 C50,-176 82,-172 92,-150 C102,-128 94,-94 72,-90 L-60,-90 C-84,-90 -92,-104 -92,-120 Z"), "ochreL", 4.8);
      line(c, "M-60,-130 q16,-18 40,-10 M-30,-108 q22,-10 44,0", 2.2);
      // neck and head
      ink(c, P("M58,-176 C80,-204 92,-230 100,-250 L142,-236 C140,-208 130,-172 118,-128 L84,-120 Z"), "ochreL", 4.8);
      ink(c, P("M98,-252 C112,-268 134,-264 146,-250 C164,-240 186,-218 190,-202 C188,-190 172,-190 162,-198 C152,-198 140,-210 134,-218 L114,-208 C106,-222 100,-238 98,-252 Z"), "ochreL", 4.8);
      ink(c, P("M108,-262 L114,-292 L128,-262 Z"), "ochreL", 3.8);
      const e = new Path2D("M134,-240 q8,-6 14,0 q-6,6 -14,0 Z"); ink(c, e, "paper", 2.4); dot(c, 142, -240, 2.6, "black", 0);
      dot(c, 184, -204, 3, "black", 0); line(c, "M176,-193 q-4,4 -10,2", 2.4); cstroke(c, "M130,-218 Q158,-232 186,-210", 4, "red");
      // saddle
      ink(c, P("M-38,-176 Q6,-186 44,-174 L40,-122 Q4,-110 -34,-122 Z"), "indigo", 4); cstroke(c, "M-32,-166 Q6,-176 38,-166 M-30,-132 Q4,-122 34,-132", 3.6, "ochre"); tube(c, [[-34, -124], [-34, -100]], 6, "red", 2); tube(c, [[40, -124], [40, -102]], 6, "red", 2);
      leg(-36, 0, false); leg(88, Math.PI, true);
      // nine red mane locks along the crest
      const crest = [[56, -180], [76, -208], [92, -232], [102, -254], [112, -270]];
      for (let i = 0; i < 9; i++) { const q = along(crest, i / 8 * 0.97), sw = Math.sin(t * 3 + i * 0.7) * 0.1; c.save(); c.translate(q[0] - 4, q[1] + 2); c.rotate(-2.5 + sw); ink(c, P("M0,0 C-6,-16 10,-32 32,-40 C24,-24 18,-10 16,4 Z"), "red", 3.2); c.restore(); }
      ink(c, P("M120,-262 C112,-286 134,-296 142,-276 C138,-268 132,-262 128,-254 Z"), "red", 3.2);
    });
  }

  // ---------------------------------------------------------------- the water court: crab and shrimp
  function crab(c, o) {
    const t = o.t || 0, cl = Math.sin(t * 3 + (o.ph || 0)) * 0.25;
    frame(c, o, () => {
      [-1, 1].forEach((sg) => { for (let i = 0; i < 3; i++) { const sw = Math.sin(t * 5 + i + sg) * 2; tube(c, [[sg * 24, -16 - i * 7], [sg * (44 + i * 3), -22 - i * 7 + sw], [sg * (52 + i * 2), -4 + sw]], 5, "red", 2.2); } });
      [-1, 1].forEach((sg) => { c.save(); c.translate(sg * 36, -34); c.rotate(sg * (-0.5 + cl)); tube(c, [[0, 0], [sg * 8, -24]], 9, "red", 3); ink(c, P("M" + (sg * 8) + ",-24 q" + (sg * -16) + ",-14 " + (sg * -2) + ",-30 q" + (sg * 8) + ",8 " + (sg * 18) + ",-4 q" + (sg * 4) + ",16 " + (sg * -16) + ",34 z"), "red", 3.4); c.restore(); });
      ink(c, P("M-36,-14 C-36,-52 36,-52 36,-14 Q0,-6 -36,-14 Z"), "red", 4.2); cfill(c, "M-14,-34 a4,4 0 1,0 8,0 a4,4 0 1,0 -8,0 M6,-34 a4,4 0 1,0 8,0 a4,4 0 1,0 -8,0 M-4,-24 a4,4 0 1,0 8,0 a4,4 0 1,0 -8,0", "ochreL");
      [-1, 1].forEach((sg) => { tube(c, [[sg * 10, -46], [sg * 12, -58]], 3, "black", 0); dot(c, sg * 12, -60, 6, "paper", 2.6); dot(c, sg * 12, -60, 2.6, "black", 0); });
    });
  }
  function shrimp(c, o) {
    const t = o.t || 0, fl = Math.sin(t * 4 + (o.ph || 0)) * 4;
    frame(c, o, () => {
      const seg = [[-52, -22], [-30, -46], [0, -52], [26, -40], [40, -14]];
      tube(c, seg, 22, "ochre", 3.8); for (let i = 0; i < 4; i++) { const q = along(seg, (i + 0.5) / 4); line(c, "M" + (q[0] - Math.sin(q[2]) * 10) + "," + (q[1] + Math.cos(q[2]) * 10) + " L" + (q[0] + Math.sin(q[2]) * 10) + "," + (q[1] - Math.cos(q[2]) * 10), 2.2); }
      ink(c, P("M-52,-22 l-18,-8 l6,14 l-14,10 l22,0 Z"), "red", 3.2);
      tube(c, [[40, -14], [54, -26]], 14, "red", 3); dot(c, 52, -30, 6, "paper", 2.6); dot(c, 53, -30, 2.6, "black", 0);
      line(c, "M56,-36 Q80,-70 " + (96 + fl) + ",-72 M52,-38 Q70,-84 " + (84 + fl) + ",-96", 2.4);
      for (let i = 0; i < 4; i++) tube(c, [[-26 + i * 14, -30], [-30 + i * 14 + fl * 0.3, -6]], 4, "red", 1.8);
    });
  }
  window.CTB = { elephant, howdah, rooster, horse, crab, shrimp };
})();
