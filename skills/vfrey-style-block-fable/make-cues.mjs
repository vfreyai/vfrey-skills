// make-cues.mjs <timing.json> <out cues.json>: the block landings from the same Rapier bake the scene uses, as sound cues.
import fs from "node:fs";
import RAPIER from "@dimforge/rapier3d-compat";
import { makeEvents, makeCues, statics } from "./events.js";
import { bakeAll } from "./physics.js";
const timing = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
await RAPIER.init();
const { EV, RAIN, CUBE } = makeEvents(timing);
const { land } = bakeAll(RAPIER, { events: EV, rain: RAIN, statics: statics(), T: timing.durationSec });
const cues = makeCues(EV, RAIN, land, CUBE);
fs.writeFileSync(process.argv[3], JSON.stringify(cues, null, 1));
console.log("cues", cues.length, "landings", land.filter((l) => l.t != null).length + "/" + land.length);
