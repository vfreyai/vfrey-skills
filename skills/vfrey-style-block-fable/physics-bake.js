// physics-bake.js (vfrey-physics): turns a live Rapier world into a pure function of time. Plain ES module, no imports: it works for
// Rapier 2D and 3D. Copy it next to your scene source (src/<idea>/physics-bake.js) and import it; esbuild bundles it.
//
//   const baked = bakeWorld({ world, bodies: [a, b, c], duration: vfrey.timing.durationSec, dim: 3 });   // steps once, from t = 0
//   poseAt(baked, 1, t, out);   // body 1 at time t (any t, any order): out = [x, y, z, qx, qy, qz, qw] (3D) or [x, y, angle] (2D)
//
// The world must be built the same way every time (fixed order of bodies, fixed numbers, a seeded random if any): Rapier then gives the same result on every run.

/** Step `world` from its current state, `ceil(duration / step) + 1` samples long, and record every body each step (sample 0 is before the first step). */
export function bakeWorld({ world, bodies, duration, step = 1 / 60, dim = 3, onStep }) {
  if (!(duration >= 0)) throw new Error("bakeWorld: duration must be a number of seconds");
  if (dim !== 2 && dim !== 3) throw new Error("bakeWorld: dim is 2 or 3");
  const stride = dim === 3 ? 7 : 3, samples = Math.ceil(duration / step - 1e-9) + 1, data = new Float64Array(samples * bodies.length * stride);
  world.timestep = step;   // fixed, whatever the video fps is
  const record = (s) => {
    for (let b = 0; b < bodies.length; b++) {
      const p = bodies[b].translation(), r = bodies[b].rotation(), o = (s * bodies.length + b) * stride;
      if (dim === 3) { data[o] = p.x; data[o + 1] = p.y; data[o + 2] = p.z; data[o + 3] = r.x; data[o + 4] = r.y; data[o + 5] = r.z; data[o + 6] = r.w; }
      else { data[o] = p.x; data[o + 1] = p.y; data[o + 2] = r; }   // 2D: rotation() is an angle in radians
    }
  };
  record(0);
  for (let s = 1; s < samples; s++) { if (onStep) onStep(s, s * step); world.step(); record(s); }
  return { step, samples, count: bodies.length, stride, dim, data };
}

/** Pose of body `i` at time `t` (seconds), written into `out` and returned. Pure: the same (baked, i, t) always gives the same numbers. */
export function poseAt(baked, i, t, out = new Array(baked.stride)) {
  const { step, samples, count, stride, dim, data } = baked;
  const f = Math.min(Math.max(t / step, 0), samples - 1), a = Math.floor(f), b = Math.min(a + 1, samples - 1), k = f - a;
  const oa = (a * count + i) * stride, ob = (b * count + i) * stride;
  if (dim === 2) {
    out[0] = data[oa] + (data[ob] - data[oa]) * k; out[1] = data[oa + 1] + (data[ob + 1] - data[oa + 1]) * k;
    // Rapier wraps the angle to (-pi, pi]: blend along the shortest arc
    let turn = data[ob + 2] - data[oa + 2]; turn -= Math.round(turn / (2 * Math.PI)) * 2 * Math.PI;
    out[2] = data[oa + 2] + turn * k;
    return out;
  }
  for (let c = 0; c < 3; c++) out[c] = data[oa + c] + (data[ob + c] - data[oa + c]) * k;
  // rotation: shortest-path normalised lerp of the two unit quaternions (steps are 1/60 s apart, so the angle between them is small)
  let dot = 0; for (let c = 3; c < 7; c++) dot += data[oa + c] * data[ob + c];
  const sign = dot < 0 ? -1 : 1; let len = 0;
  for (let c = 3; c < 7; c++) { out[c] = data[oa + c] + (sign * data[ob + c] - data[oa + c]) * k; len += out[c] * out[c]; }
  len = Math.sqrt(len) || 1; for (let c = 3; c < 7; c++) out[c] /= len;
  return out;
}

/**
 * Makes the renderer wait for `promise` (the Rapier load and the bake) before it captures the first frame: vfrey's runtime holds
 * render-ready until every promise in `window.__vf.buildReady` settles. Call it at load, before the first await.
 */
export function holdRender(key, promise) {
  const vf = (window.__vf = window.__vf || {});
  (vf.buildReady = vf.buildReady || {})[key] = promise;
  return promise;
}

/** A seeded random number generator (mulberry32): `const r = rng(7); r()` gives the same numbers in the same order on every run. Never `Math.random()`. */
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
