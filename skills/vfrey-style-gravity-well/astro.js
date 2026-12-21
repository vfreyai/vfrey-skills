// Gravity Well: the sticker astronaut, drawn as SVG from bones. Three views (front, side, back), one outline recipe:
// a limb is a polyline stroked twice (ink 30 wide, suit 18 wide), a part is a path with a 6 px ink outline, and every surface
// takes one gradient that turns toward the light (the hole) and warms toward red as heat rises. A pure function of its pose.
(function (g) {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var INK = "#2a1a14";
  function el(parent, name, attrs) { var e = document.createElementNS(NS, name); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  function mix(a, b, t) { return a + (b - a) * t; }
  function hex(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
  function lerpHex(a, b, t) { var A = hex(a), B = hex(b); return "rgb(" + [0, 1, 2].map(function (i) { return Math.round(mix(A[i], B[i], t)); }).join(",") + ")"; }
  var D2R = Math.PI / 180;
  function seg(x, y, a, len) { return [x + Math.sin(a * D2R) * len, y + Math.cos(a * D2R) * len]; }
  function polyD(pts) { return "M" + pts.map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(" L"); }

  // view geometry: shoulder and hip anchors, body box
  var GEO = {
    front: { sh: [[-40, -36], [40, -36]], hip: [[-16, 38], [16, 38]], torso: [-38, -52, 76, 92], helmetX: 0 },
    back: { sh: [[-44, -36], [44, -36]], hip: [[-16, 38], [16, 38]], torso: [-40, -54, 80, 92], helmetX: 0 },
    side: { sh: [[2, -36], [-2, -36]], hip: [[2, 38], [-2, 38]], torso: [-27, -52, 54, 92], helmetX: 5 },
  };

  function create(view, opts) {
    opts = opts || {};
    var id = opts.id || "a" + Math.floor(Math.random() * 1e6);
    var root = document.createElementNS(NS, "g");
    var defs = el(root, "defs", {});
    var lg = el(defs, "linearGradient", { id: id + "s", x1: "0", y1: "0", x2: "1", y2: "0", gradientUnits: "objectBoundingBox" });
    var stops = [el(lg, "stop", { offset: "0" }), el(lg, "stop", { offset: "0.5" }), el(lg, "stop", { offset: "1" })];
    var lgd = el(defs, "linearGradient", { id: id + "d", x1: "0", y1: "0", x2: "1", y2: "0" }); // darker, for the far limbs and the pack
    var dstops = [el(lgd, "stop", { offset: "0" }), el(lgd, "stop", { offset: "1" })];
    var vg = el(defs, "linearGradient", { id: id + "v", x1: "0", y1: "0", x2: "1", y2: "1" });
    el(vg, "stop", { offset: "0", "stop-color": "#ffc368" }); el(vg, "stop", { offset: "0.5", "stop-color": "#e9772c" }); el(vg, "stop", { offset: "1", "stop-color": "#6e220f" });
    var fg = el(defs, "radialGradient", { id: id + "f", cx: "0.5", cy: "0", r: "1" });
    el(fg, "stop", { offset: "0", "stop-color": "#fff6d8" }); el(fg, "stop", { offset: "0.35", "stop-color": "#ffc457" }); el(fg, "stop", { offset: "1", "stop-color": "#e0591f", "stop-opacity": "0" });
    var glow = el(root, "ellipse", { cx: 0, cy: 0, rx: 210, ry: 230, fill: "url(#" + id + "h)", opacity: 0 });
    var hg = el(defs, "radialGradient", { id: id + "h" }); el(hg, "stop", { offset: "0", "stop-color": "#ff6a2a", "stop-opacity": "0.55" }); el(hg, "stop", { offset: "1", "stop-color": "#ff3b10", "stop-opacity": "0" });
    var body = el(root, "g", {});
    var F = "url(#" + id + "s)", FD = "url(#" + id + "d)", V = "url(#" + id + "v)";
    var G = GEO[view];
    var flames = [];
    var limbs = {};
    function limb(name, w, fill) {
      var a = el(body, "path", { fill: "none", stroke: INK, "stroke-width": w + 12, "stroke-linecap": "round", "stroke-linejoin": "round" });
      var b = el(body, "path", { fill: "none", stroke: fill, "stroke-width": w, "stroke-linecap": "round", "stroke-linejoin": "round" });
      limbs[name] = { a: a, b: b };
      return limbs[name];
    }
    function setLimb(l, pts) { var d = polyD(pts); l.a.setAttribute("d", d); l.b.setAttribute("d", d); }
    function part(parent, name, attrs, extra) { attrs.stroke = INK; attrs["stroke-width"] = attrs["stroke-width"] || 6; attrs["stroke-linejoin"] = "round"; return el(parent || body, name, attrs); }
    function flame(parent) {
      var o = el(parent, "path", { fill: "url(#" + id + "f)", stroke: INK, "stroke-width": 4, "stroke-linejoin": "round" });
      var inner = el(parent, "path", { fill: "#fff3cf", stroke: "none" });
      var f = { o: o, i: inner, x: 0, y: 0, ang: 0 };
      flames.push(f); return f;
    }
    var parts = {};

    // draw order and parts per view
    if (view === "front") {
      parts.pack = part(body, "rect", { x: -46, y: -48, width: 92, height: 72, rx: 14, fill: FD });
      parts.flameL = flame(body); parts.flameR = flame(body);
      limb("legB", 25, F); limb("legA", 25, F); limb("bootB", 30, FD); limb("bootA", 30, FD);
      parts.torso = part(body, "rect", { x: -38, y: -52, width: 76, height: 92, rx: 22, fill: F });
      parts.belt = part(body, "rect", { x: -38, y: 26, width: 76, height: 13, rx: 5, fill: "#6a4630", "stroke-width": 5 });
      parts.buckle = part(body, "rect", { x: -7, y: 25, width: 14, height: 15, rx: 3, fill: "#f2c36a", "stroke-width": 4 });
      parts.panel = part(body, "rect", { x: -23, y: -34, width: 46, height: 30, rx: 7, fill: "#3b2a24", "stroke-width": 5 });
      el(body, "circle", { cx: -11, cy: -19, r: 5.5, fill: "#ef4d37", stroke: INK, "stroke-width": 2 });
      el(body, "circle", { cx: 2, cy: -19, r: 5.5, fill: "#f4c14d", stroke: INK, "stroke-width": 2 });
      el(body, "rect", { x: 11, y: -23, width: 8, height: 8, rx: 2, fill: "#f4ead8", stroke: INK, "stroke-width": 2 });
      limb("armB", 22, F); limb("armA", 22, F);
      parts.gloveB = part(body, "circle", { r: 13, fill: FD }); parts.gloveA = part(body, "circle", { r: 13, fill: F });
      parts.collar = part(body, "rect", { x: -27, y: -62, width: 54, height: 18, rx: 8, fill: FD, "stroke-width": 5 });
      parts.helmet = part(body, "circle", { cx: 0, cy: -98, r: 44, fill: F });
      parts.earL = part(body, "circle", { cx: -45, cy: -98, r: 8, fill: FD, "stroke-width": 4 }); parts.earR = part(body, "circle", { cx: 45, cy: -98, r: 8, fill: FD, "stroke-width": 4 });
      parts.visor = part(body, "rect", { x: -29, y: -118, width: 58, height: 40, rx: 19, fill: V });
      parts.vhl = el(body, "path", { d: "M-18 -108 Q-6 -113 8 -111", stroke: "#fff6e0", "stroke-width": 5, "stroke-linecap": "round", fill: "none", opacity: 0.9 });
      parts.vhl2 = el(body, "path", { d: "M12 -90 L22 -96 L22 -88 Z", fill: "#ffe39a", opacity: 0.55 });
    } else if (view === "back") {
      limb("legB", 25, F); limb("legA", 25, F); limb("bootB", 30, FD); limb("bootA", 30, FD);
      parts.flameL = flame(body); parts.flameR = flame(body);
      limb("armB", 22, FD);
      parts.torso = part(body, "rect", { x: -40, y: -54, width: 80, height: 94, rx: 20, fill: FD });
      parts.tankL = part(body, "rect", { x: -34, y: -44, width: 31, height: 72, rx: 14, fill: F }); parts.tankR = part(body, "rect", { x: 3, y: -44, width: 31, height: 72, rx: 14, fill: F });
      parts.strap = part(body, "rect", { x: -40, y: -8, width: 80, height: 9, rx: 4, fill: "#6a4630", "stroke-width": 4 });
      el(body, "circle", { cx: 0, cy: -30, r: 5.5, fill: "#ef4d37", stroke: INK, "stroke-width": 2 });
      parts.nozL = part(body, "path", { d: "M-30 28 L-8 28 L-12 44 L-26 44 Z", fill: "#7a5a4c", "stroke-width": 4 }); parts.nozR = part(body, "path", { d: "M8 28 L30 28 L26 44 L12 44 Z", fill: "#7a5a4c", "stroke-width": 4 });
      limb("armA", 22, F);
      parts.gloveB = part(body, "circle", { r: 13, fill: FD }); parts.gloveA = part(body, "circle", { r: 13, fill: F });
      parts.collar = part(body, "rect", { x: -27, y: -64, width: 54, height: 16, rx: 8, fill: FD, "stroke-width": 5 });
      parts.helmet = part(body, "circle", { cx: 0, cy: -98, r: 44, fill: F });
      el(body, "path", { d: "M-30 -118 Q0 -136 30 -118", fill: "none", stroke: "#fff1d0", "stroke-width": 5, "stroke-linecap": "round", opacity: 0.75 });
      parts.earL = part(body, "circle", { cx: -45, cy: -98, r: 8, fill: FD, "stroke-width": 4 }); parts.earR = part(body, "circle", { cx: 45, cy: -98, r: 8, fill: FD, "stroke-width": 4 });
      el(body, "path", { d: "M18 -136 L26 -158", stroke: INK, "stroke-width": 5, "stroke-linecap": "round" });
      el(body, "circle", { cx: 26, cy: -160, r: 6, fill: "#ef4d37", stroke: INK, "stroke-width": 3 });
    } else { // side, facing +x
      limb("armB", 22, FD); limb("legB", 25, FD); limb("bootB", 30, FD);
      parts.pack = part(body, "rect", { x: -66, y: -54, width: 44, height: 86, rx: 12, fill: FD });
      parts.tank = part(body, "rect", { x: -62, y: -46, width: 18, height: 66, rx: 9, fill: F, "stroke-width": 4 });
      el(body, "circle", { cx: -33, cy: -36, r: 5, fill: "#ef4d37", stroke: INK, "stroke-width": 2 });
      parts.nozA = part(body, "path", { d: "M-58 30 L-36 30 L-40 46 L-54 46 Z", fill: "#7a5a4c", "stroke-width": 4 });
      parts.flameL = flame(body); parts.flameR = flame(body);
      limb("legA", 25, F); limb("bootA", 30, FD);
      parts.torso = part(body, "rect", { x: -27, y: -52, width: 54, height: 92, rx: 22, fill: F });
      parts.belt = part(body, "rect", { x: -27, y: 26, width: 54, height: 13, rx: 5, fill: "#6a4630", "stroke-width": 5 });
      parts.panel = part(body, "rect", { x: 10, y: -34, width: 18, height: 34, rx: 6, fill: "#3b2a24", "stroke-width": 4 });
      el(body, "circle", { cx: 19, cy: -24, r: 4.5, fill: "#ef4d37", stroke: INK, "stroke-width": 2 }); el(body, "circle", { cx: 19, cy: -10, r: 4.5, fill: "#f4c14d", stroke: INK, "stroke-width": 2 });
      limb("armA", 22, F);
      parts.gloveB = part(body, "circle", { r: 13, fill: FD }); parts.gloveA = part(body, "circle", { r: 13, fill: F });
      parts.collar = part(body, "rect", { x: -22, y: -62, width: 46, height: 18, rx: 8, fill: FD, "stroke-width": 5 });
      parts.helmet = part(body, "circle", { cx: 4, cy: -98, r: 44, fill: F });
      parts.earL = part(body, "circle", { cx: -10, cy: -98, r: 8, fill: FD, "stroke-width": 4 });
      parts.visor = part(body, "path", { d: "M10 -122 Q50 -122 52 -98 Q52 -76 20 -76 Q8 -86 10 -122 Z", fill: V });
      parts.vhl = el(body, "path", { d: "M22 -113 Q38 -115 44 -104", stroke: "#fff6e0", "stroke-width": 5, "stroke-linecap": "round", fill: "none", opacity: 0.9 });
      parts.vhl2 = el(body, "path", { d: "M26 -90 L40 -96 L40 -86 Z", fill: "#ffe39a", opacity: 0.55 });
    }
    // ---- pose
    var baseLit = "#fff1d4", baseMid = "#efdcbd", baseDark = "#9b7a74";
    var hotLit = "#ffd7a0", hotMid = "#ff9a5a", hotDark = "#8a2a1c";
    function setStops(heat, lightX) {
      var lit = lerpHex(baseLit, hotLit, heat), mid = lerpHex(baseMid, hotMid, heat), dk = lerpHex(baseDark, hotDark, heat);
      // light from the side given by lightX: -1 (left) to +1 (right)
      if (lightX >= 0) { stops[0].setAttribute("stop-color", dk); stops[1].setAttribute("stop-color", mid); stops[2].setAttribute("stop-color", lit); }
      else { stops[0].setAttribute("stop-color", lit); stops[1].setAttribute("stop-color", mid); stops[2].setAttribute("stop-color", dk); }
      dstops[0].setAttribute("stop-color", lerpHex("#4a3238", "#5c1a12", heat)); dstops[1].setAttribute("stop-color", lerpHex("#c9ab9a", "#d86a44", heat));
      if (lightX >= 0) { dstops[0].setAttribute("stop-color", lerpHex("#4a3238", "#5c1a12", heat)); dstops[1].setAttribute("stop-color", lerpHex("#d6b7a2", "#e07a4a", heat)); }
      else { dstops[1].setAttribute("stop-color", lerpHex("#4a3238", "#5c1a12", heat)); dstops[0].setAttribute("stop-color", lerpHex("#d6b7a2", "#e07a4a", heat)); }
    }
    function drawFlame(f, x, y, ang, len, t, seed) {
      var fl = 0.82 + 0.18 * Math.sin(t * 31 + seed) * Math.sin(t * 17.3 + seed * 2);
      var L = len * fl, w = Math.min(26, 8 + len * 0.22);
      var ca = Math.cos(ang * D2R), sa = Math.sin(ang * D2R); // direction (down rotated)
      var dx = -sa, dy = ca; // local down rotated by ang (0 = down)
      var nx = ca, ny = sa;
      function P(u, v) { return (x + dx * u + nx * v).toFixed(1) + " " + (y + dy * u + ny * v).toFixed(1); }
      f.o.setAttribute("d", "M" + P(0, -w) + " Q" + P(L * 0.45, -w * 1.1) + " " + P(L, 0) + " Q" + P(L * 0.45, w * 1.1) + " " + P(0, w) + " Z");
      f.i.setAttribute("d", "M" + P(2, -w * 0.5) + " Q" + P(L * 0.3, -w * 0.6) + " " + P(L * 0.62, 0) + " Q" + P(L * 0.3, w * 0.6) + " " + P(2, w * 0.5) + " Z");
    }
    var api = { g: root, view: view };
    // pose: { rot, heat, light (-1..1), arms:[[a1,a2],[b1,b2]], legs:[[a1,a2],[b1,b2]], flame (0..1.4), flameAng, look, t, scaleX }
    var handA = {}, handB = {};
    api.set = function (p) {
      var t = p.t || 0, heat = p.heat || 0, light = p.light == null ? 0.6 : p.light;
      setStops(heat, light);
      glow.setAttribute("opacity", (0.25 + heat * 0.75).toFixed(3));
      var rot = (p.rot || 0) + 2.2 * Math.sin(t * 0.9 + (p.seed || 0));
      var by = 5 * Math.sin(t * 1.15 + (p.seed || 0) * 2);
      body.setAttribute("transform", "translate(0," + by.toFixed(2) + ") rotate(" + rot.toFixed(2) + ")" + (p.flip ? " scale(-1,1)" : ""));
      var arms = p.arms || [[18, 24], [-14, 22]], legs = p.legs || [[8, 16], [-8, 20]];
      var sw = Math.sin(t * 1.3 + (p.seed || 0));
      function lim(anch, a, L1, L2) { var m = seg(anch[0], anch[1], a[0], L1); var e = seg(m[0], m[1], a[0] + a[1], L2); return [[anch[0], anch[1]], m, e]; }
      var iA = view === "side" ? 1 : 1, iB = 0;
      var aA = lim(G.sh[iA], [arms[0][0] + 3 * sw, arms[0][1]], 38, 34), aB = lim(G.sh[iB], [arms[1][0] - 3 * sw, arms[1][1]], 38, 34);
      var lA = lim(G.hip[iA], [legs[0][0] + 2 * sw, legs[0][1]], 44, 42), lB = lim(G.hip[iB], [legs[1][0] - 2 * sw, legs[1][1]], 44, 42);
      setLimb(limbs.armA, aA); setLimb(limbs.armB, aB); setLimb(limbs.legA, lA); setLimb(limbs.legB, lB);
      function glove(gv, pts) { gv.setAttribute("cx", pts[2][0].toFixed(1)); gv.setAttribute("cy", pts[2][1].toFixed(1)); }
      glove(parts.gloveA, aA); glove(parts.gloveB, aB);
      // a thumb and a coral cuff on each hand, turned with the forearm
      function hand(h, gv, pts, side) {
        var a0 = pts[1], b0 = pts[2], dx = b0[0] - a0[0], dy = b0[1] - a0[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
        if (!h.th) { h.th = part(body, "circle", { r: 6.5, fill: gv.getAttribute("fill") }); h.cuI = el(body, "path", { stroke: INK, "stroke-width": 26, "stroke-linecap": "butt", fill: "none" }); h.cuC = el(body, "path", { stroke: "#ef4d37", "stroke-width": 17, "stroke-linecap": "butt", fill: "none" }); body.insertBefore(h.cuI, gv); body.insertBefore(h.cuC, gv); }
        h.th.setAttribute("cx", (b0[0] + ux * 6 - uy * side * 12).toFixed(1)); h.th.setAttribute("cy", (b0[1] + uy * 6 + ux * side * 12).toFixed(1));
        var d = "M" + (b0[0] - ux * 17).toFixed(1) + " " + (b0[1] - uy * 17).toFixed(1) + " L" + (b0[0] - ux * 9).toFixed(1) + " " + (b0[1] - uy * 9).toFixed(1);
        h.cuI.setAttribute("d", d); h.cuC.setAttribute("d", d);
      }
      hand(handA, parts.gloveA, aA, 1); hand(handB, parts.gloveB, aB, -1);
      function boot(name, pts, ang, fwd) {
        var d = seg(pts[2][0], pts[2][1], ang, 8), e = view === "side" ? seg(d[0], d[1], ang + 90 * fwd, 22) : seg(d[0], d[1], ang, 10);
        setLimb(limbs[name], [[pts[2][0], pts[2][1]], d, e]);
      }
      boot("bootA", lA, legs[0][0] + legs[0][1], 1); boot("bootB", lB, legs[1][0] + legs[1][1], 1);
      // flames: nozzle anchors per view
      var fa = p.flameAng == null ? 0 : p.flameAng, len = (p.flame || 0) * 120;
      var anchors = view === "front" ? [[-30, 40], [30, 40]] : view === "back" ? [[-19, 44], [19, 44]] : [[-47, 46], [-47, 46]];
      flames.forEach(function (f, i) {
        if (view === "side" && i === 1) { f.o.setAttribute("d", ""); f.i.setAttribute("d", ""); return; }
        if (len < 6) { f.o.setAttribute("d", ""); f.i.setAttribute("d", ""); return; }
        drawFlame(f, anchors[i][0], anchors[i][1], fa, len * (view === "side" ? 1.25 : 1), t, i * 3.7 + (p.seed || 0));
      });
      if (parts.visor && view === "front") { var lk = (p.look || 0) * 9; parts.visor.setAttribute("x", (-29 + lk).toFixed(1)); parts.vhl.setAttribute("transform", "translate(" + lk.toFixed(1) + ",0)"); parts.vhl2.setAttribute("transform", "translate(" + lk.toFixed(1) + ",0)"); }
    };
    return api;
  }
  g.Astro = { create: create, INK: INK };
})(typeof window !== "undefined" ? window : globalThis);
