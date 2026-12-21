// Scale Ladder, the cosmic web: four octaves of a seamless (periodic) filament web, each drawn once to a tile and then only
// fill-patterned with a scale. Each octave has the size it looks best at; its opacity follows the size of its features on screen.
// The disc is the observable universe: radius 46.5 billion light-years (diameter 93), with us at the centre (true of any observer).
(function (g) {
  "use strict";
  var S = g.SL, C = S.C, PAL = S.PAL, TAU = S.TAU, clamp = S.clamp, smooth = S.smooth, rng = S.rng;
  var TILE = 1536, FEAT = 190; // tile pixels (periodic); typical filament spacing in tile pixels
  var OCT = [{ L: 22.0, seed: 11, rot: 0.0 }, { L: 23.7, seed: 12, rot: 0.9 }, { L: 25.4, seed: 13, rot: 2.1 }, { L: 26.7, seed: 14, rot: 3.3 }, { L: 27.4, seed: 15, rot: 4.4 }];
  var tiles = null;
  // A seamless web by the Zel'dovich approximation: particles on a grid are displaced by a smooth random field
  // (a few dozen standing waves, periodic over the tile), and where they pile up the filaments and nodes appear.
  function make(seed) {
    var r = rng(seed), modes = [];
    for (var m = 0; m < 56; m++) { var kx = Math.floor(r() * 15) - 7, ky = Math.floor(r() * 15) - 7; var kk = Math.hypot(kx, ky); if (kk < 1 || kk > 7.5) { m--; continue; } modes.push({ kx: kx, ky: ky, a: (0.5 + r()) / Math.pow(kk, 1.3), ph: r() * TAU }); }
    function disp(qx, qy, out) { var dx = 0, dy = 0; for (var k = 0; k < modes.length; k++) { var mo = modes[k], sn = Math.sin(TAU * (mo.kx * qx + mo.ky * qy) + mo.ph) * mo.a / Math.hypot(mo.kx, mo.ky); dx += mo.kx * sn; dy += mo.ky * sn; } out[0] = dx; out[1] = dy; }
    var tmp = [0, 0], acc = 0; for (var q = 0; q < 600; q++) { disp(r(), r(), tmp); acc += tmp[0] * tmp[0] + tmp[1] * tmp[1]; } var scale = 0.2 / Math.sqrt(acc / 600); // rms displacement 0.2 of the tile: shells cross
    var N = 600, G = 384, grid = new Float32Array(G * G);
    for (var iy = 0; iy < N; iy++) for (var ix = 0; ix < N; ix++) {
      var qx = (ix + 0.5) / N, qy = (iy + 0.5) / N; disp(qx, qy, tmp);
      var px = ((qx + tmp[0] * scale) % 1 + 1) % 1 * G, py = ((qy + tmp[1] * scale) % 1 + 1) % 1 * G, x0 = Math.floor(px), y0 = Math.floor(py), fx = px - x0, fy = py - y0;
      var xa = x0 % G, xb = (x0 + 1) % G, ya = y0 % G, yb = (y0 + 1) % G;
      grid[ya * G + xa] += (1 - fx) * (1 - fy); grid[ya * G + xb] += fx * (1 - fy); grid[yb * G + xa] += (1 - fx) * fy; grid[yb * G + xb] += fx * fy;
    }
    // density -> colour: nothing in the voids, ice-blue filaments, gold and cream at the knots
    var cv = document.createElement("canvas"); cv.width = cv.height = G; var x = cv.getContext("2d"), id = x.createImageData(G, G), d = id.data;
    var mean = (N * N) / (G * G);
    for (var i = 0; i < G * G; i++) {
      var v = grid[i] / mean, o = i * 4, a = clamp((v - 1.5) * 0.32, 0, 1) * 0.75;
      var hot = clamp((v - 6.0) * 0.12, 0, 1), cr = 150 + (255 - 150) * hot, cg = 205 + (214 - 205) * hot, cb = 240 + (150 - 240) * hot;
      d[o] = cr; d[o + 1] = cg; d[o + 2] = cb; d[o + 3] = 255 * a;
    }
    x.putImageData(id, 0, 0);
    // soften and glow: blur the tile (wrapped, so the seam does not show), then add three strengths together at twice the size
    var big = document.createElement("canvas"); big.width = big.height = G * 3; var bg = big.getContext("2d");
    for (var tx = 0; tx < 3; tx++) for (var ty = 0; ty < 3; ty++) bg.drawImage(cv, tx * G, ty * G);
    function blurred(px) { var c2 = document.createElement("canvas"); c2.width = c2.height = G; var x2 = c2.getContext("2d"); x2.filter = "blur(" + px + "px)"; x2.drawImage(big, -G, -G); return c2; }
    var s1 = blurred(2.5), s2 = blurred(9);
    var out = document.createElement("canvas"); out.width = out.height = TILE; var ox = out.getContext("2d"); ox.imageSmoothingEnabled = true; ox.globalCompositeOperation = "lighter";
    ox.globalAlpha = 0.55; ox.drawImage(s2, 0, 0, TILE, TILE); ox.globalAlpha = 0.75; ox.drawImage(s1, 0, 0, TILE, TILE); ox.globalAlpha = 1; ox.drawImage(cv, 0, 0, TILE, TILE);
    return out;
  }
  function setup() { if (tiles) return tiles; tiles = OCT.map(function (o) { return make(o.seed); }); return tiles; }
  // draw the web over the whole frame (screen 0..720 x 0..1280), anchored on the YOU point
  function drawWeb(ctx, cam, L) {
    var tl = setup(), any = false;
    for (var j = 0; j < OCT.length; j++) {
      var s = Math.pow(10, OCT[j].L - L), f = FEAT * s; // feature size in screen px
      var wl = smooth(L, 25.8, 26.6), lo = 60 + (5 - 60) * wl, a = clamp(smooth(f, lo, lo + 90 + (22 - 90) * wl) * (1 - smooth(f, 1200 + (420 - 1200) * wl, 2600 + (1100 - 2600) * wl)), 0, 1) * 0.95; // a tile under ~400 px repeats visibly, so an octave is shown only while its features are large if (a <= 0.01) continue;
      any = true; var pat = ctx.createPattern(tl[j], "repeat"); var cs = Math.cos(OCT[j].rot), sn = Math.sin(OCT[j].rot), m = new DOMMatrix([s * cs, s * sn, -s * sn, s * cs, cam.ax - 0.5 * TILE * s * (cs - sn), cam.ay - 0.5 * TILE * s * (sn + cs)]);
      pat.setTransform(m); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = pat; ctx.fillRect(0, 0, 720, 1280); ctx.restore();
    }
    return any;
  }
  function drawUniverse(ctx, cam, L) {
    var R = C.R_UNIVERSE * cam.ppm; // radius in px
    ctx.save();
    // inside the observable universe: the web; outside it: nothing we can see
    if (R < 2400) { ctx.beginPath(); ctx.arc(cam.ax, cam.ay, R, 0, TAU); ctx.clip(); }
    // a deep ground for the inside
    var bg = ctx.createRadialGradient(cam.ax, cam.ay, 0, cam.ax, cam.ay, Math.max(R, 40)); bg.addColorStop(0, "rgba(14,30,66,0.9)"); bg.addColorStop(1, "rgba(8,16,40,0.95)");
    if (R < 2400) { ctx.globalAlpha = clamp(smooth(R, 10, 90), 0, 1); ctx.fillStyle = bg; ctx.fillRect(0, 0, 720, 1280); ctx.globalAlpha = 1; }
    var any = drawWeb(ctx, cam, L);
    if (R < 2400) {
      // a faint inner glow at the rim: the farthest light
      var rg = ctx.createRadialGradient(cam.ax, cam.ay, R * 0.86, cam.ax, cam.ay, R); rg.addColorStop(0, "rgba(255,200,140,0)"); rg.addColorStop(1, "rgba(255,200,140,0.22)"); ctx.fillStyle = rg; ctx.fillRect(0, 0, 720, 1280);
    }
    ctx.restore();
    if (R > 6 && R < 2400) {
      var a = smooth(R, 6, 60); ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = PAL.cream; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cam.ax, cam.ay, R, 0, TAU); ctx.stroke();
      ctx.strokeStyle = "rgba(247,236,212,0.2)"; ctx.lineWidth = 11; ctx.beginPath(); ctx.arc(cam.ax, cam.ay, R + 7, 0, TAU); ctx.stroke(); ctx.restore();
    }
    return any;
  }
  g.SL.web = { drawUniverse: drawUniverse, drawWeb: drawWeb, setup: setup };
})(typeof window !== "undefined" ? window : globalThis);
