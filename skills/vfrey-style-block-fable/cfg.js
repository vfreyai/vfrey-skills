// cfg.js: the only file to edit for a new topic. Words are matched by regex on the lower-cased spoken word of line `line`.
// Film values below ("The town that paid in gold", 9 lines, 38 s). Positions are metres in the town: street runs along z (booth at z 16, town square at z -50).
export const CFG = {
  // one gold block per keyword: text rows are [label, font scale]; size is [w,h,d] metres; (x,z) is where it lands; spawnY where it appears
  events: [
    { id: "gold", line: 0, re: "^gold$", text: [["GOLD", 1]], size: [3.2, 1.6, 1.6], x: 1.7, z: 16.3, spawnY: 17 },
    { id: "t19", line: 1, re: "^19$", text: [["19", 1.0], ["tonnes", 0.42]], size: [1, 1, 1], x: -0.2, z: 2.0, spawnY: 11 },
    { id: "pay", line: 2, re: "^pay$", text: [["PAY DAY", 1]], size: [3.8, 1.6, 1.6], x: -1.4, z: -6.5, spawnY: 15 },
    { id: "buses", line: 2, re: "^buses$", text: [["BUSES", 1]], size: [3.4, 1.6, 1.6], x: 1.9, z: -8.2, spawnY: 15 },
    { id: "rust", line: 3, re: "^never$", text: [["NEVER", 1], ["RUSTS", 1]], size: [3.0, 2.0, 1.6], x: -3.4, z: 28.8, spawnY: 14 },
    { id: "melt", line: 4, re: "^1,064$", text: [["1,064 \u00b0C", 1]], size: [2.9, 1.5, 1.4], x: -2.6, z: "oven+2.2", spawnY: 14 },
    { id: "mined", line: 5, re: "^ever$", text: [["MINED", 1]], size: [3.4, 1.7, 1.7], x: 1.8, z: -19.0, spawnY: 15 },
    { id: "room", line: 7, re: "^room$", text: [["ROOM TO", 0.62], ["SPARE", 0.86]], size: [3.6, 2.1, 1.7], x: -17.8, z: -44.0, spawnY: 17 },
    { id: "world", line: 8, re: "^world's$", text: [["WORLD'S", 0.8], ["GOLD", 1]], size: [5.4, 3.0, 2.3], x: -4.2, z: -4.5, spawnY: 6.5 },
  ],
  giant: { line: 6, re: "^22.5$", text: "22.5 m", size: 22.5, x: 0, z: -49 },   // null for none: the scripted giant cube (fall, bounce, shake)
  rain: true,                                                                // the pay-day rain of small cubes at 8.55 s
  // props that are timed to this film's script; false removes them
  props: { bus: true, trucks: true, wire: true, scalePerson: true, baker: true, rust: true, hallMayor: true },
  // one shot per entry: cam is a name from cams.js; at = { line, word (regex, optional), off (seconds) }
  shots: [
    { cam: "booth", at: { abs: 0 } },
    { cam: "cubeWide", at: { line: 1, off: -0.3 } },
    { cam: "cubeClose", at: { line: 1, word: "^gold$", off: 0.45 } },
    { cam: "streetHigh", at: { line: 2, off: -0.25 } },
    { cam: "busMed", at: { line: 2, word: "^buses$", off: 0.2 } },
    { cam: "rust", at: { line: 3, off: -0.25 } },
    { cam: "bakery", at: { line: 4, off: -0.2 } },
    { cam: "oven", at: { line: 4, word: "^gold$", off: -0.3 } },
    { cam: "hall", at: { line: 5, off: -0.2 } },
    { cam: "convoy", at: { line: 5, word: "^gold$", off: 0 } },
    { cam: "plazaWide", at: { line: 6, off: -0.2 } },
    { cam: "plazaLand", at: { line: 6, word: "^22.5$", off: -0.35 } },
    { cam: "plazaTop", at: { line: 7, off: -0.25 } },
    { cam: "plazaMargin", at: { line: 7, word: "^room$", off: -0.35 } },
    { cam: "finalWide", at: { line: 8, off: -0.3 } },
  ],
  // sound cues that are not block landings (the landings come from the physics bake): [type, seconds, extra]
  cues: [["coin", 0.45], ["coin", 1.95], ["rumble", 8.3, { dur: 2.7 }], ["hiss", 10.7], ["rumble", 22.4, { dur: 4.2, gain: 1.2 }], ["water", 13.3, { dur: 1.7 }], ["fire", 15.8, { dur: 6.2 }]],
};
