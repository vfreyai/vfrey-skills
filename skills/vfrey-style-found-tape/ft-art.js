// Found Tape: the drawn world (sky, field, farmhouse, tree, pole, lantern, figure). Logical space 720 x 1280, context already scaled by K.
// Moss infrared palette; the only colour is the lamp. Everything is a pure function of (t, state).
(function (g) {
  "use strict";
  var F = g.FT, P = F.PAL, TAU = F.TAU, clamp = F.clamp, smooth = F.smooth, rng = F.rng, hash = F.hash;
  var A = {};

  function glow(c, x, y, r, a, core) { // additive lamp glow: warm yellow, near-white core
    c.save(); c.globalCompositeOperation = "lighter";
    var gr = c.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, "rgba(255,248,216," + (a * (core == null ? 0.9 : core)) + ")"); gr.addColorStop(0.18, "rgba(242,231,160," + (a * 0.6) + ")"); gr.addColorStop(0.55, "rgba(201,169,74," + (a * 0.18) + ")"); gr.addColorStop(1, "rgba(201,169,74,0)");
    c.fillStyle = gr; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
  }
  A.glow = glow;
  function lin(c, x0, y0, x1, y1, stops) { var gr = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(function (s) { gr.addColorStop(s[0], s[1]); }); return gr; }
  A.lin = lin;
  function poly(c, pts, fill, stroke, lw) { c.beginPath(); pts.forEach(function (p, i) { i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 1; c.stroke(); } }
  A.poly = poly;

  // ---------------------------------------------------------------- sky
  var STARS = (function () { var r = rng(11), a = []; for (var i = 0; i < 70; i++) a.push([r() * 720, r() * 470, 0.6 + r() * 1.4, r()]); return a; })();
  A.HS = 1.45;
  A.sky = function (c, t, cam) {
    var hz = 575;
    c.fillStyle = lin(c, 0, -400, 0, hz, [[0, P.skyTop], [0.55, P.skyMid], [1, P.skyLow]]); c.fillRect(-1200, -400, 3120, hz + 400);
    STARS.forEach(function (s) { var tw = 0.5 + 0.5 * Math.sin(t * 2.2 + s[3] * 30); c.fillStyle = "rgba(205,214,196," + (0.25 + 0.4 * tw * (s[3] > 0.4 ? 1 : 0.5)) + ")"; c.fillRect(s[0] - 300 + 300, s[1] - 60, s[2], s[2]); });
    // moon with a soft halo
    var mx = 548, my = 238, h = c.createRadialGradient(mx, my, 20, mx, my, 250); h.addColorStop(0, "rgba(214,224,200,0.42)"); h.addColorStop(1, "rgba(214,224,200,0)"); c.fillStyle = h; c.fillRect(mx - 250, my - 250, 500, 500);
    c.fillStyle = "#D9E2CC"; c.beginPath(); c.arc(mx, my, 44, 0, TAU); c.fill();
    c.fillStyle = "rgba(120,134,112,0.35)"; [[-14, -10, 11], [12, 8, 15], [-6, 20, 7], [20, -16, 6]].forEach(function (k) { c.beginPath(); c.arc(mx + k[0], my + k[1], k[2], 0, TAU); c.fill(); });
    A.clouds(c, t, 31);
  };
  A.clouds = function (c, t, seed) { // soft streaks drifting right, two layers
    var r = rng(seed);
    for (var L = 0; L < 2; L++) {
      for (var i = 0; i < 7; i++) {
        var w = 220 + r() * 260, hh = 22 + r() * 26, x0 = r() * 1100, y = 90 + L * 130 + r() * 150, sp = (L ? 5 : 9) + r() * 3;
        var x = ((x0 + t * sp) % 1300) - 300;
        var gr = c.createRadialGradient(x, y, 4, x, y, w * 0.55); gr.addColorStop(0, "rgba(139,152,127," + (L ? 0.22 : 0.3) + ")"); gr.addColorStop(1, "rgba(139,152,127,0)");
        c.save(); c.translate(x, y); c.scale(1, hh / (w * 0.55)); c.translate(-x, -y); c.fillStyle = gr; c.fillRect(x - w, y - w, w * 2, w * 2); c.restore();
      }
    }
  };

  // ---------------------------------------------------------------- far land: treeline, fields, haze
  A.farland = function (c, t) {
    var hz = 575, r = rng(5);
    c.fillStyle = P.far; c.beginPath(); c.moveTo(-1200, hz); for (var x = -1200; x <= 1900; x += 9) { var hgt = 20 + 16 * Math.sin(x * 0.011) + 11 * Math.sin(x * 0.037 + 2) + r() * 9; if (x > 150 && x < 560) hgt *= 0.55; c.lineTo(x, hz - hgt); } c.lineTo(1900, hz + 4); c.lineTo(-1200, hz + 4); c.closePath(); c.fill();
    // far pines, small, with a lighter rim on the moon side
    var r2 = rng(9);
    for (var i = 0; i < 38; i++) { var px = -300 + r2() * 1400, ph = 26 + r2() * 30; if (px > 200 && px < 520) continue; c.fillStyle = "#1C231D"; poly(c, [[px - ph * 0.2, hz + 2], [px, hz - ph], [px + ph * 0.2, hz + 2]]); c.fillStyle = "#1C231D"; c.fill(); }
    // ground haze line
    c.fillStyle = lin(c, 0, hz - 6, 0, hz + 40, [[0, "rgba(108,122,107,0.5)"], [1, "rgba(108,122,107,0)"]]); c.fillRect(-1200, hz - 6, 3120, 46);
  };
  A.field = function (c, t) {
    var hz = 575;
    c.fillStyle = lin(c, 0, hz, 0, 1500, [[0, "#39443A"], [0.35, P.ground], [1, P.groundDeep]]); c.fillRect(-1200, hz, 3120, 1100);
    // furrows converge to the vanishing point
    c.save(); c.lineWidth = 1.4; var r = rng(3);
    for (var i = -26; i <= 26; i++) { var xb = 360 + i * 120; c.strokeStyle = "rgba(10,14,11," + (0.2 + 0.1 * r()) + ")"; c.beginPath(); c.moveTo(360 + i * 6, hz + 2); c.lineTo(xb + i * 20, 1500); c.stroke(); c.strokeStyle = "rgba(112,126,104,0.13)"; c.beginPath(); c.moveTo(360 + i * 6 + 3, hz + 2); c.lineTo(xb + i * 20 + 8, 1500); c.stroke(); }
    c.restore();
  };
  A.road = function (c) {
    c.fillStyle = lin(c, 0, 640, 0, 1400, [[0, "#4A5648"], [1, "#2B332B"]]);
    poly(c, [[352, 642], [372, 642], [660, 1400], [60, 1400]], c.fillStyle);
    c.strokeStyle = "rgba(16,20,16,0.45)"; c.lineWidth = 3; c.beginPath(); c.moveTo(352, 642); c.lineTo(60, 1400); c.moveTo(372, 642); c.lineTo(660, 1400); c.stroke();
    // wheel ruts and gravel
    c.strokeStyle = "rgba(14,18,14,0.5)"; c.lineWidth = 5; c.beginPath(); c.moveTo(358, 646); c.lineTo(205, 1400); c.moveTo(366, 646); c.lineTo(515, 1400); c.stroke();
    var r = rng(21); c.fillStyle = "rgba(170,182,160,0.22)"; for (var i = 0; i < 90; i++) { var k = Math.pow(r(), 1.7), y = 648 + k * 740, w = 20 + (y - 640) * 0.42, x = 362 + (r() - 0.5) * w; c.fillRect(x, y, 1.5 + k * 4, 1 + k * 2); }
  };
  A.fence = function (c) { // posts and two wires, left of the road, receding
    c.save(); var posts = [];
    for (var i = 0; i < 9; i++) { var s = Math.pow(i / 8, 1.45); posts.push({ x: 330 - 480 * s, y: 652 + 520 * s, h: 30 + 190 * s, w: 3 + 9 * s }); }
    posts.forEach(function (p, i) {
      c.fillStyle = "#171C17"; c.fillRect(p.x - p.w / 2, p.y - p.h, p.w, p.h); c.fillStyle = "rgba(180,194,168,0.3)"; c.fillRect(p.x - p.w / 2, p.y - p.h, Math.max(1, p.w * 0.25), p.h);
      if (i > 0) { var q = posts[i - 1]; [0.78, 0.45].forEach(function (f) { c.strokeStyle = "rgba(14,18,14,0.9)"; c.lineWidth = 1 + p.w * 0.12; c.beginPath(); c.moveTo(q.x, q.y - q.h * f); c.quadraticCurveTo((q.x + p.x) / 2, (q.y - q.h * f + p.y - p.h * f) / 2 + 5 + p.w, p.x, p.y - p.h * f); c.stroke(); }); }
    });
    c.restore();
  };

  // ---------------------------------------------------------------- grass: seeded blades with a very light sway
  var BL = [];
  (function () { var r = rng(77); for (var i = 0; i < 1500; i++) { var y = 600 + Math.pow(r(), 1.6) * 700; BL.push({ x: -200 + r() * 1120, y: y, h: 5 + (y - 580) * 0.06 * (0.6 + r() * 0.8), sw: r() * 6.28, k: r(), ln: (r() - 0.5) * 2.2 }); } BL.sort(function (a, b) { return a.y - b.y; }); })();
  A.grass = function (c, t, y0, y1, dens, tone) {
    c.save(); c.lineCap = "round";
    for (var i = 0; i < BL.length; i++) { var b = BL[i]; if (b.y < y0 || b.y > y1 || b.k > dens) continue; var sw = Math.sin(t * 1.3 + b.sw) * (0.6 + b.h * 0.05), lw = 0.9 + (b.y - 580) * 0.0055;
      c.strokeStyle = b.k < 0.3 ? "rgba(112,128,104,0.22)" : (b.k < 0.65 ? "rgba(58,70,56,0.95)" : "rgba(14,19,15,0.95)"); if (tone) c.strokeStyle = tone(b);
      c.lineWidth = lw; c.beginPath(); c.moveTo(b.x, b.y); c.quadraticCurveTo(b.x + sw * 0.4 + b.ln * b.h * 0.25, b.y - b.h * 0.6, b.x + sw + b.ln * b.h * 0.8, b.y - b.h * 0.75); c.stroke(); }
    c.restore();
  };

  // ---------------------------------------------------------------- the bare tree
  A.tree = function (c, x, y, h, t, seed) {
    var r = rng(seed); c.save(); c.lineCap = "round"; c.lineJoin = "round";
    function br(px, py, ang, len, w, d) {
      if (d > 7 || len < 5) return; var sw = Math.sin(t * 0.8 + d + px * 0.01) * 0.012 * d;
      var nx = px + Math.cos(ang + sw) * len, ny = py + Math.sin(ang + sw) * len;
      c.strokeStyle = "#0E120F"; c.lineWidth = w; c.beginPath(); c.moveTo(px, py); c.lineTo(nx, ny); c.stroke();
      if (w > 3) { c.strokeStyle = "rgba(150,164,140,0.22)"; c.lineWidth = Math.max(1, w * 0.18); c.beginPath(); c.moveTo(px - w * 0.22, py); c.lineTo(nx - w * 0.22, ny); c.stroke(); }
      var n = d < 2 ? 2 : (r() < 0.55 ? 2 : 3);
      for (var i = 0; i < n; i++) br(nx, ny, ang + (r() - 0.5) * 1.25 + (i - (n - 1) / 2) * 0.35, len * (0.72 + r() * 0.12), w * 0.66, d + 1);
    }
    br(x, y, -Math.PI / 2 + 0.05, h * 0.3, h * 0.045, 0);
    c.restore();
    // roots flare and shadow
    c.fillStyle = "rgba(6,9,7,0.5)"; c.beginPath(); c.ellipse(x + 20, y + 4, h * 0.2, h * 0.025, 0, 0, TAU); c.fill();
  };

  // ---------------------------------------------------------------- the utility pole with sagging wires and a crow
  A.pole = function (c, x, y, h, t, crowGone) {
    c.save(); c.fillStyle = "#101410"; c.fillRect(x - 6, y - h, 12, h); c.fillStyle = "rgba(170,184,160,0.28)"; c.fillRect(x - 6, y - h, 2.5, h);
    c.fillStyle = "#101410"; c.fillRect(x - 56, y - h + 26, 112, 8); c.fillRect(x - 36, y - h + 66, 72, 6);
    [[-50, 26], [-18, 26], [18, 26], [50, 26], [-30, 66], [30, 66]].forEach(function (k) { c.fillStyle = "#222A23"; c.fillRect(x + k[0] - 2, y - h + k[1] - 9, 5, 9); });
    c.strokeStyle = "rgba(10,14,11,0.95)"; c.lineWidth = 1.6;
    [[-50, 26], [-18, 26], [18, 26], [50, 26]].forEach(function (k, i) { [-1, 1].forEach(function (d) { c.beginPath(); c.moveTo(x + k[0], y - h + k[1] - 9); c.quadraticCurveTo(x + k[0] + d * 400, y - h + k[1] + 120 + i * 6, x + d * 900, y - h + k[1] - 30 + i * 8); c.stroke(); }); });
    c.restore();
    if (!crowGone) A.crow(c, x - 24, y - h + 25, 1);
  };
  A.crow = function (c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = "#070A08"; c.beginPath(); c.ellipse(0, -9, 14, 8, -0.2, 0, TAU); c.fill(); c.beginPath(); c.arc(-14, -16, 6, 0, TAU); c.fill(); poly(c, [[-19, -17], [-27, -15], [-19, -13]], "#070A08"); poly(c, [[10, -11], [28, -2], [12, -6]], "#070A08"); c.fillRect(-2, -3, 1.6, 6); c.fillRect(3, -3, 1.6, 6); c.restore(); };

  // ---------------------------------------------------------------- moths round a light (seeded circles)
  // one moth: two wings with a darker edge and a spot, a fat body, two antennae; fl 0..1 is the wing beat, a the flight angle (faces its heading)
  A.moth = function (c, x, y, s, fl, al, a) {
    c.save(); c.translate(x, y); c.rotate(Math.sin(a * 2) * 0.35); var w = s * (0.35 + 0.65 * fl);
    c.fillStyle = "rgba(240,232,196," + al + ")"; c.strokeStyle = "rgba(60,52,30," + al * 0.8 + ")"; c.lineWidth = Math.max(1, s * 0.07);
    c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-w * 0.4, -s * 0.9, -w * 1.5, -s * 0.8, -w * 1.3, -s * 0.05); c.bezierCurveTo(-w * 1.2, s * 0.5, -w * 0.5, s * 0.5, 0, s * 0.12); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(w * 0.4, -s * 0.9, w * 1.5, -s * 0.8, w * 1.3, -s * 0.05); c.bezierCurveTo(w * 1.2, s * 0.5, w * 0.5, s * 0.5, 0, s * 0.12); c.fill(); c.stroke();
    c.fillStyle = "rgba(70,60,36," + al * 0.7 + ")"; c.beginPath(); c.arc(-w * 0.75, -s * 0.3, s * 0.12, 0, 6.283); c.arc(w * 0.75, -s * 0.3, s * 0.12, 0, 6.283); c.fill();
    c.fillStyle = "#2A2412"; c.beginPath(); c.ellipse(0, 0, s * 0.13, s * 0.42, 0, 0, 6.283); c.fill();
    c.strokeStyle = "#2A2412"; c.lineWidth = Math.max(1, s * 0.05); c.beginPath(); c.moveTo(0, -s * 0.38); c.quadraticCurveTo(-s * 0.2, -s * 0.7, -s * 0.34, -s * 0.72); c.moveTo(0, -s * 0.38); c.quadraticCurveTo(s * 0.2, -s * 0.7, s * 0.34, -s * 0.72); c.stroke();
    c.restore();
  };
  A.moths = function (c, x, y, r, t, n, seed) {
    var rr = rng(seed || 4); c.save();
    for (var i = 0; i < n; i++) { var ph = rr() * TAU, sp = 2.4 + rr() * 2.6, rad = r * (0.35 + rr() * 0.65), a = t * sp + ph, mx = x + Math.cos(a) * rad, my = y + Math.sin(a * 1.27) * rad * 0.55, fl = Math.abs(Math.sin(t * 38 + ph)) * 0.9 + 0.1, s = r * 0.04;
      A.moth(c, mx, my, s * 2.6, fl, 0.95, a); }
    c.restore();
  };

  // ---------------------------------------------------------------- the faceless figure: round head, a very long thin body
  A.figure = function (c, x, footY, h, o) {
    o = o || {}; var tl = o.tilt || 0, ink = o.ink || "#050705", rim = o.rim == null ? 0.28 : o.rim;
    c.save(); c.translate(x, footY); var headR = h * 0.058, neck = h * 0.085, sh = h * 0.082, hipY = -h * 0.46, shY = -h * 0.80;
    var topY = -h + headR * 2 * 0.1; c.fillStyle = ink; c.strokeStyle = ink; c.lineCap = "round";
    // legs
    c.lineWidth = h * 0.034; c.beginPath(); c.moveTo(-h * 0.02, hipY); c.lineTo(-h * 0.03, 0); c.moveTo(h * 0.02, hipY); c.lineTo(h * 0.03, 0); c.stroke();
    // torso: tapering long
    c.beginPath(); c.moveTo(-sh, shY); c.quadraticCurveTo(-sh * 0.55, (shY + hipY) / 2, -h * 0.04, hipY + 4); c.lineTo(h * 0.04, hipY + 4); c.quadraticCurveTo(sh * 0.55, (shY + hipY) / 2, sh, shY); c.quadraticCurveTo(0, shY - h * 0.03, -sh, shY); c.fill();
    // arms hang past the knees
    c.lineWidth = h * 0.024; c.beginPath(); c.moveTo(-sh * 0.92, shY + 3); c.quadraticCurveTo(-sh * 1.3, hipY, -sh * 1.0, -h * 0.2); c.moveTo(sh * 0.92, shY + 3); c.quadraticCurveTo(sh * 1.3, hipY, sh * 1.0, -h * 0.2); c.stroke();
    // neck and head (tilted)
    c.save(); c.translate(0, shY - h * 0.01); c.rotate(tl); c.lineWidth = h * 0.02; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -neck); c.stroke(); c.beginPath(); c.arc(0, -neck - headR * 0.8, headR, 0, TAU); c.fill();
    if (rim > 0) { c.strokeStyle = "rgba(190,204,180," + rim + ")"; c.lineWidth = Math.max(1, h * 0.006); c.beginPath(); c.arc(0, -neck - headR * 0.8, headR, -2.6, -0.9); c.stroke(); }
    c.restore(); c.restore();
  };

  // ---------------------------------------------------------------- the wall lantern (a cage lamp), used small on the porch and big in the close-up
  // lit: 0..1 brightness
  A.lantern = function (c, x, y, s, lit, t, big) {
    c.save(); c.translate(x, y); c.scale(s, s);
    // bracket and chain
    c.strokeStyle = "#0E120F"; c.lineWidth = 3; c.beginPath(); c.moveTo(-22, 0); c.lineTo(0, 0); c.lineTo(0, -4); c.stroke(); c.fillStyle = "#0E120F"; c.fillRect(-26, -14, 6, 28);
    // cap
    poly(c, [[-9, 3], [9, 3], [12, 11], [-12, 11]], "#1B211C"); poly(c, [[-5, -2], [5, -2], [9, 3], [-9, 3]], "#1B211C");
    // glass globe
    var gl = c.createLinearGradient(-12, 11, 12, 40); gl.addColorStop(0, lit > 0.05 ? "rgba(255,248,216," + (0.5 + 0.5 * lit) + ")" : "#2A332C"); gl.addColorStop(1, lit > 0.05 ? "rgba(242,231,160," + (0.35 + 0.55 * lit) + ")" : "#171D19");
    c.fillStyle = gl; c.beginPath(); c.moveTo(-12, 11); c.quadraticCurveTo(-16, 30, -7, 38); c.lineTo(7, 38); c.quadraticCurveTo(16, 30, 12, 11); c.closePath(); c.fill();
    c.strokeStyle = "#0B0E0C"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-12, 11); c.quadraticCurveTo(-16, 30, -7, 38); c.lineTo(7, 38); c.quadraticCurveTo(16, 30, 12, 11); c.stroke();
    c.beginPath(); c.moveTo(0, 11); c.lineTo(0, 38); c.moveTo(-8, 12); c.quadraticCurveTo(-9, 28, -4, 38); c.moveTo(8, 12); c.quadraticCurveTo(9, 28, 4, 38); c.stroke();
    c.fillStyle = "#1B211C"; c.fillRect(-8, 37, 16, 4);
    if (lit > 0.05) { c.fillStyle = "rgba(255,248,216," + lit + ")"; c.beginPath(); c.arc(0, 22, 5, 0, TAU); c.fill(); }
    c.restore();
  };

  // ---------------------------------------------------------------- the farmhouse. origin: ground centre of the front. st: lamp, attic, door, glow, fig
  // st = { lamp:0..1, attic:0..1, door:0..1 (open), inner:0..1 (light inside the door), figAttic:bool, figDoor:bool, t }
  A.house = function (c, st) {
    var t = st.t || 0; c.save();
    // chimney behind the roof edge
    c.fillStyle = "#363F36"; c.fillRect(70, -330, 22, 70); c.fillStyle = "#4B5748"; c.fillRect(66, -334, 30, 6);
    // antenna mast with cross elements
    c.strokeStyle = "#0E120F"; c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, -290); c.lineTo(0, -372); c.stroke();
    [[-366, 26], [-354, 22], [-342, 18], [-330, 14]].forEach(function (k) { c.lineWidth = 1.6; c.beginPath(); c.moveTo(-k[1], k[0]); c.lineTo(k[1], k[0]); c.stroke(); }); c.beginPath(); c.moveTo(-26, -366); c.lineTo(-14, -330); c.moveTo(26, -366); c.lineTo(14, -330); c.stroke();
    // foundation
    c.fillStyle = "#2E372F"; c.fillRect(-122, -14, 244, 14); var r = rng(8); for (var i = 0; i < 26; i++) { c.fillStyle = "rgba(150,164,140," + (0.12 + r() * 0.16) + ")"; c.fillRect(-120 + i * 9.4, -13 + (i % 2) * 6, 7, 5); }
    // walls: lower floor then upper floor and the gable, with clapboards
    function siding(x0, y0, w, h, base, seed) {
      var gr = lin(c, x0, y0, x0 + w, y0 + h, [[0, base[0]], [1, base[1]]]); c.fillStyle = gr; c.fillRect(x0, y0, w, h);
      var rr = rng(seed); for (var y = y0 + 6; y < y0 + h; y += 7) { c.fillStyle = "rgba(10,14,11," + (0.22 + rr() * 0.08) + ")"; c.fillRect(x0, y, w, 1.5); c.fillStyle = "rgba(210,222,200,0.16)"; c.fillRect(x0, y + 1.5, w, 1); }
      for (var k = 0; k < w / 6; k++) { c.fillStyle = "rgba(20,28,20," + (rr() * 0.08) + ")"; c.fillRect(x0 + rr() * w, y0 + rr() * h, 1, 5 + rr() * 8); }
    }
    siding(-120, -105, 240, 91, [P.wall, P.wallShade], 3);
    siding(-120, -200, 240, 96, ["#A6B29E", P.wallShade], 4);
    // gable face
    c.save(); c.beginPath(); c.moveTo(-122, -200); c.lineTo(0, -296); c.lineTo(122, -200); c.closePath(); c.clip(); siding(-122, -300, 244, 102, ["#A6B29E", "#7C8878"], 5); c.restore();
    // string course between floors and corner boards
    c.fillStyle = P.trim; c.fillRect(-124, -106, 248, 4); c.fillStyle = "rgba(10,14,11,0.4)"; c.fillRect(-124, -102, 248, 2);
    c.fillStyle = P.trim; c.fillRect(-124, -202, 8, 188); c.fillRect(116, -202, 8, 188); c.fillStyle = "rgba(10,14,11,0.25)"; c.fillRect(116, -202, 3, 188);
    // roof: bargeboards, thick, with a shingle edge shadow
    c.lineCap = "butt"; [[-1], [1]].forEach(function (d) { var s = d[0]; c.strokeStyle = P.roof; c.lineWidth = 15; c.beginPath(); c.moveTo(s * 134, -190); c.lineTo(0, -302); c.stroke(); c.strokeStyle = P.trim; c.lineWidth = 6; c.beginPath(); c.moveTo(s * 126, -196); c.lineTo(0, -296); c.stroke(); c.strokeStyle = "rgba(10,14,11,0.5)"; c.lineWidth = 2; c.beginPath(); c.moveTo(s * 130, -190); c.lineTo(0, -300); c.stroke(); });
    c.fillStyle = P.roof; poly(c, [[-12, -300], [12, -300], [0, -312]], P.roofHi);
    // eaves shadow under the gable edges
    c.fillStyle = "rgba(10,14,11,0.35)"; c.fillRect(-122, -198, 244, 4);
    // upper windows
    [-64, 64].forEach(function (wx, ix) { A.window(c, wx, -153, 36, 54, { curtain: ix === 0 ? 0.4 : 0, lit: 0 }); });
    // attic window: a pointed arch, lit from within
    A.atticWindow(c, 0, -246, st.attic || 0, st.figAttic, t);
    // ground floor window
    A.window(c, -76, -66, 46, 54, { curtain: 0.5, lit: 0 });
    // porch: floor, steps, posts, roof, door
    var df = st.door || 0;
    if (st.dim) { c.fillStyle = "rgba(4,7,5," + st.dim + ")"; c.fillRect(-150, -390, 300, 420); }
    // door frame and door
    c.fillStyle = P.trim; c.fillRect(20, -98, 54, 90); c.fillStyle = "#10150F"; c.fillRect(24, -94, 46, 86);
    if (df > 0.02) { var ig = lin(c, 24, -94, 24, -8, [[0, "#7A6A36"], [1, "#B79F4E"]]); c.fillStyle = ig; c.globalAlpha = 0.35 + 0.65 * (st.inner == null ? 1 : st.inner); c.fillRect(24, -94, 46, 86); c.globalAlpha = 1; // hall light inside
      c.fillStyle = "rgba(60,44,12,0.55)"; c.fillRect(24, -94, 46, 10); c.fillRect(24, -20, 46, 12); }
    if (st.figDoor) { c.save(); c.beginPath(); c.rect(24, -94, 46, 86); c.clip(); A.figure(c, 47, -8, 104, { tilt: -0.1, rim: 0, ink: "#0A0804" }); c.restore(); }
    var dw = 46 * (1 - 0.82 * df); // door leaf swings: it narrows against the hinge
    if (df < 0.999) { var dg = lin(c, 24, -94, 70, -8, [[0, "#5A6657"], [1, "#3A4538"]]); c.fillStyle = dg; poly(c, [[24, -94], [24 + dw, -94 - 5 * df], [24 + dw, -8 + 3 * df], [24, -8]], dg);
      if (df < 0.1) { c.strokeStyle = "rgba(10,14,11,0.55)"; c.lineWidth = 1.5; [[29, -89, 14, 28], [47, -89, 18, 28], [29, -53, 14, 38], [47, -53, 18, 38]].forEach(function (b) { c.strokeRect(b[0], b[1], b[2], b[3]); });
        // frosted pane: lit by the hall lamp behind it (faint when the lamp is off)
        c.fillStyle = "rgba(190,176,110," + (0.1 + 0.15 * (st.hall == null ? 1 : st.hall)) + ")"; c.fillRect(47, -89, 18, 28);
        c.fillStyle = "#C7B15A"; c.beginPath(); c.arc(31, -48, 2, 0, TAU); c.fill(); } }
    // porch floor, steps
    c.fillStyle = "#3E4A3F"; c.fillRect(-26, -10, 108, 10); c.fillStyle = "rgba(210,222,200,0.22)"; c.fillRect(-26, -10, 108, 1.5);
    for (var s = 0; s < 3; s++) { c.fillStyle = ["#46524A", "#3A453B", "#2D372E"][s]; c.fillRect(14 - s * 6, s * 6, 60 + s * 12, 6); c.fillStyle = "rgba(210,222,200,0.18)"; c.fillRect(14 - s * 6, s * 6, 60 + s * 12, 1.2); }
    // porch roof (shed) and posts, in front of the door
    c.fillStyle = P.roof; poly(c, [[-36, -104], [-28, -118], [94, -118], [102, -104]], P.roof); c.fillStyle = P.roofHi; c.fillRect(-36, -104, 138, 3);
    for (var sr = 0; sr < 4; sr++) { c.fillStyle = "rgba(10,14,11,0.35)"; c.fillRect(-28 + sr * 4, -117 + sr * 3.2, 120 - sr * 8, 1.2); }
    c.fillStyle = P.trim; c.fillRect(-36, -101, 138, 4); c.fillStyle = "rgba(10,14,11,0.35)"; c.fillRect(-36, -97, 138, 3);
    [-22, 90].forEach(function (px) { c.fillStyle = "#B6C1AC"; c.fillRect(px - 4, -101, 8, 91); c.fillStyle = "rgba(10,14,11,0.35)"; c.fillRect(px + 1.5, -101, 2.5, 91); c.fillStyle = "#B6C1AC"; c.fillRect(px - 6, -14, 12, 5); });
    // porch rail between posts, right side
    c.strokeStyle = "#A6B29E"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-18, -34); c.lineTo(86, -34); c.stroke(); for (var b = 0; b < 12; b++) { c.beginPath(); c.moveTo(-14 + b * 9, -34); c.lineTo(-14 + b * 9, -10); c.stroke(); }
    // rocking chair, boots, mat
    c.strokeStyle = "#0E120F"; c.lineWidth = 2.2; c.beginPath(); c.moveTo(-8, -10); c.lineTo(-12, -42); c.moveTo(-12, -42); c.lineTo(-4, -22); c.lineTo(8, -22); c.moveTo(8, -22); c.lineTo(8, -10); c.moveTo(-16, -8); c.quadraticCurveTo(0, -4, 12, -8); c.stroke();
    c.fillStyle = "#0E120F"; c.fillRect(74, -16, 6, 6); c.fillRect(80, -14, 5, 4);
    // lantern, beside the door
    A.lantern(c, 6, -78, 0.9, st.lamp || 0, t, false);
    // downpipe and a rain barrel on the right corner
    c.fillStyle = "#4D5A4C"; c.fillRect(106, -196, 4, 186); c.fillStyle = "#1B211C"; c.fillRect(98, -32, 22, 32); c.fillStyle = "#4D5A4C"; c.fillRect(98, -32, 22, 2); c.fillRect(98, -14, 22, 1.5);
    c.restore();
    // lamp light: glow, light on the porch boards, moths
    if ((st.lamp || 0) > 0.02) { var L = st.lamp; glow(c, 6, -50, 140, 0.5 * L, 0.8);
      c.save(); c.globalCompositeOperation = "lighter"; var fg = c.createRadialGradient(8, -6, 4, 8, -6, 90); fg.addColorStop(0, "rgba(242,231,160," + 0.34 * L + ")"); fg.addColorStop(1, "rgba(242,231,160,0)"); c.fillStyle = fg; c.save(); c.translate(8, -6); c.scale(1, 0.22); c.translate(-8, 6); c.fillRect(-90, -100, 200, 200); c.restore();
      c.fillStyle = "rgba(242,231,160," + 0.04 * L + ")"; c.fillRect(-36, -118, 140, 112); c.restore();
      A.moths(c, 6, -58, 26, t, 7, 4); }
    if (df > 0.02) glow(c, 47, -52, 120, 0.4 * (st.inner == null ? 1 : st.inner), 0.7);
    if ((st.attic || 0) > 0.02) { glow(c, 0, -246, 80, 0.7 * st.attic, 0.9); }
  };
  A.window = function (c, cx, cy, w, h, o) {
    o = o || {}; var x = cx - w / 2, y = cy - h / 2;
    c.fillStyle = P.trim; c.fillRect(x - 4, y - 4, w + 8, h + 8); c.fillStyle = "rgba(10,14,11,0.5)"; c.fillRect(x - 4, y + h + 4, w + 8, 2);
    var gr = lin(c, x, y, x + w, y + h, [[0, P.glassHi], [0.4, P.glass], [1, "#0D120F"]]); c.fillStyle = gr; c.fillRect(x, y, w, h);
    if (o.curtain) { c.fillStyle = "rgba(100,112,96," + o.curtain + ")"; poly(c, [[x, y], [x + w * 0.34, y], [x + w * 0.16, y + h]], c.fillStyle); poly(c, [[x + w, y], [x + w * 0.66, y], [x + w * 0.84, y + h]], c.fillStyle); }
    c.strokeStyle = P.trim; c.lineWidth = 2.4; c.beginPath(); c.moveTo(cx, y); c.lineTo(cx, y + h); c.moveTo(x, cy); c.lineTo(x + w, cy); c.stroke();
    c.fillStyle = "rgba(220,230,210,0.14)"; poly(c, [[x + 2, y + 2], [x + w * 0.45, y + 2], [x + 2, y + h * 0.45]], c.fillStyle); c.fillStyle = P.trim; c.fillRect(x - 6, y + h + 2, w + 12, 4);
  };
  A.atticWindow = function (c, cx, cy, lit, fig, t) { // pointed arch, 26 x 42
    var w = 26, h = 42, x = cx - w / 2, y = cy - h / 2;
    function arch(dx) { c.beginPath(); c.moveTo(x - dx, y + h + dx); c.lineTo(x - dx, y + h * 0.32); c.quadraticCurveTo(x - dx, y + h * 0.12, cx, y - dx - 4); c.quadraticCurveTo(x + w + dx, y + h * 0.12, x + w + dx, y + h * 0.32); c.lineTo(x + w + dx, y + h + dx); c.closePath(); }
    c.fillStyle = P.trim; arch(4); c.fill(); c.save(); arch(0); c.clip();
    if (lit > 0.02) { var gr = lin(c, 0, y, 0, y + h, [[0, "rgba(255,248,216," + lit + ")"], [1, "rgba(242,226,140," + (lit * 0.9) + ")"]]); c.fillStyle = "#1B211C"; c.fillRect(x, y - 6, w, h + 8); c.fillStyle = gr; c.fillRect(x, y - 6, w, h + 8); c.fillStyle = "rgba(90,70,20," + 0.5 * lit + ")"; c.fillRect(x, y + h - 9, w, 9); c.fillStyle = "rgba(120,96,30," + 0.35 * lit + ")"; c.fillRect(x, y - 6, 4, h + 8); c.fillRect(x + w - 5, y - 6, 5, h + 8); }
    else { c.fillStyle = lin(c, 0, y, 0, y + h, [[0, P.glassHi], [1, "#0D120F"]]); c.fillRect(x, y - 6, w, h + 8); }
    if (fig) A.figure(c, cx, y + h + 20, 62, { tilt: 0.12, rim: 0, ink: "#0A0A04" });
    c.strokeStyle = "#1B211C"; c.lineWidth = 1.8; c.beginPath(); c.moveTo(cx, y - 6); c.lineTo(cx, y + h); c.moveTo(x, y + h * 0.5); c.lineTo(x + w, y + h * 0.5); c.stroke();
    c.restore(); c.fillStyle = P.trim; c.fillRect(x - 6, y + h + 2, w + 12, 4);
  };

  // ---------------------------------------------------------------- the whole outdoor world, camera-transformed by the caller
  // st: see house; opts: { crow:true, fg:true }
  A.exterior = function (c, st, o) {
    o = o || {}; var t = st.t || 0;
    A.sky(c, t); A.farland(c, t); A.field(c, t); A.road(c); A.fence(c);
    A.grass(c, t, 600, 760, 0.55); A.tree(c, 98, 666, 330, t, 12);
    A.pole(c, 636, 660, 390, t, o.crowGone);
    // house shadow, then the house
    c.fillStyle = "rgba(6,9,7,0.42)"; c.beginPath(); c.ellipse(380, 650, 200, 16, 0, 0, TAU); c.fill();
    c.save(); c.translate(360, 640); c.scale(A.HS, A.HS); A.house(c, st); c.restore();
    A.grass(c, t, 650, 1000, 0.8);
    // mailbox on its post at the roadside
    A.mailbox(c, 590, 1010, 2.1, t);
    A.grass(c, t, 1000, 1400, 1);
    if (!o.noFg) A.foreground(c, t);
  };
  A.foreground = function (c, t) { // near things at the bottom edge: a fence post with barbed wire, black grass clumps (under the caption band)
    c.save();
    c.fillStyle = "#0C100D"; c.fillRect(52, 800, 52, 700); c.fillStyle = "rgba(190,204,180,0.3)"; c.fillRect(52, 800, 7, 700); c.fillStyle = "#0C100D"; c.beginPath(); c.moveTo(52, 800); c.lineTo(78, 780); c.lineTo(104, 800); c.fill();
    for (var i = 0; i < 14; i++) { c.fillStyle = "rgba(0,0,0,0.35)"; c.fillRect(56 + (i % 3) * 14, 840 + i * 40, 3, 22); }
    c.strokeStyle = "#0C100D"; c.lineWidth = 3; [[930, 18], [1040, 26]].forEach(function (w) { c.beginPath(); c.moveTo(104, w[0]); c.quadraticCurveTo(420, w[0] + w[1], 780, w[0] - 6); c.stroke(); for (var k = 0; k < 9; k++) { var bx = 150 + k * 70, by = w[0] + w[1] * (1 - Math.pow((bx - 442) / 338, 2)) * 0.55 - 2; c.lineWidth = 2; c.beginPath(); c.moveTo(bx - 6, by - 6); c.lineTo(bx + 6, by + 6); c.moveTo(bx + 6, by - 6); c.lineTo(bx - 6, by + 6); c.stroke(); } c.lineWidth = 3; });
    var r = rng(61); c.fillStyle = "#070A08";
    for (var g = 0; g < 70; g++) { var gx = r() * 780 - 30, gh = 70 + r() * 120, sw = Math.sin(t * 1.1 + g) * 4; c.beginPath(); c.moveTo(gx - 7, 1300); c.quadraticCurveTo(gx - 2 + sw, 1300 - gh * 0.6, gx + sw * 2, 1300 - gh); c.quadraticCurveTo(gx + 3 + sw, 1300 - gh * 0.6, gx + 7, 1300); c.fill(); }
    c.restore();
  };
  A.mailbox = function (c, x, y, s, t) {
    c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = "#222B23"; c.fillRect(-4, -78, 8, 78); c.fillStyle = "rgba(190,204,180,0.5)"; c.fillRect(-4, -78, 2.5, 78);
    c.fillStyle = "#2E382F"; c.beginPath(); c.moveTo(-22, -78); c.lineTo(-22, -98); c.quadraticCurveTo(0, -118, 22, -98); c.lineTo(22, -78); c.closePath(); c.fill();
    c.fillStyle = "rgba(190,204,180,0.35)"; c.beginPath(); c.moveTo(-20, -96); c.quadraticCurveTo(0, -114, 20, -96); c.lineTo(20, -93); c.quadraticCurveTo(0, -110, -20, -93); c.fill();
    c.fillStyle = "#3C463D"; c.fillRect(22, -108, 4, 24); c.fillRect(22, -108, 12, 8); c.restore();
  };

  g.FTA = A;
})(window);
