// Foil Pull schedule: every time in the film, from the spoken line and word times. Shared by the scene (browser) and make-cues.js (node).
// A pure function of timing, so picture and sound cannot drift.
const PH = 3.5, PCY = PH / 2 + 0.01, STRIP_CTR = [0, PH / 2 - 0.17];
const TEAR_T0 = -0.15, TEAR_DUR = 1.0, FLY_T = TEAR_T0 + TEAR_DUR - 0.05;
// Words the voice says that cue the picture. Edit for a new topic: the three card names and the spoken numbers (as the voice says them).
const CFG = { names: ["quartz", "sapphire", "diamond"], hard: ["7", "9", "10"], dens: "3.5", ri: ["1.54", "2.42"], hardWord: "hardness", unitWord: "mohs", densWord: "density", riWord: "refractive", scratchWord: "scratch", pencilWord: "graphite" };
const rx = (w) => new RegExp("^" + String(w).replace(/\./g, "\\."));
const rxx = (w) => new RegExp("^" + String(w).replace(/\./g, "\\.") + "$");
const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9.]/g, "");
function flight() {   // closed-form flight of the torn strip (gravity 9.8, one bounce, restitution 0.3)
  const p0 = [0, PCY + STRIP_CTR[1], 0.05], v = [-2.0, 4.8, 0.6], g = 9.8, floor = 0.17;
  const tl = (v[1] + Math.sqrt(v[1] * v[1] + 2 * g * (p0[1] - floor))) / g, vyL = v[1] - g * tl, vb = -vyL * 0.3, tb = (2 * vb) / g;
  return { p0, v, g, floor, tl, vb, tb };
}
function build(timing) {
  const TL = timing.lines, TW = timing.words || [], DUR = timing.durationSec;
  const LS = (i) => (TL[i] ? TL[i].start : DUR), LE = (i) => (TL[i] ? TL[i].end : DUR);
  const WT = (line, re, def) => { const w = TW.find((x) => x.line === line && re.test(norm(x.text))); return w ? w.start : def != null ? def : LS(line); };
  const T = {
    slide: WT(0, /^slide/, 1.3), ultra: WT(0, /^ultra/, 3.3),
    h1: WT(1, rx(CFG.hardWord)), n7: WT(1, rxx(CFG.hard[0])), mohs: WT(1, rx(CFG.unitWord)),
    s9: WT(2, rx(CFG.hard[1])), scr: WT(2, rx(CFG.scratchWord)), qz: WT(2, rx(CFG.names[0])),
    turns: WT(3, /^turns/), lights: WT(3, /^lights/),
    dia: WT(4, rx(CFG.names[2])), h10: WT(4, rx(CFG.hardWord)), n10: WT(4, rx(CFG.hard[2])), top: WT(4, /^top/),
    den: WT(5, rx(CFG.densWord)), n35: WT(5, rx(CFG.dens)), cm: WT(5, /^cubic/),
    ri: WT(6, rx(CFG.riWord)), n242: WT(6, rx(CFG.ri[1])), q154: WT(6, rx(CFG.ri[0])), qtz: WT(6, rx(CFG.names[0])),
    rain: WT(7, /^rainbow/), carb: WT(7, /^carbon/), graph: WT(7, rx(CFG.pencilWord)),
  };
  const S = [], E = []; for (let i = 0; i < 9; i++) { S.push(LS(i)); E.push(LE(i)); }
  const slideT = (i) => T.slide - 0.15 + 0.3 * i;
  const arrive = (i) => (i === 0 ? S[1] + 0.3 : i === 1 ? S[2] + 0.3 : S[3] + 0.35);
  return { T, LS, LE, S, E, DUR, slideT, arrive, TEAR_T0, TEAR_DUR, FLY_T, FL: flight(), HOLO_ON: T.turns + 0.7, PH, PCY, STRIP_CTR };
}
module.exports = { CFG, build, flight, PH, PCY, STRIP_CTR, TEAR_T0, TEAR_DUR, FLY_T };
