// Canopy Scan schedule: every time in the film, from the spoken line times. Shared by the scene (browser) and make-cues.js (node).
// A pure function of timing + cfg, so picture and sound cannot drift.
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const DEG = Math.PI / 180;
function norm(s) { return String(s).toLowerCase().replace(/[^a-z0-9.,]/g, ""); }
// scan coordinate of a ground point for a shot (must match the shader's coordOf)
function coordOf(sc, x, z) {
  if (sc.mode === 0) return x * Math.cos(sc.ang * DEG) + z * Math.sin(sc.ang * DEG);
  if (sc.mode === 1) { const j = clamp(Math.floor((x - sc.sx0) / sc.sw), 0, sc.n - 1); let zf = clamp((z - sc.sz0) / sc.L); if (j % 2) zf = 1 - zf; return (j + zf) * sc.L; }
  return Math.hypot(x - sc.cx, z - sc.cz);
}
function build(timing, cfg) {
  const Ls = timing.lines, W = timing.words || [], END = timing.durationSec;
  const lineStart = (i) => (Ls[i] ? Ls[i].start : END), lineEnd = (i) => (Ls[i] ? Ls[i].end : END);
  const wordAt = (line, re) => { const w = W.find((x) => x.line === line && new RegExp(re).test(norm(x.text))); return w ? w.start : null; };
  const shots = cfg.shots.map((s, k) => {
    const t0 = k === 0 ? 0 : Math.max(lineStart(s.line) - 0.3, 0), nextLine = cfg.shots[k + 1];
    const t1 = nextLine ? Math.max(lineStart(nextLine.line) - 0.3, t0 + 1) : END;
    const sc = Object.assign({}, s.scan), dur = Math.min(sc.dur, (t1 - t0) - 0.3);
    // range of the coordinate over the window, plus a margin
    const w = cfg.windows[s.win], cx = w.cx, cz = w.cz, hx = w.w / 2, hz = w.d / 2;
    let cmin, cmax;
    if (sc.mode === 0) { const cs = [[-hx, -hz], [hx, -hz], [-hx, hz], [hx, hz]].map(([a, b]) => coordOf(sc, cx + a, cz + b)); cmin = Math.min(...cs); cmax = Math.max(...cs); }
    else if (sc.mode === 1) { cmin = 0; cmax = sc.n * sc.L; }
    else { cmin = 0; cmax = Math.hypot(hx, hz); }
    if (sc.range) { cmin = sc.range[0]; cmax = sc.range[1]; }
    const m = (cmax - cmin) * 0.03 + 12; cmin -= m; cmax += m;
    const u0 = sc.u0 || 0, speed = (cmax - cmin) * (1 - u0) / dur, ts = t0;
    const scanPos = (t) => cmin + (cmax - cmin) * clamp(u0 + (1 - u0) * (t - ts) / dur);
    const passTime = (x, z) => ts + (clamp((coordOf(sc, x, z) - cmin) / (cmax - cmin)) - u0) / (1 - u0) * dur;
    const labels = (s.labels || []).map((lb) => {
      const pp = lb.pos || lb.snapHouse; const tp = passTime(pp[0], pp[1]) + (lb.lag == null ? 0.35 : lb.lag), tw = lb.word ? wordAt(s.line, lb.word) : null;
      const show = lb.after != null ? t0 + lb.after : Math.max(t0 + 0.6, tp, tw == null ? 0 : tw - 0.05);
      return Object.assign({}, lb, { show: Math.min(show, t1 - 0.5) });
    });
    const hud = s.hud ? Object.assign({}, s.hud, { show: Math.max(t0 + 0.2, s.hud.word ? (wordAt(s.line, s.hud.word) ?? t0) - 0.05 : t0 + 0.2) }) : null;
    return Object.assign({}, s, { k, t0, t1, sc: Object.assign(sc, { cmin, cmax, dur, speed, u0 }), scanPos, passTime, labels, hud, tScanEnd: ts + dur });
  });
  const shotAt = (t) => { let s = shots[0]; for (const x of shots) if (t >= x.t0) s = x; return s; };
  return { shots, shotAt, END, lineStart, lineEnd };
}
module.exports = { build, coordOf };
