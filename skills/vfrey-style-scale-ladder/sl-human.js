// Scale Ladder, the human scales: the hill (a side view, the first picture and the last) and the town (a top view).
// Both are drawn in METRES. The caller does ctx.translate(anchor); ctx.scale(ppm, ppm) first, so 1 unit = 1 metre on the ground.
// The hill is y-down with the child's beanie top at 0 and the ground at y = 1.4 (a child is 1.4 m tall). The town is a top view, y-down = south.
(function (g) {
  "use strict";
  var S = g.SL, PAL = S.PAL, TAU = S.TAU, clamp = S.clamp, rng = S.rng, mixc = S.mix;

  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function ell(ctx, x, y, rx, ry, rot) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot || 0, 0, TAU); }
  function limb(ctx, x1, y1, x2, y2, w, col) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }

  // ------------------------------------------------------------------ the hill
  var HILL_R = 14;                              // the bubble is 14 m in radius
  var hillData = null;
  function hillSetup() {
    if (hillData) return hillData;
    var r = rng(77), d = { stars: [], blades: [], flowers: [], ridges: [], lights: [], clouds: [], rocks: [] };
    for (var i = 0; i < 160; i++) d.stars.push({ x: (r() - 0.5) * 34, y: -14 + r() * 14.6, s: 0.012 + r() * 0.03, p: r() * TAU, f: 0.6 + r() * 2.2, big: r() < 0.08 });
    // far ridges: three silhouettes built from smooth sums
    for (var k = 0; k < 3; k++) { var ph = [r() * 9, r() * 9, r() * 9]; d.ridges.push({ ph: ph, base: 0.55 + k * 0.28, amp: 0.34 - k * 0.07, col: [PAL.dusk2, "#7a4d78", "#2d4a6a"][k], k: k }); }
    for (var h2 = 0; h2 < 70; h2++) d.stars.push({ x: (r() - 0.5) * 3.6, y: -2.3 + r() * 2.6, s: 0.008 + r() * 0.02, p: r() * TAU, f: 0.6 + r() * 2.2, big: r() < 0.1, near: 1 });
    for (var q = 0; q < 26; q++) d.lights.push({ x: (r() - 0.5) * 26, y: 0.92 + r() * 0.3, p: r() * TAU });
    for (var c = 0; c < 4; c++) d.clouds.push({ x: -12 + c * 8 + r() * 3, y: -1.6 - r() * 5.5, w: 3.5 + r() * 3, h: 0.5 + r() * 0.4, sp: 0.04 + r() * 0.03, k: r() });
    for (var c2 = 0; c2 < 3; c2++) d.clouds.push({ x: -1.4 + c2 * 1.5 + r() * 0.5, y: -1.7 + r() * 0.9, w: 0.55 + r() * 0.4, h: 0.09 + r() * 0.05, sp: 0.02 + r() * 0.02, k: r(), near: 1 });
    for (var ff = 0; ff < 12; ff++) d.fly = (d.fly || []).concat([{ x: (r() - 0.5) * 3.0, y: 1.8 + r() * 1.7, px: r() * TAU, py: r() * TAU, sx: 0.2 + r() * 0.4, sy: 0.3 + r() * 0.4, ph: r() * TAU }]);
    for (var b = 0; b < 360; b++) { var x = (r() - 0.5) * 11; d.blades.push({ x: x, y: groundY(x) + 0.02 + r() * 1.9, h: 0.05 + r() * 0.09, a: (r() - 0.5) * 0.7, c: r() < 0.5 ? 0 : 1, p: r() * TAU }); }
    for (var f = 0; f < 22; f++) { var fx = (r() - 0.5) * 7.5; d.flowers.push({ x: fx, y: groundY(fx) + 0.12 + r() * 1.7, h: 0.1 + r() * 0.1, c: ["#ff6b57", "#ffcf6b", "#f7ecd4", "#ff9ab0"][Math.floor(r() * 4)], p: r() * TAU }); }
    for (var s = 0; s < 6; s++) { var sx = (r() - 0.5) * 7; d.rocks.push({ x: sx, y: groundY(sx) + 0.35 + r() * 1.2, w: 0.1 + r() * 0.16 }); }
    hillData = d; return d;
  }
  function groundY(x) { return 1.4 + 0.0125 * x * x + 0.04 * Math.sin(x * 1.3); }
  function ridgeY(rd, x) { return rd.base + rd.amp * (0.5 * Math.sin(x * 0.31 + rd.ph[0]) + 0.3 * Math.sin(x * 0.83 + rd.ph[1]) + 0.2 * Math.sin(x * 1.9 + rd.ph[2])); }

  // pose of the child as a function of time (the hook waves, then points at the sky)
  function pose(t, o) {
    var wave = o.wave == null ? 1 : o.wave;
    var sw = Math.sin(t * 6.2);
    return { armUp: -0.55 + 0.2 * sw * wave, bob: 0.008 * Math.sin(t * 2.2), blink: (Math.sin(t * 1.35) > 0.985 || (t % 3.7) < 0.12) ? 1 : 0, look: 0.5 + 0.5 * Math.sin(t * 0.5), tele: Math.sin(t * 0.45) * 0.05 };
  }

  function kid(ctx, t, o) {
    var P = pose(t, o), night = o.night || 0;
    var coat = PAL.coral, coatSh = "#c84a3b", skin = "#f3b898", pants = "#24476b", boot = "#e8b23f", beanie = "#f2b83c";
    ctx.save();
    ctx.translate(0, P.bob);
    // contact shadow on the grass
    ctx.fillStyle = "rgba(10,25,30,0.32)"; ell(ctx, 0.04, 1.41, 0.34, 0.06); ctx.fill();
    // legs and boots
    limb(ctx, -0.075, 1.0, -0.08, 1.3, 0.12, pants); limb(ctx, 0.075, 1.0, 0.08, 1.3, 0.12, pants);
    ctx.fillStyle = boot; rr(ctx, -0.16, 1.3, 0.16, 0.1, 0.05); ctx.fill(); rr(ctx, 0.0, 1.3, 0.16, 0.1, 0.05); ctx.fill();
    ctx.fillStyle = "rgba(0,0,0,0.18)"; rr(ctx, -0.16, 1.36, 0.16, 0.04, 0.02); ctx.fill(); rr(ctx, 0.0, 1.36, 0.16, 0.04, 0.02); ctx.fill();
    // right arm (screen right) reaches the eyepiece
    limb(ctx, 0.14, 0.58, 0.27, 0.86, 0.1, coatSh); limb(ctx, 0.27, 0.86, 0.6, 1.0, 0.09, coatSh);
    ctx.fillStyle = PAL.cream; ctx.beginPath(); ctx.arc(0.69, 1.05, 0.055, 0, TAU); ctx.fill();
    // jacket
    ctx.fillStyle = coat; rr(ctx, -0.19, 0.46, 0.38, 0.56, 0.1); ctx.fill();
    ctx.fillStyle = coatSh; ctx.beginPath(); ctx.moveTo(0.06, 0.48); ctx.lineTo(0.17, 0.5); ctx.arcTo(0.19, 1.0, 0.05, 1.02, 0.1); ctx.lineTo(0.06, 1.02); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = PAL.cream; ctx.lineWidth = 0.014; ctx.beginPath(); ctx.moveTo(0, 0.52); ctx.lineTo(0, 1.0); ctx.stroke();
    ctx.fillStyle = "#f7ecd4"; ctx.beginPath(); ctx.arc(-0.09, 0.78, 0.018, 0, TAU); ctx.arc(0.09, 0.78, 0.018, 0, TAU); ctx.fill();
    // scarf
    ctx.fillStyle = PAL.mint; ell(ctx, 0, 0.5, 0.17, 0.065); ctx.fill(); ctx.fillStyle = "#4fb596"; ell(ctx, 0.05, 0.53, 0.1, 0.035); ctx.fill();
    ctx.fillStyle = PAL.mint; rr(ctx, 0.07, 0.5, 0.07, 0.3, 0.035); ctx.fill();
    // left arm raised, pointing at the sky
    var a = P.armUp; // radians from straight up, negative leans left
    var sx = -0.16, sy = 0.58, ex = sx - 0.12 + 0.0, ey = sy - 0.02 + 0.06; // elbow
    var hx = sx - 0.07 + 0.34 * Math.sin(a), hy = sy - 0.34 * Math.cos(a) - 0.04;
    limb(ctx, sx, sy, ex - 0.04, ey - 0.12, 0.1, coat); limb(ctx, ex - 0.04, ey - 0.12, hx, hy, 0.09, coat);
    ctx.fillStyle = PAL.cream; ctx.beginPath(); ctx.arc(hx, hy, 0.058, 0, TAU); ctx.fill(); ctx.fillStyle = "#e6d6b3"; ctx.beginPath(); ctx.arc(hx + 0.03, hy - 0.052, 0.022, 0, TAU); ctx.fill();
    // head: tilted back to look up and to the right
    ctx.save(); ctx.translate(0, 0.32); ctx.rotate(-0.1 - 0.04 * P.look);
    ctx.fillStyle = "#e9a584"; ell(ctx, -0.205, 0.0, 0.032, 0.05); ctx.fill(); ell(ctx, 0.205, 0.0, 0.032, 0.05); ctx.fill();
    ctx.fillStyle = skin; ell(ctx, 0, 0, 0.205, 0.195); ctx.fill();
    ctx.fillStyle = "rgba(220,120,100,0.16)"; ell(ctx, 0.07, 0.06, 0.13, 0.12); ctx.fill();
    // beanie
    ctx.fillStyle = beanie; ctx.beginPath(); ctx.moveTo(-0.215, -0.04); ctx.bezierCurveTo(-0.23, -0.27, 0.23, -0.27, 0.215, -0.04); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#d99a26"; ctx.beginPath(); ctx.moveTo(0.06, -0.255); ctx.bezierCurveTo(0.17, -0.2, 0.215, -0.12, 0.215, -0.04); ctx.lineTo(0.12, -0.04); ctx.closePath(); ctx.fill();
    ctx.fillStyle = PAL.cream; rr(ctx, -0.225, -0.075, 0.45, 0.065, 0.032); ctx.fill();
    ctx.strokeStyle = "rgba(180,150,100,0.5)"; ctx.lineWidth = 0.008; for (var i = -4; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(i * 0.05, -0.07); ctx.lineTo(i * 0.05, -0.016); ctx.stroke(); }
    ctx.fillStyle = PAL.cream; ctx.beginPath(); ctx.arc(0, -0.265, 0.055, 0, TAU); ctx.fill(); ctx.fillStyle = "#e7d6b0"; ctx.beginPath(); ctx.arc(0.02, -0.255, 0.03, 0, TAU); ctx.fill();
    // fringe
    ctx.fillStyle = "#6a3b2a"; ctx.beginPath(); ctx.moveTo(-0.2, -0.012); ctx.quadraticCurveTo(-0.15, 0.018, -0.1, -0.004); ctx.quadraticCurveTo(-0.05, 0.02, 0.0, -0.006); ctx.quadraticCurveTo(0.06, 0.02, 0.11, -0.004); ctx.quadraticCurveTo(0.16, 0.012, 0.2, -0.014); ctx.lineTo(0.2, -0.045); ctx.lineTo(-0.2, -0.045); ctx.closePath(); ctx.fill();
    // face: eyes look up and right at the sky
    var lx = 0.02 + 0.015 * P.look;
    if (P.blink) { ctx.strokeStyle = "#3b2418"; ctx.lineWidth = 0.014; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-0.115, 0.04); ctx.quadraticCurveTo(-0.075, 0.07, -0.035, 0.04); ctx.moveTo(0.04, 0.04); ctx.quadraticCurveTo(0.08, 0.07, 0.12, 0.04); ctx.stroke(); }
    else {
      ctx.fillStyle = "#fff"; ell(ctx, -0.075, 0.045, 0.043, 0.056); ctx.fill(); ell(ctx, 0.082, 0.045, 0.043, 0.056); ctx.fill();
      ctx.fillStyle = "#2a1810"; ell(ctx, -0.075 + lx * 0.7, 0.03, 0.028, 0.038); ctx.fill(); ell(ctx, 0.082 + lx * 0.7, 0.03, 0.028, 0.038); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(-0.07 + lx * 0.7, 0.018, 0.01, 0, TAU); ctx.arc(0.087 + lx * 0.7, 0.018, 0.01, 0, TAU); ctx.fill();
    }
    ctx.strokeStyle = "#6a3b2a"; ctx.lineWidth = 0.011; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-0.115, -0.003); ctx.quadraticCurveTo(-0.075, -0.016, -0.035, -0.004); ctx.moveTo(0.04, -0.006); ctx.quadraticCurveTo(0.085, -0.022, 0.125, -0.002); ctx.stroke();
    ctx.fillStyle = "rgba(240,120,110,0.55)"; ell(ctx, -0.135, 0.115, 0.03, 0.02); ctx.fill(); ell(ctx, 0.145, 0.115, 0.03, 0.02); ctx.fill();
    ctx.fillStyle = "#7a2f2a"; ell(ctx, 0.01, 0.13, 0.026, 0.02 + 0.005 * P.look); ctx.fill(); ctx.fillStyle = "#ee8b86"; ell(ctx, 0.01, 0.138, 0.015, 0.008); ctx.fill();
    ctx.restore();
    ctx.restore();
  }

  function telescope(ctx, t, o) {
    var P = pose(t, o), ang = -0.98 + P.tele; // radians, up and to the right
    var mx = 0.84, my = 0.86;
    // tripod
    ctx.lineCap = "round";
    limb(ctx, mx, my, 0.58, 1.4, 0.035, "#c9b690"); limb(ctx, mx, my, 1.1, 1.41, 0.035, "#c9b690"); limb(ctx, mx, my, 0.86, 1.43, 0.03, "#a99870");
    limb(ctx, 0.66, 1.2, 0.98, 1.2, 0.012, "#a99870");
    ctx.fillStyle = "#6c5a46"; ctx.beginPath(); ctx.arc(mx, my, 0.05, 0, TAU); ctx.fill();
    ctx.save(); ctx.translate(mx, my); ctx.rotate(ang);
    // tube (cream) with coral bands, pointing along +x after rotation
    ctx.fillStyle = "#fbf3df"; rr(ctx, -0.25, -0.065, 1.05, 0.13, 0.05); ctx.fill();
    ctx.fillStyle = "rgba(190,170,130,0.35)"; rr(ctx, -0.25, 0.015, 1.05, 0.05, 0.03); ctx.fill();
    ctx.fillStyle = PAL.coral; ctx.fillRect(0.5, -0.066, 0.07, 0.132); ctx.fillRect(0.64, -0.066, 0.035, 0.132);
    ctx.fillStyle = "#5b4a3a"; rr(ctx, -0.33, -0.04, 0.1, 0.08, 0.03); ctx.fill();
    ctx.fillStyle = "#e8b23f"; rr(ctx, 0.78, -0.08, 0.1, 0.16, 0.04); ctx.fill();
    ctx.fillStyle = "#9cc8ff"; ell(ctx, 0.885, 0, 0.018, 0.058); ctx.fill();
    // finder scope
    ctx.fillStyle = "#e9dcb8"; rr(ctx, 0.0, -0.13, 0.4, 0.05, 0.025); ctx.fill(); limb(ctx, 0.07, -0.085, 0.07, -0.065, 0.014, "#8c7a5c"); limb(ctx, 0.33, -0.085, 0.33, -0.065, 0.014, "#8c7a5c");
    ctx.restore();
  }

  function lantern(ctx, t, night) {
    var gl = 0.5 + 0.1 * Math.sin(t * 5.1) + 0.05 * Math.sin(t * 11.3);
    var rg = ctx.createRadialGradient(-0.62, 1.34, 0.02, -0.62, 1.34, 1.3);
    rg.addColorStop(0, "rgba(255,200,110," + (0.5 + 0.2 * night) * gl + ")"); rg.addColorStop(1, "rgba(255,200,110,0)");
    ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(-0.62, 1.34, 1.3, 0, TAU); ctx.fill();
    ctx.fillStyle = "#3a2a22"; rr(ctx, -0.68, 1.3, 0.12, 0.025, 0.01); ctx.fill(); rr(ctx, -0.68, 1.205, 0.12, 0.02, 0.01); ctx.fill();
    ctx.fillStyle = "rgba(255,214,130,0.95)"; rr(ctx, -0.665, 1.225, 0.09, 0.08, 0.02); ctx.fill();
    ctx.strokeStyle = "#3a2a22"; ctx.lineWidth = 0.01; ctx.beginPath(); ctx.arc(-0.62, 1.2, 0.05, Math.PI, 0); ctx.stroke();
  }

  function cabin(ctx, x, t, night) {
    var y = groundY(x) + 0.05;
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = "#f2e2bd"; ctx.fillRect(-1.8, -2.0, 3.6, 2.0); ctx.fillStyle = "rgba(60,40,60,0.18)"; ctx.fillRect(0.3, -2.0, 1.5, 2.0);
    ctx.fillStyle = PAL.coral; ctx.beginPath(); ctx.moveTo(-2.2, -2.0); ctx.lineTo(0, -3.5); ctx.lineTo(2.2, -2.0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#c84a3b"; ctx.beginPath(); ctx.moveTo(0, -3.5); ctx.lineTo(2.2, -2.0); ctx.lineTo(0.9, -2.0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffd98a"; ctx.fillRect(-1.2, -1.5, 0.8, 0.7); ctx.fillRect(0.5, -1.5, 0.8, 0.7);
    ctx.fillStyle = "#5b3a2a"; ctx.fillRect(-0.2, -1.4, 0.55, 1.4);
    ctx.fillStyle = "rgba(255,210,120,0.22)"; ctx.beginPath(); ctx.ellipse(0, -0.2, 3.2, 0.5, 0, 0, TAU); ctx.fill();
    ctx.restore();
  }
  function pine(ctx, x, h) {
    var y = groundY(x) + 0.05;
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = "#3a2a22"; ctx.fillRect(-0.12, -0.8, 0.24, 0.8);
    for (var i = 0; i < 3; i++) { ctx.fillStyle = ["#1f5e55", "#25705f", "#2c7f68"][i]; ctx.beginPath(); ctx.moveTo(-1.4 + i * 0.25, -0.5 - i * 1.0 * h); ctx.lineTo(0, -2.2 * h - i * 1.0 * h); ctx.lineTo(1.4 - i * 0.25, -0.5 - i * 1.0 * h); ctx.closePath(); ctx.fill(); }
    ctx.restore();
  }

  function drawHill(ctx, o) {
    var d = hillSetup(), t = o.t, night = o.night || 0, ppm = o.ppm;
    ctx.save();
    // the bubble: a circle of 14 m, everything inside is the side view
    ctx.beginPath(); ctx.arc(0, 0, HILL_R, 0, TAU); ctx.clip();
    // sky
    var sg = ctx.createLinearGradient(0, -HILL_R, 0, 1.2);
    var top = mixc("#16245a", "#050a1a", night), m1 = mixc("#36407f", "#0c1836", night), m2 = mixc("#c8647a", "#1a2a55", night), hz = mixc("#f6b27a", "#27386a", night);
    sg.addColorStop(0, top); sg.addColorStop(0.55, m1); sg.addColorStop(0.86, m2); sg.addColorStop(1, hz);
    ctx.fillStyle = sg; ctx.fillRect(-HILL_R, -HILL_R, 2 * HILL_R, 2 * HILL_R);
    // the sun going down on the left (dusk only)
    if (night < 0.95) {
      var sun = ctx.createRadialGradient(-8.5, 1.05, 0.2, -8.5, 1.05, 11);
      sun.addColorStop(0, "rgba(255,226,150," + (0.95 * (1 - night)) + ")"); sun.addColorStop(0.18, "rgba(255,170,110," + (0.55 * (1 - night)) + ")"); sun.addColorStop(1, "rgba(255,140,100,0)");
      ctx.fillStyle = sun; ctx.fillRect(-HILL_R, -HILL_R, 2 * HILL_R, 2 * HILL_R);
      ctx.fillStyle = "rgba(255,236,170," + (0.97 * (1 - night)) + ")"; ctx.beginPath(); ctx.arc(-8.5, 1.05, 1.1, Math.PI, 0); ctx.fill();
    }
    // stars: more of them, and brighter, as it gets dark
    for (var i = 0; i < d.stars.length; i++) {
      var s = d.stars[i], vis = clamp((1.0 - (s.y + 4) / 8) * (0.35 + 0.65 * night) + 0.1 * night, 0, 1); if (s.near) vis = clamp(0.35 + 0.65 * night - (s.y + 2.3) * 0.12, 0, 1); if (vis <= 0.02) continue;
      var tw = 0.65 + 0.35 * Math.sin(t * s.f + s.p);
      ctx.globalAlpha = vis * tw; ctx.fillStyle = PAL.cream; ctx.beginPath(); ctx.arc(s.x, s.y, s.s, 0, TAU); ctx.fill();
      if (s.big) { ctx.strokeStyle = PAL.cream; ctx.lineWidth = s.s * 0.5; ctx.beginPath(); ctx.moveTo(s.x - s.s * 3, s.y); ctx.lineTo(s.x + s.s * 3, s.y); ctx.moveTo(s.x, s.y - s.s * 3); ctx.lineTo(s.x, s.y + s.s * 3); ctx.stroke(); }
    }
    ctx.globalAlpha = 1;
    // the Milky Way band, a faint diagonal river of dust (the payoff: the galaxy is overhead)
    if (night > 0.2) {
      ctx.save(); ctx.rotate(-0.62); var bg = ctx.createLinearGradient(0, -1.6, 0, 1.6); bg.addColorStop(0, "rgba(160,190,255,0)"); bg.addColorStop(0.5, "rgba(190,210,255," + 0.16 * night + ")"); bg.addColorStop(1, "rgba(160,190,255,0)");
      ctx.fillStyle = bg; ctx.fillRect(-18, -1.6, 36, 3.2);
      var rr2 = rng(5); ctx.fillStyle = PAL.cream; for (var m = 0; m < 220; m++) { var mx = (rr2() - 0.5) * 30, my = (rr2() - 0.5) * 2.6 * (1 - Math.abs(mx) / 22); ctx.globalAlpha = 0.18 * night * (0.5 + 0.5 * Math.sin(t * 1.3 + m)); ctx.beginPath(); ctx.arc(mx, my - 3, 0.012 + rr2() * 0.016, 0, TAU); ctx.fill(); }
      ctx.restore(); ctx.globalAlpha = 1;
    }
    // crescent moon
    ctx.save(); ctx.translate(2.2, -2.2); ctx.fillStyle = mixc("#fff2c9", "#fff7dc", night); ctx.beginPath(); ctx.arc(0, 0, 0.3, 0, TAU); ctx.fill();
    ctx.globalCompositeOperation = "destination-out"; ctx.beginPath(); ctx.arc(0.13, -0.05, 0.27, 0, TAU); ctx.fill(); ctx.restore();
    // clouds: flat, pastel, drifting
    for (var c = 0; c < d.clouds.length; c++) {
      var cl = d.clouds[c], x = cl.near ? cl.x + 0.12 * Math.sin(t * 0.3 + c) + t * cl.sp * 0.5 - 0.1 * (t * cl.sp > 0.4 ? 0 : 0) : ((cl.x + t * cl.sp + 20) % 40) - 20; if (cl.near && x > 2.4) x -= 4.8;
      ctx.fillStyle = mixc("#e9899a", "#2a3868", night * 0.9); ctx.globalAlpha = 0.9 - 0.4 * night;
      ctx.beginPath(); ctx.ellipse(x, cl.y, cl.w, cl.h, 0, 0, TAU); ctx.ellipse(x - cl.w * 0.5, cl.y + cl.h * 0.25, cl.w * 0.55, cl.h * 0.7, 0, 0, TAU); ctx.ellipse(x + cl.w * 0.55, cl.y + cl.h * 0.2, cl.w * 0.5, cl.h * 0.75, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = mixc("#f7b39a", "#33437a", night * 0.9); ctx.beginPath(); ctx.ellipse(x - cl.w * 0.1, cl.y - cl.h * 0.15, cl.w * 0.7, cl.h * 0.45, 0, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;
    // far ridges and the lights of the town beyond them
    for (var k = 0; k < d.ridges.length; k++) {
      var rd = d.ridges[k]; ctx.fillStyle = mixc(rd.col, "#0a1430", night * 0.8 + 0.1 * k * night);
      ctx.beginPath(); ctx.moveTo(-HILL_R, 3); for (var x2 = -HILL_R; x2 <= HILL_R + 0.01; x2 += 0.4) ctx.lineTo(x2, ridgeY(rd, x2) + 0.45); ctx.lineTo(HILL_R, 3); ctx.closePath(); ctx.fill();
    }
    for (var q = 0; q < d.lights.length; q++) { var L = d.lights[q]; ctx.fillStyle = "rgba(255,214,130," + (0.35 + 0.5 * night) * (0.7 + 0.3 * Math.sin(t * 1.7 + L.p)) + ")"; ctx.beginPath(); ctx.arc(L.x, ridgeY(d.ridges[2], L.x) + 0.62 + (L.y - 1.0) * 0.5, 0.025, 0, TAU); ctx.fill(); }
    // the hill itself
    var gg = ctx.createLinearGradient(0, 0.9, 0, 6.5);
    gg.addColorStop(0, mixc("#4b8f6a", "#2a5a52", night)); gg.addColorStop(0.35, mixc("#2f7a63", "#1d4a4a", night)); gg.addColorStop(1, mixc("#17424a", "#0e2a33", night));
    ctx.fillStyle = gg; ctx.beginPath(); ctx.moveTo(-HILL_R, 20); for (var x3 = -HILL_R; x3 <= HILL_R + 0.01; x3 += 0.25) ctx.lineTo(x3, groundY(x3)); ctx.lineTo(HILL_R, 20); ctx.closePath(); ctx.fill();
    // rim light from the low sun
    ctx.strokeStyle = mixc("#ffd29a", "#5a8aa0", night); ctx.lineWidth = 0.035; ctx.globalAlpha = 0.9 - 0.4 * night; ctx.beginPath(); for (var x4 = -HILL_R; x4 <= HILL_R + 0.01; x4 += 0.25) { var yy = groundY(x4) - 0.005; if (x4 === -HILL_R) ctx.moveTo(x4, yy); else ctx.lineTo(x4, yy); } ctx.stroke(); ctx.globalAlpha = 1;
    // cabin and trees on the slope (they show when the camera has pulled back)
    cabin(ctx, -8.2, t, night); pine(ctx, 7.4, 1.0); pine(ctx, 9.4, 1.35); pine(ctx, -11.5, 1.2); pine(ctx, 11.5, 1.1);
    // grass blades and flowers (seeded; the sway is a small ambient)
    ctx.lineCap = "round";
    for (var b = 0; b < d.blades.length; b++) { var bl = d.blades[b], sway = 0.03 * Math.sin(t * 1.4 + bl.p); ctx.strokeStyle = bl.c ? mixc("#5ea074", "#2d6a5a", night) : mixc("#3d8a6a", "#1f5a50", night); ctx.lineWidth = 0.012; ctx.beginPath(); ctx.moveTo(bl.x, bl.y); ctx.lineTo(bl.x + bl.a * bl.h + sway, bl.y - bl.h); ctx.stroke(); }
    for (var f = 0; f < d.flowers.length; f++) { var fl = d.flowers[f]; var sc = 0.7 + 0.5 * (fl.y - 1.4) / 2; var fx = fl.x + 0.02 * Math.sin(t * 1.2 + fl.p);
      ctx.strokeStyle = "#2f7a55"; ctx.lineWidth = 0.014; ctx.beginPath(); ctx.moveTo(fl.x, fl.y); ctx.lineTo(fx, fl.y - fl.h * sc); ctx.stroke();
      ctx.fillStyle = fl.c; for (var pt = 0; pt < 5; pt++) { var pa = pt / 5 * TAU; ctx.beginPath(); ctx.arc(fx + Math.cos(pa) * 0.025 * sc, fl.y - fl.h * sc + Math.sin(pa) * 0.025 * sc, 0.022 * sc, 0, TAU); ctx.fill(); }
      ctx.fillStyle = "#ffcf6b"; ctx.beginPath(); ctx.arc(fx, fl.y - fl.h * sc, 0.016 * sc, 0, TAU); ctx.fill(); }
    for (var rk = 0; rk < d.rocks.length; rk++) { var r0 = d.rocks[rk]; ctx.fillStyle = mixc("#6c7f86", "#2f3f4a", night); ctx.beginPath(); ctx.ellipse(r0.x, r0.y, r0.w, r0.w * 0.6, 0, Math.PI, 0); ctx.fill(); ctx.fillStyle = "rgba(255,255,255,0.14)"; ctx.beginPath(); ctx.ellipse(r0.x - r0.w * 0.2, r0.y - r0.w * 0.2, r0.w * 0.45, r0.w * 0.22, 0, 0, TAU); ctx.fill(); }
    lantern(ctx, t, night);
    // fireflies: a few warm sparks that wander in the grass (pure functions of t)
    for (var fi = 0; fi < d.fly.length; fi++) { var F = d.fly[fi], fx2 = F.x + 0.35 * Math.sin(t * F.sx + F.px), fy2 = F.y + 0.25 * Math.sin(t * F.sy + F.py), fa = 0.35 + 0.65 * Math.max(0, Math.sin(t * 2.2 + F.ph)); var fg = ctx.createRadialGradient(fx2, fy2, 0, fx2, fy2, 0.09); fg.addColorStop(0, 'rgba(255,236,150,' + fa + ')'); fg.addColorStop(1, 'rgba(255,210,90,0)'); ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(fx2, fy2, 0.09, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,250,210,' + fa + ')'; ctx.beginPath(); ctx.arc(fx2, fy2, 0.012, 0, TAU); ctx.fill(); }
    telescope(ctx, t, o);
    kid(ctx, t, o);
    // the bubble rim: a cream line and a soft inner shade, so the medallion reads when it shrinks
    ctx.restore();
    ctx.save(); ctx.strokeStyle = PAL.cream; ctx.globalAlpha = 0.9; ctx.lineWidth = Math.max(0.03, 3 / ppm); ctx.beginPath(); ctx.arc(0, 0, HILL_R, 0, TAU); ctx.stroke(); ctx.restore();
  }

  // ------------------------------------------------------------------ the town (a top view, metres, y-down = south)
  var TOWN_R0 = 700, TSF = 1000 / 700, TOWN_R = 1000;
  var townData = null;
  function townSetup() {
    if (townData) return townData;
    var r = rng(2024), d = { roads: [], houses: [], trees: [], fields: [], lake: null, river: null, park: null };
    function wob(a, rr0, ph) { return a + 0.12 * Math.sin(rr0 * 0.006 + ph); }
    // spokes from the hill
    for (var s = 0; s < 7; s++) {
      var a0 = (s / 7) * TAU + 0.3, ph = r() * 6, pts = [];
      for (var rr0 = 45; rr0 <= 720; rr0 += 22) { var a = wob(a0, rr0, ph); pts.push([Math.cos(a) * rr0, Math.sin(a) * rr0]); }
      d.roads.push({ pts: pts, w: s % 3 === 0 ? 9 : 6.5 });
    }
    // ring roads (broken arcs)
    [175, 330, 505].forEach(function (R0, i) { for (var seg = 0; seg < 3; seg++) { var pts = [], a0 = r() * TAU, span = 1.6 + r() * 1.2; for (var q = 0; q <= 26; q++) { var a = a0 + span * q / 26; var rr0 = R0 * (1 + 0.04 * Math.sin(a * 3 + i)); pts.push([Math.cos(a) * rr0, Math.sin(a) * rr0]); } d.roads.push({ pts: pts, w: 6 }); } });
    // the lake: a crescent to the west
    d.lake = { cx: -330, cy: 190, rx: 190, ry: 70, rot: -0.35 };
    d.river = []; for (var u = -760; u <= 760; u += 40) d.river.push([u, -330 + 0.00032 * u * u * -0.4 + 55 * Math.sin(u * 0.006) + u * 0.18]);
    d.park = { cx: 150, cy: -210, r: 70 };
    // houses along every road, on both sides
    function onLake(x, y) { var c = Math.cos(-d.lake.rot), s2 = Math.sin(-d.lake.rot), dx = x - d.lake.cx, dy = y - d.lake.cy, lx = dx * c - dy * s2, ly = dx * s2 + dy * c; return (lx * lx) / ((d.lake.rx + 14) * (d.lake.rx + 14)) + (ly * ly) / ((d.lake.ry + 14) * (d.lake.ry + 14)) < 1; }
    function onRiver(x, y) { for (var i = 0; i < d.river.length - 1; i += 1) { var dx = x - d.river[i][0], dy = y - d.river[i][1]; if (dx * dx + dy * dy < 34 * 34) return true; } return false; }
    var cols = ["#d9744f", "#ef6a55", "#e8b64a", "#4aa7a0", "#e9dcc0", "#b86a58", "#8aa6b8"];
    d.roads.forEach(function (rd) {
      for (var i = 0; i < rd.pts.length - 1; i++) {
        var p0 = rd.pts[i], p1 = rd.pts[i + 1], dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy), ang = Math.atan2(dy, dx), nx = -dy / L, ny = dx / L;
        for (var u2 = 0; u2 < L; u2 += 15 + r() * 7) for (var side = -1; side <= 1; side += 2) {
          if (r() < 0.14) continue;
          var off = rd.w / 2 + 7 + r() * 5, x = p0[0] + dx * (u2 / L) + nx * off * side, y = p0[1] + dy * (u2 / L) + ny * off * side;
          var dist = Math.hypot(x, y); if (dist < 42 || dist > 690) continue;
          if (onLake(x, y) || onRiver(x, y)) continue;
          if (Math.hypot(x - d.park.cx, y - d.park.cy) < d.park.r + 8) continue;
          d.houses.push({ x: x, y: y, a: ang, w: 8 + r() * 6, h: 6 + r() * 4, c: cols[Math.floor(r() * cols.length)], lit: r() < 0.45 });
        }
      }
    });
    for (var t2 = 0; t2 < 520; t2++) { var a = r() * TAU, rr1 = 60 + Math.sqrt(r()) * 640, x2 = Math.cos(a) * rr1, y2 = Math.sin(a) * rr1; if (onLake(x2, y2) || onRiver(x2, y2)) continue; d.trees.push({ x: x2, y: y2, r: 2.6 + r() * 3.6, c: r() }); }
    for (var pk = 0; pk < 26; pk++) { var a3 = r() * TAU, rr3 = Math.sqrt(r()) * d.park.r * 0.85; d.trees.push({ x: d.park.cx + Math.cos(a3) * rr3, y: d.park.cy + Math.sin(a3) * rr3, r: 3 + r() * 3, c: r() }); }
    for (var fl = 0; fl < 34; fl++) { var a4 = r() * TAU, rr4 = 400 + r() * 360; d.fields.push({ x: Math.cos(a4) * rr4, y: Math.sin(a4) * rr4, w: 60 + r() * 120, h: 30 + r() * 60, a: r() * Math.PI, c: ["#86b36a", "#a7c273", "#78a860", "#c4c27a", "#6b9e66"][Math.floor(r() * 5)] }); }
    townData = d; return d;
  }
  function pathPts(ctx, pts) { ctx.beginPath(); for (var i = 0; i < pts.length; i++) { if (i) ctx.lineTo(pts[i][0], pts[i][1]); else ctx.moveTo(pts[i][0], pts[i][1]); } }

  function drawTown(ctx, o) {
    var d = townSetup(), ppm = o.ppm * TSF, t = o.t, TOWN_R = TOWN_R0;
    ctx.save(); ctx.scale(TSF, TSF); ctx.save();
    ctx.beginPath(); ctx.arc(0, 0, TOWN_R, 0, TAU); ctx.clip();
    // ground: dusk-lit green, warm from the west (left) and darker to the east
    var gg = ctx.createLinearGradient(-TOWN_R, 0, TOWN_R, 0); gg.addColorStop(0, "#7fae78"); gg.addColorStop(0.5, "#5f9a6d"); gg.addColorStop(1, "#3f7a62");
    ctx.fillStyle = gg; ctx.fillRect(-TOWN_R, -TOWN_R, TOWN_R * 2, TOWN_R * 2);
    d.fields.forEach(function (f) { if (f.w * ppm < 3) return; ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.a); ctx.fillStyle = f.c; ctx.globalAlpha = 0.75; ctx.fillRect(-f.w / 2, -f.h / 2, f.w, f.h); ctx.strokeStyle = "rgba(40,80,50,0.35)"; ctx.lineWidth = Math.max(0.8, 0.8 / ppm); ctx.strokeRect(-f.w / 2, -f.h / 2, f.w, f.h); ctx.restore(); });
    ctx.globalAlpha = 1;
    // river and lake
    ctx.strokeStyle = "#2f7fa0"; ctx.lineWidth = 22; ctx.lineJoin = "round"; pathPts(ctx, d.river); ctx.stroke();
    ctx.strokeStyle = "#5fb6c9"; ctx.lineWidth = 15; pathPts(ctx, d.river); ctx.stroke();
    var lk = d.lake; ctx.save(); ctx.translate(lk.cx, lk.cy); ctx.rotate(lk.rot); ctx.fillStyle = "#2f7fa0"; ctx.beginPath(); ctx.ellipse(0, 0, lk.rx + 7, lk.ry + 7, 0, 0, TAU); ctx.fill(); ctx.fillStyle = "#5fb6c9"; ctx.beginPath(); ctx.ellipse(0, 0, lk.rx, lk.ry, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.18)"; ctx.beginPath(); ctx.ellipse(-lk.rx * 0.2, -lk.ry * 0.3, lk.rx * 0.5, lk.ry * 0.12, 0, 0, TAU); ctx.fill(); ctx.restore();
    // park
    ctx.fillStyle = "#8cc17c"; ctx.beginPath(); ctx.arc(d.park.cx, d.park.cy, d.park.r, 0, TAU); ctx.fill(); ctx.strokeStyle = "#e9dcc0"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(d.park.cx, d.park.cy, d.park.r * 0.55, 0, TAU); ctx.stroke();
    // roads: dark casing then cream
    d.roads.forEach(function (rd) { ctx.strokeStyle = "rgba(60,50,40,0.45)"; ctx.lineWidth = rd.w + 2.4; ctx.lineCap = "round"; pathPts(ctx, rd.pts); ctx.stroke(); });
    d.roads.forEach(function (rd) { ctx.strokeStyle = "#efe3c2"; ctx.lineWidth = rd.w; pathPts(ctx, rd.pts); ctx.stroke(); });
    // the hill at the middle: contour rings and a path up to the top
    for (var c = 1; c <= 5; c++) { ctx.strokeStyle = "rgba(247,236,212," + (0.55 - c * 0.07) + ")"; ctx.lineWidth = Math.max(1.2, 1.4 / ppm); ctx.beginPath(); ctx.ellipse(0, 0, 9 * c + 6, 8 * c + 5, 0.3, 0, TAU); ctx.stroke(); }
    ctx.fillStyle = "rgba(255,230,160,0.5)"; ctx.beginPath(); ctx.arc(0, 0, 14, 0, TAU); ctx.fill();
    // trees (shadow offset to the east, away from the low sun in the west)
    d.trees.forEach(function (tr) { var pxr = tr.r * ppm; if (pxr < 0.7) return; ctx.fillStyle = "rgba(20,50,45,0.35)"; ctx.beginPath(); ctx.arc(tr.x + tr.r * 0.5, tr.y + tr.r * 0.2, tr.r, 0, TAU); ctx.fill(); ctx.fillStyle = tr.c < 0.5 ? "#2f7a55" : "#3b8a5e"; ctx.beginPath(); ctx.arc(tr.x, tr.y, tr.r, 0, TAU); ctx.fill(); if (pxr > 2) { ctx.fillStyle = "rgba(190,230,150,0.45)"; ctx.beginPath(); ctx.arc(tr.x - tr.r * 0.28, tr.y - tr.r * 0.28, tr.r * 0.55, 0, TAU); ctx.fill(); } });
    // houses: roof, ridge line, a long soft shadow to the east
    d.houses.forEach(function (h) {
      var pxw = h.w * ppm; if (pxw < 0.9) return;
      ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(h.a);
      ctx.fillStyle = "rgba(25,40,50,0.32)"; ctx.fillRect(-h.w / 2 + 2.2, -h.h / 2 + 1.4, h.w, h.h);
      ctx.fillStyle = h.c; ctx.fillRect(-h.w / 2, -h.h / 2, h.w, h.h);
      if (pxw > 3.2) { ctx.fillStyle = "rgba(0,0,0,0.16)"; ctx.fillRect(-h.w / 2, 0, h.w, h.h / 2); ctx.fillStyle = "rgba(255,255,255,0.28)"; ctx.fillRect(-h.w / 2, -0.5, h.w, 1.0); }
      if (h.lit && pxw > 2.2) { ctx.fillStyle = "#ffd98a"; ctx.fillRect(h.w / 2 - 2.2, -h.h / 2 + 1.0, 1.6, 1.6); }
      ctx.restore();
    });
    // a sunset wash: warm in the west, indigo in the east (the same light as the hill)
    var wash = ctx.createLinearGradient(-TOWN_R, -TOWN_R * 0.4, TOWN_R, TOWN_R * 0.5); wash.addColorStop(0, "rgba(255,170,100,0.20)"); wash.addColorStop(0.55, "rgba(255,170,100,0)"); wash.addColorStop(1, "rgba(20,30,90,0.40)");
    ctx.fillStyle = wash; ctx.fillRect(-TOWN_R, -TOWN_R, TOWN_R * 2, TOWN_R * 2);
    ctx.restore();
    // the medallion rim
    ctx.save(); ctx.strokeStyle = PAL.cream; ctx.lineWidth = Math.max(4, 3.5 / ppm); ctx.beginPath(); ctx.arc(0, 0, TOWN_R, 0, TAU); ctx.stroke();
    ctx.strokeStyle = "rgba(6,12,28,0.5)"; ctx.lineWidth = Math.max(10, 9 / ppm); ctx.beginPath(); ctx.arc(0, 0, TOWN_R + Math.max(6, 6 / ppm), 0, TAU); ctx.stroke(); ctx.restore(); ctx.restore();
  }

  g.SL.human = { drawHill: drawHill, drawTown: drawTown, HILL_R: HILL_R, TOWN_R: 1000, groundY: groundY };
})(typeof window !== "undefined" ? window : globalThis);
