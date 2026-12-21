// Prism Scales film plan: which shot starts where (on a spoken line or word), the paint front, the number chips.
window.PS_CFG = {
  plan: [
    { shot: "macroA", t: 0 },
    { shot: "macroB", t: { line: 1 } },
    { shot: "macroC", t: { line: 2 } },
    { shot: "wideM", t: { line: 3 } },
    { shot: "eyeE", t: { line: 4 } },
    { shot: "eyeF1", t: { line: 5 } },
    { shot: "eyeF1b", t: { line: 5, word: "^painted$", off: -1.5 } },
    { shot: "eyeF2", t: { line: 5, word: "^only$", off: 0.15 } },
    { shot: "wideP", t: { line: 6 } },
  ],
  paint: { line: 5, word: "^painted$" },
  chips: [
    { a: { line: 5, word: "^13$", off: -0.05 }, b: { line: 5, word: "^only$", off: 0.1 }, n1: "13", lab: "killed", n2: "20", sub: "eyespots painted over", dots: [20, 13, 10] },
    { a: { line: 5, word: "^1$", off: -0.05 }, b: { line: 6, off: -0.5 }, n1: "1", lab: "killed", n2: "34", sub: "eyespots intact", dots: [34, 1, 17] },
  ],
};
