// Molecular bubble wrap: every event in the film from the spoken times. Shared by the scene (browser) and make-cues.js (node).
const NC = 18, NR = 34, NCELL = NC * NR;
const idx = (c, r) => r * NC + c, colOf = (i) => i % NC, rowOf = (i) => Math.floor(i / NC);
const X = (c) => c - 8.5, Y = (r) => r - 16.5;
const NEVER = 1e9;
function norm(s) { return String(s).toLowerCase().replace(/[^a-z0-9.,]/g, ""); }

// 5x7-style font, drawn 7 wide by 9 tall with two-cell strokes, so "72" is read from 14 columns of popped cells
const GLYPH = {
  "7": ["1111111", "1111111", "0000111", "0001110", "0011100", "0011100", "0111000", "0111000", "0111000"],
  "2": ["0111110", "1111111", "1100011", "0000011", "0001110", "0011100", "0110000", "1111111", "1111111"],
};

function build(timing) {
  const L = timing.lines, W = timing.words || [], END = timing.durationSec;
  const S = (i) => (L[i] ? L[i].start : END);
  const word = (line, re, nth) => { const m = W.filter((x) => x.line === line && re.test(norm(x.text))); const w = m[nth || 0]; return w ? w.start : null; };
  const wordEnd = (line, re, nth) => { const m = W.filter((x) => x.line === line && re.test(norm(x.text))); const w = m[nth || 0]; return w ? (w.end != null ? w.end : w.start + 0.4) : null; };
  const wd = (line, re, fb, nth) => { const v = word(line, re, nth); return v == null ? fb : v; };
  const CUT = 0.12; // a cut lands just before each line starts
  const bounds = [0]; for (let i = 1; i < 7; i++) bounds.push(S(i) - CUT); bounds.push(END + 2);
  const shots = []; for (let k = 0; k < 7; k++) shots.push({ k, t0: bounds[k], t1: bounds[k + 1] });
  const mk = () => ({ tp: new Float32Array(NCELL).fill(NEVER), wt: new Float32Array(NCELL).fill(NEVER), wa: new Float32Array(NCELL), flag: new Float32Array(NCELL), pops: [], rings: [], combo: [] });
  const D = shots.map(mk);
  const ringSpeed = 5.2;
  const pop = (k, i, t, o) => {
    o = o || {}; const d = D[k]; if (d.tp[i] < NEVER) return;
    d.tp[i] = t; d.pops.push({ i, t, gen: o.gen == null ? 0 : o.gen, hot: !!o.hot });
    if (o.ring !== false) {
      const x = X(colOf(i)), y = Y(rowOf(i)); d.rings.push({ x, y, t, p: o.p || 1 });
      if (o.wob !== false) for (let dj = -3; dj <= 3; dj++) for (let di = -3; di <= 3; di++) {
        const c = colOf(i) + di, r = rowOf(i) + dj; if (c < 0 || c >= NC || r < 0 || r >= NR || (!di && !dj)) continue;
        const dist = Math.hypot(di, dj); if (dist > 3.2) continue; const j = idx(c, r), tw = t + dist / ringSpeed;
        if (tw < d.wt[j]) { d.wt[j] = tw; d.wa[j] = 1.1 / (0.8 + dist); }
      }
    }
  };
  // ------------------------------------------------ spiral order around a cell (Archimedean arms)
  const spiral = (c0, r0, rmax) => {
    const a = []; for (let r = 0; r < NR; r++) for (let c = 0; c < NC; c++) { const dx = c - c0, dy = r - r0, d = Math.hypot(dx, dy); if (d > rmax) continue; const ang = (Math.atan2(dy, dx) + Math.PI * 2) % (Math.PI * 2); a.push({ i: idx(c, r), k: d + 0.8 * ang / (Math.PI * 2) }); }
    a.sort((p, q) => p.k - q.k); return a.map((p) => p.i);
  };
  const ev = {};
  // ------------------------------------------------ shot 0: one pop, two, four, eight (then 16, 32): doubling waves
  {
    const ord = spiral(9, 17, 30), gt = [0.12, wd(0, /^two$/, 1.2) - 0.18, wd(0, /^four$/, 2.6) - 0.18, wd(0, /^eight$/, 4.0) - 0.18]; gt.push(gt[3] + 0.55);
    let p = 0, per = [];
    gt.forEach((tg, g) => { const n = 1 << g, sp = Math.min(0.05, 0.3 / n); per.push({ t: tg, n }); for (let q = 0; q < n; q++) pop(0, ord[p++], tg + q * sp, { gen: g, hot: true, p: g < 2 ? 1.4 : 1 }); });
    ev.gens = per; ev.s0 = D[0].pops.map((x) => x.t);
    D[0].combo = per.map((x) => ({ t: x.t, v: x.n }));
  }
  // ------------------------------------------------ shot 1: one pocket, one rod that splits in two (macro)
  ev.macro = { cell: idx(9, 17), appear: S(1) + 0.15 };
  ev.split1 = wd(1, /^split$/, S(1) + 3.8) - 0.15;
  ev.broth = wd(1, /^broth$/, S(1) + 1.6); ev.twenty1 = wd(1, /^twenty$/, S(1) + 5.2); ev.ecoli = wd(1, /^e\.?$|^coli$/, S(1) + 3.0);
  ev.minutes1 = wd(1, /^minutes$/, S(1) + 6);
  // ------------------------------------------------ shot 2: the tree of doublings (1, 2, 4, 8) on the sheet
  {
    const a = wd(2, /^doubling$/, S(2) + 2.0), two = wd(2, /^two$/, S(2) + 3.8), four = wd(2, /^four$/, S(2) + 4.5), eight = wd(2, /^eight$/, S(2) + 5.1);
    const div = [two - 0.25, four - 0.25, eight - 0.25], T = 0.55; // division times of generations 0, 1, 2
    const rows = [26, 23, 20, 17], starts = [9, 8, 7, 5];
    const nodes = []; // {g, j, c, r, parent, born (arrives), start, div}
    const addNode = (g, j, parent) => { const n = { g, j, c: starts[g] + j, r: rows[g], parent, id: nodes.length }; nodes.push(n); return n; };
    const root = addNode(0, 0, -1); root.born = S(2) + 0.0; root.div = div[0];
    let level = [root];
    for (let g = 1; g < 4; g++) { const nx = []; level.forEach((p) => { [0, 1].forEach((s) => { const n = addNode(g, p.j * 2 + s, p.id); n.born = div[g - 1] + T; n.start = div[g - 1]; nx.push(n); }); }); level = nx; if (g < 3) level.forEach((n) => { n.div = div[g]; }); }
    ev.tree = { nodes, div, T, a, two, four, eight };
    nodes.forEach((n) => { if (n.div != null) pop(2, idx(n.c, n.r), n.div, { gen: n.g, hot: true, p: 1.3, wob: false }); const i = idx(n.c, n.r); D[2].flag[i] = 2; D[2].wt[i] = n.born != null ? n.born : 0; });
    D[2].combo = [{ t: 0, v: 1 }, { t: div[0] + T, v: 2 }, { t: div[1] + T, v: 4 }, { t: div[2] + T, v: 8 }];
  }
  // ------------------------------------------------ shot 3: 24 hours x 3 doublings = 72 pops, one hour per row
  {
    const t0 = S(3) + 0.2, tEnd = wd(3, /^seventy-?two$/, S(3) + 4.8) - 0.25, hours = 24, dt = (tEnd - t0) / hours;
    const colB = (h) => (h < 12 ? 5 : 10), rowOf = (h) => 22 - (h % 12);
    ev.band = { t0, dt, tEnd, hours, rowOf };
    for (let h = 0; h < hours; h++) for (let q = 0; q < 3; q++) { const i = idx(colB(h) + q, rowOf(h)); D[3].flag[i] = 3; pop(3, i, t0 + h * dt + q * 0.035, { gen: h, hot: true, p: 0.8 }); }
    D[3].combo = []; ev.hourT = []; for (let h = 0; h < hours; h++) ev.hourT.push(t0 + h * dt);
    ev.three3 = wd(3, /^three$/, S(3) + 2.2); ev.day3 = wd(3, /^day$/, S(3) + 0.5); ev.hours3 = wd(3, /^hours,?$/, S(3) + 1.8);
  }
  // ------------------------------------------------ shot 4: accelerating spiral over the whole sheet, doubled 72 times
  {
    const ord = spiral(9, 17, 17.5).slice(0, 380), t0 = S(4) + 0.5, tEnd = wd(4, /^sextillion\.?$/, S(4) + 4.6) - 0.1, D4 = Math.max(2.4, tEnd - t0);
    ev.spiral = { t0, D: D4, n: ord.length };
    ord.forEach((i, k) => { const u = k / ord.length; pop(4, i, t0 + D4 * Math.pow(u, 1.7), { gen: k, hot: true, ring: k % 3 === 0, p: 1.0, wob: k % 4 === 0 }); });
    ev.seventy2 = wd(4, /^seventy-?two$/, S(4) + 1.0); ev.sext = wd(4, /^sextillion\.?$/, S(4) + 4.4); ev.four47 = wd(4, /^four$/, S(4) + 2.6);
  }
  // ------------------------------------------------ shot 5: the food runs out (macro pocket packed with rods)
  ev.s5 = { t0: S(5), never: wd(5, /^happens\.?$/, S(5) + 2.0), food: wd(5, /^food$/, S(5) + 2.4), runs: wd(5, /^runs$/, S(5) + 2.9), out: wd(5, /^out$/, S(5) + 3.2), long: wd(5, /^long$/, S(5) + 3.6) };
  // ------------------------------------------------ shot 6: the digits 7 and 2 popped out in a chain that traces the strokes
  {
    const cells = []; // [col, row] in sheet cells; digits are 7 wide with a one cell gap
    const col0 = 1, row0 = 12; // grid rows: the glyph is 9 tall; top of the glyph at row0 + 8
    ["7", "2"].forEach((ch, d) => GLYPH[ch].forEach((row, y) => { for (let x = 0; x < 7; x++) if (row[x] === "1") cells.push({ d, c: col0 + d * 8 + x, r: row0 + (8 - y) }); }));
    // greedy walk along the strokes
    const order = []; [0, 1].forEach((d) => {
      const m = cells.filter((q) => q.d === d); let cur = m.reduce((a, b) => (a.r > b.r || (a.r === b.r && a.c < b.c) ? a : b)); const left = new Set(m);
      while (left.size) { order.push(cur); left.delete(cur); if (!left.size) break; let best = null, bd = 1e9; left.forEach((q) => { const dd = Math.hypot(q.c - cur.c, q.r - cur.r) + 0.01 * (q.c - cur.c) - 0.02 * (q.r - cur.r); if (dd < bd) { bd = dd; best = q; } }); cur = best; }
    });
    const t0 = S(6) + 0.02, n = order.length, tEnd = Math.min(END - 0.9, t0 + 0.034 * n + 0.2), sp = (tEnd - t0) / n;
    order.forEach((q, k) => { const i = idx(q.c, q.r); D[6].flag[i] = 1; pop(6, i, t0 + k * sp, { gen: k, hot: true, wob: false, ring: k % 2 === 0, p: 0.8 }); });
    ev.num = { t0, tEnd, n, col0, row0, cells: order.map((q) => idx(q.c, q.r)) };
    // celebration: cells around the number wobble after the last pop
    const ti = tEnd + 0.15; for (let i = 0; i < NCELL; i++) if (D[6].tp[i] >= NEVER) { D[6].wt[i] = ti + 0.02 * Math.hypot(colOf(i) - 8, rowOf(i) - 16); D[6].wa[i] = 0.9; }
    ev.burst = [[0, 8], [14, 8], [0, 18], [14, 18]].map(([c, r], q) => ({ x: X(col0 + c), y: Y(row0 + r), t: ti + 0.12 * q }));
    ev.burst.forEach((b) => D[6].rings.push({ x: b.x, y: b.y, t: b.t, p: 1.6 }));
    ev.s6 = { sev: wd(6, /^seventy-?two$/, S(6) + 2.6), day: wd(6, /^day$/, S(6) + 2.0) };
    D[6].combo = [];
  }
  // combo value helpers (pure of t)
  // the counter only climbs across the film: each shot continues from the last value of the shot before it (shots 1 and 5 show no counter)
  const comboLocal = (k, t) => { const d = D[k]; if (k === 0 || k === 2) { let v = 0; d.combo.forEach((c) => { if (t >= c.t) v = c.v; }); return v; } let n = 0; d.pops.forEach((p) => { if (t >= p.t) n++; }); return n; };
  const comboEnd = (k) => { const d = D[k]; return k === 0 || k === 2 ? (d.combo.length ? d.combo[d.combo.length - 1].v : 0) : d.pops.length; };
  const comboBase = [0]; for (let k = 1; k < 7; k++) comboBase.push(comboBase[k - 1] + comboEnd(k - 1));
  const comboAt = (k, t) => { const v = comboLocal(k, t); return v > 0 ? comboBase[k] + v : 0; };
  return { shots, D, ev, END, S, NC, NR, NCELL, idx, colOf, rowOf, X, Y, NEVER, comboAt, shotAt: (t) => { let s = shots[0]; for (const x of shots) if (t >= x.t0) s = x; return s; } };
}
module.exports = { build, NC, NR, NCELL, idx, X, Y, NEVER, GLYPH };
