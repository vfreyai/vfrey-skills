// Parchment War: the toys. Chibi figures (head more than half the height, glossy vinyl, real hands), soldiers, horses, chariots, ships, buildings, fire.
// Local units: a figure is about 100 units tall with its feet at (0,0); callers scale with c.scale(s,s). Facing right by default; face = -1 mirrors.
(function (g) {
  "use strict";
  var PW = g.PW, TAU = PW.TAU, clamp = PW.clamp, PAL = PW.PAL, rng = PW.rng;
  var OUT = "#3a2417"; // the toys carry a thin warm outline so they stand off the parchment

  function shade(hex, k) { // k > 0 lighter, < 0 darker
    var n = parseInt(hex.slice(1), 16), r = n >> 16, gg = (n >> 8) & 255, b = n & 255;
    var f = function (v) { return Math.round(k >= 0 ? v + (255 - v) * k : v * (1 + k)); };
    return "rgb(" + f(r) + "," + f(gg) + "," + f(b) + ")";
  }
  function gloss(c, x, y, r, base) { // vinyl: light top-left, darker rim bottom-right
    var gr = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.1);
    gr.addColorStop(0, shade(base, 0.38)); gr.addColorStop(0.45, base); gr.addColorStop(1, shade(base, -0.34));
    return gr;
  }
  function shadow(c, x, y, rx, ry, a) { c.save(); c.fillStyle = "rgba(48,28,10," + (a == null ? 0.3 : a) + ")"; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); c.restore(); }
  function blob(c, x, y, rx, ry, fill, lw) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fillStyle = fill; c.fill(); if (lw !== 0) { c.lineWidth = lw || 1.4; c.strokeStyle = OUT; c.stroke(); } }
  function rrect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function spec(c, x, y, rx, ry, rot, a) { c.save(); c.translate(x, y); c.rotate(rot || -0.6); c.fillStyle = "rgba(255,255,255," + (a == null ? 0.7 : a) + ")"; c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, TAU); c.fill(); c.restore(); }

  // a hand: palm, a thumb and three finger lumps wrapping along `ang` (the direction the fingers point)
  function hand(c, x, y, r, ang, skin, fist) {
    c.save(); c.translate(x, y); c.rotate(ang);
    c.fillStyle = skin; c.strokeStyle = OUT; c.lineWidth = 1.2;
    if (fist) {
      blob(c, 0, 0, r * 1.05, r * 0.95, skin);
      for (var i = 0; i < 3; i++) blob(c, r * 0.35, (i - 1) * r * 0.62, r * 0.42, r * 0.36, skin, 1);
      blob(c, -r * 0.1, -r * 0.95, r * 0.4, r * 0.3, skin, 1);
    } else {
      blob(c, 0, 0, r, r * 0.9, skin);
      for (var j = 0; j < 3; j++) { var a = (j - 1) * 0.5; blob(c, Math.cos(a) * r * 1.15, Math.sin(a) * r * 1.0, r * 0.45, r * 0.3, skin, 1); }
      blob(c, -r * 0.1, -r * 0.95, r * 0.42, r * 0.3, skin, 1);
    }
    c.restore();
  }
  function limb(c, x0, y0, x1, y1, w, fill) { c.save(); c.lineCap = "round"; c.strokeStyle = OUT; c.lineWidth = w + 2.4; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.strokeStyle = fill; c.lineWidth = w; c.stroke(); c.restore(); }

  // faces: eyes at y -64; expr 'neutral','grin','shock','sad','grit'
  function face(c, expr, blink, skin, o) {
    o = o || {};
    var ey = -63, ex = 10.5, er = expr === "shock" ? 8 : 6.6, eh = expr === "shock" ? 9.5 : 8.4;
    if (blink > 0.5) { c.strokeStyle = "#2b1d14"; c.lineWidth = 2.2; c.lineCap = "round"; [-1, 1].forEach(function (s) { c.beginPath(); c.arc(s * ex, ey + 1, 5, 0.1 * Math.PI, 0.9 * Math.PI); c.stroke(); }); }
    else [-1, 1].forEach(function (s) {
      c.fillStyle = "#fffaf0"; c.beginPath(); c.ellipse(s * ex, ey, er + 1.6, eh + 1.4, 0, 0, TAU); c.fill();
      c.strokeStyle = OUT; c.lineWidth = 1.1; c.stroke();
      var pr = expr === "shock" ? 3.1 : er - 0.6;
      c.fillStyle = o.iris || "#2b1d14"; c.beginPath(); c.ellipse(s * ex + (o.look || 0), ey + (expr === "sad" ? 1.6 : 0.6), pr, expr === "shock" ? 3.4 : eh - 1.3, 0, 0, TAU); c.fill();
      c.fillStyle = "#fff"; c.beginPath(); c.arc(s * ex - 1.7 + (o.look || 0), ey - 2.4, expr === "shock" ? 1.2 : 2.2, 0, TAU); c.fill();
      if (expr !== "shock") { c.beginPath(); c.arc(s * ex + 1.7 + (o.look || 0), ey + 2.6, 1.0, 0, TAU); c.fill(); }
    });
    // brows
    c.strokeStyle = o.brow || "#3b2412"; c.lineWidth = 2.6; c.lineCap = "round";
    var by = ey - eh - 4.5;
    [-1, 1].forEach(function (s) {
      c.beginPath();
      if (expr === "grit") { c.moveTo(s * (ex + 6), by - 3); c.lineTo(s * (ex - 6), by + 3.5); }
      else if (expr === "sad") { c.moveTo(s * (ex + 6), by + 3); c.lineTo(s * (ex - 6), by - 2.5); }
      else if (expr === "shock") { c.moveTo(s * (ex + 5), by - 4); c.quadraticCurveTo(s * ex, by - 7, s * (ex - 5), by - 4); }
      else { c.moveTo(s * (ex + 5), by + 1); c.quadraticCurveTo(s * ex, by - 2, s * (ex - 5), by + 0.5); }
      c.stroke();
    });
    // blush and mouth
    c.fillStyle = "rgba(226,106,98,0.42)"; [-1, 1].forEach(function (s) { c.beginPath(); c.ellipse(s * 19, -52, 5, 3.2, 0, 0, TAU); c.fill(); });
    c.strokeStyle = "#5a2a1a"; c.lineWidth = 2; c.fillStyle = "#7a2a24";
    if (expr === "shock") { c.beginPath(); c.ellipse(0, -48.5, 4.2, 5.4, 0, 0, TAU); c.fill(); c.stroke(); }
    else if (expr === "grin") { c.beginPath(); c.moveTo(-8, -51); c.quadraticCurveTo(0, -41, 8, -51); c.quadraticCurveTo(0, -49.5, -8, -51); c.fill(); c.stroke(); }
    else if (expr === "sad") { c.beginPath(); c.moveTo(-5, -47); c.quadraticCurveTo(0, -52, 5, -47); c.stroke(); }
    else if (expr === "grit") { c.beginPath(); c.rect(-6, -52, 12, 5); c.fillStyle = "#fffaf0"; c.fill(); c.stroke(); c.beginPath(); c.moveTo(-2, -52); c.lineTo(-2, -47); c.moveTo(2, -52); c.lineTo(2, -47); c.lineWidth = 1; c.stroke(); }
    else { c.beginPath(); c.moveTo(-4.5, -49.5); c.quadraticCurveTo(0, -46.5, 4.5, -49.5); c.stroke(); }
  }

  // the head: a big vinyl sphere (radius 29) at (0,-66)
  function head(c, skin, expr, blink, o) {
    o = o || {};
    c.save(); c.translate(0, -66);
    c.translate(0, 66); // face() works in feet space
    blob(c, 0, -66, 29, 28, gloss(c, 0, -66, 29, skin));
    blob(c, -29.5, -64, 4.4, 6, skin); blob(c, 29.5, -64, 4.4, 6, skin); // ears
    face(c, expr, blink, skin, o);
    spec(c, -11, -83, 6.5, 3.4, -0.5, 0.55);
    c.restore();
  }

  // ---------------------------------------------------------------- Alexander
  // o: { t, walk (0 or phase), pose: 'stand'|'march'|'point'|'cheer'|'sword', expr, cloak (wind 0..1), sword: bool }
  function alexander(c, o) {
    o = o || {}; var t = o.t || 0, ph = o.walk || 0, moving = o.moving ? 1 : 0, bob = Math.sin(t * 5.2 + ph) * 1.5 * (moving ? 1.6 : 0.6);
    var skin = "#F2C9A0", cloak = PAL.red, expr = o.expr || "neutral", blink = (Math.sin(t * 1.7) > 0.985) ? 1 : 0, wind = o.cloak == null ? 0.4 : o.cloak;
    c.save(); c.translate(0, bob * 0.4);
    // cloak behind
    c.beginPath(); c.moveTo(-12, -42); c.quadraticCurveTo(-26 - wind * 22, -30 - Math.sin(t * 4) * 3, -32 - wind * 30, -6 + Math.sin(t * 5 + 1) * 3); c.quadraticCurveTo(-18, -12 + wind * 4, -6, -8); c.lineTo(8, -40); c.closePath();
    c.fillStyle = gloss(c, -10, -28, 30, cloak); c.fill(); c.strokeStyle = OUT; c.lineWidth = 1.4; c.stroke();
    // legs
    var sw = Math.sin(t * 7 + ph) * 6 * moving, lf = Math.max(0, Math.sin(t * 7 + ph)) * 4 * moving, lf2 = Math.max(0, -Math.sin(t * 7 + ph)) * 4 * moving;
    [[-7, sw, lf2], [7, -sw, lf]].forEach(function (L) { limb(c, L[0] + L[1] * 0.4, -16, L[0] + L[1], -5 - L[2], 8.5, skin); blob(c, L[0] + L[1], -3 - L[2], 8.2, 4.6, "#7a4a22"); });
    // tunic skirt strips (pteruges) and torso with cuirass
    c.fillStyle = "#E9D9B0"; rrect(c, -16, -44, 32, 30, 8); c.fill(); c.strokeStyle = OUT; c.lineWidth = 1.4; c.stroke();
    for (var i = 0; i < 6; i++) { var sx = -15 + i * 6; rrect(c, sx, -22, 5.2, 12, 2); c.fillStyle = i % 2 ? "#e6b84a" : "#d4a23c"; c.fill(); c.stroke(); }
    c.fillStyle = gloss(c, -4, -36, 20, "#E7B84B"); rrect(c, -15, -43, 30, 22, 8); c.fill(); c.stroke();
    c.strokeStyle = "rgba(120,80,20,0.7)"; c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, -42); c.lineTo(0, -23); c.moveTo(-9, -36); c.quadraticCurveTo(-6, -31, -9, -27); c.moveTo(9, -36); c.quadraticCurveTo(6, -31, 9, -27); c.stroke();
    c.fillStyle = PAL.red; c.fillRect(-15, -23, 30, 3.4); // belt
    spec(c, -8, -39, 3.6, 2, -0.6, 0.6);
    // arms: back arm (left of screen when facing right) rests or swings; front arm holds the sword
    var pose = o.pose || "stand", swing = Math.sin(t * 7 + ph) * 5 * moving;
    var bx = -15, fx = 15, sy = -37;
    // back arm
    var bax = bx - 3 - swing * 0.4, bay = sy + 14 + Math.abs(swing) * 0.2;
    if (pose === "cheer") { bax = bx - 8; bay = sy - 18 - Math.sin(t * 6) * 2; }
    limb(c, bx, sy, bax, bay, 8, skin); hand(c, bax, bay, 5.2, pose === "cheer" ? -1.4 : 1.6, skin, false);
    // front arm and sword
    var hx = fx + 6 + swing * 0.3, hy = sy + 11, swAng = -0.3;
    if (pose === "sword" || pose === "point") { hx = fx + 14; hy = sy - 12 - Math.sin(t * 8) * 1.5; swAng = 0.05; }
    if (pose === "cheer") { hx = fx + 11; hy = sy - 22 - Math.sin(t * 6 + 1) * 2; swAng = 0.15; }
    if (o.sword !== false) { // blade drawn before the fist so the fingers close over the grip
      c.save(); c.translate(hx, hy); c.rotate(swAng - 1.2);
      c.fillStyle = "#f3f1ec"; c.strokeStyle = OUT; c.lineWidth = 1.3; c.beginPath(); c.moveTo(0, -3.2); c.lineTo(36, -2.2); c.lineTo(42, 0); c.lineTo(36, 2.2); c.lineTo(0, 3.2); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = "rgba(255,255,255,0.9)"; c.lineWidth = 1.2; c.beginPath(); c.moveTo(4, -1); c.lineTo(34, -0.6); c.stroke();
      c.fillStyle = "#c28a2b"; rrect(c, -2.2, -8, 4.4, 16, 2); c.fill(); c.stroke(); blob(c, -6, 0, 3.4, 3.4, "#c28a2b");
      c.restore();
    }
    limb(c, fx, sy, hx, hy, 8, skin); hand(c, hx, hy, 5.6, swAng + 1.6, skin, true);
    // head, hair, helmet
    c.save(); c.translate(0, 0);
    var lean = (o.lean || 0); c.translate(lean, 0);
    blob(c, 0, -66, 29, 28, gloss(c, 0, -66, 29, skin));
    blob(c, -29.5, -64, 4.4, 6, skin); blob(c, 29.5, -64, 4.4, 6, skin);
    // curls under the helmet
    [[-26, -76], [-29, -66], [26, -76], [29, -66], [-22, -84], [22, -84]].forEach(function (q) { blob(c, q[0], q[1], 6.4, 6.4, "#9a6a2e", 1.1); });
    face(c, expr, blink, skin, { iris: "#3a2a14" });
    // helmet: bronze-gold dome, brim, cheek plates, red plume
    c.beginPath(); c.moveTo(-31, -76); c.quadraticCurveTo(-32, -104, 0, -106); c.quadraticCurveTo(32, -104, 31, -76); c.quadraticCurveTo(0, -84, -31, -76); c.closePath();
    c.fillStyle = gloss(c, -10, -98, 32, "#D4A23C"); c.fill(); c.strokeStyle = OUT; c.lineWidth = 1.5; c.stroke();
    c.fillStyle = "#b8862a"; rrect(c, -32, -80, 64, 7, 3.4); c.fill(); c.stroke();
    [-1, 1].forEach(function (s) { c.beginPath(); c.moveTo(s * 29, -76); c.lineTo(s * 32, -56); c.quadraticCurveTo(s * 25, -52, s * 22, -60); c.lineTo(s * 24, -76); c.closePath(); c.fillStyle = "#c9962f"; c.fill(); c.stroke(); });
    spec(c, -13, -97, 8, 3.6, -0.7, 0.75);
    var pw = Math.sin(t * 4.6) * 2.4 + wind * 5; // plume crest
    c.beginPath(); c.moveTo(-6, -104); c.bezierCurveTo(-12 - pw, -128, -36 - pw * 2, -126, -42 - pw * 2, -104 + 8); c.bezierCurveTo(-30 - pw, -106, -18, -100, -6, -98); c.closePath();
    c.fillStyle = gloss(c, -22, -118, 22, "#B3262E"); c.fill(); c.strokeStyle = OUT; c.stroke();
    c.strokeStyle = "rgba(255,225,200,0.6)"; c.lineWidth = 1.3; c.beginPath(); c.moveTo(-12, -108); c.quadraticCurveTo(-24 - pw, -120, -34 - pw, -108); c.stroke();
    c.restore();
    c.restore();
  }

  // ---------------------------------------------------------------- Darius
  // o: { t, expr, pose: 'stand'|'throne'|'flee', scepter }
  function darius(c, o) {
    o = o || {}; var t = o.t || 0, skin = "#EBBF93", expr = o.expr || "neutral", blink = (Math.sin(t * 1.3 + 2) > 0.985) ? 1 : 0, bob = Math.sin(t * 3.1) * 1.1;
    c.save(); c.translate(0, bob * 0.3);
    var robe = PAL.purple;
    // robe: long bell down to the feet
    c.beginPath(); c.moveTo(-16, -44); c.quadraticCurveTo(-26, -18, -24, -2); c.quadraticCurveTo(0, 4, 24, -2); c.quadraticCurveTo(26, -18, 16, -44); c.closePath();
    c.fillStyle = gloss(c, -6, -30, 34, robe); c.fill(); c.strokeStyle = OUT; c.lineWidth = 1.5; c.stroke();
    c.fillStyle = "#F2C46B"; c.fillRect(-23, -8, 46, 4.4); c.fillRect(-1.6, -44, 3.2, 38); // gold hem and front stripe
    for (var i = 0; i < 5; i++) blob(c, -18 + i * 9, -6, 2.4, 2.4, "#fff3c4", 0);
    blob(c, -9, -3, 7.5, 4.2, "#7a4a22"); blob(c, 9, -3, 7.5, 4.2, "#7a4a22");
    // sash and necklace
    c.fillStyle = "#F2C46B"; rrect(c, -16, -26, 32, 4.4, 2); c.fill();
    c.strokeStyle = "#F2C46B"; c.lineWidth = 3.4; c.beginPath(); c.arc(0, -42, 11, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
    blob(c, 0, -31, 3.6, 3.6, "#c8372d");
    spec(c, -9, -40, 3.4, 2, -0.6, 0.5);
    // arms with wide sleeves: one raised with a scepter (or both flung up when shocked)
    var pose = o.pose || "stand", flail = expr === "shock" ? Math.sin(t * 14) * 3 : 0;
    var sh = -37;
    [-1, 1].forEach(function (s) {
      var hx = s * 24, hy = -22, raise = (pose === "flee" || expr === "shock");
      if (raise) { hx = s * 26; hy = -58 + (s > 0 ? flail : -flail); }
      if (s > 0 && o.scepter !== false && !raise) { hx = 26; hy = -40; }
      c.beginPath(); c.moveTo(s * 14, sh - 4); c.quadraticCurveTo(s * 26, (sh + hy) / 2 - 8, hx, hy - 4); c.lineTo(hx + s * 2, hy + 8); c.quadraticCurveTo(s * 20, (sh + hy) / 2 + 12, s * 12, sh + 8); c.closePath();
      c.fillStyle = gloss(c, s * 16, sh, 22, robe); c.fill(); c.strokeStyle = OUT; c.lineWidth = 1.4; c.stroke();
      c.fillStyle = "#F2C46B"; c.beginPath(); c.moveTo(hx - 3, hy + 4); c.lineTo(hx + s * 5, hy + 7); c.lineTo(hx + s * 3, hy + 11); c.lineTo(hx - 4, hy + 8); c.closePath(); c.fill();
      if (s > 0 && o.scepter !== false && !raise) { // golden scepter in a closed fist
        c.save(); c.translate(hx, hy + 8); c.fillStyle = "#e7b84b"; c.strokeStyle = OUT; c.lineWidth = 1.3; rrect(c, -2.3, -34, 4.6, 52, 2); c.fill(); c.stroke(); blob(c, 0, -37, 6.4, 6.4, "#F2C46B"); spec(c, -2, -39, 2.4, 1.6, -0.6, 0.8); c.restore();
      }
      hand(c, hx + s * 1, hy + 9, 5.6, raise ? -Math.PI / 2 : (s > 0 ? 1.4 : 1.7), skin, s > 0 && o.scepter !== false && !raise);
    });
    // head, black curly beard, tall gold crown
    blob(c, 0, -66, 29, 28, gloss(c, 0, -66, 29, skin));
    blob(c, -29.5, -64, 4.4, 6, skin); blob(c, 29.5, -64, 4.4, 6, skin);
    face(c, expr, blink, skin, { brow: "#16100c", iris: "#241810" });
    var bc = "#1f1a1c";
    for (var k = 0; k < 11; k++) { var a = 0.1 * Math.PI + k * 0.08 * Math.PI, bx = Math.cos(a) * 26, by = -52 + Math.sin(a) * 17 + (k % 2 ? 1.5 : 0); blob(c, bx, by, 7.4, 7.4, bc, 1); }
    blob(c, 0, -41, 10, 7, bc, 1); blob(c, -9, -49, 6, 4, bc, 1); blob(c, 9, -49, 6, 4, bc, 1);
    // mouth is drawn over the beard so the expression reads
    c.save(); c.translate(0, 0); c.fillStyle = "#7a2a24"; c.strokeStyle = "#e8d8c0"; c.lineWidth = 1.2;
    if (expr === "shock") { c.beginPath(); c.ellipse(0, -46, 4, 5, 0, 0, TAU); c.fill(); } else { c.strokeStyle = "#e8d8c0"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-4, -47); c.quadraticCurveTo(0, expr === "sad" ? -50 : -44, 4, -47); c.stroke(); }
    c.restore();
    [[-27, -76], [27, -76], [-28, -62], [28, -62], [-23, -88], [23, -88]].forEach(function (q) { blob(c, q[0], q[1], 6.4, 6.4, bc, 1); });
    c.beginPath(); c.moveTo(-26, -82); c.lineTo(-23, -118); c.lineTo(-8, -112); c.lineTo(0, -124); c.lineTo(8, -112); c.lineTo(23, -118); c.lineTo(26, -82); c.quadraticCurveTo(0, -90, -26, -82); c.closePath();
    c.fillStyle = gloss(c, -8, -108, 38, "#F2C46B"); c.fill(); c.strokeStyle = OUT; c.lineWidth = 1.6; c.stroke();
    c.fillStyle = PAL.purple; rrect(c, -26, -90, 52, 8, 3); c.fill(); c.stroke();
    blob(c, 0, -104, 4.6, 4.6, "#c8372d"); blob(c, -14, -100, 3.2, 3.2, "#3a7bd5", 1); blob(c, 14, -100, 3.2, 3.2, "#3a7bd5", 1);
    spec(c, -13, -110, 5, 2.6, -0.8, 0.75);
    c.restore();
  }

  // ---------------------------------------------------------------- small figures (soldiers, Bessus, the royal family)
  // o: { side:'g'|'p', t, ph, spear:bool, shield:bool, expr, march, col }
  function soldier(c, o) {
    o = o || {}; var t = o.t || 0, ph = o.ph || 0, side = o.side || "g", mv = o.march ? 1 : 0, bob = Math.abs(Math.sin(t * 7 + ph)) * 2.2 * mv;
    var skin = o.skin || "#EBC194", tunic = side === "g" ? "#B3262E" : (o.col || "#D98B4B"), trim = side === "g" ? "#F2C46B" : "#5B2A86";
    c.save(); c.translate(0, -bob);
    var sw = Math.sin(t * 7 + ph) * 5 * mv;
    [-1, 1].forEach(function (s) { limb(c, s * 7 + s * sw * 0.3, -16, s * 7 + s * sw, -5, 8, skin); blob(c, s * 7 + s * sw, -3, 7.5, 4.2, "#6b4a22"); });
    var persian = side !== "g", archer = persian && o.spear !== false && Math.floor(ph * 10) % 3 === 0;
    if (persian) { c.fillStyle = gloss(c, -4, -20, 24, shade(tunic, -0.1)); rrect(c, -18, -30, 36, 27, 7); c.fill(); c.strokeStyle = OUT; c.lineWidth = 1.4; c.stroke(); c.fillStyle = trim; c.fillRect(-18, -9, 36, 3.4); }
    c.fillStyle = gloss(c, -4, -32, 22, tunic); rrect(c, -15, -44, 30, 30, 8); c.fill(); c.strokeStyle = OUT; c.lineWidth = 1.4; c.stroke();
    c.fillStyle = trim; c.fillRect(-15, -26, 30, 3.6); spec(c, -8, -39, 3.4, 2, -0.6, 0.5);
    if (archer) { c.strokeStyle = "#5a3a1a"; c.lineWidth = 3.6; c.beginPath(); c.arc(24, -34, 30, -1.25, 1.25); c.stroke(); c.strokeStyle = "#efe6cf"; c.lineWidth = 1.2; c.beginPath(); c.moveTo(24 + 30 * Math.cos(-1.25), -34 + 30 * Math.sin(-1.25)); c.lineTo(24 + 30 * Math.cos(1.25), -34 + 30 * Math.sin(1.25)); c.stroke(); }
    else if (o.spear !== false) { c.strokeStyle = "#7a4a22"; c.lineWidth = 3; c.beginPath(); c.moveTo(19, 0); c.lineTo(19, -118); c.stroke(); c.fillStyle = "#f3f1ec"; c.beginPath(); c.moveTo(19, -132); c.lineTo(15.5, -116); c.lineTo(22.5, -116); c.closePath(); c.fill(); c.strokeStyle = OUT; c.lineWidth = 1.1; c.stroke(); }
    limb(c, 14, -37, 19, -30, 8, skin); hand(c, 19.5, -30, 5.2, -1.4, skin, true);
    if (o.shield !== false) {
      c.save(); c.translate(-15, -29); blob(c, 0, 0, 15, 18, side === "g" ? gloss(c, -3, -5, 18, "#b3262e") : gloss(c, -3, -5, 18, "#d8b26a"), 1.6);
      if (side === "g") { c.strokeStyle = "#F2C46B"; c.lineWidth = 2.4; c.beginPath(); for (var i = 0; i < 8; i++) { var a = i * TAU / 8; c.moveTo(Math.cos(a) * 3, Math.sin(a) * 3); c.lineTo(Math.cos(a) * 12, Math.sin(a) * 14); } c.stroke(); blob(c, 0, 0, 3.2, 3.2, "#F2C46B", 0); }
      else { c.strokeStyle = "rgba(120,80,30,0.7)"; c.lineWidth = 1.6; c.beginPath(); for (var j = -2; j <= 2; j++) { c.moveTo(-12, j * 6); c.lineTo(12, j * 6); } c.stroke(); }
      spec(c, -7, -10, 3.4, 1.8, -0.7, 0.55); c.restore();
      limb(c, -14, -37, -17, -30, 8, skin);
    }
    blob(c, 0, -66, 29, 28, gloss(c, 0, -66, 29, skin));
    blob(c, -29.5, -64, 4.4, 6, skin); blob(c, 29.5, -64, 4.4, 6, skin);
    if (persian) { c.beginPath(); c.moveTo(-21, -52); c.quadraticCurveTo(-22, -34, 0, -34); c.quadraticCurveTo(22, -34, 21, -52); c.quadraticCurveTo(0, -46, -21, -52); c.closePath(); c.fillStyle = "#2b1d14"; c.fill(); c.strokeStyle = OUT; c.lineWidth = 1.2; c.stroke(); }
    face(c, o.expr || "neutral", (Math.sin(t * 1.5 + ph * 3) > 0.985) ? 1 : 0, skin);
    if (side === "g") { // bronze helmet with a red crest
      c.beginPath(); c.moveTo(-30, -76); c.quadraticCurveTo(-31, -103, 0, -105); c.quadraticCurveTo(31, -103, 30, -76); c.quadraticCurveTo(0, -84, -30, -76); c.closePath();
      c.fillStyle = gloss(c, -10, -96, 32, "#C28A2B"); c.fill(); c.strokeStyle = OUT; c.lineWidth = 1.5; c.stroke();
      c.fillStyle = "#a8741f"; rrect(c, -31, -80, 62, 6, 3); c.fill(); c.stroke(); spec(c, -12, -96, 7, 3, -0.7, 0.7);
      c.beginPath(); c.moveTo(-5, -104); c.quadraticCurveTo(0, -122, 22, -112); c.quadraticCurveTo(8, -108, 5, -102); c.closePath(); c.fillStyle = "#B3262E"; c.fill(); c.stroke();
    } else { // soft Persian cap with a dark band
      c.beginPath(); c.moveTo(-29, -78); c.quadraticCurveTo(-31, -114, -2, -116); c.quadraticCurveTo(18, -116, 28, -80); c.quadraticCurveTo(0, -86, -29, -78); c.closePath();
      c.fillStyle = gloss(c, -8, -98, 32, "#d8c9a4"); c.fill(); c.strokeStyle = OUT; c.lineWidth = 1.5; c.stroke();
      c.fillStyle = "#5B2A86"; rrect(c, -29, -84, 58, 7, 3); c.fill(); c.stroke(); spec(c, -11, -100, 6, 2.8, -0.7, 0.6);
    }
    c.restore();
  }
  // Bessus: dark robes, a sly grin, a javelin (the toy villain); also usable as a Persian noble
  function noble(c, o) {
    o = o || {}; soldier(c, { side: "p", t: o.t, ph: o.ph, spear: false, shield: false, expr: o.expr || "grit", col: o.col || "#3b2a52", march: o.march });
  }
  // the royal family: a mother, a wife and two small children, drawn simply and gently
  function family(c, o) {
    o = o || {}; var t = o.t || 0;
    [[-46, 1.0, "#7a3b6e", "#e9d6b8"], [-12, 0.92, "#b34a5a", "#f2c46b"], [22, 0.66, "#d9a441", "#fff3c4"], [48, 0.58, "#6e8fb3", "#fff3c4"]].forEach(function (m, i) {
      c.save(); c.translate(m[0], 0); c.scale(m[1], m[1]);
      var skin = "#EBC194", bob = Math.sin(t * 4 + i) * 1.4;
      c.translate(0, -bob);
      c.beginPath(); c.moveTo(-14, -44); c.quadraticCurveTo(-24, -14, -21, -2); c.quadraticCurveTo(0, 3, 21, -2); c.quadraticCurveTo(24, -14, 14, -44); c.closePath();
      c.fillStyle = gloss(c, -5, -30, 30, m[2]); c.fill(); c.strokeStyle = OUT; c.lineWidth = 1.5; c.stroke(); c.fillStyle = m[3]; c.fillRect(-21, -8, 42, 4);
      limb(c, -13, -38, -20, -24, 7, skin); hand(c, -20, -23, 4.6, 1.8, skin); limb(c, 13, -38, 18, -26, 7, skin); hand(c, 18, -25, 4.6, 1.4, skin);
      blob(c, 0, -66, 29, 28, gloss(c, 0, -66, 29, skin)); blob(c, -29.5, -64, 4.4, 6, skin); blob(c, 29.5, -64, 4.4, 6, skin);
      face(c, "sad", 0, skin);
      c.beginPath(); c.moveTo(-31, -66); c.quadraticCurveTo(-33, -100, 0, -99); c.quadraticCurveTo(33, -100, 31, -66); c.quadraticCurveTo(26, -84, 0, -86); c.quadraticCurveTo(-26, -84, -31, -66); c.closePath();
      c.fillStyle = i < 2 ? m[2] : "#2b1d14"; c.fill(); c.strokeStyle = OUT; c.stroke();
      if (i < 2) { c.fillStyle = "#F2C46B"; rrect(c, -22, -92, 44, 5, 2); c.fill(); }
      c.restore();
    });
  }

  // ---------------------------------------------------------------- horses, chariots, ships
  // horse facing right, feet at y=0, body about 90 units long. o: { t, gait (0..1), col, star, rider: fn(c) drawn on its back }
  function horse(c, o) {
    o = o || {}; var t = o.t || 0, col = o.col || "#3a2417", gait = o.gait == null ? 1 : o.gait, ph = o.ph || 0;
    var bob = Math.sin(t * 9 + ph) * 3 * gait;
    c.save(); c.translate(0, -bob);
    var legs = [[-24, 0.0], [-12, 0.5], [14, 0.25], [26, 0.75]];
    legs.forEach(function (L, i) { var a = Math.sin(t * 9 + ph + L[1] * TAU) * 0.7 * gait, lift = Math.max(0, Math.cos(t * 9 + ph + L[1] * TAU)) * 6 * gait;
      c.save(); c.translate(L[0], -28); c.rotate(a * 0.45); limb(c, 0, 0, 0, 24 - lift, 8, shade(col, i < 2 ? -0.18 : -0.1)); blob(c, 0, 26 - lift, 5.6, 3.6, "#1e1410"); c.restore(); });
    // tail
    c.beginPath(); c.moveTo(-34, -52); c.quadraticCurveTo(-52 - Math.sin(t * 6 + ph) * 3 * gait, -46, -54, -22 + Math.sin(t * 5 + ph) * 3); c.quadraticCurveTo(-42, -34, -34, -42); c.closePath(); c.fillStyle = shade(col, -0.25); c.fill(); c.strokeStyle = OUT; c.lineWidth = 1.4; c.stroke();
    if (o.rider) { c.save(); c.translate(1, -58); c.scale(0.62, 0.62); o.rider(c); c.restore(); }
    // body, neck, head
    blob(c, 0, -46, 38, 21, gloss(c, -8, -56, 42, col));
    c.beginPath(); c.moveTo(22, -56); c.quadraticCurveTo(34, -86, 40, -90); c.lineTo(52, -76); c.quadraticCurveTo(40, -62, 34, -36); c.closePath(); c.fillStyle = gloss(c, 28, -70, 30, col); c.fill(); c.strokeStyle = OUT; c.lineWidth = 1.4; c.stroke();
    blob(c, 48, -86, 21, 17, gloss(c, 44, -92, 24, col)); // big chibi head
    blob(c, 63, -78, 9, 7.4, shade(col, 0.16), 1.2); blob(c, 66, -78, 1.8, 2.2, "#1e1410", 0);
    c.fillStyle = "#fffaf0"; c.beginPath(); c.ellipse(50, -90, 6.4, 7.6, 0, 0, TAU); c.fill(); c.strokeStyle = OUT; c.lineWidth = 1; c.stroke();
    c.fillStyle = "#241810"; c.beginPath(); c.ellipse(51.5, -89.5, 4, 5.4, 0, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(50.4, -92, 1.8, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(40, -100); c.lineTo(36, -114); c.lineTo(46, -104); c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = OUT; c.stroke(); // ear
    if (o.star) { c.fillStyle = "#fff4e0"; c.beginPath(); c.ellipse(57, -97, 3.4, 5.2, 0.6, 0, TAU); c.fill(); }
    c.fillStyle = "#1a1210"; c.beginPath(); c.moveTo(38, -94); c.quadraticCurveTo(28, -80, 22, -58); c.lineTo(28, -56); c.quadraticCurveTo(34, -76, 42, -90); c.closePath(); c.fill(); // mane
    spec(c, -10, -58, 9, 3.4, -0.2, 0.4);
    // saddle cloth
    c.fillStyle = o.cloth || "#B3262E"; rrect(c, -14, -66, 28, 18, 5); c.fill(); c.strokeStyle = OUT; c.lineWidth = 1.2; c.stroke(); c.fillStyle = "#F2C46B"; c.fillRect(-14, -52, 28, 3);
    c.restore();
  }

  // scythed chariot facing right: o { t, speed, col, horses: n, driver: fn }
  function chariot(c, o) {
    o = o || {}; var t = o.t || 0, spd = o.speed == null ? 1 : o.speed, col = o.col || "#8a5a2b", ph = o.ph || 0;
    var rot = t * 9 * spd;
    c.save();
    // two white horses pulling
    c.save(); c.translate(84, 0); c.scale(0.74, 0.74); horse(c, { t: t, gait: spd, col: "#f1e9d8", ph: ph, cloth: "#5B2A86" }); c.restore();
    c.save(); c.translate(68, 4); c.scale(0.7, 0.7); horse(c, { t: t, gait: spd, col: "#e4d9c2", ph: ph + 1.4, cloth: "#D98B4B" }); c.restore();
    // pole
    c.strokeStyle = "#7a4a22"; c.lineWidth = 4; c.beginPath(); c.moveTo(6, -26); c.lineTo(70, -34); c.stroke();
    // car
    c.beginPath(); c.moveTo(-26, -58); c.lineTo(20, -58); c.lineTo(24, -30); c.lineTo(-22, -22); c.closePath(); c.fillStyle = gloss(c, -6, -48, 36, o.gold ? "#E7B84B" : col); c.fill(); c.strokeStyle = OUT; c.lineWidth = 1.6; c.stroke();
    c.fillStyle = "#F2C46B"; c.fillRect(-26, -58, 46, 5); spec(c, -12, -52, 8, 2.6, -0.1, 0.5);
    if (o.driver) { c.save(); c.translate(-2, -50); c.scale(0.72, 0.72); o.driver(c); c.restore(); }
    // wheel with spokes, and the scythe blade at the hub
    c.save(); c.translate(-2, -14); c.rotate(rot);
    c.strokeStyle = OUT; c.lineWidth = 7; c.beginPath(); c.arc(0, 0, 16, 0, TAU); c.stroke(); c.strokeStyle = "#a9753a"; c.lineWidth = 4.6; c.stroke();
    c.strokeStyle = "#7a4a22"; c.lineWidth = 2.6; c.beginPath(); for (var i = 0; i < 6; i++) { var a = i * TAU / 6; c.moveTo(0, 0); c.lineTo(Math.cos(a) * 15, Math.sin(a) * 15); } c.stroke();
    blob(c, 0, 0, 4, 4, "#d6a43a"); c.restore();
    c.save(); c.translate(-2, -14); // blade: a curved steel scythe below the hub, pointing out and down
    c.beginPath(); c.moveTo(-3, 3); c.quadraticCurveTo(-6, 22, -32, 24); c.quadraticCurveTo(-12, 16, -9, 1); c.closePath(); c.fillStyle = "#e8edf0"; c.fill(); c.strokeStyle = OUT; c.lineWidth = 1.2; c.stroke();
    c.strokeStyle = "rgba(255,255,255,0.85)"; c.lineWidth = 1; c.beginPath(); c.moveTo(-8, 5); c.quadraticCurveTo(-10, 16, -24, 21); c.stroke(); c.restore();
    c.restore();
  }

  // trireme, facing right, about 150 units long. o { t, oars }
  function ship(c, o) {
    o = o || {}; var t = o.t || 0, ph = o.ph || 0, rowing = o.rowing == null ? 1 : o.rowing, bob = Math.sin(t * 2.4 + ph) * 2.4;
    c.save(); c.translate(0, bob);
    for (var i = 0; i < 7; i++) { var x = -48 + i * 15, a = Math.sin(t * 5 + i * 0.1 + ph) * 0.35 * rowing; c.save(); c.translate(x, -10); c.rotate(0.9 + a); c.strokeStyle = "#7a4a22"; c.lineWidth = 3; c.lineCap = "round"; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 30); c.stroke(); c.fillStyle = "#a9753a"; c.fillRect(-3, 24, 6, 10); c.restore(); }
    c.beginPath(); c.moveTo(-76, -34); c.quadraticCurveTo(-70, -6, -42, 0); c.lineTo(48, 0); c.quadraticCurveTo(76, -2, 86, -28); c.lineTo(100, -30); c.lineTo(92, -18); c.quadraticCurveTo(78, 6, 44, 8); c.lineTo(-44, 8); c.quadraticCurveTo(-74, 6, -80, -34); c.closePath();
    c.fillStyle = gloss(c, -10, -12, 90, "#9a5f2a"); c.fill(); c.strokeStyle = OUT; c.lineWidth = 1.8; c.stroke();
    c.fillStyle = "#F2C46B"; c.fillRect(-60, -18, 120, 3.4);
    blob(c, 70, -16, 6, 6, "#fffaf0"); blob(c, 71, -16, 2.6, 2.6, "#241810", 0);
    c.strokeStyle = "#7a4a22"; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -18); c.lineTo(0, -96); c.stroke();
    c.beginPath(); c.moveTo(2, -92); c.quadraticCurveTo(34, -72, 30, -30); c.lineTo(2, -28); c.closePath(); c.fillStyle = o.sail || "#efe2c2"; c.fill(); c.strokeStyle = OUT; c.lineWidth = 1.4; c.stroke();
    c.fillStyle = PAL.red; c.fillRect(8, -66, 18, 14);
    c.restore();
  }

  // ---------------------------------------------------------------- buildings and props
  function house(c, x, y, w, h, wall, roof) { // a small 3/4 toy house, base centred at x,y
    c.fillStyle = shade(wall, -0.12); rrect(c, x - w / 2 + w * 0.5, y - h, w * 0.5, h, 2); c.fill(); c.strokeStyle = OUT; c.lineWidth = 1.2; c.stroke();
    c.fillStyle = wall; rrect(c, x - w / 2, y - h, w * 0.5, h, 2); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(x - w / 2 - 3, y - h); c.lineTo(x, y - h - w * 0.42); c.lineTo(x + w / 2 + 3, y - h); c.closePath(); c.fillStyle = roof; c.fill(); c.stroke();
    c.fillStyle = "#4a3520"; rrect(c, x - w * 0.34, y - h * 0.55, w * 0.18, h * 0.55, 2); c.fill();
  }
  function column(c, x, y, h, w, t) { // fluted cream column with capital
    var gr = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); gr.addColorStop(0, "#f8f0dc"); gr.addColorStop(0.5, "#efe2c0"); gr.addColorStop(1, "#c9b88c");
    c.fillStyle = gr; c.fillRect(x - w / 2, y - h, w, h); c.strokeStyle = OUT; c.lineWidth = 1.3; c.strokeRect(x - w / 2, y - h, w, h);
    c.strokeStyle = "rgba(120,98,60,0.5)"; c.lineWidth = 1; c.beginPath(); for (var i = 1; i < 4; i++) { c.moveTo(x - w / 2 + w * i / 4, y - h); c.lineTo(x - w / 2 + w * i / 4, y); } c.stroke();
    c.fillStyle = "#e7d5a6"; rrect(c, x - w * 0.75, y - h - 7, w * 1.5, 8, 2); c.fill(); c.stroke(); rrect(c, x - w * 0.7, y - 5, w * 1.4, 6, 2); c.fill(); c.stroke();
  }
  function flame(c, x, y, s, t, seed) { // teardrop flames, a pure function of t
    var r = rng(seed || 1);
    for (var i = 0; i < 4; i++) {
      var k = 1 - i * 0.22, w = s * k * (0.9 + Math.sin(t * 9 + i * 1.7 + r() * 6) * 0.14), h = s * k * 1.7 * (0.9 + Math.sin(t * 7.5 + i * 2.3 + r() * 6) * 0.16), sway = Math.sin(t * 6 + i + r() * 5) * s * 0.18;
      c.beginPath(); c.moveTo(x - w, y); c.bezierCurveTo(x - w * 1.1, y - h * 0.45, x + sway - w * 0.3, y - h * 0.7, x + sway, y - h); c.bezierCurveTo(x + sway + w * 0.3, y - h * 0.7, x + w * 1.1, y - h * 0.45, x + w, y); c.closePath();
      c.fillStyle = ["#c8372d", "#e8662c", "#f6a73a", "#ffe08a"][i]; c.fill();
    }
  }
  function smoke(c, x, y, t, n, seed, s) { var r = rng(seed || 3); for (var i = 0; i < n; i++) { var p = ((t * 0.35 + i / n) % 1), a = (1 - p) * 0.5; c.fillStyle = "rgba(70,58,50," + a + ")"; c.beginPath(); c.arc(x + (r() - 0.5) * 30 * s + Math.sin(p * 4 + i) * 12 * s, y - p * 150 * s, (10 + p * 24) * s, 0, TAU); c.fill(); } }
  function tent(c, x, y, w, h, col, t) { // royal tent with a banner
    c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x, y - h); c.lineTo(x + w / 2, y); c.closePath(); c.fillStyle = gloss(c, x - w * 0.2, y - h * 0.6, w * 0.8, col); c.fill(); c.strokeStyle = OUT; c.lineWidth = 1.6; c.stroke();
    c.beginPath(); c.moveTo(x - w * 0.14, y); c.lineTo(x, y - h * 0.55); c.lineTo(x + w * 0.14, y); c.closePath(); c.fillStyle = "#2b1d14"; c.fill();
    c.strokeStyle = "#F2C46B"; c.lineWidth = 3; c.beginPath(); c.moveTo(x - w * 0.46, y - h * 0.1); c.lineTo(x - w * 0.02, y - h * 0.96); c.moveTo(x + w * 0.46, y - h * 0.1); c.lineTo(x + w * 0.02, y - h * 0.96); c.stroke();
    c.strokeStyle = "#7a4a22"; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x, y - h); c.lineTo(x, y - h - 30); c.stroke();
    var fl = Math.sin(t * 5) * 4; c.beginPath(); c.moveTo(x, y - h - 30); c.lineTo(x + 26, y - h - 24 + fl); c.lineTo(x, y - h - 14); c.closePath(); c.fillStyle = "#F2C46B"; c.fill(); c.stroke();
  }
  function bush(c, x, y, s) { [[-8, 0, 9], [0, -4, 11], [9, 0, 8]].forEach(function (q) { blob(c, x + q[0] * s, y + q[1] * s, q[2] * s, q[2] * s * 0.8, "#8c9a52", 1.2); }); blob(c, x - 3 * s, y - 6 * s, 3 * s, 2 * s, "rgba(255,255,255,0.35)", 0); }
  function palm(c, x, y, s, t) { c.strokeStyle = "#6b4a2a"; c.lineWidth = 4 * s; c.lineCap = "round"; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 4 * s, y - 20 * s, x + 2 * s, y - 38 * s); c.stroke(); for (var i = 0; i < 6; i++) { var a = -Math.PI / 2 + (i - 2.5) * 0.55 + Math.sin(t * 2 + i) * 0.04; c.strokeStyle = OUT; c.lineWidth = 6 * s; c.beginPath(); c.moveTo(x + 2 * s, y - 38 * s); c.quadraticCurveTo(x + 2 * s + Math.cos(a) * 14 * s, y - 38 * s + Math.sin(a) * 14 * s - 6 * s, x + 2 * s + Math.cos(a) * 26 * s, y - 38 * s + Math.sin(a) * 22 * s + 8 * s); c.stroke(); c.strokeStyle = "#5f8a3a"; c.lineWidth = 4 * s; c.stroke(); } }
  // the "!" that pops over a startled head
  function bang(c, x, y, s, k) { c.save(); c.translate(x, y); c.scale(s * (0.6 + 0.4 * PW.outBack(k)), s * (0.6 + 0.4 * PW.outBack(k))); c.rotate(Math.sin(k * 30) * 0.12); c.fillStyle = PAL.red; c.strokeStyle = "#fff4e0"; c.lineWidth = 4; c.lineJoin = "round"; c.beginPath(); c.moveTo(-8, -34); c.lineTo(8, -34); c.lineTo(5, -10); c.lineTo(-5, -10); c.closePath(); c.stroke(); c.fill(); c.beginPath(); c.arc(0, -1, 5.4, 0, TAU); c.stroke(); c.fill(); c.restore(); }
  // crossed swords with a spark flash
  function swords(c, x, y, s, k) { c.save(); c.translate(x, y); var sc = 0.5 + 0.5 * PW.outBack(k); c.scale(s * sc, s * sc);
    [-1, 1].forEach(function (d) { c.save(); c.rotate(d * (0.2 + 0.6 * PW.out4(k))); c.fillStyle = "#f3f1ec"; c.strokeStyle = OUT; c.lineWidth = 3; c.beginPath(); c.moveTo(-6, -4); c.lineTo(-6, -62); c.lineTo(0, -72); c.lineTo(6, -62); c.lineTo(6, -4); c.closePath(); c.fill(); c.stroke(); c.fillStyle = "#c28a2b"; rrect(c, -18, -4, 36, 8, 4); c.fill(); c.stroke(); rrect(c, -4, 2, 8, 18, 3); c.fill(); c.stroke(); c.restore(); });
    var f = Math.max(0, 1 - k * 2.4); if (f > 0) { c.globalAlpha = f; c.fillStyle = "#fff6c8"; c.beginPath(); for (var i = 0; i < 16; i++) { var a = i * TAU / 16, r = (i % 2 ? 18 : 46) * (0.5 + k * 2); c.lineTo(Math.cos(a) * r, -30 + Math.sin(a) * r); } c.closePath(); c.fill(); c.globalAlpha = 1; }
    c.restore(); }

  g.PWA = { shade: shade, gloss: gloss, shadow: shadow, blob: blob, rrect: rrect, spec: spec, hand: hand, limb: limb, alexander: alexander, darius: darius, soldier: soldier, noble: noble, family: family, horse: horse, chariot: chariot, ship: ship, house: house, column: column, flame: flame, smoke: smoke, tent: tent, bush: bush, palm: palm, bang: bang, swords: swords, OUT: OUT };
})(window);
