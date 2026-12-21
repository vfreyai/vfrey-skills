// node sched.js timing.json : print the camera schedule (holds, transfers)
global.window = undefined; const fs = require("fs");
require("./sl-base.js"); require("./sl-camera.js");
const T = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const html = fs.readFileSync(__dirname + "/index.html", "utf8");
const cfg = JSON.parse(html.match(/\/\*SL_CFG\*\/([\s\S]*?)\/\*END\*\//)[1]);
const CAM = globalThis.SL.camera(T, { levels: cfg.levels, lag: 0.5, creep: 0.025 });
console.log("duration", T.durationSec);
T.lines.forEach((l, i) => console.log(i, "line", l.start.toFixed(2), l.end.toFixed(2), "arrive", CAM.e[i] != null ? CAM.e[i].toFixed(2) : "-", "depart", CAM.d[i] != null ? CAM.d[i].toFixed(2) : "-", "D", CAM.D[i] ? CAM.D[i].toFixed(2) : "-", "cut", i === CAM.cutI ? CAM.cutT.toFixed(2) : ""));
