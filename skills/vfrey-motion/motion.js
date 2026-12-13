// motion.js (vfrey-motion): a camera rig, kinetic type and moving-diagram primitives for vfrey HTML scenes.
// A classic script (no import, no export): vfrey copies it into every HTML scene as vfrey/motion.js, so a scene loads it with
//   <script src="vfrey/gsap.min.js"></script> <script src="vfrey/vfrey.js"></script> <script src="vfrey/motion.js"></script>
// and reads `vfMotion`. Every value here is a pure function of the time t: no Date.now, no requestAnimationFrame, no Math.random,
// no state carried from the last frame. A seek to any t, in any order, in any render worker, gives the same picture.
//
//   const rig = vfMotion.rig({ world: "#world" });            // layers inside #world carry data-depth (0 far ... 1 subject ... 1.4 near)
//   rig.shot(0, { zoom: 1.0 }).push(0.1, { zoom: 1.15, dur: 0.6, ease: "expo.out" });
//   rig.dolly(vfrey.line(1).start, { x: 0.4, dur: 2.4 }).whip(vfrey.line(3).start, { x: 1.2 });
//   rig.mount();                                               // draws after every seek (vfrey.onFrame), exposes window.__vfCamera(t)
//
// Calm camera (the motion report grades it): the subject moves, the camera mostly rests. Defaults here are slow and eased: a push is
// 15 % over 1.4 s (sine.inOut), a pull 2.4 s, a dolly 2.4 s; fill() only creeps (0.6 % a second, one direction). Keep a framing 2.5 s
// or longer, at most one camera move per beat, no push followed by a pull within 4 s, a zoom of 15 % a second at most, and use
// cut() (a new framing, no travel) before a fast push or whip. Fast zooms over the whole field and in-out oscillation at 0.1 to 0.5 Hz
// are the movements most often reported to cause motion sickness in film, TV and VR guidance.
(function (g) {
  "use strict";

  // ---------- easing (GSAP names, so a scene reads the same words everywhere) ----------
  function powIn(n) { return function (p) { return Math.pow(p, n); }; }
  function outOf(f) { return function (p) { return 1 - f(1 - p); }; }
  function inOutOf(f) { return function (p) { return p < 0.5 ? f(p * 2) / 2 : 1 - f((1 - p) * 2) / 2; }; }
  var expoIn = function (p) { return p <= 0 ? 0 : Math.pow(2, 10 * (p - 1)); };
  var sineIn = function (p) { return 1 - Math.cos((p * Math.PI) / 2); };
  var circIn = function (p) { return 1 - Math.sqrt(1 - p * p); };
  var BASES = { power1: powIn(2), power2: powIn(3), power3: powIn(4), power4: powIn(5), quad: powIn(2), cubic: powIn(3), quart: powIn(4), quint: powIn(5), expo: expoIn, sine: sineIn, circ: circIn };

  /** An easing function from a GSAP-style name: "power2.inOut", "expo.out", "back.out(1.4)", "sine.inOut", "linear". */
  function ease(name) {
    if (typeof name === "function") return name;
    var text = String(name || "power2.inOut");
    if (text === "linear" || text === "none") return function (p) { return p; };
    var m = /^([a-z]+\d?)(?:\.(in|out|inOut))?(?:\(([\d.]+)\))?$/.exec(text);
    if (!m) throw new Error("vfMotion.ease: unknown ease " + text);
    var kind = m[2] || "out";
    if (m[1] === "back") {
      var s = m[3] ? Number(m[3]) : 1.70158;
      var backIn = function (p) { return p * p * ((s + 1) * p - s); };
      return kind === "in" ? backIn : kind === "out" ? outOf(backIn) : inOutOf(backIn);
    }
    var base = BASES[m[1]];
    if (!base) throw new Error("vfMotion.ease: unknown ease " + text);
    var f = kind === "in" ? base : kind === "out" ? outOf(base) : inOutOf(base);
    return function (p) { return p <= 0 ? 0 : p >= 1 ? 1 : f(p); };
  }

  // ---------- seeded numbers: a hash of (seed, i), never a generator that advances per frame ----------
  function hash(seed, i) {
    var h = (Math.imul((seed | 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul((i | 0) + 0x632be5ab, 0xc2b2ae35)) >>> 0;
    h = Math.imul(h ^ (h >>> 16), 0x7feb352d) >>> 0;
    h = Math.imul(h ^ (h >>> 15), 0x846ca68b) >>> 0;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  /** Smooth noise in [-1, 1] at position x: the same (seed, x) always gives the same number. */
  function noise(seed, x) {
    var i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
    var a = hash(seed, i) * 2 - 1, b = hash(seed, i + 1) * 2 - 1;
    return a + (b - a) * u;
  }
  /** A seeded generator for scatter made ONCE while the scene builds (never call it inside a frame). */
  function rng(seed) {
    var i = 0;
    return function () { return hash(seed, i++); };
  }
  var clamp01 = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };

  // ---------- direction and language ----------
  var RTL = /[֐-ࣿיִ-﷿ﹰ-﻿]/;
  /** "rtl" when the text is Arabic, Hebrew, Persian or Urdu, else "ltr". */
  function detectDir(text) { return RTL.test(String(text || "")) ? "rtl" : "ltr"; }
  var GRAPHEME_LANG = /^(zh|ja|th|lo|km|my|bo)\b/i;
  var GRAPHEME_TEXT = /[฀-໿က-႟ក-៿぀-ヿ㐀-䶿一-鿿豈-﫿]/;
  /** "grapheme" for Chinese, Japanese, Thai, Lao, Khmer and Burmese (no spaces between words), else "word". */
  function segmentMode(text, lang) {
    if (lang) return GRAPHEME_LANG.test(lang) ? "grapheme" : "word";
    return GRAPHEME_TEXT.test(String(text || "")) ? "grapheme" : "word";
  }
  var SPACE = /^\s+$/;
  var MARK = /^\p{M}/u;
  /**
   * The pieces kinetic type animates, joined back they are exactly `text`: words (Latin, Arabic, Devanagari, Korean...) or
   * graphemes (CJK, Thai), each with its punctuation; runs of white space are pieces of their own. Uses Intl.Segmenter.
   */
  function segments(text, lang) {
    var src = String(text == null ? "" : text);
    if (!src) return [];
    var mode = segmentMode(src, lang);
    var raw = [];
    if (typeof Intl !== "undefined" && Intl.Segmenter) {
      var it = new Intl.Segmenter(lang || undefined, { granularity: mode }).segment(src);
      for (var s of it) raw.push({ text: s.segment, word: mode === "word" ? s.isWordLike === true : !SPACE.test(s.segment) && /[\p{L}\p{N}]/u.test(s.segment) });
    } else {
      var parts = mode === "word" ? src.split(/(\s+)/) : Array.from(src);
      for (var k = 0; k < parts.length; k++) {
        if (!parts[k]) continue;
        if (mode === "grapheme" && MARK.test(parts[k]) && raw.length) { raw[raw.length - 1].text += parts[k]; continue; }
        raw.push({ text: parts[k], word: !SPACE.test(parts[k]) && /[\p{L}\p{N}]/u.test(parts[k]) });
      }
    }
    // Punctuation sticks to the word it touches: to the one before it, or (opening marks, "¿", "«") to the one after.
    var out = [], pending = "";
    for (var j = 0; j < raw.length; j++) {
      var piece = raw[j];
      if (SPACE.test(piece.text)) { if (pending) { out.push(pending); pending = ""; } out.push(piece.text); continue; }
      if (piece.word) { out.push(pending + piece.text); pending = ""; continue; }
      var prev = out.length ? out[out.length - 1] : null;
      var next = raw[j + 1];
      if (prev !== null && !SPACE.test(prev) && !pending) out[out.length - 1] = prev + piece.text;
      else if (next && !SPACE.test(next.text)) pending += piece.text;
      else out.push(pending + piece.text), (pending = "");
    }
    if (pending) out.push(pending);
    return out;
  }

  /**
   * Fills `el` with one inline-block span per piece of `text` (class "vf-k"), spaces kept as text, and returns the spans. Read the
   * text from vfrey.script or vfrey.timing, never type it. Direction follows the text (set dir="rtl" on Arabic and Hebrew).
   */
  function kinetic(el, text, opts) {
    opts = opts || {};
    var node = typeof el === "string" ? g.document.querySelector(el) : el;
    if (!node) throw new Error("vfMotion.kinetic: nothing matches " + String(el));
    node.textContent = "";
    if (detectDir(text) === "rtl") node.setAttribute("dir", "rtl");
    var spans = [];
    segments(text, opts.lang).forEach(function (piece) {
      if (SPACE.test(piece)) { node.appendChild(g.document.createTextNode(piece)); return; }
      var span = g.document.createElement("span");
      span.className = opts.className || "vf-k";
      span.style.display = "inline-block";
      span.textContent = piece;
      node.appendChild(span);
      spans.push(span);
    });
    return spans;
  }

  /** Kinetic arrivals on the GSAP timeline: "punch" (scale from 1.6, blur), "rise" (from below), "blur". Lands still. */
  function typeIn(tl, spans, t, opts) {
    opts = opts || {};
    var style = opts.style || "punch";
    var stagger = opts.stagger == null ? (spans.length > 12 ? 0.04 : 0.08) : opts.stagger;
    var from = style === "rise" ? { yPercent: 110, opacity: 0 } : style === "blur" ? { opacity: 0, filter: "blur(10px)" } : { scale: 1.6, opacity: 0, filter: "blur(8px)" };
    var to = style === "rise" ? { yPercent: 0, opacity: 1 } : style === "blur" ? { opacity: 1, filter: "blur(0px)" } : { scale: 1, opacity: 1, filter: "blur(0px)" };
    to.duration = opts.duration || (style === "punch" ? 0.32 : 0.4);
    to.ease = opts.ease || (style === "punch" ? "expo.out" : "power4.out");
    to.stagger = stagger;
    tl.fromTo(spans, from, to, t);
    return tl;
  }

  // ---------- the camera rig ----------
  var PROPS = ["x", "y", "zoom", "rot", "yaw", "tilt", "focus", "dof"];
  var BASE = { x: 0, y: 0, zoom: 1, rot: 0, yaw: 0, tilt: 0, focus: 1, dof: 0 };
  var SHOT_KINDS = { shot: 1, cut: 1, push: 1, pull: 1, dolly: 1, orbit: 1, whip: 1 };
  var MAX_BLUR = 8, WHIP_BLUR = 24, SHAKE_MAX_SEC = 0.25;

  function interp(prop, a, b, e) {
    if (prop === "zoom") return Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * e);   // exponential: a push feels even
    return a + (b - a) * e;
  }

  /**
   * A camera rig. Shots are keyframes on the timeline time; the state at t is computed from them, never from the last frame.
   * Units: x and y are where the camera looks, in shares of the frame's shorter side (vmin) from the centre; zoom 1 is rest;
   * rot, yaw (2.5D orbit) and tilt in degrees; focus is the data-depth that is sharp, dof 0 (all sharp) to 1 (rack focus).
   * opts: world (selector or element), dir ("ltr", "rtl" or "auto": from the script), draft (no blur), frame ({ width, height }).
   */
  function rig(opts) {
    opts = opts || {};
    var vf = g.vfrey || null;
    var frame = opts.frame || (vf && vf.frame) || { width: 1080, height: 1920 };
    var vmin = Math.min(frame.width, frame.height);
    var scriptText = vf && vf.script ? [vf.script.title].concat(vf.script.lines || []).join(" ") : "";
    var dir = opts.dir && opts.dir !== "auto" ? opts.dir : detectDir(opts.text != null ? opts.text : scriptText);
    var draft = opts.draft != null ? !!opts.draft : !!(vf && vf.draft);
    var mirror = dir === "rtl" ? -1 : 1;
    var keys = [], effects = [], holds = [], seq = 0, built = null;

    function add(kind, t, spec, defaults) {
      if (!(t >= 0)) throw new Error("vfMotion.rig." + kind + ": " + String(t) + " is not a time in seconds");
      spec = spec || {};
      var to = {};
      for (var i = 0; i < PROPS.length; i++) {
        var p = PROPS[i];
        if (spec[p] === undefined) continue;
        if (p === "focus" && spec.focus === null) { to.dof = 0; continue; }
        to[p] = (p === "x" || p === "yaw") ? spec[p] * mirror : spec[p];
        if (p === "zoom" && !(to.zoom > 0)) throw new Error("vfMotion.rig." + kind + ": zoom must be above 0");
      }
      var dur = spec.dur != null ? spec.dur : defaults.dur;
      keys.push({ kind: kind, t: t, dur: Math.max(0, dur), ease: ease(spec.ease || defaults.ease), to: to, name: spec.name || null, seq: seq++ });
      built = null;
      return api;
    }
    function build() {
      if (built) return built;
      var sorted = keys.slice().sort(function (a, b) { return a.t - b.t || a.seq - b.seq; });
      for (var i = 0; i < sorted.length; i++) sorted[i].from = evalKeys(sorted, i, sorted[i].t);
      built = sorted;
      return built;
    }
    // The state at t from the first `count` keys (each key's `from` is the state the keys before it left at its start).
    function evalKeys(list, count, t) {
      var s = {};
      for (var p in BASE) s[p] = BASE[p];
      for (var i = 0; i < count; i++) {
        var k = list[i];
        if (k.t > t) break;
        var e = k.dur > 0 ? k.ease(clamp01((t - k.t) / k.dur)) : 1;
        for (var q in k.to) s[q] = interp(q, k.from[q], k.to[q], e);
      }
      return s;
    }
    // How many hard cuts have happened by t: the motion report reads a jump on a cut as a new picture, not a zoom.
    function cutCount(t) {
      var n = 0;
      for (var i = 0; i < keys.length; i++) if (keys[i].kind === "cut" && keys[i].t <= t) n++;
      return n;
    }
    function effectsAt(t) {
      var o = { x: 0, y: 0, rot: 0, blur: 0, blurDir: 0 };
      for (var i = 0; i < effects.length; i++) {
        var f = effects[i];
        if (t < f.t || t > f.t + f.dur) continue;
        var k = f.dur > 0 ? (t - f.t) / f.dur : 1, local = t - f.t;
        if (f.type === "whip") {
          var b = Math.sin(Math.PI * k) * f.blur;
          if (b > o.blur) { o.blur = b; o.blurDir = f.dir; }
        } else {
          var env = f.type === "shake" ? 1 - k : (1 - k) * (1 - k);
          o.x += f.amp * env * noise(f.seed, local * f.freq);
          o.y += f.amp * env * noise(f.seed + 17, local * f.freq);
          o.rot += f.rot * env * noise(f.seed + 31, local * f.freq);
        }
      }
      return o;
    }
    /** The camera at t: x, y, zoom, rot, yaw, tilt, focus, dof, blur (whip px), shot (index), name, hold. Pure. */
    function at(t) {
      var list = build();
      var s = evalKeys(list, list.length, t);
      var fx = effectsAt(t);
      s.x += fx.x; s.y += fx.y; s.rot += fx.rot;
      s.blur = draft ? 0 : fx.blur;
      s.blurDir = fx.blurDir;
      var shot = -1, name = null;
      for (var i = 0; i < list.length && list[i].t <= t; i++) if (SHOT_KINDS[list[i].kind]) { shot += 1; name = list[i].name || name; }
      s.shot = shot;
      s.name = name;
      s.hold = holds.some(function (h) { return t >= h[0] && t <= h[1]; });
      return s;
    }
    var api = {
      dir: dir,
      draft: draft,
      /** A shot: from t, the camera moves to `spec` over spec.dur (default 1.2 s, power2.inOut). Unnamed properties keep their value. */
      shot: function (t, spec) { return add("shot", t, spec, { dur: 1.2, ease: "power2.inOut" }); },
      /** A hard cut (a match cut: keep the subject where it was, change the world): the camera jumps on one frame. */
      cut: function (t, spec) { return add("cut", t, Object.assign({}, spec, { dur: 0 }), { dur: 0, ease: "linear" }); },
      /** Push in: zoom up (default 1.15 over 1.4 s, sine.inOut: about 10 % a second at the fastest). A bigger or faster push is a finding: cut to a closer framing instead. */
      push: function (t, spec) { spec = spec || {}; return add("push", t, Object.assign({ zoom: 1.15 }, spec), { dur: 1.4, ease: "sine.inOut" }); },
      /** Pull out: zoom back (default to 1 over 2.4 s, sine.inOut), the payoff reveal. Not within 4 s of a push. */
      pull: function (t, spec) { spec = spec || {}; return add("pull", t, Object.assign({ zoom: 1 }, spec), { dur: 2.4, ease: "sine.inOut" }); },
      /** Dolly or truck: move where the camera looks (x, y) slowly (default 2.4 s, sine.inOut); layers move by their depth. */
      dolly: function (t, spec) { return add("dolly", t, spec, { dur: 2.4, ease: "sine.inOut" }); },
      /** 2.5D orbit: yaw (and tilt) in degrees; near layers slide past far ones. Default 2 s, power2.inOut. */
      orbit: function (t, spec) { return add("orbit", t, spec, { dur: 2, ease: "power2.inOut" }); },
      /** Rack focus to a depth (blur up to 8 px on the others, none in a draft). spec.dof 0 to 1 (default 1); depth null ends it. */
      rack: function (t, depth, spec) {
        spec = Object.assign({ dof: depth === null ? 0 : 1 }, spec || {});
        if (depth !== null) spec.focus = depth;
        return add("rack", t, spec, { dur: 0.6, ease: "sine.inOut" });
      },
      /** Whip pan to a new framing (0.15 to 0.3 s, power3.inOut) with a sideways blur at its middle. Mirrored right to left. */
      whip: function (t, spec) {
        spec = spec || {};
        var dur = Math.min(0.3, Math.max(0.15, spec.dur || 0.24));
        add("whip", t, Object.assign({}, spec, { dur: dur }), { dur: dur, ease: "power3.inOut" });
        var before = evalKeys(build(), build().length, t);
        var target = spec.x !== undefined ? spec.x * mirror : before.x;
        var side = spec.dir === "left" ? -1 : spec.dir === "right" ? 1 : target >= before.x ? 1 : -1;
        if (spec.dir) side *= mirror;
        effects.push({ type: "whip", t: t, dur: dur, blur: spec.blur === 0 ? 0 : Math.min(WHIP_BLUR, spec.blur || WHIP_BLUR), dir: side });
        return api;
      },
      /** A handheld settle after a move: seeded, damped, about 0.8 s. amp in vmin shares (default 0.01), rot in degrees. */
      settle: function (t, spec) {
        spec = spec || {};
        effects.push({ type: "settle", t: t, dur: spec.dur || 0.8, amp: spec.amp != null ? spec.amp : 0.01, rot: spec.rot != null ? spec.rot : 0.4, freq: 2.5, seed: spec.seed || 7 });
        return api;
      },
      /** An impact shake: 0.25 s at most, small, no flashing. amp in vmin shares (default 0.015). */
      shake: function (t, spec) {
        spec = spec || {};
        effects.push({ type: "shake", t: t, dur: Math.min(SHAKE_MAX_SEC, spec.dur || 0.2), amp: Math.min(0.03, spec.amp != null ? spec.amp : 0.015), rot: Math.min(1.5, spec.rot != null ? spec.rot : 0.6), freq: 18, seed: spec.seed || 11 });
        return api;
      },
      /**
       * Fills every span from t0 to t1 where no camera move or hold is running with one very slow creep (0.6 % of zoom a second,
       * linear, always the direction of the move before it, so the zoom never turns back and the camera reads as at rest: the
       * motion report counts under 2 % a second as rest). It stops at zoom 1.5 (in) or 0.85 (out). spec.rate (log-zoom a second,
       * at most 0.015) changes the creep, spec.rate 0 locks the camera. Call it after the cued moves and before mount(). Pure.
       */
      fill: function (t0, t1, spec) {
        spec = spec || {};
        var gap = spec.gap || 0.3, rate = Math.min(0.015, spec.rate != null ? Math.max(0, spec.rate) : 0.006);
        if (rate === 0) return api;
        var sorted = build();
        var busy = sorted.map(function (k) { return [k.t, k.t + Math.max(k.dur, 1 / 30)]; }).concat(holds.map(function (h) { return h.slice(); }));
        busy.sort(function (a, b) { return a[0] - b[0]; });
        var free = [], cur = t0;
        for (var i = 0; i < busy.length; i++) {
          if (busy[i][1] <= cur) continue;
          if (busy[i][0] > cur) free.push([cur, Math.min(busy[i][0], t1)]);
          cur = Math.max(cur, busy[i][1]);
          if (cur >= t1) break;
        }
        if (cur < t1) free.push([cur, t1]);
        var dirOf = function (t) {
          var d = 1;
          for (var j = 0; j < sorted.length && sorted[j].t < t; j++) {
            if (sorted[j].to.zoom === undefined || !sorted[j].from) continue;
            var dz = Math.log(sorted[j].to.zoom / sorted[j].from.zoom);
            if (Math.abs(dz) > 1e-6) d = dz > 0 ? 1 : -1;
          }
          return d;
        };
        free.forEach(function (span) {
          var len = span[1] - span[0];
          if (!(len >= gap)) return;
          var s0 = evalKeys(build(), build().length, span[0]), dir = dirOf(span[0]);
          var z = s0.zoom * Math.exp(dir * rate * len);
          if (z > 1.5 || z < 0.85) return;
          add("drift", span[0], { zoom: z, dur: len, ease: "linear" }, { dur: len, ease: "linear" });
        });
        return api;
      },
      /** Marks t to t + dur as a planned hold (a title landing, the final beat): the motion report does not count it as static. */
      hold: function (t, dur) { holds.push([t, t + Math.max(0, dur)]); return api; },
      /** x mirrored for the reading direction: rig.side(0.4) is 0.4 left to right and -0.4 right to left (for your own tweens). */
      side: function (v) { return v * mirror; },
      at: at,
      /** The camera summary vfrey's motion report reads: at(t) plus `moving` (changed since 1/30 s before). Pure. */
      trace: function (t) {
        var a = at(t), b = at(Math.max(0, t - 1 / 30));
        var moving = Math.abs(a.x - b.x) + Math.abs(a.y - b.y) > 0.00067 || Math.abs(Math.log(a.zoom / b.zoom)) > 0.00067 || Math.abs(a.rot - b.rot) + Math.abs(a.yaw - b.yaw) + Math.abs(a.tilt - b.tilt) > 0.01 || a.blur > 0.5;
        return { t: t, cut: cutCount(t), x: a.x, y: a.y, zoom: a.zoom, rot: a.rot, yaw: a.yaw, tilt: a.tilt, focus: a.focus, dof: a.dof, blur: a.blur, shot: a.shot, name: a.name, hold: a.hold, moving: moving };
      },
      /** How each layer of depth d is drawn at t: { x, y (px), scale, rotate, turn (deg), blur (px) }. Pure. */
      layerAt: function (t, d) {
        var s = at(t);
        var depth = d == null ? 1 : d;
        var orbitX = -(depth - 1) * Math.sin((s.yaw * Math.PI) / 180) * vmin * 0.6;
        var orbitY = (depth - 1) * Math.sin((s.tilt * Math.PI) / 180) * vmin * 0.6;
        var blur = draft ? 0 : Math.min(MAX_BLUR, Math.abs(depth - s.focus) * 6 * s.dof);
        return { x: -s.x * vmin * depth + orbitX, y: -s.y * vmin * depth + orbitY, scale: Math.pow(s.zoom, depth), rotate: s.rot * Math.min(1, depth), turn: s.yaw * 0.35, blur: blur };
      },
      /** Draws the camera at t on the world's layers (elements with data-depth; the world itself when it has none). */
      apply: function (t) {
        if (!api.layers) return;
        for (var i = 0; i < api.layers.length; i++) {
          var L = api.layers[i], v = api.layerAt(t, L.depth);
          L.el.style.transform = "scale(" + v.scale.toFixed(5) + ") rotate(" + v.rotate.toFixed(3) + "deg) translate(" + v.x.toFixed(2) + "px, " + v.y.toFixed(2) + "px)" + (L.turn ? " perspective(" + (vmin * 2) + "px) rotateY(" + v.turn.toFixed(3) + "deg)" : "");
          L.el.style.filter = v.blur > 0.05 ? "blur(" + v.blur.toFixed(2) + "px)" : "";
        }
        if (api.world && api.whipFilter) {
          var s = at(t);
          api.whipFilter.setAttribute("stdDeviation", s.blur > 0.3 ? s.blur.toFixed(2) + " 0" : "0 0");
          api.world.style.filter = s.blur > 0.3 ? "url(#vf-whip)" : "";
        }
      },
      /**
       * Finds the layers (once, now), draws after every seek with vfrey.onFrame, and exposes window.__vfCamera(t). Call it after
       * the shots, and BEFORE vfrey.keepInFrame (frame hooks run in the order they were added).
       */
      mount: function (m) {
        m = m || {};
        var doc = g.document;
        var world = opts.world ? (typeof opts.world === "string" ? doc.querySelector(opts.world) : opts.world) : null;
        if (opts.world && !world) throw new Error("vfMotion.rig: nothing matches " + String(opts.world));
        api.world = world;
        if (world) {
          var found = Array.prototype.slice.call(world.querySelectorAll("[data-depth]"));
          var list = found.length ? found : [world];
          api.layers = list.map(function (el) {
            el.style.transformOrigin = "50% 50%";
            return { el: el, depth: el.hasAttribute("data-depth") ? Number(el.getAttribute("data-depth")) : 1, turn: el.hasAttribute("data-turn") };
          });
          if (!draft && effects.some(function (f) { return f.type === "whip" && f.blur > 0; })) {
            var holder = doc.createElementNS("http://www.w3.org/2000/svg", "svg");
            holder.setAttribute("width", "0"); holder.setAttribute("height", "0"); holder.setAttribute("aria-hidden", "true");
            holder.style.position = "absolute";
            holder.innerHTML = '<filter id="vf-whip" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="0 0"/></filter>';
            doc.body.appendChild(holder);
            api.whipFilter = holder.querySelector("feGaussianBlur");
          }
        }
        if (vf && typeof vf.onFrame === "function") vf.onFrame(function (t) { api.apply(t); });
        api.apply(0);
        if (m.trace !== false) g.__vfCamera = function (t) { return api.trace(Number(t) || 0); };
        return api;
      },
      /** vfrey.keepInFrame for text on a moving layer, added after the rig's own frame hook. */
      keepInFrame: function (target, o) { if (vf && vf.keepInFrame) vf.keepInFrame(target, o); return api; },
    };
    return api;
  }

  // ---------- moving-diagram primitives (pure) ----------
  var TAU = Math.PI * 2;
  /** Crank angle in radians at t: linear in time (a mechanism never eases). rpm or omega (rad/s), from t0, plus phase. */
  function crankAngle(t, o) {
    o = o || {};
    var omega = o.omega != null ? o.omega : ((o.rpm || 60) / 60) * TAU;
    return (o.phase || 0) + omega * Math.max(0, t - (o.t0 || 0));
  }
  /**
   * Slider-crank at crank angle theta (0 = top dead centre): r the crank radius, l the rod length (l > r). Returns the crank pin
   * (pinX, pinY, y up from the crank axis), the piston's distance from the axis, the rod's angle and travel (0 at top, 1 at bottom).
   */
  function crank(theta, o) {
    o = o || {};
    var r = o.r || 1, l = o.l || 3.2 * r;
    if (!(l > r)) throw new Error("vfMotion.crank: the rod (l) must be longer than the crank (r)");
    var sx = r * Math.sin(theta), cy = r * Math.cos(theta);
    var piston = cy + Math.sqrt(l * l - sx * sx);
    return { pinX: sx, pinY: cy, piston: piston, rod: Math.asin(sx / l), travel: (r + l - piston) / (2 * r), stroke: 2 * r };
  }
  var STROKES4 = ["intake", "compression", "power", "exhaust"];
  var STROKES2 = ["power", "compression"];
  function mod(a, n) { return ((a % n) + n) % n; }
  /** Four-stroke at crank angle theta (from top dead centre at the start of intake): which stroke, its progress, cam at half speed, valve lifts, spark. */
  function stroke4(theta) {
    var c = mod(theta, 2 * TAU), i = Math.min(3, Math.floor(c / Math.PI)), k = (c - i * Math.PI) / Math.PI;
    return { i: i, name: STROKES4[i], k: k, cam: theta / 2, intake: i === 0 ? Math.sin(Math.PI * k) : 0, exhaust: i === 3 ? Math.sin(Math.PI * k) : 0, spark: i === 2 ? Math.max(0, 1 - k / 0.12) : 0, powers: theta < TAU ? 0 : Math.floor((theta - TAU) / (2 * TAU)) + 1 };
  }
  /** Two-stroke at crank angle theta (0 = top dead centre, spark): down is power then the ports open, up is compression. */
  function stroke2(theta) {
    var c = mod(theta, TAU), i = c < Math.PI ? 0 : 1, k = (c - i * Math.PI) / Math.PI;
    var port = function (a, b) { return c > a && c < b ? Math.sin((Math.PI * (c - a)) / (b - a)) : 0; };
    return { i: i, name: STROKES2[i], k: k, exhaust: port(0.6 * Math.PI, 1.4 * Math.PI), transfer: port(0.72 * Math.PI, 1.28 * Math.PI), spark: i === 0 ? Math.max(0, 1 - k / 0.12) : 0, powers: theta < 0 ? 0 : Math.floor(theta / TAU) + 1 };
  }
  /** Which stage is lit at t, given each stage's start (the word that names it: vfrey.timing.words[j].start). k is progress to the next. */
  function cycle(t, starts) {
    var i = -1;
    for (var j = 0; j < starts.length; j++) if (t >= starts[j]) i = j;
    var next = i + 1 < starts.length ? starts[i + 1] : null;
    var k = i < 0 ? 0 : next === null ? 1 : clamp01((t - starts[i]) / Math.max(1e-6, next - starts[i]));
    return { i: i, k: k };
  }
  /** Seeded particles along a path: each has u (0 to 1 along it), off (-1 to 1 across it) and a (fade in and out). Pure in t. */
  function flow(t, o) {
    o = o || {};
    var n = o.count || 24, seed = o.seed || 1, speed = o.speed != null ? o.speed : 0.5, spread = o.spread != null ? o.spread : 1, start = o.start || 0, out = [];
    var on = t >= start ? 1 : 0;
    for (var i = 0; i < n; i++) {
      var u = mod(hash(seed, i) + (speed * (0.8 + 0.4 * hash(seed + 3, i))) * Math.max(0, t - start), 1);
      out.push({ u: u, off: (hash(seed + 1, i) * 2 - 1) * spread, a: on * Math.sin(Math.PI * u) });
    }
    return out;
  }
  /** flow() placed on a path function path(u) -> { x, y }: offsets go across the path by `width` px. */
  function flowOn(t, path, o) {
    o = o || {};
    var w = o.width != null ? o.width : 12;
    return flow(t, o).map(function (p) {
      var a = path(p.u), b = path(Math.min(1, p.u + 0.002)), dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
      return { x: a.x - (dy / len) * p.off * w, y: a.y + (dx / len) * p.off * w, a: p.a };
    });
  }
  /** Which side each of two things sits on: the first named thing reads first (left, or right in Arabic and Hebrew). */
  function sides(dir) { return dir === "rtl" ? { a: "right", b: "left" } : { a: "left", b: "right" }; }
  /** One clock for both halves of a split screen: seconds since t0 times rate, so A and B stay in step. */
  function split(t, o) { o = o || {}; return Math.max(0, t - (o.t0 || 0)) * (o.rate || 1); }
  /** A counter or meter value at t: from -> to from `at` over `dur` (power3.out). Round it yourself (Latin digits: toFixed). */
  function counter(t, o) {
    var e = ease(o.ease || "power3.out")(clamp01((t - (o.at || 0)) / (o.dur || 0.9)));
    return (o.from || 0) + ((o.to == null ? 1 : o.to) - (o.from || 0)) * e;
  }
  /** Writes counter(t, o) into an element after every seek (o.decimals, o.suffix). Show only numbers the script says. */
  function bindCounter(el, o) {
    var node = typeof el === "string" ? g.document.querySelector(el) : el;
    var draw = function (t) { node.textContent = counter(t, o).toFixed(o.decimals || 0) + (o.suffix || ""); };
    if (g.vfrey && g.vfrey.onFrame) g.vfrey.onFrame(draw);
    draw(0);
  }
  /** Draw -> fill -> label for an SVG group on the timeline at t: strokes draw on, fills fade in, then the label. Lengths measured now. */
  function build(tl, el, t, o) {
    o = o || {};
    var node = typeof el === "string" ? g.document.querySelector(el) : el;
    var draw = o.draw || 0.8, fill = o.fill || 0.35;
    var strokes = Array.prototype.slice.call(node.querySelectorAll("path, line, polyline, polygon, circle, rect, ellipse"));
    strokes.forEach(function (s) {
      var len = typeof s.getTotalLength === "function" ? s.getTotalLength() : 1000;
      g.gsap.set(s, { strokeDasharray: len, strokeDashoffset: len, fillOpacity: 0 });
      tl.to(s, { strokeDashoffset: 0, duration: draw, ease: "power2.inOut" }, t);
      tl.to(s, { fillOpacity: 1, duration: fill, ease: "power2.out" }, t + draw * 0.8);
    });
    if (o.label) tl.fromTo(o.label, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.35, ease: "power4.out" }, t + draw * 0.8 + fill * 0.6);
    return tl;
  }

  /**
   * A drawing space (an SVG viewBox of width x height, fitted whole into the frame like preserveAspectRatio "meet"): no measuring, so a
   * draft (480 px) and the full render (1080 px) frame the same. space.aim(x, y) is where the camera looks to centre that point, in
   * the rig's shares of the frame's shorter side; space.px(x, y) is its place in frame pixels (for labels on the layer); space.k is
   * the scale, drawing units to pixels. opts.frame = { width, height } (default vfrey.frame).
   */
  function space(width, height, opts) {
    var frame = (opts && opts.frame) || (g.vfrey && g.vfrey.frame) || { width: width, height: height };
    var k = Math.min(frame.width / width, frame.height / height), vmin = Math.min(frame.width, frame.height);
    return {
      k: k,
      px: function (x, y) { return { x: frame.width / 2 + (x - width / 2) * k, y: frame.height / 2 + (y - height / 2) * k }; },
      aim: function (x, y) { return { x: ((x - width / 2) * k) / vmin, y: ((y - height / 2) * k) / vmin }; },
    };
  }

  g.vfMotion = {
    version: 1,
    ease: ease, hash: hash, noise: noise, rng: rng,
    detectDir: detectDir, segmentMode: segmentMode, segments: segments, kinetic: kinetic, typeIn: typeIn,
    rig: rig, space: space,
    crankAngle: crankAngle, crank: crank, stroke4: stroke4, stroke2: stroke2, cycle: cycle, flow: flow, flowOn: flowOn, sides: sides, split: split, counter: counter, bindCounter: bindCounter, build: build,
  };
})(typeof window !== "undefined" ? window : globalThis);
