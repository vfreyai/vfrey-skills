// Block physics, shared by the page and by make-cues.mjs: one Rapier world, baked once, looked up by time.
import { bakeWorld, poseAt, rng } from "./physics-bake.js";

export function bakeAll(RAPIER, { events, rain, statics, T, gravity = -30 }) {
  const R = rng(2024), world = new RAPIER.World({ x: 0, y: gravity, z: 0 });
  world.createCollider(RAPIER.ColliderDesc.cuboid(200, 1, 200).setTranslation(0, -1, 0).setFriction(0.9).setRestitution(0.2));
  for (const s of statics) world.createCollider(RAPIER.ColliderDesc.cuboid(s.hx, s.hy, s.hz).setTranslation(s.x, s.y, s.z).setFriction(0.8));
  const bodies = [], spawn = [], all = [...events, ...rain];
  all.forEach((e) => {
    const half = Math.sin(e.yaw / 2), body = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(e.x, e.spawnY, e.z).setRotation({ x: 0, y: half, z: 0, w: Math.cos(e.yaw / 2) }).setAngvel({ x: e.text ? 0 : (R() - 0.5) * 0.6, y: (R() - 0.5) * 0.5, z: e.text ? 0 : (R() - 0.5) * 0.6 }).setCcdEnabled(true).setAngularDamping(0.6));
    if (e.text) body.setEnabledRotations(false, true, false, true);
    world.createCollider(RAPIER.ColliderDesc.cuboid(e.size[0] / 2, e.size[1] / 2, e.size[2] / 2).setRestitution(0.3).setFriction(0.85).setDensity(1), body);
    body.setEnabled(false); bodies.push(body); spawn.push(e.t0);
  });
  const baked = bakeWorld({ world, bodies, duration: T, dim: 3, onStep: (s, t) => bodies.forEach((b, i) => { if (!b.isEnabled() && t >= spawn[i]) b.setEnabled(true); }) });
  world.free();
  // first hard impact: the frame where a fast fall is suddenly slowed
  const pose = [], land = [];
  all.forEach((e, i) => { let py = null, pv = 0, lt = null, lp = null; for (let s = Math.ceil(e.t0 * 60) + 2; s < baked.samples; s++) { poseAt(baked, i, s / 60, pose); const v = py == null ? 0 : (pose[1] - py) * 60; if (py != null && pv < -5 && v > pv + 4) { lt = s / 60; lp = [pose[0], pose[1], pose[2]]; break; } py = pose[1]; pv = v; } land.push({ t: lt, p: lp, y: lp ? lp[1] : 0 }); });
  return { baked, land };
}
