// Velvet Deck: the film plan. One shot per spoken line, cut a hair before the voice; the same plan feeds the scene and make-cues.js.
const UP = 1.05, DOWN = 0.9;
export function build(timing, cfg) {
  const words = timing.words, n = cfg.shots.length, T = timing.durationSec;
  const ls = [], le = [];
  for (let k = 0; k < n; k++) { const w = words.filter((x) => x.line === k); ls.push(w.length ? w[0].start : (ls[k - 1] || 0) + 4); le.push(w.length ? w[w.length - 1].end : ls[k] + 3); }
  const shots = [];
  for (let k = 0; k < n; k++) {
    const cut = k === 0 ? 0 : Math.max(0.05, ls[k] - 0.12), end = k === n - 1 ? T : Math.max(0.05, ls[k + 1] - 0.12);
    const s = Object.assign({ k, cut, end, lineStart: ls[k], lineEnd: le[k] }, cfg.shots[k]);
    if (s.faces) { // the closing shot: the three cards turn face up, then the paper tag lands
      s.flips = [0.3, 0.62, 0.94].map((d) => cut + d); s.flipDur = 0.85; s.tagIn = cut + 1.45; s.tagDur = 1.0;
    } else {
      const long = end - cut;
      s.up0 = k === 0 ? 0.0 : cut + 0.28; s.upDur = k === 0 ? 1.25 : UP;
      s.downDur = long > 3.6 ? DOWN : 0.75; s.down0 = end - s.downDur - 0.12;
    }
    shots.push(s);
  }
  return { shots, T };
}
export function shotAt(plan, t) { let s = plan.shots[0]; for (const x of plan.shots) if (t >= x.cut) s = x; return s; }
