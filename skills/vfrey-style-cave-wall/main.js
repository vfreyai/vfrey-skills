// Cave wall by torchlight: one WebGL2 relief shader, a baked rock height map, painted atlases, a flickering torch.
// Every frame is a pure function of t: seeded noise only, no clock, no Math.random.
(function () {
  const { rng, clamp, lerp, sm, vnoise } = CW;
  const W = vfrey.frame.width, H = vfrey.frame.height, T = vfrey.timing.durationSec, WORDS = vfrey.timing.words;
  const DRAFT = vfrey.draft === true;
  const tl = vfrey.timeline(); tl.to({}, { duration: T }, 0);

  // ---------- cues: the start of the first spoken word of every line ----------
  const norm = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  const ST = []; { let idx = 0; for (const line of vfrey.script.lines) { const toks = line.trim().split(/\s+/), first = norm(toks[0]); let i = Math.min(idx, WORDS.length - 1); if (norm(WORDS[i].text) !== first) { let j = Math.max(0, idx - 2); while (j < WORDS.length && norm(WORDS[j].text) !== first) j++; if (j < WORDS.length) i = j; } ST.push(WORDS[i].start); idx = i + toks.length; } }
  const NL = ST.length, lineEnd = (k) => (k + 1 < NL ? ST[k + 1] : T);
  window.__ST = ST;
  const cueT = (k, off) => Math.min(T, (ST[Math.min(k, NL - 1)] || 0) + off);

  // ---------- captions ----------
  const KEYS = ["36,000", "eight", "legs", "torch", "250", "charcoal", "sealed", "20,000", "1994", "mammoth", "headlamp", "here", "bison", "Chauvet"];
  const groups = vfrey.captions("#captions", { style: "plain", font: '"Playfair Display", Georgia, serif', size: 76, color: "#efe1c2", maxWords: 3, maxChars: 17, align: "center" });
  (groups || []).forEach((grp, i) => grp.words.forEach((w, k) => { const span = document.getElementById("vf1-w-" + i + "-" + k); if (!span || !w) return; const clean = String(w.text).replace(/[^\w,\-]/g, "").replace(/,$/, ""); if (KEYS.some((q) => q.toLowerCase() === clean.toLowerCase())) span.setAttribute("data-k", "1"); }));

  // ---------- GL ----------
  const cv = document.getElementById("gl"); cv.width = W; cv.height = H;
  const gl = cv.getContext("webgl2", { preserveDrawingBuffer: true, antialias: false, alpha: false, powerPreference: "high-performance" });
  if (!gl) throw new Error("webgl2 is needed");
  gl.getExtension("EXT_color_buffer_float"); gl.getExtension("OES_texture_float_linear");
  const mk = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const prog = (fs) => { const p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, CaveShaders.VERT)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs)); gl.bindAttribLocation(p, 0, "aPos"); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); return p; };
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const U = (p, n) => gl.getUniformLocation(p, n);

  // bake the rock
  const HW = DRAFT ? 2048 : 4096, HH = Math.round(HW * CFG.world[1] / CFG.world[0]);
  const hTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, hTex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, HW, HH, 0, gl.RGBA, gl.HALF_FLOAT, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  {
    const fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, hTex, 0);
    const bp = prog(CaveShaders.BAKE); gl.useProgram(bp); gl.viewport(0, 0, HW, HH);
    gl.uniform2f(U(bp, "uWorld"), CFG.world[0], CFG.world[1]); gl.uniform2f(U(bp, "uPend"), CFG.pend[0], CFG.pend[1]); gl.uniform2f(U(bp, "uFlow"), CFG.flow[0], CFG.flow[1]);
    const paws = new Float32Array(24); CFG.paws.forEach((q, i) => paws.set(q, i * 4)); gl.uniform4fv(U(bp, "uPaw"), paws);
    gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  // paint the walls
  const art = CaveArt.build();
  const tex = (data, size) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, data); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
  const a0Tex = tex(art.a0, art.size), a1Tex = tex(art.a1, art.size);

  const P = prog(CaveShaders.FRAG); gl.useProgram(P);
  const loc = {}; ["uRes", "uCam", "uWorld", "uZoom", "uT", "uH", "uA0", "uA1", "uL", "uLcol", "uFall", "uCone", "uConeR", "uBump", "uPanel", "uPanelA", "uGW", "uFlame", "uFlame2", "uAtlas"].forEach((n) => (loc[n] = U(P, n)));
  const panelRect = new Float32Array(20), panelAt = new Float32Array(10);
  CFG.panels.forEach((q, i) => { const pn = CaveArt.PANELS[q.name]; panelRect.set([q.x, q.y, pn.w, pn.h], i * 4); panelAt.set([pn.x, pn.y], i * 2); });
  gl.uniform4fv(loc.uPanel, panelRect); gl.uniform2fv(loc.uPanelA, panelAt); gl.uniform1f(loc.uAtlas, art.size); gl.uniform2f(loc.uWorld, CFG.world[0], CFG.world[1]); gl.uniform2f(loc.uRes, W, H);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, hTex); gl.uniform1i(loc.uH, 0);
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, a0Tex); gl.uniform1i(loc.uA0, 1);
  gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, a1Tex); gl.uniform1i(loc.uA1, 2);
  gl.viewport(0, 0, W, H);

  // ---------- the camera: a continuous glide through the stations (monotone cubic in time) ----------
  const stn = CFG.path.map((s) => ({ t: cueT(s[0], s[1]), x: s[2], y: s[3], z: s[4] })).sort((a, b) => a.t - b.t);
  stn.forEach((s, i) => { if (i && s.t <= stn[i - 1].t + 0.05) s.t = stn[i - 1].t + 0.05; });
  function mono(key) { // monotone cubic Hermite (Fritsch-Carlson) through the stations
    const n = stn.length, d = [], m = [];
    for (let i = 0; i < n - 1; i++) d.push((stn[i + 1][key] - stn[i][key]) / (stn[i + 1].t - stn[i].t));
    m.push(d[0]); for (let i = 1; i < n - 1; i++) m.push(d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2); m.push(d[n - 2]);
    for (let i = 0; i < n - 1; i++) { if (d[i] === 0) { m[i] = 0; m[i + 1] = 0; } else { const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b; if (s > 9) { const k = 3 / Math.sqrt(s); m[i] = k * a * d[i]; m[i + 1] = k * b * d[i]; } } }
    return (t) => { if (t <= stn[0].t) return stn[0][key]; if (t >= stn[n - 1].t) return stn[n - 1][key]; let i = 0; while (stn[i + 1].t < t) i++; const h = stn[i + 1].t - stn[i].t, s = (t - stn[i].t) / h, s2 = s * s, s3 = s2 * s; return (2 * s3 - 3 * s2 + 1) * stn[i][key] + (s3 - 2 * s2 + s) * h * m[i] + (-2 * s3 + 3 * s2) * stn[i + 1][key] + (s3 - s2) * h * m[i + 1]; };
  }
  const camX = mono("x"), camY = mono("y"), camZ = mono("z");
  window.__cam = (t) => [camX(t), camY(t), camZ(t)];

  // ---------- the light ----------
  const TR = CFG.torch;
  const fl = (t, seed) => vnoise(t * 8.3, seed) * 0.6 + vnoise(t * 17.1 + 3, seed + 5) * 0.4;   // irregular 6-10 Hz
  // L6: rockfall at the start of line 6, the torch is out by the end of it; the lamp comes on in line 7
  const CU = CFG.cues, OFF = T + 99;
  const tFall = CU.fall == null ? OFF : cueT(CU.fall, 0.5), tOut = CU.fall == null ? OFF + 3 : cueT(CU.fall, 3.4), tLamp = CU.lamp == null ? OFF + 9 : cueT(CU.lamp, 0.15);
  const SW = CU.sweep == null ? 0 : CU.sweep, L4s = CU.sweep == null ? OFF : (ST[SW] || 0), L4e = CU.sweep == null ? OFF + 5 : lineEnd(SW);
  function sweep(t) { const env = sm(L4s + 0.2, L4s + 1.6, t) * (1 - sm(L4e - 1.2, L4e + 0.6, t)); return env * 120 * Math.sin((t - L4s) * 2 * Math.PI * 0.62); }
  const IMP = [0.18, 0.46, 0.72, 0.98, 1.32].map((d) => tFall + d);
  function shake(t) { let sx = 0, sy = 0; IMP.forEach((ti, i) => { const dt = t - ti; if (dt >= 0 && dt < 0.7) { const a = (i === 3 ? 22 : 11) * Math.exp(-dt * 7); sx += a * Math.sin(dt * 71 + i); sy += a * Math.sin(dt * 59 + i * 2) * 0.8; } }); return [sx, sy]; }
  const draw = (t) => {
    const z = camZ(t), shk = shake(t), cx = camX(t) + shk[0] / z, cy = camY(t) + shk[1] / z;
    const hand = 20 * Math.sin(t * 0.9) + 10 * (vnoise(t * 0.7, 21) - 0.5) * 2 + sweep(t);
    const sx = TR.x + hand, sy = TR.y + 8 * Math.sin(t * 1.3 + 1) + 6 * (vnoise(t * 0.9, 33) - 0.5);
    const torchAlive = 1 - sm(tFall, tOut, t) ; const lamp = sm(tLamp, tLamp + 0.12, t);
    const flick = 1 + 0.17 * (fl(t, 11) - 0.5) * 2 + 0.05 * Math.sin(t * 37.0 + 2);
    const gust = clamp((vnoise(t * 2.1, 41) - 0.62) * 3);
    // light world position
    const lsx = sx + 6 * (fl(t, 5) - 0.5) * 2, lsy = sy - TR.h * 0.45 + 5 * (fl(t, 6) - 0.5) * 2;
    let Lx = cx + (lsx - W / 2) / z, Ly = cy + (lsy - H / 2) / z, Lz = TR.lz / z * (1 + 0.04 * (fl(t, 7) - 0.5));
    let Lc = [1.0, 0.6, 0.27], Li = 2.6 * flick * torchAlive, fall = 520 / z, cone = 0, coneR = 0;
    // dying torch: the flame shrinks and reddens
    if (torchAlive < 1) { const k = torchAlive; Lc = [1.0, 0.45 + 0.15 * k, 0.12 + 0.15 * k]; Li = 2.6 * (0.36 + 0.64 * k * k) * (0.8 + 0.4 * flick - 0.4); }
    if (lamp > 0) { const lx = 500 + 14 * Math.sin(t * 1.1) + 6 * (vnoise(t * 0.8, 51) - 0.5) * 2, ly = 780 + 12 * Math.sin(t * 0.8 + 1);
      Lx = cx + (lx - W / 2) / z; Ly = cy + (ly - H / 2) / z; Lz = 520 / z; Lc = [0.8, 0.9, 1.05]; Li = 2.1 * lamp * (0.985 + 0.015 * Math.sin(t * 61)); fall = 470 / z; cone = 1; coneR = 560 / z; }
    const col = [Lc[0] * Li, Lc[1] * Li, Lc[2] * Li];
    gl.uniform2f(loc.uCam, cx, cy); gl.uniform1f(loc.uZoom, z); gl.uniform1f(loc.uT, t);
    gl.uniform3f(loc.uL, Lx, Ly, Lz); gl.uniform3f(loc.uLcol, col[0], col[1], col[2]); gl.uniform1f(loc.uFall, fall); gl.uniform1f(loc.uCone, cone); gl.uniform1f(loc.uConeR, coneR); gl.uniform1f(loc.uBump, 1.25);
    const alive = torchAlive > 0.02 && lamp < 0.5 ? clamp(torchAlive * 1.2) : 0;
    const fh = TR.h * (0.78 + 0.22 * flick + 0.1 * gust) * (0.35 + 0.65 * torchAlive);
    gl.uniform4f(loc.uFlame, sx, sy, fh, alive);
    gl.uniform4f(loc.uFlame2, 14 * Math.sin(t * 3.1) + 18 * (vnoise(t * 4.3, 61) - 0.5) + hand * -0.15, 0.55 + 0.45 * (fl(t, 13)), gust, lamp);
    // ghost weights: which stance of a painted animal the moving light picks out, per panel
    const gw = new Float32Array(15);
    CFG.panels.forEach((q, i) => {
      const anchor = q.x + (CaveArt.PANELS[q.name].w * 0.5);
      const s = clamp((lsx - TR.x) / 150, -1, 1);
      const ph = i * 1.7;
      const a = clamp(0.5 + 0.5 * Math.sin(t * 2.6 + ph) * 0.8 + s * 0.9);
      let w1 = 0.45 + 0.55 * sm(0.2, 0.8, a), w2 = 0.45 + 0.55 * (1 - sm(0.2, 0.8, a));
      if (q.name === "bison" && t >= vfrey.timing.lines[2].start - 0.2 && t < vfrey.timing.lines[3].start) { w1 = Math.max(w1, 0.95); w2 = Math.max(w2, 0.95); }   // all eight legs countable while the line says so
      gw.set([w1, w2, 0.0], i * 3);
    });
    gl.uniform3fv(loc.uGW, gw);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (window.__fx) window.__fx(t);
  };
  // ---------- the overlay: falling rock and dust (2D), a pure function of t ----------
  const fxc = document.getElementById("fx"); fxc.width = W; fxc.height = H; const fx = fxc.getContext("2d");
  const rr = rng(9001), ROCKS = [];
  for (let i = 0; i < 42; i++) { const layer = Math.floor(i / 7), col = i % 7; const n = 8 + Math.floor(rr() * 3), poly = []; for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2 + rr() * 0.5, rad = 0.52 + 0.48 * rr(); poly.push([Math.cos(a) * rad, Math.sin(a) * rad * (0.78 + 0.22 * rr())]); } ROCKS.push({ t0: tFall + 0.03 + i * 0.072 + rr() * 0.05, x: 70 + col * 155 + (rr() - 0.5) * 70, size: 70 + rr() * 70 + (i % 9 === 4 ? 60 : 0), spin: (rr() - 0.5) * 6, poly, layer }); }
  const G = 4200;
  ROCKS.forEach((rk, i) => { rk.rest = H - 90 - rk.layer * 105 - 25 * Math.sin(i * 2.3) - rk.size * 0.1; rk.landT = rk.t0 + Math.sqrt(2 * (rk.rest + rk.size * 1.2) / G); });
  const MOTES = []; { const rm = rng(777); for (let i = 0; i < 70; i++) MOTES.push({ x: rm() * W, y: rm() * H, r: 2 + rm() * 5, vx: (rm() - 0.5) * 30, vy: -10 - rm() * 26, ph: rm() * 6.28 }); }
  function fxDraw(t) {
    fx.clearRect(0, 0, W, H);
    const lit = 1 - sm(tFall + 0.6, tOut, t);                       // how much torch is left to light the falling stone
    const gone = 1 - sm(tLamp, tLamp + 0.35, t);                    // the rubble and dust clear when the lamp comes on
    const inFall = t > tFall - 0.05 && gone > 0.002;
    // haze first, so the stones stay solid in front of it
    const haze = sm(tFall + 0.2, tFall + 1.4, t) * gone * 0.62;
    if (haze > 0.002) { const g = fx.createLinearGradient(0, 0, 0, H); const lc = lit * 0.75 + 0.3; g.addColorStop(0, "rgba(" + Math.round(60 * lc) + "," + Math.round(43 * lc) + "," + Math.round(28 * lc) + "," + haze.toFixed(3) + ")"); g.addColorStop(1, "rgba(" + Math.round(104 * lc) + "," + Math.round(74 * lc) + "," + Math.round(46 * lc) + "," + Math.min(1, haze * 1.25).toFixed(3) + ")"); fx.fillStyle = g; fx.fillRect(0, 0, W, H); }
    if (inFall) {
      fx.globalAlpha = gone;
      ROCKS.forEach((rk, i) => { const dt = t - rk.t0; if (dt < 0) return; const fy = -rk.size * 1.2 + 0.5 * G * dt * dt, landed = fy >= rk.rest, y = landed ? rk.rest : fy;
        const s = rk.size; fx.save(); fx.translate(rk.x, y); fx.rotate(landed ? rk.spin * (rk.landT - rk.t0) * 0.6 : rk.spin * dt);
        if (!landed) { const sg = fx.createLinearGradient(0, -s * 2.6, 0, 0); sg.addColorStop(0, "rgba(8,6,4,0)"); sg.addColorStop(1, "rgba(8,6,4,0.5)"); fx.fillStyle = sg; fx.fillRect(-s * 0.55, -s * 2.6, s * 1.1, s * 2.6); }
        const pp = rk.poly, nn = pp.length;
        fx.beginPath(); pp.forEach((p, k) => (k ? fx.lineTo(p[0] * s, p[1] * s) : fx.moveTo(p[0] * s, p[1] * s))); fx.closePath();
        const gr = fx.createLinearGradient(-s * 0.8, -s * 0.8, s * 0.7, s * 0.8), L1 = 0.3 + 0.7 * lit;
        gr.addColorStop(0, "rgb(" + Math.round(104 * L1 + 16) + "," + Math.round(70 * L1 + 11) + "," + Math.round(44 * L1 + 8) + ")"); gr.addColorStop(0.45, "rgb(" + Math.round(48 * L1 + 9) + "," + Math.round(32 * L1 + 6) + "," + Math.round(20 * L1 + 5) + ")"); gr.addColorStop(1, "rgb(9,6,4)");
        fx.fillStyle = gr; fx.fill();
        { // chiselled stone: a fan of facets lit from the torch (lower left) plus a flat top plane, and a soft cast shadow on the wall
          const rot = landed ? rk.spin * (rk.landT - rk.t0) * 0.6 : rk.spin * dt, cl = Math.cos(-rot), sl = Math.sin(-rot), lx = -0.8, ly = 0.6, ldx = lx * cl - ly * sl, ldy = lx * sl + ly * cl;
          fx.save(); fx.rotate(-rot); const sh = fx.createRadialGradient(s * 0.3, s * 0.45, 0, s * 0.3, s * 0.45, s * 1.15); sh.addColorStop(0, "rgba(4,3,2,0.55)"); sh.addColorStop(1, "rgba(4,3,2,0)"); fx.globalCompositeOperation = "destination-over"; fx.fillStyle = sh; fx.fillRect(-s * 1.2, -s * 1.2, s * 3, s * 3); fx.restore();
          fx.save(); fx.beginPath(); pp.forEach((p, k) => (k ? fx.lineTo(p[0] * s, p[1] * s) : fx.moveTo(p[0] * s, p[1] * s))); fx.closePath(); fx.clip();
          for (let k = 0; k < nn; k++) { const a = pp[k], b = pp[(k + 1) % nn], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, ml = Math.hypot(mx, my) || 1, dot = (mx / ml) * ldx + (my / ml) * ldy, v = clamp(0.2 + 0.62 * (0.5 + 0.5 * dot) + 0.12 * Math.sin(k * 2.7 + rk.layer), 0, 1) * (0.35 + 0.65 * lit);
            fx.beginPath(); fx.moveTo(0, 0); fx.lineTo(a[0] * s, a[1] * s); fx.lineTo(b[0] * s, b[1] * s); fx.closePath(); fx.fillStyle = "rgb(" + Math.round(118 * v + 8) + "," + Math.round(78 * v + 5) + "," + Math.round(46 * v + 4) + ")"; fx.fill(); }
          const topv = (0.36 + 0.3 * (0.5 + 0.5 * (-ldy))) * (0.35 + 0.65 * lit); fx.beginPath(); pp.forEach((p, k) => (k ? fx.lineTo(p[0] * s * 0.6 + ldx * s * 0.08, p[1] * s * 0.6 + ldy * s * 0.08) : fx.moveTo(p[0] * s * 0.6 + ldx * s * 0.08, p[1] * s * 0.6 + ldy * s * 0.08))); fx.closePath(); fx.fillStyle = "rgb(" + Math.round(112 * topv + 8) + "," + Math.round(74 * topv + 5) + "," + Math.round(44 * topv + 4) + ")"; fx.fill(); fx.strokeStyle = "rgba(10,6,3,0.7)"; fx.lineWidth = 2.5; fx.stroke();
          fx.restore(); }
        fx.save(); fx.clip();
        const rf = rng(rk.layer * 131 + Math.round(rk.x));
        for (let q = 0; q < 4; q++) { const cx0 = (rf() - 0.5) * s * 1.2, cy0 = (rf() - 0.5) * s * 1.2; fx.beginPath(); for (let v = 0; v < 4; v++) { const aa = v / 4 * 6.283 + rf(), rd = s * (0.18 + 0.3 * rf()); v ? fx.lineTo(cx0 + Math.cos(aa) * rd, cy0 + Math.sin(aa) * rd) : fx.moveTo(cx0 + Math.cos(aa) * rd, cy0 + Math.sin(aa) * rd); } fx.closePath(); fx.fillStyle = "rgba(6,4,2," + (0.18 + 0.3 * rf()).toFixed(2) + ")"; fx.fill(); }
        for (let q = 0; q < 70; q++) { fx.fillStyle = "rgba(" + (rf() > 0.5 ? "255,200,130" : "0,0,0") + "," + (0.05 + 0.1 * rf()).toFixed(2) + ")"; fx.fillRect((rf() - 0.5) * s * 2, (rf() - 0.5) * s * 2, 3 + rf() * 5, 3 + rf() * 5); }
        fx.restore();
        fx.beginPath(); pp.forEach((p, k) => (k ? fx.lineTo(p[0] * s, p[1] * s) : fx.moveTo(p[0] * s, p[1] * s))); fx.closePath(); fx.strokeStyle = "rgba(8,5,3,0.85)"; fx.lineWidth = 3; fx.stroke();
        fx.beginPath(); pp.forEach((p, k) => (k ? fx.lineTo(p[0] * s, p[1] * s) : fx.moveTo(p[0] * s, p[1] * s))); fx.closePath(); fx.strokeStyle = "rgba(255,160,70," + (0.45 * lit).toFixed(3) + ")"; fx.lineWidth = Math.max(2, s * 0.03); fx.stroke();
        fx.restore(); });
      // dust puff at every landing
      ROCKS.forEach((rk, i) => { const dt = t - rk.landT; if (dt < -0.05 || dt > 2.4) return; const k = clamp(dt / 2.2); const rad = 150 + 480 * Math.sqrt(clamp((dt + 0.05) / 2.0)) * (rk.size / 120); const al = 0.46 * (1 - k) * sm(-0.05, 0.12, dt) * (0.4 + 0.6 * lit);
        const px = rk.x + 70 * Math.sin(i * 1.7) * k, py = rk.rest - 60 * k; const g = fx.createRadialGradient(px, py, 0, px, py, rad); const cr = Math.round(150 * lit + 44), cg = Math.round(105 * lit + 30), cb = Math.round(66 * lit + 20); g.addColorStop(0, "rgba(" + cr + "," + cg + "," + cb + "," + al.toFixed(3) + ")"); g.addColorStop(1, "rgba(" + cr + "," + cg + "," + cb + ",0)"); fx.fillStyle = g; fx.fillRect(px - rad, py - rad, rad * 2, rad * 2); });
      fx.globalAlpha = 1;
    }
    // the dark: not black, the dying ember still lights a thick dust layer and the rubble
    const dark = sm(tOut - 0.5, tOut + 0.3, t) * gone;
    if (dark > 0.002) {
      fx.fillStyle = "rgba(4,3,2," + (0.4 * dark).toFixed(3) + ")"; fx.fillRect(0, 0, W, H);
      MOTES.forEach((p, i) => { const tt = t - tOut; const x = (p.x + p.vx * tt + 40 * Math.sin(t * 0.7 + p.ph) + W * 4) % W, y = (p.y + p.vy * tt + H * 4) % H; const a = (0.28 + 0.2 * Math.sin(t * 1.3 + p.ph)) * dark; const g = fx.createRadialGradient(x, y, 0, x, y, p.r * 5); g.addColorStop(0, "rgba(190,120,60," + a.toFixed(3) + ")"); g.addColorStop(1, "rgba(190,120,60,0)"); fx.fillStyle = g; fx.fillRect(x - p.r * 5, y - p.r * 5, p.r * 10, p.r * 10); });
    }
  }
  window.__fx = fxDraw;
  // the place tag and the date tag
  const tag = document.getElementById("tag"); const tagSmall = tag.querySelector("small"); if (tagSmall) tagSmall.remove();
  const tagText = CU.tags.map((q) => [q[0], 0.15, lineEnd(q[0]) - 0.25, q[1]]);
  vfrey.onFrame && 0;
  const tagAt = (t) => { let o = 0, txt = ""; tagText.forEach((q) => { const a = q[1] + ST[q[0]], b = q[2]; if (t >= a - 0.2 && t < b + 0.3) { o = sm(a - 0.2, a + 0.4, t) * (1 - sm(b - 0.3, b + 0.3, t)); txt = q[3]; } }); if (txt && tag.textContent !== txt) tag.textContent = txt; tag.style.opacity = o; };
  const draw0 = draw;
  vfrey.onFrame((t) => { draw0(t); tagAt(t); });
})();
