// the film's own numbers: key words per line, which painted slot faces the camera on each line, shots
export const CFG = {
  fov: 27, beam: 0.12, wallGlow: 0.06, turn: 1.0, drift: 0.045, shift: 0.07, endTitle: 99,
  title1: "THESEUS AND<br>THE MINOTAUR", title2: "BLACK-FIGURE AMPHORA", end1: "THE THREAD<br>AND THE MINOTAUR", end2: "MYTHS ON CLAY",
  keys: ["Fourteen", "King", "Among", "Ariadne", "He", "In", "Then"],
  slots: [0, 1, 2, 3, 4, 5, 4],
  shots: [
    { D: [5.0, 4.7], az: [-6, 0], el: [4, 4], y: [0.47, 0.44], shift: 0.0 },
    { D: [1.95, 1.8], az: [0, 0], el: [4, 4], y: [0.37, 0.37] },
    { D: [1.7, 1.55], az: [-4, 0], el: [3, 3], y: [0.37, 0.37] },
    { D: [1.65, 1.5], az: [4, 0], el: [3, 3], y: [0.37, 0.37] },
    { D: [1.75, 1.6], az: [-4, 4], el: [3, 3], y: [0.37, 0.37] },
    { D: [1.62, 1.5], az: [6, -4], el: [4, 4], y: [0.37, 0.37] },
    { D: [1.7, 4.75], az: [0, 8], el: [3, 6], y: [0.37, 0.5], shift: 0.0, endBefore: 2.45 },
  ],
};
