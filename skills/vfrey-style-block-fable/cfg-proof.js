// cfg.js: the only file to edit for a new topic. Words are matched by regex on the lower-cased spoken word of line `line`.
// Film values below ("The town that paid in gold", 9 lines, 38 s). Positions are metres in the town: street runs along z (booth at z 16, town square at z -50).
export const CFG = {
  // one gold block per keyword: text rows are [label, font scale]; size is [w,h,d] metres; (x,z) is where it lands; spawnY where it appears
  events: [
    { id: "honey", line: 0, re: "^honey$", text: [["HONEY", 1]], size: [3.2, 1.6, 1.6], x: 1.7, z: 16.3, spawnY: 17 },
    { id: "years", line: 2, re: "^3,000$", text: [["3,000", 1], ["years", 0.5]], size: [3.0, 2.0, 1.6], x: -2.2, z: "oven+2.6", spawnY: 14 },
  ],
  giant: null,
  rain: false,                                                                // the pay-day rain of small cubes at 8.55 s
  // props that are timed to this film's script; false removes them
  props: { bus: false, trucks: false, wire: false, scalePerson: false, baker: false, rust: false, hallMayor: false },
  // one shot per entry: cam is a name from cams.js; at = { line, word (regex, optional), off (seconds) }
  shots: [
    { cam: "booth", at: { abs: 0 } },
    { cam: "streetHigh", at: { line: 1, off: -0.25 } },
    { cam: "oven", at: { line: 2, off: -0.2 } },
  ],
  // sound cues that are not block landings (the landings come from the physics bake): [type, seconds, extra]
  cues: [["coin", 0.45], ["coin", 1.95]],
};
