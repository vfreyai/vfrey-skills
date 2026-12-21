// Molecular bubble wrap starter schedule: kinds "waves" (doubling pops), "spiral" (accelerating spiral over the sheet), "number" (digits popped out).
// Every time comes from the spoken line times, so cells, rings and sound follow the real voice. Shared by the scene (browser) and make-cues.js (node).
const NC = 18, NR = 34, NCELL = NC * NR, NEVER = 1e9;
const idx = (c, r) => r * NC + c, colOf = (i) => i % NC, rowOf = (i) => Math.floor(i / NC), X = (c) => c - 8.5, Y = (r) => r - 16.5;
// 7 wide, 9 tall, two-cell strokes: two characters fill 15 of the 18 columns. Three characters need a wider sheet (raise NC).
const GLYPH = {
  "0": ["0111110", "1111111", "1100011", "1100011", "1100011", "1100011", "1100011", "1111111", "0111110"],
  "1": ["0001100", "0011100", "0111100", "0001100", "0001100", "0001100", "0001100", "0111110", "1111111"],
  "2": ["0111110", "1111111", "1100011", "0000011", "0001110", "0011100", "0110000", "1111111", "1111111"],
  "3": ["1111110", "1111111", "0000011", "0011110", "0011110", "0000011", "0000011", "1111111", "1111110"],
  "4": ["1100011", "1100011", "1100011", "1111111", "1111111", "0000011", "0000011", "0000011", "0000011"],
  "5": ["1111111", "1111111", "1100000", "1111110", "1111111", "0000011", "0000011", "1111111", "1111110"],
  "6": ["0111110", "1111111", "1100000", "1111110", "1111111", "1100011", "1100011", "1111111", "0111110"],
  "7": ["1111111", "1111111", "0000111", "0001110", "0011100", "0011100", "0111000", "0111000", "0111000"],
  "8": ["0111110", "1111111", "1100011", "0111110", "0111110", "1100011", "1100011", "1111111", "0111110"],
  "9": ["0111110", "1111111", "1100011", "1111111", "0111111", "0000011", "0000011", "1111111", "0111110"],
};
function build(timing, cfg) {
  const L = timing.lines, W = timing.words || [], END = timing.durationSec, plan = cfg.plan;
  const S = (i) => (L[i] ? L[i].start : END), E = (i) => (L[i + 1] ? L[i + 1].start : END);
  const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9.,-]/g, "");
  const wordT = (line, re, fb) => { const w = W.find((x) => x.line === line && new RegExp(re).test(norm(x.text))); return w ? w.start : fb; };
  const bounds = [0]; for (let i = 1; i < plan.length; i++) bounds.push(S(i) - 0.12); bounds.push(END + 2);
  const shots = plan.map((kind, k) => ({ k, kind, t0: bounds[k], t1: bounds[k + 1] }));
  const D = shots.map(() => ({ tp: new Float32Array(NCELL).fill(NEVER), wt: new Float32Array(NCELL).fill(NEVER), wa: new Float32Array(NCELL), flag: new Float32Array(NCELL), pops: [], rings: [] }));
  const pop = (k, i, t, o) => { o = o || {}; const d = D[k]; if (d.tp[i] < NEVER) return; d.tp[i] = t; d.pops.push({ i, t, gen: o.gen || 0 });
    if (o.ring !== false) { d.rings.push({ x: X(colOf(i)), y: Y(rowOf(i)), t, p: o.p || 1 });
      if (o.wob !== false) for (let dj = -3; dj <= 3; dj++) for (let di = -3; di <= 3; di++) { const c = colOf(i) + di, r = rowOf(i) + dj; if (c < 0 || c >= NC || r < 0 || r >= NR || (!di && !dj)) continue; const dist = Math.hypot(di, dj); if (dist > 3.2) continue; const j = idx(c, r), tw = t + dist / 5.2; if (tw < d.wt[j]) { d.wt[j] = tw; d.wa[j] = 1.1 / (0.8 + dist); } } } };
  const spiral = (c0, r0, rmax) => { const a = []; for (let r = 0; r < NR; r++) for (let c = 0; c < NC; c++) { const dx = c - c0, dy = r - r0, d = Math.hypot(dx, dy); if (d > rmax) continue; a.push({ i: idx(c, r), k: d + 0.8 * (((Math.atan2(dy, dx) + 6.2832) % 6.2832) / 6.2832) }); } a.sort((p, q) => p.k - q.k); return a.map((p) => p.i); };
  const ev = { combo: [], kinds: plan };
  plan.forEach((kind, k) => {
    const t0 = S(k), t1 = E(k), dur = t1 - t0;
    if (kind === "waves") { const ord = spiral(9, 17, 30), ng = 5, gap = Math.min(0.9, (dur - 0.6) / ng); let p = 0; const gens = [];
      for (let g = 0; g < ng; g++) { const tg = t0 + 0.12 + g * gap, n = 1 << g, sp = Math.min(0.05, 0.3 / n); gens.push({ t: tg, n }); for (let q = 0; q < n; q++) pop(k, ord[p++], tg + q * sp, { gen: g, p: g < 2 ? 1.4 : 1 }); }
      ev.gens = gens; }
    if (kind === "spiral") { const ord = spiral(9, 17, 17.5).slice(0, 380), a = t0 + 0.3, D4 = Math.max(2.4, dur - 1.2); ord.forEach((i, q) => pop(k, i, a + D4 * Math.pow(q / ord.length, 1.7), { gen: q, ring: q % 3 === 0, wob: q % 4 === 0 })); }
    if (kind === "number") { const digits = String(cfg.number).split(""), cells = [], col0 = Math.round((NC - (digits.length * 8 - 1)) / 2), row0 = 12;
      digits.forEach((ch, d) => GLYPH[ch].forEach((row, y) => { for (let x = 0; x < 7; x++) if (row[x] === "1") cells.push({ d, c: col0 + d * 8 + x, r: row0 + (8 - y) }); }));
      const order = []; digits.forEach((_, d) => { const m = cells.filter((q) => q.d === d); let cur = m.reduce((a, b) => (a.r > b.r || (a.r === b.r && a.c < b.c) ? a : b)); const left = new Set(m);
        while (left.size) { order.push(cur); left.delete(cur); if (!left.size) break; let best = null, bd = 1e9; left.forEach((q) => { const dd = Math.hypot(q.c - cur.c, q.r - cur.r) + 0.01 * (q.c - cur.c) - 0.02 * (q.r - cur.r); if (dd < bd) { bd = dd; best = q; } }); cur = best; } });
      const a = t0 + 0.3, n = order.length, tEnd = Math.min(END - 0.9, a + 0.034 * n + 0.2), sp = (tEnd - a) / n;
      order.forEach((q, q2) => { const i = idx(q.c, q.r); D[k].flag[i] = 1; pop(k, i, a + q2 * sp, { gen: q2, wob: false, ring: q2 % 2 === 0, p: 0.8 }); });
      const ti = tEnd + 0.15; for (let i = 0; i < NCELL; i++) if (D[k].tp[i] >= NEVER) { D[k].wt[i] = ti + 0.02 * Math.hypot(colOf(i) - 8, rowOf(i) - 16); D[k].wa[i] = 0.9; }
      ev.num = { t0: a, tEnd, n, centerCol: col0 + (digits.length * 8 - 1) / 2 - 0.5 }; ev.burst = [[0, 8], [14, 8], [0, 18], [14, 18]].map(([c, r], q) => ({ x: X(col0 + c), y: Y(row0 + r), t: ti + 0.12 * q })); ev.burst.forEach((b) => D[k].rings.push({ x: b.x, y: b.y, t: b.t, p: 1.6 })); }
  });
  const comboLocal = (k, t) => { let n = 0; D[k].pops.forEach((p) => { if (t >= p.t) n++; }); if (shots[k].kind === "waves") { let v = 0; ev.gens.forEach((g) => { if (t >= g.t) v = g.n; }); return v; } return n; };
  // the counter only climbs across the film: every shot continues from the last value of the one before it
  const comboEnd = (k) => comboLocal(k, shots[k].t1 + 1);
  const comboBase = [0]; for (let k = 1; k < shots.length; k++) comboBase.push(comboBase[k - 1] + comboEnd(k - 1));
  const comboAt = (k, t) => { const v = comboLocal(k, t); return v > 0 ? comboBase[k] + v : 0; };
  return { shots, D, ev, END, S, NC, NR, NCELL, idx, colOf, rowOf, X, Y, NEVER, comboAt, wordT, shotAt: (t) => { let s = shots[0]; for (const x of shots) if (t >= x.t0) s = x; return s; } };
}
module.exports = { build, NC, NR, NCELL, idx, X, Y, NEVER, GLYPH };
