// Block Fable events: which keyword drops where, and when. Pure (no DOM): the page and make-cues.mjs both import it.
import { rng } from "./kit.js";
import { makeCams } from "./cams.js";
import { CFG } from "./cfg.js";

export const OVEN = { x: -5.1, z: 4.9, y: 1.6 };   // the bakery oven mouth (the town is generated from fixed seeds)
export function wordTimes(timing) {
  const LS = timing.lines.map((l) => l.start), WORDS = timing.words;
  const wordT = (line, re) => { const w = WORDS.find((x) => x.line === line && re.test(x.text.toLowerCase().replace(/[^a-z0-9.,']/g, "").replace(/[.,']+$/, ""))); return w ? w.start : LS[line]; };
  return { LS, wordT };
}
export function shotTime(s, LS, wordT) { const a = s.at; if (a.abs != null) return a.abs; const base = a.word ? wordT(a.line, new RegExp(a.word)) : LS[a.line]; return base + (a.off || 0); }
export function makeEvents(timing, OV = OVEN) {
  const { LS, wordT } = wordTimes(timing), CAMS = makeCams(OV), LEAD = 0.5;
  const SH = CFG.shots.map((s) => ({ cam: s.cam, t: shotTime(s, LS, wordT) }));
  const EV = CFG.events.map((c) => ({ ...c, re: new RegExp(c.re), yaw: 0, z: typeof c.z === "string" ? OV.z + parseFloat(c.z.split("+")[1]) : c.z }));
  EV.forEach((e) => { e.tw = wordT(e.line, e.re); e.t0 = e.tw - LEAD; const tl = e.tw + 0.7; let sh = SH[0]; for (const q of SH) if (tl >= q.t) sh = q; const cp = CAMS[sh.cam].p; e.yaw = Math.atan2(cp[0] - e.x, cp[2] - e.z); });
  const RAIN = []; if (CFG.rain) { const r2 = rng(77); for (let i = 0; i < 14; i++) { const s = 0.8 + r2() * 0.5, tt = 8.55 + i * 0.16 + r2() * 0.08; RAIN.push({ size: [s, s, s], x: (r2() - 0.5) * 7.4, z: -4 - r2() * 8, yaw: r2() * 3, spawnY: 13 + r2() * 4, t0: tt, tw: tt, text: null }); } }
  let CUBE = null; if (CFG.giant) { CUBE = { tw: wordT(CFG.giant.line, new RegExp(CFG.giant.re)), x: CFG.giant.x, z: CFG.giant.z, size: CFG.giant.size, text: CFG.giant.text }; CUBE.tl = CUBE.tw + 0.2; }
  return { EV, RAIN, CUBE, LS, wordT, CAMS, SH };
}
export function makeCues(EV, RAIN, land, CUBE) {
  const cues = [], all = EV.concat(RAIN), r3 = (v) => +v.toFixed(3);
  for (const [type, t, x] of CFG.cues) cues.push({ type, t, ...(x || {}) });
  EV.forEach((e) => cues.push({ type: "chime", t: r3(e.tw) })); if (CUBE) cues.push({ type: "chime", t: r3(CUBE.tw), gain: 1.2 });
  land.forEach((L, i) => { if (L.t == null) return; const e = all[i], vol = e.size[0] * e.size[1] * e.size[2]; cues.push({ type: "thud", t: r3(L.t), size: +Math.min(3, Math.max(0.5, Math.cbrt(vol))).toFixed(2), gain: i < EV.length ? 1 : 0.4 }); });
  if (CUBE) cues.push({ type: "boom", t: r3(CUBE.tl) });
  cues.sort((a, b) => a.t - b.t); return cues;
}
export function statics() { const S = []; for (const sx of [-1, 1]) S.push({ x: sx * 6.6, y: 0.08, z: -10, hx: 1.5, hy: 0.08, hz: 78 }); return S; }
