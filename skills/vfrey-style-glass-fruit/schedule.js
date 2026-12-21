// Glass fruit schedule: every time in the film from the spoken line times. Shared by the scene (browser) and make-cues.js (node).
const FRUITS = {
  lemon:      { a: 0.95, r: 0.62, tint: "#F4E21A", att: [0.92, 0.99, 0.08], segs: 9,  wall: 0.016, core: 0.07, kind: "lemon" },
  strawberry: { a: 0.86, r: 0.66, tint: "#E8142E", att: [0.92, 0.03, 0.08], segs: 14, wall: 0.008, core: 0.2, kind: "straw" },
  kiwi:       { a: 0.72, r: 0.52, tint: "#6FD62A", att: [0.22, 0.86, 0.03], segs: 24, wall: 0.007, core: 0.15, kind: "kiwi" },
  orange:     { a: 0.62, r: 0.62, tint: "#FF7A12", att: [1.0, 0.36, 0.0], segs: 10, wall: 0.016, core: 0.06, kind: "orange" },
  grapefruit: { a: 0.7, r: 0.7, tint: "#FF4F78", att: [1.0, 0.25, 0.42], segs: 11, wall: 0.016, core: 0.06, kind: "orange" },
};
const N = 1.5;
function norm(s) { return String(s).toLowerCase().replace(/[^a-z0-9.,]/g, ""); }
function build(timing) {
  const L = timing.lines, W = timing.words || [], END = timing.durationSec;
  const S = (i) => (L[i] ? L[i].start : END);
  const word = (line, re) => { const w = W.find((x) => x.line === line && re.test(norm(x.text))); return w ? w.start : S(line); };
  const has = (line, re) => W.some((x) => x.line === line && re.test(norm(x.text)));
  // cycles: one fruit each; strokes: blade bottom time tb, plane x (fruit coords), descent D from y0
  const cyc = [
    { fruit: "lemon", plan: "halve", t0: 0, t1: S(1) - 0.1, strokes: [{ x: 0, tb: 1.25, D: 2.1, y0: 1.75 }] },
    { fruit: "strawberry", plan: "halve", t0: S(1) - 0.1, t1: S(2) - 0.1, strokes: [{ x: 0, tb: S(1) + 0.95, D: 1.25, y0: 2.6 }] },
    { fruit: "kiwi", plan: "triple", t0: S(2) - 0.1, t1: S(4) - 0.1, strokes: [{ x: 0.27, tb: S(2) + 0.85, D: 1.1, y0: 2.4 }, { x: -0.27, tb: S(2) + 2.0, D: 0.8, y0: 2.0 }] },
    { fruit: "orange", plan: "dome", t0: S(4) - 0.1, t1: S(5) - 0.1, strokes: [{ x: 0, tb: S(4) + 0.55, D: 1.1, y0: 2.4 }] },
    { fruit: "grapefruit", plan: "dome", t0: S(5) - 0.1, t1: S(6) - 0.1, strokes: [{ x: 0, tb: S(5) + 0.7, D: 1.1, y0: 2.4 }] },
    { fruit: "lemon", plan: "slices", t0: S(6) - 0.1, t1: END + 1, strokes: [{ x: 0.45, tb: S(6) + 0.6, D: 0.5, y0: 1.9 }, { x: 0, tb: S(6) + 1.4, D: 0.42, y0: 1.9 }, { x: -0.45, tb: S(6) + 2.2, D: 0.42, y0: 1.9 }] },
  ];
  cyc.forEach((c, i) => { c.strokes.forEach((s) => { s.D = Math.min(s.D, s.tb - c.t0 - 0.03); }); c.i = i; c.F = FRUITS[c.fruit]; c.planes = c.strokes.map((s) => ({ x: s.x, tb: s.tb })).sort((a, b) => a.x - b.x); });
  const shots = [
    { t: 0, cam: "wide" }, { t: 1.95, cam: "face" },
    { t: S(1) - 0.1, cam: "sideLow" }, { t: S(1) + 2.5, cam: "dish" },
    { t: S(2) - 0.1, cam: "macro2" }, { t: S(2) + 2.7, cam: "top" },
    { t: S(3) - 0.1, cam: "top2" }, { t: S(3) + 2.2, cam: "slabSide" },
    { t: S(4) - 0.1, cam: "section" }, { t: S(4) + 2.6, cam: "domeTop" },
    { t: S(5) - 0.1, cam: "low" }, { t: S(5) + 2.0, cam: "domeTop2" },
    { t: S(6) - 0.1, cam: "macro3" }, { t: S(6) + 2.9, cam: "wide3" },
  ];
  const ev = {
    sandT: S(1) + 0.0, chipSand: word(1, /^1,?700$/), chipSandEnd: word(1, /^1,?700$/) + 2.4, hasSand: has(1, /^1,?700$/),
    chipSpeed: word(2, /^two$/), chipSpeedEnd: word(2, /^two$/) + 2.0, hasSpeed: has(2, /^two$/),
    pulse3: [S(2) + 2.8, S(2) + 4.8],
    pulse4: [S(3) + 0.4, S(3) + 2.4, S(3) + 4.4],
    rays5: S(4) + 1.9, flare: word(5, /^burning$/), spark: word(5, /^caustics$/),
  };
  return { cyc, shots, ev, END, FRUITS, N, S, shotAt: (t) => { let s = shots[0]; for (const x of shots) if (t >= x.t) s = x; return s; } };
}
module.exports = { build, FRUITS, N };
