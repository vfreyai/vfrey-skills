// Sand Strata schedule: every time in the film, from the spoken line times. Shared by the scene (browser) and make-cues.js (node).
// A pure function of timing + CFG, so picture and sound cannot drift.
const DEG = Math.PI / 180;
const G = { H: 1.9, t: 0.34, W: 3.0, geff: 30, fallRel: 14 * DEG, START: 4.6 };
// rest tilt from the vertical-lying position for slice k (radians below 90 degrees): the slice leans on the pile
const REST = [2, 6, 9, 12, 14, 16, 18, 19, 20].map((d) => d * DEG);
function fallTable(k) {
  // slice pivots about its bottom front edge; start at release angle with the knife's push speed; semi-implicit Euler at 1/480 s
  const H = G.H, t = G.t, kg = (3 * G.geff) / (H * H + t * t), dt = 1 / 480, rest = Math.PI / 2 - REST[Math.min(k, REST.length - 1)];
  let th = G.fallRel, w = 0.7, i = 0, landed = -1; const out = [th];
  while (i < 480 * 2.4) {
    const a = kg * ((H / 2) * Math.sin(th) - (t / 2) * Math.cos(th));
    w += a * dt; th += w * dt; i++;
    if (th >= rest) { th = rest; if (landed < 0) landed = i * dt; if (w > 0.6) w = -0.2 * w; else w = 0; }
    out.push(th);
  }
  return { dt, th: out, landed, rest };
}
function thetaAt(tab, tau) { const f = tau / tab.dt, i = Math.floor(f); if (i < 0) return tab.th[0]; if (i >= tab.th.length - 1) return tab.th[tab.th.length - 1]; return tab.th[i] + (tab.th[i + 1] - tab.th[i]) * (f - i); }
function norm(s) { return String(s).toLowerCase().replace(/[^a-z0-9.,]/g, ""); }
function build(timing, cfg) {
  const L = timing.lines, W = timing.words || [], END = timing.durationSec;
  const lineStart = (i) => (L[i] ? L[i].start : END), n = Math.min(cfg.cuts, L.length);
  const cuts = [];
  for (let k = 0; k < n; k++) {
    const t0 = k === 0 ? -1.4 : Math.max(lineStart(k) - 1.9, cuts[k - 1].t0 + 3.3);
    const c = { k, t0, D: 1.7, push: 0.3 };
    c.tEnter = t0 + (G.START - 1.9) / G.START * c.D; c.tBottom = t0 + c.D; c.tRel = c.tBottom + c.push;
    c.tab = fallTable(k); c.tLand = c.tRel + c.tab.landed; c.tLift = c.tRel + 0.15; c.tLiftEnd = c.tLift + 1.0;
    cuts.push(c);
  }
  const wordIn = (line, re) => { const w = W.find((x) => x.line === line && re.test(norm(x.text))); return w ? w.start : null; };
  const stamps = (cfg.stamps || []).map((s) => {
    const c = cuts[s.line]; if (!c) return null;
    const tw = s.word ? wordIn(s.line, new RegExp(s.word)) : null;
    return Object.assign({}, s, { slab: s.line + 1, t: Math.max(tw == null ? lineStart(s.line) : tw, c.tRel + 0.1) });
  }).filter(Boolean);
  const shots = []; for (let k = 0; k < n; k++) {
    const a = k === 0 ? 0 : cuts[k].t0 - 0.05; shots.push({ i: k, t0: a, alt: false });
    const le = L[k] ? L[k].end : END; if (le - cuts[k].tLand > 3.8) shots.push({ i: k, t0: cuts[k].tLand + 1.7, alt: true });
  }
  shots.sort((a, b) => a.t0 - b.t0);
  return { cuts, stamps, shots, END, G, REST, thetaAt, shotAt: (t) => { let s = shots[0]; for (const x of shots) if (t >= x.t0) s = x; return s; } };
}
module.exports = { build, G, REST, fallTable, thetaAt, DEG };
