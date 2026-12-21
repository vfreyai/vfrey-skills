// The film's own numbers. World px at zoom 1 equal screen px at 1080 wide.
window.CFG = {
  world: [6200, 2800],
  // world origin (top-left) of every painted panel, in the order the shader sees them
  panels: [
    { name: "horses", x: 420, y: 880 },
    { name: "lions", x: 1480, y: 800 },
    { name: "bison", x: 2640, y: 860 },
    { name: "marks", x: 3560, y: 780 },
    { name: "mammoth", x: 4700, y: 950 },
  ],
  pend: [5080, 900], flow: [2530, 900],
  paws: [[1500, 2080, 0.3, 1.0], [1800, 2150, 0.25, 0.9], [3300, 2110, -0.2, 1.1], [3650, 2180, -0.3, 1.0], [5000, 2090, 0.1, 1.2], [5350, 2160, 0.0, 1.05]],
  torch: { x: 92, y: 1090, h: 215, lz: 260 },     // flame base on screen, flame height, light height off the wall
  // cues: the script line (0-based) where the torch dies, where the headlamp clicks on (null = never), the line the torch sweeps, and the corner tags [line, text]
  cues: { fall: 5, lamp: 6, sweep: 3, tags: [[1, "Chauvet Cave, France"], [6, "December 1994"]] },
  // camera stations: [line index, seconds after the line starts, cam x, cam y, zoom]
  path: [
    [0, 0.0, 1150, 1340, 1.32], [0, 2.6, 1230, 1350, 1.32], [1, 0.0, 1320, 1620, 1.32], [1, 2.1, 1800, 1660, 1.3], [1, 3.5, 2250, 1330, 1.4], [1, 4.9, 2430, 1190, 1.5],
    [2, 0.0, 3000, 1420, 1.1], [2, 2.8, 3180, 1330, 0.92], [3, 0.0, 3190, 1330, 0.92], [3, 3.0, 3200, 1330, 0.92],
    [4, 0.0, 3600, 1530, 0.92], [4, 4.8, 4300, 1590, 0.92], [5, 0.0, 4300, 1600, 0.92], [5, 3.4, 4440, 1650, 0.92],
    [6, 0.0, 4740, 1400, 0.92], [6, 5.0, 5040, 1405, 0.92], [7, 0.0, 5060, 1410, 0.92], [7, 3.5, 5120, 1410, 0.92], [7, 6.4, 5160, 1380, 0.86],
  ],
};
