// Sunlit Deep: a humpback built from one bending spine (pure function of t). Classic script, exposes window.SD_whale.
// The body is a stack of colour bands between cross-section lines (dorsal edge u=0 ... ventral edge u=1), so the
// shading follows the bend. Fin, flukes and ventral pleats are drawn from the same spine.
(function (g) {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var TAU = Math.PI * 2, uid = 0;

  // monotone cubic (Fritsch-Carlson) through [s, v] keys, sampled at s
  function pchip(keys) {
    var n = keys.length, xs = keys.map(function (k) { return k[0]; }), ys = keys.map(function (k) { return k[1]; });
    var d = [], m = [];
    for (var i = 0; i < n - 1; i++) d[i] = (ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]);
    m[0] = d[0]; m[n - 1] = d[n - 2];
    for (i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
    for (i = 0; i < n - 1; i++) {
      if (d[i] === 0) { m[i] = 0; m[i + 1] = 0; continue; }
      var a = m[i] / d[i], b = m[i + 1] / d[i], h = a * a + b * b;
      if (h > 9) { var tt = 3 / Math.sqrt(h); m[i] = tt * a * d[i]; m[i + 1] = tt * b * d[i]; }
    }
    return function (x) {
      if (x <= xs[0]) return ys[0];
      if (x >= xs[n - 1]) return ys[n - 1];
      var j = 0; while (x > xs[j + 1]) j++;
      var h2 = xs[j + 1] - xs[j], t = (x - xs[j]) / h2, t2 = t * t, t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * ys[j] + (t3 - 2 * t2 + t) * h2 * m[j] + (-2 * t3 + 3 * t2) * ys[j + 1] + (t3 - t2) * h2 * m[j + 1];
    };
  }

  // body thickness (dorsal edge to ventral edge) in units of a 1000 long whale
  var TH = pchip([[0, 0], [0.002, 16], [0.006, 34], [0.014, 56], [0.03, 74], [0.06, 104], [0.1, 132], [0.16, 164], [0.24, 194], [0.32, 206], [0.42, 194], [0.5, 170], [0.58, 140], [0.66, 106], [0.74, 80], [0.82, 60], [0.9, 42], [0.96, 31], [1, 26]]);

  function hex(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function css(c) { return "rgb(" + Math.round(c[0]) + "," + Math.round(c[1]) + "," + Math.round(c[2]) + ")"; }

  // colour ramp from the back (u 0) to the underside (u 1)
  var RAMP = [[0, "#2f4757"], [0.14, "#3d5565"], [0.34, "#58717f"], [0.5, "#7c95a4"], [0.62, "#a8bcc8"], [0.72, "#d3e2e9"], [0.82, "#e4eef2"], [0.93, "#cfdee6"], [1, "#a3bac6"]];
  function rampAt(u) {
    for (var i = 0; i < RAMP.length - 1; i++) {
      if (u <= RAMP[i + 1][0]) { var k = (u - RAMP[i][0]) / (RAMP[i + 1][0] - RAMP[i][0]); return mix(hex(RAMP[i][1]), hex(RAMP[i + 1][1]), Math.max(0, Math.min(1, k))); }
    }
    return hex(RAMP[RAMP.length - 1][1]);
  }

  function el(parent, name, attrs) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    parent.appendChild(e);
    return e;
  }
  function f1(v) { return (Math.round(v * 10) / 10).toString(); }

  /**
   * opts: L (length px), detail 0 silhouette | 1 simple | 2 full, fog 0..1 (towards fogColor), fogColor, sun 0..1 (light on the back),
   * freq (tail beats a second), phase, amp (tail amplitude, share of L), seed
   */
  function makeWhale(parent, opts) {
    var L = opts.L || 1000, detail = opts.detail == null ? 2 : opts.detail, fog = opts.fog || 0, fogC = hex(opts.fogColor || "#0f3d55");
    var freq = opts.freq || 0.46, phase = opts.phase || 0, amp = opts.amp || 0.05, sun = opts.sun == null ? 1 : opts.sun;
    var N = detail === 0 ? 30 : 54;
    var S = []; for (var i = 0; i <= N; i++) S.push(Math.pow(i / N, 1.18));
    var root = el(parent, "g", {});
    var sc = L / 1000;
    var inner = el(root, "g", { transform: "scale(" + sc + ")" });

    // a farther fin, then the body bands, then detail, then the near fin, flukes first (behind the body)
    var finFar = detail >= 1 ? el(inner, "path", {}) : null;
    var fluke = el(inner, "path", {});
    var flukeEdge = detail >= 2 ? el(inner, "path", { fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" }) : null;
    var NB = detail === 0 ? 3 : 24;
    var bandU = []; for (var b = 0; b <= NB; b++) bandU.push(b / NB);
    var bands = [];
    for (b = 0; b < NB; b++) {
      var uc = (bandU[b] + bandU[b + 1]) / 2, col = mix(rampAt(uc), fogC, fog);
      if (detail === 0) col = mix(mix(hex("#2a5266"), hex("#7fa3b3"), uc * uc), fogC, fog);
      var cs = css(col);
      bands.push(el(inner, "path", { fill: cs, stroke: cs, "stroke-width": "1.4", "stroke-linejoin": "round" }));
    }
    var sunBand = null, sheen = null, caus = [], clip = null, clipPath = null;
    var pleats = [], mouth = null, eye = null, eyeRing = null, eyeGlint = null, knobs = [], barn = [], blow = null;
    var finNear = null, finHi = null, finEdge = null, shade = null, rim = null, scr = [];
    if (detail >= 2) {
      clip = el(inner, "clipPath", { id: "wc" + (opts.id != null ? opts.id : ++uid) });
      clipPath = el(clip, "path", {});
      shade = el(inner, "path", { fill: "#06121e", opacity: String(0.2 * (1 - fog)) });
      rim = el(inner, "path", { fill: "none", stroke: "#d9fbff", "stroke-width": "3.6", "stroke-linecap": "round", "stroke-linejoin": "round", opacity: String(0.5 * sun * (1 - fog)) });
      for (var sx = 0; sx < 18; sx++) scr.push(el(inner, "path", { fill: "none", stroke: "#e6f3f7", "stroke-width": String(1.6 + (sx % 3) * 0.6), "stroke-linecap": "round", opacity: String(0.16 + (sx % 4) * 0.04) }));
      sunBand = el(inner, "path", { fill: "#bff4ff", opacity: String(0.22 * sun * (1 - fog)) });
      var cg = el(inner, "g", { "clip-path": "url(#" + clip.getAttribute("id") + ")" });
      for (var c = 0; c < 9; c++) caus.push({ e: el(cg, "ellipse", { fill: "#d8fbff", opacity: "0" }), k: c });
      for (var p = 0; p < 15; p++) pleats.push(el(inner, "path", { fill: "none", stroke: "#5d7a8b", "stroke-width": "2.2", "stroke-linecap": "round", opacity: String(0.5 * (1 - fog * 0.6)) }));
      mouth = el(inner, "path", { fill: "none", stroke: "#27414f", "stroke-width": "3.4", "stroke-linecap": "round", "stroke-linejoin": "round", opacity: "0.85" });
      for (var q = 0; q < 14; q++) knobs.push(el(inner, "circle", { r: String(2.6 + (q % 3) * 0.9), fill: "#34495a", opacity: "0.8" }));
      for (q = 0; q < 7; q++) barn.push(el(inner, "circle", { r: String(2.4 + (q % 2) * 1.2), fill: "#e9e2cf", opacity: "0.85" }));
      eyeRing = el(inner, "circle", { r: "9", fill: "#41596a" });
      eye = el(inner, "circle", { r: "5.6", fill: "#07131b" });
      eyeGlint = el(inner, "circle", { r: "1.7", fill: "#e8fbff" });
    }
    if (detail >= 1) {
      finNear = el(inner, "path", { fill: css(mix(hex("#dfeaf0"), fogC, fog)), stroke: css(mix(hex("#7e98a7"), fogC, fog)), "stroke-width": "2.4", "stroke-linejoin": "round" });
      if (detail >= 2) finHi = el(inner, "path", { fill: "none", stroke: "#ffffff", "stroke-width": "3", "stroke-linecap": "round", opacity: String(0.55 * (1 - fog)) });
    }
    if (finFar) { finFar.setAttribute("fill", css(mix(hex("#6f8798"), fogC, Math.min(1, fog + 0.15)))); }
    fluke.setAttribute("fill", css(mix(hex("#566d7e"), fogC, fog)));
    fluke.setAttribute("stroke", css(mix(hex("#9db5c3"), fogC, fog))); fluke.setAttribute("stroke-width", "2.4"); fluke.setAttribute("stroke-linejoin", "round");
    if (flukeEdge) { flukeEdge.setAttribute("stroke", css(mix(hex("#8fa9b8"), fogC, fog))); flukeEdge.setAttribute("stroke-width", "2.2"); flukeEdge.setAttribute("opacity", "0.7"); }

    // fin outline in fin space (x along its length, y across), leading edge with scallops
    function finPath(len, wid, flip) {
      var pts = [], k, n = 34;
      for (k = 0; k <= n; k++) { // leading edge, root to tip: scalloped, bowed
        var t = k / n, x = len * (t + 0.05 * Math.sin(Math.PI * t) * -1), scal = 1 + 0.1 * Math.sin(t * TAU * 4.5) * (0.4 + 0.6 * t);
        var y = -wid * 0.3 * Math.sin(Math.PI * Math.pow(t, 0.55)) * scal - 30 * t * t;
        pts.push([x, y * flip]);
      }
      for (k = n; k >= 0; k--) { // trailing edge, tip to root
        var t2 = k / n, x2 = len * (t2 + 0.03 * Math.sin(Math.PI * t2) * -1), y2 = wid * 0.38 * Math.pow(Math.sin(Math.PI * Math.pow(t2, 0.75)), 1.05) - 26 * t2 * t2 + 6;
        pts.push([x2, y2 * flip]);
      }
      return pts;
    }
    var FIN = finPath(390, 120, 1), FINF = finPath(340, 100, 1);

    var cur = { head: [0, 0], mouth: [0, 0], eye: [0, 0], blow: [0, 0] };

    function update(t, st) {
      st = st || {};
      var bend = st.bend == null ? 1 : st.bend, w = TAU * freq, ph = phase;
      var R = [], Nn = [], Tn = [], th = [];
      for (var i = 0; i <= N; i++) {
        var s = S[i];
        var env = Math.pow(s, 1.55);
        var y = amp * 1000 * env * Math.sin(w * t - 4.6 * s + ph) * bend + 0.012 * 1000 * Math.sin(w * t + 0.9 + ph) * (1 - s) * bend - 26 * Math.sin(Math.PI * s);
        R.push([500 - s * 1000, y]);
        th.push(TH(s));
      }
      for (i = 0; i <= N; i++) {
        var a = R[Math.max(0, i - 1)], bb = R[Math.min(N, i + 1)], dx = bb[0] - a[0], dy = bb[1] - a[1], m = Math.sqrt(dx * dx + dy * dy) || 1;
        dx /= m; dy /= m; Tn.push([dx, dy]); Nn.push([-dy, dx]);
      }
      function edge(u, extra) {
        var out = [];
        for (var j = 0; j <= N; j++) {
          var s2 = S[j], hump = detail >= 1 ? 30 * Math.exp(-Math.pow((s2 - 0.665) / 0.026, 2)) + 9 * Math.exp(-Math.pow((s2 - 0.76) / 0.05, 2)) : 18 * Math.exp(-Math.pow((s2 - 0.665) / 0.03, 2));
          var off = hump * (1 - u * 1.4 > 0 ? 1 - u * 1.4 : 0) - u * th[j];
          if (extra) off += extra(s2, u);
          out.push([R[j][0] + Nn[j][0] * off, R[j][1] + Nn[j][1] * off]);
        }
        return out;
      }
      function pathOf(pts, close) {
        var d = "M" + f1(pts[0][0]) + " " + f1(pts[0][1]);
        for (var j = 1; j < pts.length; j++) d += "L" + f1(pts[j][0]) + " " + f1(pts[j][1]);
        return d + (close ? "Z" : "");
      }
      var edges = bandU.map(function (u) { return edge(u); });
      for (var b2 = 0; b2 < NB; b2++) {
        var A = edges[b2], B = edges[b2 + 1].slice().reverse();
        bands[b2].setAttribute("d", pathOf(A.concat(B), true));
      }
      function at(s2, u) { // a point of the body: s along the spine 0..1, u across 0 dorsal ..1 ventral
        var k = s2 * N, jj = 0;
        for (var z = 0; z < N; z++) if (S[z + 1] >= s2) { jj = z; break; }
        var tt = (s2 - S[jj]) / ((S[jj + 1] - S[jj]) || 1);
        var P0 = edges_at(jj, u), P1 = edges_at(jj + 1, u);
        return [P0[0] + (P1[0] - P0[0]) * tt, P0[1] + (P1[1] - P0[1]) * tt, Tn[jj][0], Tn[jj][1], Nn[jj][0], Nn[jj][1]];
      }
      function edges_at(j, u) {
        var s2 = S[j], hump = detail >= 1 ? 30 * Math.exp(-Math.pow((s2 - 0.665) / 0.026, 2)) + 9 * Math.exp(-Math.pow((s2 - 0.76) / 0.05, 2)) : 0;
        var off = hump * (1 - u * 1.4 > 0 ? 1 - u * 1.4 : 0) - u * th[j];
        return [R[j][0] + Nn[j][0] * off, R[j][1] + Nn[j][1] * off];
      }

      // flukes: at the tail end, foreshortened as the tail beats
      var tail = at(1, 0.5), tx = Tn[N][0], ty = Tn[N][1], nx = Nn[N][0], ny = Nn[N][1];
      var turn = Math.sin(w * t - 4.6 + ph + 1.3);
      var fy = 0.82 + 0.18 * Math.cos(w * t - 4.6 + ph + 0.4), span = 190, reach = 126;
      function F(a, b) { return [tail[0] + tx * a + nx * b * fy, tail[1] + ty * a + ny * b * fy + 6 * turn]; }
      var fp = [F(0, 0), F(24, 38), F(68, 118), F(118, span * 0.96), F(reach + 18, span), F(reach - 4, span * 0.7), F(reach - 30, 0.34 * span), F(reach * 0.55, 18), F(reach - 30, -0.34 * span), F(reach - 4, -span * 0.7), F(reach + 18, -span), F(118, -span * 0.96), F(68, -118), F(24, -38)];
      fluke.setAttribute("d", pathOf(fp, true));
      if (flukeEdge) flukeEdge.setAttribute("d", pathOf([F(reach + 18, span), F(reach - 4, span * 0.7), F(reach - 30, 0.34 * span), F(reach * 0.55, 18), F(reach - 30, -0.34 * span), F(reach - 4, -span * 0.7), F(reach + 18, -span)], false));

      // fins
      if (detail >= 1) {
        var base = at(0.3, 0.8), tx0 = base[2], ty0 = base[3], nx0 = base[4], ny0 = base[5];
        var swing = (st.finAngle != null ? st.finAngle : 0) + 7 * Math.sin(w * t * 0.5 + ph + 1.1);
        var ang = (52 + swing) * Math.PI / 180;
        var vx = tx0 * Math.cos(ang) - nx0 * Math.sin(ang), vy = ty0 * Math.cos(ang) - ny0 * Math.sin(ang);
        var px = -vy, py = vx; // across
        function fm(pts, bx, by, ux, uy, kx, ky) { return pts.map(function (p) { return [bx + ux * p[0] + kx * p[1], by + uy * p[0] + ky * p[1]]; }); }
        var nearPts = fm(FIN, base[0], base[1], vx, vy, px, py);
        finNear.setAttribute("d", pathOf(nearPts, true));
        if (finHi) finHi.setAttribute("d", pathOf(fm(FIN.slice(2, 14), base[0], base[1], vx, vy, px, py).map(function (p, j2) { return [p[0], p[1]]; }), false));
        if (finFar) {
          var fb = at(0.31, 0.74), ang2 = (66 + swing * 0.8) * Math.PI / 180;
          var vx2 = fb[2] * Math.cos(ang2) - fb[4] * Math.sin(ang2), vy2 = fb[3] * Math.cos(ang2) - fb[5] * Math.sin(ang2);
          finFar.setAttribute("d", pathOf(fm(FINF, fb[0], fb[1], vx2, vy2, -vy2, vx2), true));
        }
      }

      if (detail >= 2) {
        clipPath.setAttribute("d", pathOf(edge(0).concat(edge(1).reverse()), true));
        var dorsal = edges[0].concat(edge(0.34).reverse());
        sunBand.setAttribute("d", pathOf(dorsal, true));
        rim.setAttribute("d", pathOf(edges[0].slice(2), false));
        for (var sc2 = 0; sc2 < scr.length; sc2++) { var q0 = 0.14 + 0.62 * ((sc2 * 0.37) % 1), q1 = 0.25 + 0.4 * ((sc2 * 0.61) % 1), a1 = at(q0, q1), a2 = at(q0 + 0.03 + 0.02 * (sc2 % 3), q1 + 0.03 * (sc2 % 2 ? 1 : -1)); scr[sc2].setAttribute("d", "M" + f1(a1[0]) + " " + f1(a1[1]) + "L" + f1(a2[0]) + " " + f1(a2[1])); }
        shade.setAttribute("d", pathOf(edge(0.78).concat(edge(1).reverse()), true));
        // light patches wandering over the back
        for (var c2 = 0; c2 < caus.length; c2++) {
          var cc = caus[c2], s3 = 0.1 + ((c2 * 0.113 + t * 0.03 * (1 + (c2 % 3) * 0.3)) % 0.8), u3 = 0.06 + 0.2 * (0.5 + 0.5 * Math.sin(c2 * 2.1 + t * 0.7));
          var pt = at(s3, u3), pulse = 0.5 + 0.5 * Math.sin(t * 0.9 + c2 * 1.7);
          cc.e.setAttribute("cx", f1(pt[0])); cc.e.setAttribute("cy", f1(pt[1]));
          cc.e.setAttribute("rx", f1(38 + (c2 % 4) * 14)); cc.e.setAttribute("ry", f1(10 + (c2 % 3) * 5));
          cc.e.setAttribute("transform", "rotate(" + f1(Math.atan2(pt[3], pt[2]) * 57.3 + (c2 % 2 ? 14 : -10)) + " " + f1(pt[0]) + " " + f1(pt[1]) + ")");
          cc.e.setAttribute("opacity", (0.22 * sun * pulse * (1 - fog)).toFixed(3));
        }
        // throat pleats
        for (var k = 0; k < pleats.length; k++) {
          var u4 = 0.64 + 0.34 * (k / (pleats.length - 1)), s0 = 0.035 + 0.01 * k, s1 = 0.24 + 0.17 * Math.sin(Math.PI * (0.18 + 0.64 * k / (pleats.length - 1))) + 0.04, pts2 = [];
          for (var z2 = 0; z2 <= 14; z2++) { var ss = s0 + (s1 - s0) * z2 / 14; pts2.push(at(ss, u4 + 0.012 * Math.sin(z2 * 0.7 + k))); }
          pleats[k].setAttribute("d", pathOf(pts2, false));
        }
        // mouth line, eye, knobs
        var mp = []; for (var z3 = 0; z3 <= 16; z3++) { var sm = 0.006 + 0.205 * z3 / 16; mp.push(at(sm, 0.5 + 0.11 * Math.pow(z3 / 16, 2) - 0.04 * Math.sin(z3 / 16 * 3.1))); }
        mouth.setAttribute("d", pathOf(mp, false));
        var ep = at(0.222, 0.44);
        eyeRing.setAttribute("cx", f1(ep[0])); eyeRing.setAttribute("cy", f1(ep[1]));
        eye.setAttribute("cx", f1(ep[0] + 1)); eye.setAttribute("cy", f1(ep[1] + 0.6));
        eyeGlint.setAttribute("cx", f1(ep[0] + 3)); eyeGlint.setAttribute("cy", f1(ep[1] - 2));
        for (var q2 = 0; q2 < knobs.length; q2++) { var kp = at(0.012 + 0.010 * q2, 0.1 + 0.025 * Math.sin(q2 * 1.9)); knobs[q2].setAttribute("cx", f1(kp[0])); knobs[q2].setAttribute("cy", f1(kp[1])); }
        for (q2 = 0; q2 < barn.length; q2++) { var bp = at(0.006 + 0.012 * q2, 0.58 + 0.07 * Math.sin(q2 * 2.7)); barn[q2].setAttribute("cx", f1(bp[0])); barn[q2].setAttribute("cy", f1(bp[1])); }
        cur.eye = [ep[0], ep[1]];
        var bl = at(0.215, 0.02); cur.blow = [bl[0], bl[1]];
      }
      var hp = at(0.02, 0.5), mp2 = at(0.035, 0.5);
      cur.head = [hp[0], hp[1]]; cur.mouth = [mp2[0], mp2[1]];
      cur.heading = Math.atan2(-Tn[3][1], -Tn[3][0]);
    }

    return {
      root: root, update: update, L: L, scale: sc, cur: cur,
      // local (scaled) coordinates of a body point after the last update
      local: function (name) { var p = cur[name] || cur.head; return [p[0] * sc, p[1] * sc]; },
    };
  }

  g.SD_whale = { make: makeWhale, hex: hex, mix: mix, css: css };
})(window);
