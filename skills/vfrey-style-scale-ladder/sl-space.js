// Scale Ladder, the space scales: Earth, Moon, Sun, planets, nearby stars, the Milky Way. All sizes and distances are TRUE (see NOTES / reference.md).
// World coordinates are metres, y down, origin = YOU (the pin). cam = { ppm (px per metre), ax, ay (the YOU point on screen), t, sunAng }.
// A body smaller than 1.5 px is a marker (a ring or a glow), never an enlarged disc passed off as to scale.
(function (g) {
  "use strict";
  var S = g.SL, C = S.C, PAL = S.PAL, TAU = S.TAU, clamp = S.clamp, smooth = S.smooth, rng = S.rng, mixc = S.mix;
  var YEAR = 60;      // film seconds per Earth year in the planet views (1 s = 3 days)
  var MOON_S = 13.7;   // film seconds per Moon orbit (27.32 days; 1 s = 2 days)

  // ------------------------------------------------------------------ Earth
  var LAT0 = 11.94 * Math.PI / 180, LON0 = 108.44 * Math.PI / 180; // the pin: a hill town in the Central Highlands of Vietnam
  var CITIES = [[21.03, 105.85], [10.82, 106.63], [13.76, 100.5], [11.56, 104.92], [14.6, 120.98], [1.35, 103.82], [3.14, 101.69], [-6.21, 106.85], [22.32, 114.17], [23.13, 113.26], [31.23, 121.47], [39.9, 116.41], [25.03, 121.57], [35.68, 139.69], [37.57, 126.98], [28.61, 77.21], [19.08, 72.88], [23.81, 90.41], [22.57, 88.36], [16.84, 96.17], [25.2, 55.27], [-31.95, 115.86], [-33.87, 151.21], [-27.47, 153.03], [34.69, 135.5], [30.04, 31.24], [41.01, 28.98], [55.75, 37.62], [51.5, -0.12], [48.85, 2.35], [40.71, -74.0], [34.05, -118.24], [19.43, -99.13], [-23.55, -46.63], [6.52, 3.38], [-1.29, 36.82]];
  function proj(lat, lon, R, cx, cy) { // orthographic: [x, y, visible, cos c]
    var dl = lon - LON0, cl = Math.cos(lat), cc = Math.sin(LAT0) * Math.sin(lat) + Math.cos(LAT0) * cl * Math.cos(dl);
    return [cx + R * cl * Math.sin(dl), cy - R * (Math.cos(LAT0) * Math.sin(lat) - Math.sin(LAT0) * cl * Math.cos(dl)), cc >= 0, cc];
  }
  // ---- the globe is a raster: every pixel of the disc is looked up in an equirectangular land mask (Natural Earth 1:110m, public domain)
  var MW = 2160, MH = 1080, mask = null, shallow = null, clouds = null, terr = null, CW = 1024, CH = 512;
  function earthSetup() {
    if (mask) return;
    var cv = document.createElement("canvas"); cv.width = MW; cv.height = MH; var x = cv.getContext("2d");
    x.fillStyle = "#000"; x.fillRect(0, 0, MW, MH); x.fillStyle = "#fff";
    if (typeof SL_LAND !== "undefined") for (var off = -1; off <= 1; off++) {
      x.beginPath();
      for (var i = 0; i < SL_LAND.length; i++) { var ring = SL_LAND[i]; for (var j = 0; j < ring.length; j++) { var px = (ring[j][0] + 180) / 360 * MW + off * MW, py = (90 - ring[j][1]) / 180 * MH; if (j) x.lineTo(px, py); else x.moveTo(px, py); } x.closePath(); }
      x.fill("evenodd");
    }
    var d = x.getImageData(0, 0, MW, MH).data; mask = new Uint8Array(MW * MH); for (var k = 0; k < mask.length; k++) mask[k] = d[k * 4];
    // blurred copy: how close to land (for the shallow-water tint)
    var bc = document.createElement("canvas"); bc.width = MW / 2; bc.height = MH / 2; var bx = bc.getContext("2d"); bx.filter = "blur(5px)"; bx.drawImage(cv, 0, 0, MW / 2, MH / 2); var bd = bx.getImageData(0, 0, MW / 2, MH / 2).data;
    shallow = new Uint8Array(bd.length / 4); for (var q = 0; q < shallow.length; q++) shallow[q] = bd[q * 4];
    // cloud and terrain textures from seeded noise, seamless in longitude
    var n1 = S.noiser(555), n2 = S.noiser(556), n3 = S.noiser(557);
    clouds = new Float32Array(CW * CH); terr = new Float32Array(CW * CH);
    function per(nz, u, v, fx, fy) { var a = nz(u * fx, v * fy), b = nz(u * fx - fx, v * fy); return a * (1 - u) + b * u; } // wraps in u
    for (var yy = 0; yy < CH; yy++) for (var xx = 0; xx < CW; xx++) {
      var u = xx / CW, v = yy / CH;
      clouds[yy * CW + xx] = 0.5 * per(n1, u, v, 6, 3) + 0.3 * per(n1, u, v, 14, 7) + 0.2 * per(n2, u, v, 32, 16);
      terr[yy * CW + xx] = 0.55 * per(n3, u, v, 5, 2.5) + 0.3 * per(n3, u, v, 14, 7) + 0.15 * per(n2, u, v, 40, 20);
    }
  }
  var LAND_DEEP = [78, 143, 92], LAND_LIGHT = [139, 179, 107], SAND = [217, 189, 130], SNOW = [236, 244, 250];
  function drawEarth(ctx, cam) {
    var R = C.R_EARTH * cam.ppm, cx = cam.ax, cy = cam.ay;
    if (R > 4000) return;
    if (R < 1.4) { ctx.fillStyle = "#7cc4ff"; ctx.beginPath(); ctx.arc(cx, cy, 1.5, 0, TAU); ctx.fill(); return; }
    earthSetup();
    var light = cam.sunAng == null ? Math.PI : cam.sunAng, Lx = Math.cos(light), Ly = -Math.sin(light); // toward the Sun, y up
    // atmosphere glow outside the limb
    if (R < 1500) { var ag = ctx.createRadialGradient(cx, cy, R * 0.97, cx, cy, R * 1.13); ag.addColorStop(0, "rgba(130,200,255,0.55)"); ag.addColorStop(1, "rgba(130,200,255,0)"); ctx.fillStyle = ag; ctx.beginPath(); ctx.arc(cx, cy, R * 1.13, 0, TAU); ctx.fill(); }
    var x0 = Math.max(0, Math.floor(cx - R)), x1 = Math.min(720, Math.ceil(cx + R)), y0 = Math.max(0, Math.floor(cy - R)), y1 = Math.min(1280, Math.ceil(cy + R));
    var w = x1 - x0, h = y1 - y0; if (w <= 0 || h <= 0) return;
    var rq = Math.min(SL.K || 1.5, Math.sqrt(520000 / (w * h))); rq = Math.max(rq, 0.4); var bw = Math.max(2, Math.round(w * rq)), bh = Math.max(2, Math.round(h * rq));
    if (!drawEarth.buf || drawEarth.buf.width !== bw || drawEarth.buf.height !== bh) { drawEarth.buf = document.createElement("canvas"); drawEarth.buf.width = bw; drawEarth.buf.height = bh; drawEarth.bx = drawEarth.buf.getContext("2d"); }
    var img = drawEarth.bx.createImageData(bw, bh), dd = img.data, sp0 = Math.sin(LAT0), cp0 = Math.cos(LAT0), tshift = cam.t * 0.004;
    for (var py = 0; py < bh; py++) {
      var sy = y0 + (py + 0.5) / rq, ny = (cy - sy) / R;
      for (var px = 0; px < bw; px++) {
        var sx = x0 + (px + 0.5) / rq, nx = (sx - cx) / R, r2 = nx * nx + ny * ny, o = (py * bw + px) * 4;
        if (r2 >= 1) { dd[o + 3] = 0; continue; }
        var nz = Math.sqrt(1 - r2), lat = Math.asin(ny * cp0 + nz * sp0), lon = LON0 + Math.atan2(nx, nz * cp0 - ny * sp0);
        if (lon > Math.PI) lon -= TAU; else if (lon < -Math.PI) lon += TAU;
        var mu = (lon + Math.PI) / TAU, mv = (Math.PI / 2 - lat) / Math.PI, mi = Math.min(MH - 1, (mv * MH) | 0) * MW + Math.min(MW - 1, (mu * MW) | 0);
        var land = mask[mi] > 127, tr = terr[Math.min(CH - 1, (mv * CH) | 0) * CW + Math.min(CW - 1, (mu * CW) | 0)], alat = Math.abs(lat);
        var r, g, b;
        if (land) {
          var k = clamp((tr - 0.35) * 2.2, 0, 1); r = LAND_DEEP[0] + (LAND_LIGHT[0] - LAND_DEEP[0]) * k; g = LAND_DEEP[1] + (LAND_LIGHT[1] - LAND_DEEP[1]) * k; b = LAND_DEEP[2] + (LAND_LIGHT[2] - LAND_DEEP[2]) * k;
          var dry = smooth(alat, 0.22, 0.36) * (1 - smooth(alat, 0.6, 0.75)) * smooth(tr, 0.42, 0.62); r += (SAND[0] - r) * dry; g += (SAND[1] - g) * dry; b += (SAND[2] - b) * dry;
          var snow = smooth(alat, 1.12, 1.3) + smooth(lat, 1.0, 1.12) * smooth(lon, -0.9, -0.5) * (1 - smooth(lon, -0.2, 0.1)); snow = clamp(snow, 0, 1); r += (SNOW[0] - r) * snow; g += (SNOW[1] - g) * snow; b += (SNOW[2] - b) * snow;
        } else {
          var sh = shallow[Math.min(MH / 2 - 1, (mv * MH / 2) | 0) * (MW / 2) + Math.min(MW / 2 - 1, (mu * MW / 2) | 0)] / 255, ks = smooth(sh, 0.04, 0.5);
          r = 18 + (52 - 18) * ks; g = 66 + (150 - 66) * ks; b = 130 + (190 - 130) * ks;
          r += 30 * (tr - 0.5); g += 30 * (tr - 0.5); // a little swell in the colour
        }
        var ndl = (nx * Lx + ny * Ly) * 0.8 + nz * 0.5, day = smooth(ndl, -0.07, 0.24);
        // clouds drift east
        var cu = ((mu + tshift) % 1 + 1) % 1, cc = clouds[Math.min(CH - 1, (mv * CH) | 0) * CW + Math.min(CW - 1, (cu * CW) | 0)], ca = smooth(cc, 0.52, 0.7) * 0.85;
        r += (250 - r) * ca; g += (252 - g) * ca; b += (255 - b) * ca;
        // lighting: day side lit, night side deep blue; a warm band on the terminator (dusk)
        var lit = 0.38 + 0.62 * clamp(ndl * 1.4 + 0.25, 0, 1);
        var nr = r * 0.07 + 6, ng = g * 0.09 + 12, nb = b * 0.16 + 32; // night
        r = nr + (r * lit - nr) * day; g = ng + (g * lit - ng) * day; b = nb + (b * lit - nb) * day;
        var dusk = Math.exp(-(ndl * ndl) / 0.03) * 0.2; r += (255 - r) * dusk * 0.8; g += (140 - g) * dusk * 0.6; b += (84 - b) * dusk * 0.5;
        var limb = Math.pow(nz, 0.45); r *= 0.5 + 0.5 * limb; g *= 0.5 + 0.5 * limb; b *= 0.52 + 0.48 * limb;
        var rim = smooth(1 - nz, 0.55, 1) * (0.2 + 0.8 * clamp(ndl + 0.5, 0, 1)); r += (130 - r) * rim * 0.5; g += (200 - g) * rim * 0.55; b += (255 - b) * rim * 0.6;
        dd[o] = r > 255 ? 255 : r; dd[o + 1] = g > 255 ? 255 : g; dd[o + 2] = b > 255 ? 255 : b;
        var edge = (1 - Math.sqrt(r2)) * R; dd[o + 3] = edge >= 1 ? 255 : edge * 255;
      }
    }
    drawEarth.bx.putImageData(img, 0, 0);
    ctx.drawImage(drawEarth.buf, 0, 0, bw, bh, x0, y0, w, h);
    // city lights on the night side
    var cosL = Lx, sinL = Ly;
    for (var m = 0; m < CITIES.length; m++) {
      var pc = proj(CITIES[m][0] * Math.PI / 180, CITIES[m][1] * Math.PI / 180, R, cx, cy); if (!pc[2]) continue;
      var rx = (pc[0] - cx) / R, ry = (cy - pc[1]) / R, toSun = (rx * cosL + ry * sinL) * 0.8 + Math.sqrt(Math.max(0, 1 - rx * rx - ry * ry)) * 0.5; if (toSun > 0.05) continue;
      var a2 = clamp(-(toSun - 0.05) * 3.5, 0, 1) * (0.75 + 0.25 * Math.sin(cam.t * 2 + m)) * smooth(R, 30, 90);
      ctx.fillStyle = "rgba(255,217,138," + a2 + ")"; ctx.beginPath(); ctx.arc(pc[0], pc[1], Math.max(0.9, R / 100), 0, TAU); ctx.fill();
      ctx.fillStyle = "rgba(255,200,110," + a2 * 0.3 + ")"; ctx.beginPath(); ctx.arc(pc[0], pc[1], Math.max(2.2, R / 38), 0, TAU); ctx.fill();
    }
  }
  // the terrain wash: what the ground looks like while the Earth is still bigger than the picture (land colour with soft relief and contour lines)
  var washCv = null, washCx = null, noise1 = null, noise2 = null;
  function hash2(i, j) { var h = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return h - Math.floor(h); }
  function drawWash(ctx, cam, alpha) {
    if (alpha <= 0.01) return;
    var w = 288, h = 512;
    if (!washCv) { washCv = document.createElement("canvas"); washCv.width = w; washCv.height = h; washCx = washCv.getContext("2d"); noise1 = S.noiser(901); noise2 = S.noiser(902); }
    var id = washCx.createImageData(w, h), d = id.data, sc = 720 / w, ppm = cam.ppm;
    var CS = [900, 9000], ca = Math.cos(0.42), sa = Math.sin(0.42);
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      var wx = (x * sc - cam.ax) / ppm, wy = (y * sc - cam.ay) / ppm;
      var n = 0.5 * noise1(wx / 80000, wy / 80000) + 0.3 * noise1(wx / 12000 + 7, wy / 12000) + 0.2 * noise2(wx / 2200, wy / 2200);
      var n2 = 0.5 * noise1((wx + 600) / 80000, wy / 80000) + 0.3 * noise1((wx + 600) / 12000 + 7, wy / 12000) + 0.2 * noise2((wx + 600) / 2200, wy / 2200);
      var sh = clamp(0.5 + (n - n2) * 14, 0.2, 0.8), k = clamp(n * 1.6 - 0.35, 0, 1);
      var cr = 92 + (156 - 92) * k, cg = 136 + (184 - 136) * k, cb = 90 + (112 - 90) * k;
      // patchwork of fields and blocks: crisp cells with a darker edge, faded out when a cell is under 5 px
      var ux = wx * ca + wy * sa, uy = -wx * sa + wy * ca, edge = 0;
      for (var o = 0; o < 2; o++) {
        var cs = CS[o], cpx = cs * ppm, fa = smooth(cpx, 4, 12) * (1 - smooth(cpx, 500, 900)); if (fa <= 0.01) continue;
        var gx = ux / cs, gy = uy / cs, ix = Math.floor(gx), iy = Math.floor(gy), hv = hash2(ix + o * 17, iy), fx = gx - ix, fy = gy - iy;
        var dm = Math.min(fx, 1 - fx, fy, 1 - fy) * cpx; // px to the nearest edge
        var tone = (hv - 0.5) * (o ? 0.22 : 0.3) * fa; var kind = hash2(ix * 3 + o, iy * 7);
        cr *= 1 + tone; cg *= 1 + tone * 0.8; cb *= 1 + tone * (kind > 0.8 ? 1.6 : 0.6);
        if (kind > 0.86 && o === 0) { cr += (196 - cr) * 0.35 * fa; cg += (170 - cg) * 0.3 * fa; cb += (104 - cb) * 0.2 * fa; } // a ploughed field
        edge = Math.max(edge, (1 - smooth(dm, 0.2, 1.3)) * fa * (o ? 0.5 : 0.28));
      }
      // rivers: a thin ridge of the noise
      var rv = Math.abs(noise1(wx / 30000 + 3, wy / 30000 + 5) - 0.5), rw = 0.012 * (0.4 + 2.2 * smooth(ppm * 30000, 6, 80)), river = 1 - smooth(rv, rw * 0.4, rw);
      var lit = 0.62 + 0.55 * sh, i4 = (y * w + x) * 4; var rr2 = cr * lit * (1 - edge), gg2 = cg * lit * (1 - edge), bb2 = cb * lit * (1 - edge);
      if (river > 0.02) { rr2 += (60 - rr2) * river; gg2 += (130 - gg2) * river; bb2 += (178 - bb2) * river; }
      d[i4] = rr2; d[i4 + 1] = gg2; d[i4 + 2] = bb2; d[i4 + 3] = 255;
    }
    washCx.putImageData(id, 0, 0);
    ctx.save(); ctx.globalAlpha = alpha; ctx.imageSmoothingEnabled = true; ctx.drawImage(washCv, 0, 0, w, h, 0, 0, 720, 1280); ctx.restore();
  }

  // ------------------------------------------------------------------ Moon
  function moonAng(t) { return -1.75 + TAU * t / MOON_S; } // t counts from the moment the Moon level is reached
  function drawMoon(ctx, cam) {
    var pxr = C.D_MOON * cam.ppm; if (pxr < 5 || pxr > 4000) return;
    var a = clamp(smooth(pxr, 5, 30) * (1 - smooth(pxr, 900, 2400)), 0, 1); if (a <= 0.01) return;
    var cx = cam.ax, cy = cam.ay, th = moonAng(cam.moonT == null ? cam.t : cam.moonT);
    ctx.save(); ctx.globalAlpha = a;
    // distance rings every 100,000 km, a light grid so the eye can read how far
    ctx.strokeStyle = "rgba(247,236,212,0.12)"; ctx.lineWidth = 1;
    for (var k = 1; k <= 6; k++) { var rr = k * 1e8 * cam.ppm; if (rr < 6 || rr > 900) continue; ctx.beginPath(); ctx.arc(cx, cy, rr, 0, TAU); ctx.stroke(); }
    // the orbit: a dashed cream ring with 12 ticks
    ctx.strokeStyle = "rgba(247,236,212,0.7)"; ctx.lineWidth = 1.8; ctx.setLineDash([7, 7]); ctx.beginPath(); ctx.arc(cx, cy, pxr, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
    ctx.lineWidth = 2; for (var j = 0; j < 12; j++) { var aa = j / 12 * TAU; ctx.beginPath(); ctx.moveTo(cx + Math.cos(aa) * (pxr - 6), cy + Math.sin(aa) * (pxr - 6)); ctx.lineTo(cx + Math.cos(aa) * (pxr + 6), cy + Math.sin(aa) * (pxr + 6)); ctx.stroke(); }
    // 30 Earths in a row along the line to the Moon: the real ratio is 30.2 Earth diameters
    var ed = 2 * C.R_EARTH * cam.ppm;
    if (ed > 2.2) for (var e = 1; e <= 30; e++) { var d = e * ed, ex = cx + Math.cos(th) * d, ey = cy + Math.sin(th) * d; var gg = ctx.createRadialGradient(ex - ed * 0.15, ey - ed * 0.15, 0, ex, ey, ed * 0.55); gg.addColorStop(0, "#58b6e6"); gg.addColorStop(1, "#1d5f9a"); ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(ex, ey, ed / 2 * 0.94, 0, TAU); ctx.fill(); ctx.fillStyle = "rgba(120,180,100,0.9)"; ctx.beginPath(); ctx.arc(ex + ed * 0.08, ey - ed * 0.02, ed * 0.17, 0, TAU); ctx.fill(); }
    // the Moon at its true size (a disc of 1.4 px) with a soft glow so it can be found
    var mx = cx + Math.cos(th) * pxr, my = cy + Math.sin(th) * pxr, mr = Math.max(1.4, C.R_MOON * cam.ppm);
    var mg = ctx.createRadialGradient(mx, my, 0, mx, my, 16); mg.addColorStop(0, "rgba(255,244,214,0.75)"); mg.addColorStop(1, "rgba(255,244,214,0)"); ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, 16, 0, TAU); ctx.fill();
    ctx.fillStyle = "#fff4d6"; ctx.beginPath(); ctx.arc(mx, my, mr, 0, TAU); ctx.fill();
    // both bodies are marked with a ring so a 5 px Earth and a 2 px Moon can be found
    ctx.strokeStyle = "rgba(255,244,214,0.9)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(mx, my, 13, 0, TAU); ctx.stroke();
    ctx.strokeStyle = "rgba(124,196,255,0.9)"; ctx.beginPath(); ctx.arc(cx, cy, 13, 0, TAU); ctx.stroke();
    ctx.restore();
  }

  // ------------------------------------------------------------------ Sun, planets, belts
  function sunPos(cam) { // the Sun, 1 AU from the pin, in the direction cam.sunAng
    var a = cam.sunAng == null ? Math.PI : cam.sunAng; return [cam.ax + Math.cos(a) * C.AU * cam.ppm, cam.ay + Math.sin(a) * C.AU * cam.ppm, a];
  }
  var beltData = null;
  function beltSetup() {
    if (beltData) return beltData;
    var r = rng(4242), ast = [], kui = [];
    for (var i = 0; i < 1400; i++) { var a = 2.2 + r() * 1.0 + (r() - 0.5) * 0.3, th = r() * TAU; ast.push([a, th, 0.5 + r() * 1.1]); }
    for (var k = 0; k < 2200; k++) { var a2 = 30 + Math.pow(r(), 1.4) * 20 + (r() - 0.5) * 2, th2 = r() * TAU; kui.push([a2, th2, 0.5 + r() * 0.9]); }
    beltData = { ast: ast, kui: kui }; return beltData;
  }
  function drawSolar(ctx, cam) {
    var sp = sunPos(cam), sx = sp[0], sy = sp[1], a0 = sp[2], ppa = C.AU * cam.ppm; // px per AU
    var sunPx = C.R_SUN * cam.ppm;
    if (ppa < 1.5 || ppa > 2000) return;
    var vis = clamp(smooth(ppa, 1.5, 5) * (1 - smooth(ppa, 700, 1800)), 0, 1); if (vis <= 0.01) return;
    ctx.save(); ctx.globalAlpha = vis;
    var B = beltSetup();
    // belts: tiny dots at true radii (asteroid belt 2.2 to 3.2 AU, Kuiper belt 30 to 50 AU)
    if (ppa * 2.2 > 14 && ppa * 3.2 < 460) { ctx.fillStyle = "rgba(230,210,180,0.07)"; ctx.beginPath(); ctx.arc(sx, sy, ppa * 3.2, 0, TAU); ctx.arc(sx, sy, ppa * 2.2, 0, TAU, true); ctx.fill(); }
    if (ppa * 30 > 100 && ppa * 50 < 1400) { ctx.fillStyle = "rgba(150,190,255,0.17)"; ctx.beginPath(); ctx.arc(sx, sy, ppa * 50, 0, TAU); ctx.arc(sx, sy, ppa * 30, 0, TAU, true); ctx.fill(); }
    if (ppa * 2.2 > 14) { ctx.fillStyle = "rgba(230,210,180,0.8)"; B.ast.forEach(function (p) { var th = p[1] + a0 + TAU * (Math.pow(p[0], -1.5) - 1) * cam.t / YEAR, x = sx + Math.cos(th) * p[0] * ppa, y = sy + Math.sin(th) * p[0] * ppa; if (x < -4 || x > 724 || y < -4 || y > 1284) return; ctx.fillRect(x, y, p[2], p[2]); }); }
    if (ppa * 30 > 100 && ppa * 30 < 5000) { ctx.fillStyle = "rgba(170,210,255,0.85)"; B.kui.forEach(function (p) { var th = p[1] + a0 + TAU * (Math.pow(p[0], -1.5) - 1) * cam.t / YEAR, x = sx + Math.cos(th) * p[0] * ppa, y = sy + Math.sin(th) * p[0] * ppa; if (x < -4 || x > 724 || y < -4 || y > 1284) return; ctx.fillRect(x, y, p[2] * (ppa < 60 ? 1.7 : 1), p[2] * (ppa < 60 ? 1.7 : 1)); }); }
    // orbits: cream hairlines, with the planets on them in a frame that keeps the Sun-Earth line still (1 s = 3 days)
    S.PLANETS.forEach(function (pl) {
      var rr = pl.a * ppa; if (rr < 5) return;
      if (rr - Math.max(Math.hypot(sx, sy), Math.hypot(720 - sx, sy), Math.hypot(sx, 1280 - sy), Math.hypot(720 - sx, 1280 - sy)) > 30) return; // a ring wholly off the screen costs the renderer seconds; skip it
      ctx.strokeStyle = pl.n === "Earth" ? "rgba(247,236,212,0.85)" : ppa < 60 ? pl.col : "rgba(247,236,212,0.34)"; ctx.globalAlpha = vis * (ppa < 60 ? 0.7 : 1); ctx.lineWidth = pl.n === "Earth" ? 2 : 1.3; ctx.beginPath(); ctx.arc(sx, sy, rr, 0, TAU); ctx.stroke();
      if (pl.n === "Earth") return;
      var th = a0 + 2 * Math.PI * (1 / pl.T - 1) * cam.t / YEAR + pl.a * 3.1, x = sx + Math.cos(th) * rr, y = sy + Math.sin(th) * rr;
      var sg = (1 / pl.T - 1) > 0 ? 1 : -1; ctx.strokeStyle = pl.col; ctx.globalAlpha = vis * 0.55; ctx.lineWidth = 2.6; ctx.lineCap = "round"; ctx.beginPath(); if (sg > 0) ctx.arc(sx, sy, rr, th - 0.45, th); else ctx.arc(sx, sy, rr, th, th + 0.45); ctx.stroke(); ctx.globalAlpha = vis;
      var pr = Math.max(ppa > 60 ? 6.5 : 2.2, pl.r * cam.ppm); ctx.fillStyle = pl.col; ctx.beginPath(); ctx.arc(x, y, pr, 0, TAU); ctx.fill();
      if (ppa > 60) { ctx.strokeStyle = "rgba(247,236,212,0.9)"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(x, y, pr + 1.5, 0, TAU); ctx.stroke(); } else if (pr < 4) { ctx.strokeStyle = pl.col; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(x, y, 9, 0, TAU); ctx.stroke(); }
    });
    // Pluto: an eccentric orbit (a 39.48 AU, e 0.2488) drawn as an ellipse with the Sun at a focus, and the dwarf planet on it
    if (ppa * 49 < 1400 && ppa * 30 > 100) {
      var pa = 39.48 * ppa, pe = 0.2488, pb = pa * Math.sqrt(1 - pe * pe), pw = a0 + 0.9, pc = pa * pe;
      ctx.save(); ctx.translate(sx, sy); ctx.rotate(pw); ctx.strokeStyle = "rgba(247,236,212,0.7)"; ctx.lineWidth = 1.8; ctx.setLineDash([5, 6]); ctx.beginPath(); ctx.ellipse(-pc, 0, pa, pb, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      var pM = 2.1 + TAU * (1 / 247.9 - 1) * cam.t / YEAR, pE = pM; for (var ki = 0; ki < 6; ki++) pE = pM + pe * Math.sin(pE);
      var px2 = pa * (Math.cos(pE) - pe), py2 = pb * Math.sin(pE); ctx.fillStyle = "#e8d2b0"; ctx.beginPath(); ctx.arc(px2, py2, 6, 0, TAU); ctx.fill(); ctx.strokeStyle = "rgba(247,236,212,0.95)"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(px2, py2, 9, 0, TAU); ctx.stroke(); ctx.restore();
    }
    // sunlight: a wide warm wash from the Sun, and a protractor of ticks around the Earth's orbit
    var wr = Math.min(1100, ppa * 2.4), wg = ctx.createRadialGradient(sx, sy, 0, sx, sy, wr); wg.addColorStop(0, "rgba(255,170,90,0.20)"); wg.addColorStop(0.5, "rgba(255,150,80,0.06)"); wg.addColorStop(1, "rgba(255,150,80,0)"); ctx.fillStyle = wg; ctx.beginPath(); ctx.arc(sx, sy, wr, 0, TAU); ctx.fill();
    if (ppa > 90 && ppa < 700) { var er = ppa; ctx.strokeStyle = "rgba(247,236,212,0.5)"; ctx.lineWidth = 1.3; for (var tk = 0; tk < 72; tk++) { var ta = tk / 72 * TAU, big = tk % 6 === 0, t0 = er + 4, t1 = er + (big ? 15 : 8); ctx.beginPath(); ctx.moveTo(sx + Math.cos(ta) * t0, sy + Math.sin(ta) * t0); ctx.lineTo(sx + Math.cos(ta) * t1, sy + Math.sin(ta) * t1); ctx.stroke(); } }
    // the Sun: true disc, then a warm glow so it can be found, then slow rays
    var gl = ctx.createRadialGradient(sx, sy, 0, sx, sy, 62); gl.addColorStop(0, "rgba(255,225,140,0.95)"); gl.addColorStop(0.12, "rgba(255,190,90,0.6)"); gl.addColorStop(0.5, "rgba(255,150,70,0.16)"); gl.addColorStop(1, "rgba(255,140,60,0)");
    ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(sx, sy, 62, 0, TAU); ctx.fill();
    ctx.save(); ctx.translate(sx, sy); ctx.rotate(cam.t * 0.05); ctx.strokeStyle = "rgba(255,226,150,0.65)"; ctx.lineWidth = 2; ctx.lineCap = "round";
    for (var i = 0; i < 16; i++) { var aa = i / 16 * TAU, r0 = 9, r1 = i % 2 ? 17 : 24; ctx.beginPath(); ctx.moveTo(Math.cos(aa) * r0, Math.sin(aa) * r0); ctx.lineTo(Math.cos(aa) * r1, Math.sin(aa) * r1); ctx.stroke(); }
    ctx.restore();
    ctx.fillStyle = "#fff0b8"; ctx.beginPath(); ctx.arc(sx, sy, Math.max(2.2, sunPx), 0, TAU); ctx.fill();
    ctx.restore();
  }
  // a pulse of light going from the Sun to the Earth (8 min 19 s in real life), repeated
  function lightPulse(ctx, cam, period) {
    var sp = sunPos(cam), p = ((cam.t % period) / period), x = sp[0] + (cam.ax - sp[0]) * p, y = sp[1] + (cam.ay - sp[1]) * p;
    var gg = ctx.createRadialGradient(x, y, 0, x, y, 14); gg.addColorStop(0, "rgba(255,246,200,1)"); gg.addColorStop(1, "rgba(255,246,200,0)"); ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(x, y, 14, 0, TAU); ctx.fill();
  }

  // ------------------------------------------------------------------ the nearest stars (distance is true, the angle is the right ascension)
  // [name, distance in light-years, RA hours, class colour, marker radius]  (RECONS / Wikipedia "List of nearest stars", J2000)
  var STARS = [
    ["Proxima Centauri", 4.2465, 14.495, "#ff8a5c", 4.5], ["Alpha Centauri A", 4.3441, 14.66, "#ffe39a", 5.5], ["Alpha Centauri B", 4.3441, 14.66, "#ffb766", 4.5],
    ["Barnard's Star", 5.9629, 17.963, "#ff8a5c", 4.2], ["Luhman 16", 6.5102, 10.822, "#c98a5f", 3.4], ["Wolf 359", 7.856, 10.941, "#ff7a55", 3.8],
    ["Lalande 21185", 8.3044, 11.056, "#ff9a66", 4.0], ["Sirius", 8.7094, 6.752, "#dff0ff", 7.0], ["Gliese 65", 8.77, 1.65, "#ff7a55", 3.8],
    ["Ross 154", 9.7063, 18.83, "#ff7a55", 3.8], ["Ross 248", 10.3057, 23.698, "#ff7a55", 3.8], ["Epsilon Eridani", 10.4749, 3.549, "#ffc27a", 5.0],
    ["Lacaille 9352", 10.7241, 23.098, "#ff9a66", 4.2], ["Ross 128", 11.0074, 11.796, "#ff8a5c", 3.8], ["EZ Aquarii", 11.109, 22.643, "#ff7a55", 3.8],
    ["61 Cygni", 11.4039, 21.115, "#ffb766", 4.6], ["Procyon", 11.463, 7.655, "#fff3d0", 6.2], ["Struve 2398", 11.4908, 18.713, "#ff9a66", 4.0]
  ];
  var starFieldData = null;
  function starfield() {
    if (starFieldData) return starFieldData;
    var r = rng(8080), a = []; for (var i = 0; i < 90; i++) a.push([r() * 720, r() * 1280, 0.5 + r() * 1.2, r() * TAU, 0.8 + r() * 2]); starFieldData = a; return a;
  }
  var PROX_SCREEN = -0.75; // radians: where Proxima points on the screen (up and to the right)
  function starAng(raH) { return PROX_SCREEN - (raH - 14.495) * 15 * Math.PI / 180; }
  function proxPos(cam) { var p = STARS[0], d = p[1] * C.LY * cam.ppm, a = starAng(p[2]); return [cam.ax + Math.cos(a) * d, cam.ay + Math.sin(a) * d, d]; }
  function drawNearby(ctx, cam) {
    var ppl = C.LY * cam.ppm; // px per light-year
    var vis = clamp(smooth(ppl, 3, 11) * (1 - smooth(ppl, 400, 900)), 0, 1); if (vis <= 0.01) return;
    ctx.save(); ctx.globalAlpha = vis;
    // distance rings at 5 and 10 light-years: dashed cream; the dots sit at their true distance, the angle is the right ascension
    [5, 10].forEach(function (R) { ctx.strokeStyle = "rgba(247,236,212,0.38)"; ctx.lineWidth = 1.5; ctx.setLineDash([6, 8]); ctx.beginPath(); ctx.arc(cam.ax, cam.ay, R * ppl, 0, TAU); ctx.stroke(); ctx.setLineDash([]); });
    for (var h = 0; h < 24; h++) { var aa = starAng(h), r0 = 10.4 * ppl, r1 = 10.4 * ppl + (h % 6 === 0 ? 14 : 7); ctx.strokeStyle = "rgba(247,236,212,0.4)"; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(cam.ax + Math.cos(aa) * r0, cam.ay + Math.sin(aa) * r0); ctx.lineTo(cam.ax + Math.cos(aa) * r1, cam.ay + Math.sin(aa) * r1); ctx.stroke(); }
    STARS.forEach(function (s, i) {
      var d = s[1] * ppl, a = starAng(s[2]), x = cam.ax + Math.cos(a) * d, y = cam.ay + Math.sin(a) * d + (s[0] === "Alpha Centauri B" ? 5 : 0), tw = 0.8 + 0.2 * Math.sin(cam.t * 2.3 + i * 1.7);
      var gg = ctx.createRadialGradient(x, y, 0, x, y, s[4] * 6.5); gg.addColorStop(0, s[3]); gg.addColorStop(0.15, s[3]); gg.addColorStop(1, "rgba(255,255,255,0)");
      ctx.globalAlpha = vis * 0.12; ctx.strokeStyle = "#f7ecd4"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(cam.ax, cam.ay); ctx.lineTo(x, y); ctx.stroke();
      ctx.globalAlpha = vis * 0.75 * tw; ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(x, y, s[4] * 6.5, 0, TAU); ctx.fill();
      ctx.globalAlpha = vis; ctx.fillStyle = s[3]; ctx.beginPath(); ctx.arc(x, y, s[4] * 1.5, 0, TAU); ctx.fill(); ctx.fillStyle = "rgba(255,255,255,0.9)"; ctx.beginPath(); ctx.arc(x, y, s[4] * 0.45, 0, TAU); ctx.fill();
      if (s[4] > 4.4) { ctx.strokeStyle = s[3]; ctx.lineWidth = 1.4; ctx.globalAlpha = vis * 0.8; ctx.beginPath(); ctx.moveTo(x - s[4] * 1.8, y); ctx.lineTo(x + s[4] * 1.8, y); ctx.moveTo(x, y - s[4] * 1.8); ctx.lineTo(x, y + s[4] * 1.8); ctx.stroke(); }
    });
    ctx.restore();
  }

  // ------------------------------------------------------------------ the Milky Way (schematic arms; the Sun is where it truly is)
  var galCv = null, GAL_EXT = 56000, GAL_PX = 1200;
  function galaxySetup() {
    if (galCv) return galCv;
    galCv = document.createElement("canvas"); galCv.width = galCv.height = GAL_PX; var gx = galCv.getContext("2d");
    var r = rng(1357), cx = GAL_PX / 2, cy = GAL_PX / 2, ppl = GAL_PX / (2 * GAL_EXT); // px per light-year in the buffer
    gx.fillStyle = "rgba(0,0,0,0)"; gx.clearRect(0, 0, GAL_PX, GAL_PX);
    // halo glow of the disc
    var dg = gx.createRadialGradient(cx, cy, 0, cx, cy, 50000 * ppl); dg.addColorStop(0, "rgba(255,225,170,0.30)"); dg.addColorStop(0.35, "rgba(170,205,255,0.10)"); dg.addColorStop(1, "rgba(170,205,255,0)");
    gx.fillStyle = dg; gx.fillRect(0, 0, GAL_PX, GAL_PX);
    gx.globalCompositeOperation = "lighter";
    var pitch = 13 * Math.PI / 180, k = Math.tan(pitch), A = 26700 / Math.exp(k * 0); // arm radius at angle: r = A * exp(k * (th - phase)); the Sun sits between two arms
    // arms: 4 log spirals; the phase is chosen so the Sun (26,700 ly, straight below the centre) is midway between two arms
    var sunTh = Math.PI / 2; // screen angle of the Sun from the centre (down)
    var ratio = Math.exp(k * Math.PI / 2); // radius ratio between arms 90 degrees apart
    var armPhase = sunTh - Math.log(26700 / Math.sqrt(ratio) / 4800) / k; // arm 0 passes at radius 26700/sqrt(ratio) at the Sun's azimuth
    for (var arm = 0; arm < 4; arm++) {
      var strong = arm === 0 || arm === 2 ? 1 : 0.55, ph = armPhase + arm * Math.PI / 2;
      for (var i = 0; i < 5200 * strong; i++) {
        var th = ph + Math.pow(r(), 0.8) * (Math.log(50000 / 4800) / k), rad = 4800 * Math.exp(k * (th - ph));
        var jitter = (r() + r() + r() - 1.5) * rad * 0.07, ang = -th + (r() - 0.5) * 0.05; // minus: the arms wind clockwise on screen
        var x = cx + (Math.cos(ang) * (rad + jitter)) * ppl, y = cy + (Math.sin(ang) * (rad + jitter)) * ppl;
        var cc = r(), col = cc < 0.55 ? "170,205,255" : cc < 0.8 ? "255,245,225" : "255,190,120";
        var a1 = (0.06 + 0.2 * r()) * (1.1 - rad / 62000), rr0 = 0.6 + r() * 1.3; gx.fillStyle = "rgba(" + col + "," + a1 + ")"; gx.beginPath(); gx.arc(x, y, rr0, 0, TAU); gx.fill();
        if (i % 6 === 0) { gx.fillStyle = "rgba(" + col + "," + a1 * 0.12 + ")"; gx.beginPath(); gx.arc(x, y, rr0 * 4.5, 0, TAU); gx.fill(); }
      }
    }
    // the bar and bulge: warm and dense
    gx.save(); gx.translate(cx, cy); gx.rotate(-0.55);
    for (var b = 0; b < 3600; b++) { var bx = (r() + r() + r() - 1.5) * 9500 * ppl, by = (r() + r() + r() - 1.5) * 2400 * ppl; gx.fillStyle = "rgba(255," + (200 + r() * 40) + "," + (140 + r() * 50) + "," + (0.05 + 0.22 * r()) + ")"; gx.beginPath(); gx.arc(bx, by, 0.6 + r() * 1.4, 0, TAU); gx.fill(); }
    gx.restore();
    var core = gx.createRadialGradient(cx, cy, 0, cx, cy, 6500 * ppl); core.addColorStop(0, "rgba(255,240,205,0.85)"); core.addColorStop(0.3, "rgba(255,210,140,0.38)"); core.addColorStop(1, "rgba(255,190,120,0)"); gx.fillStyle = core; gx.beginPath(); gx.arc(cx, cy, 6500 * ppl, 0, TAU); gx.fill();
    // dust lanes: dark thin strokes along the inner edge of the arms
    gx.globalCompositeOperation = "source-over";
    for (var arm2 = 0; arm2 < 4; arm2++) { var ph2 = armPhase + arm2 * Math.PI / 2 - 0.1; gx.strokeStyle = "rgba(6,12,30,0.5)"; gx.lineWidth = 15; gx.beginPath(); for (var q = 0; q <= 90; q++) { var th2 = ph2 + q / 90 * (Math.log(50000 / 4800) / k), rd = 4800 * Math.exp(k * (th2 - ph2)), an = -th2; var x2 = cx + Math.cos(an) * rd * ppl, y2 = cy + Math.sin(an) * rd * ppl; if (q) gx.lineTo(x2, y2); else gx.moveTo(x2, y2); } gx.stroke(); }
    // the Orion spur: a short bright strand through the Sun
    gx.globalCompositeOperation = "lighter"; var sxp = cx, syp = cy + 26700 * ppl;
    for (var o = 0; o < 380; o++) { var ox = (r() - 0.5) * 9000 * ppl * 0.9, oy = (r() - 0.5) * 900 * ppl + ox * 0.18; gx.fillStyle = "rgba(210,230,255," + (0.1 + 0.25 * r()) + ")"; gx.beginPath(); gx.arc(sxp + ox, syp + oy, 0.6 + r() * 1.1, 0, TAU); gx.fill(); }
    return galCv;
  }
  // the Local Group: real neighbours at their distances (light-years from us), screen angle is schematic
  var LOCAL = [["Andromeda", 2537000, -0.62, 110000, 0.38, "#bcd4ff"], ["Triangulum", 2730000, -0.2, 30000, 0.7, "#c8dcff"], ["LMC", 160000, 2.5, 7000, 0.8, "#dbe8ff"], ["SMC", 200000, 2.2, 3500, 0.8, "#dbe8ff"], ["NGC 6822", 1630000, 1.6, 3500, 0.7, "#d0dcff"], ["IC 1613", 2380000, 2.9, 3500, 0.7, "#d0dcff"], ["Sagittarius dwarf", 70000, 0.6, 3000, 0.7, "#e0d8c0"], ["M32", 2490000, -0.45, 3000, 0.7, "#ffe6bc"]];
  function drawLocalGroup(ctx, cam) {
    var ppl = C.LY * cam.ppm, cy0 = cam.ay - 26700 * ppl; // the Milky Way's centre
    var a = smooth(2537000 * ppl, 12, 50) * (1 - smooth(2537000 * ppl, 500, 900)); if (a <= 0.01) return;
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    LOCAL.forEach(function (g2, i) {
      var d = g2[1] * ppl, x = cam.ax + Math.cos(g2[2]) * d, y = cy0 + Math.sin(g2[2]) * d, rr = Math.max(2.2, g2[3] * ppl), flat = g2[4];
      ctx.save(); ctx.translate(x, y); ctx.rotate(0.7 + i); ctx.scale(1, flat); ctx.globalAlpha = a;
      var gg = ctx.createRadialGradient(0, 0, 0, 0, 0, rr * 1.6); gg.addColorStop(0, "rgba(255,244,214,0.95)"); gg.addColorStop(0.18, "rgba(220,230,255,0.6)"); gg.addColorStop(0.6, "rgba(170,200,255,0.18)"); gg.addColorStop(1, "rgba(170,200,255,0)");
      ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(0, 0, rr * 1.6, 0, TAU); ctx.fill(); ctx.restore();
    });
    ctx.restore();
  }
  function drawGalaxy(ctx, cam) {
    drawLocalGroup(ctx, cam);
    var ppl = C.LY * cam.ppm; // px per ly
    var R = 50000 * ppl; if (R < 8 || R > 6000) return;
    var a = clamp(smooth(R, 8, 70) * (1 - smooth(R, 1500, 3500)), 0, 1); if (a <= 0.01) return;
    var cv = galaxySetup(), k = ppl / (GAL_PX / (2 * GAL_EXT)), ang = cam.t * 0.012;
    // the Sun (anchor) is 26,700 ly straight below the centre; the picture turns slowly about the Sun
    ctx.save(); ctx.globalAlpha = a; ctx.translate(cam.ax, cam.ay); ctx.rotate(ang);
    var half = GAL_PX / 2 * k; ctx.drawImage(cv, -half, -26700 * ppl - half, 2 * half, 2 * half);
    ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = a * 0.5; ctx.drawImage(cv, -half, -26700 * ppl - half, 2 * half, 2 * half);
    ctx.restore();
    if (R > 120) { // the Sun's place in the disc: a gold ring and a tick
      ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = "#ffcf6b"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cam.ax, cam.ay, 15, 0, TAU); ctx.stroke(); ctx.restore();
    }
  }

  function plutoPos(cam) {
    var sp = sunPos(cam), ppa = C.AU * cam.ppm, pa = 39.48 * ppa, pe = 0.2488, pb = pa * Math.sqrt(1 - pe * pe), pw = sp[2] + 0.9;
    var pM = 2.1 + TAU * (1 / 247.9 - 1) * cam.t / YEAR, pE = pM; for (var ki = 0; ki < 6; ki++) pE = pM + pe * Math.sin(pE);
    var x = pa * (Math.cos(pE) - pe), y = pb * Math.sin(pE); return [sp[0] + x * Math.cos(pw) - y * Math.sin(pw), sp[1] + x * Math.sin(pw) + y * Math.cos(pw)];
  }
  function planetPos(cam, name) {
    var sp = sunPos(cam), a0 = sp[2], ppa = C.AU * cam.ppm, out = null;
    S.PLANETS.forEach(function (pl) { if (pl.n !== name) return; var th = a0 + 2 * Math.PI * (1 / pl.T - 1) * cam.t / YEAR + pl.a * 3.1; if (name === "Earth") th = a0 + Math.PI; out = [sp[0] + Math.cos(th) * pl.a * ppa, sp[1] + Math.sin(th) * pl.a * ppa, th, pl.a * ppa]; });
    return out;
  }
  g.SL.space = { plutoPos: plutoPos, planetPos: planetPos, drawEarth: drawEarth, drawWash: drawWash, drawMoon: drawMoon, drawSolar: drawSolar, lightPulse: lightPulse, drawNearby: drawNearby, drawGalaxy: drawGalaxy, moonAng: moonAng, sunPos: sunPos, proxPos: proxPos, starfield: starfield, YEAR: YEAR, MOON_S: MOON_S, STARS: STARS, galaxySetup: galaxySetup };
})(typeof window !== "undefined" ? window : globalThis);
