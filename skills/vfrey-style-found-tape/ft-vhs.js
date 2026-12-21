// Found Tape: the tape layer. The scene is drawn on an offscreen canvas, then this pass puts it on the visible canvas through
// colour ghosts, a rolling noise band, tracking tears, the head-switch line, coarse grain, scanlines and the vignette.
// No getImageData per frame: slices (drawImage), tinted ghosts (ctx.filter), pre-made grain tiles and one pre-made vignette.
(function (g) {
  "use strict";
  var F = g.FT, hash = F.hash, clamp = F.clamp, rng = F.rng;
  var V = {};
  var tiles = [], scan = null, vig = null, K = 1, W = 720, H = 1280;

  V.setup = function (k, w, h) {
    K = k; W = w; H = h; var r = rng(2024);
    // four grain tiles, 180 x 320 logical pixels, drawn up to the frame (so each speck is about 4 final pixels wide: it survives the encode)
    for (var n = 0; n < 4; n++) {
      var tw = 180, th = 320, cv = document.createElement("canvas"); cv.width = tw; cv.height = th; var x = cv.getContext("2d"), im = x.createImageData(tw, th);
      for (var i = 0; i < tw * th; i++) { var v = r(), l = v < 0.5 ? 0 : 255, a = Math.abs(v - 0.5) * 2; im.data[i * 4] = l; im.data[i * 4 + 1] = l; im.data[i * 4 + 2] = l; im.data[i * 4 + 3] = Math.round(a * a * 150); }
      x.putImageData(im, 0, 0); tiles.push(cv);
    }
    scan = document.createElement("canvas"); scan.width = 2; scan.height = 3; var sx = scan.getContext("2d"); sx.fillStyle = "rgba(0,0,0,0.16)"; sx.fillRect(0, 0, 2, 1); sx.fillStyle = "rgba(0,0,0,0.04)"; sx.fillRect(0, 1, 2, 1);
    vig = document.createElement("canvas"); vig.width = w; vig.height = h; var vx = vig.getContext("2d");
    var gr = vx.createRadialGradient(w / 2, h * 0.47, h * 0.22, w / 2, h * 0.5, h * 0.74); gr.addColorStop(0, "rgba(4,6,5,0)"); gr.addColorStop(0.65, "rgba(4,6,5,0.35)"); gr.addColorStop(1, "rgba(2,3,2,0.86)"); vx.fillStyle = gr; vx.fillRect(0, 0, w, h);
    // four dark corners, as a worn lens (a second, boxier falloff)
    var gx = vx.createLinearGradient(0, 0, w, 0); gx.addColorStop(0, "rgba(3,4,3,0.5)"); gx.addColorStop(0.1, "rgba(3,4,3,0)"); gx.addColorStop(0.9, "rgba(3,4,3,0)"); gx.addColorStop(1, "rgba(3,4,3,0.5)"); vx.fillStyle = gx; vx.fillRect(0, 0, w, h);
  };

  // tear: fraction 0..1 of how torn the picture is. Returns the number of bands.
  function tear(cx, S, fr, amt, seedA) {
    var bands = 18, bh = H / bands;
    for (var i = 0; i < bands; i++) {
      var dx = (hash(i * 7 + seedA, fr) - 0.5) * 0.22 * W * amt * (hash(i, fr + 3) > 0.3 ? 1 : 0.15), y = i * bh;
      cx.drawImage(S, 0, y, W, bh + 1, dx, y, W, bh + 1);
      if (dx > 0) cx.drawImage(S, W - dx, y, dx, bh + 1, 0, y, dx, bh + 1); else if (dx < 0) cx.drawImage(S, 0, y, -dx, bh + 1, W + dx, y, -dx, bh + 1);
      // bleed: bright bands wash toward cyan/white at the torn edge
      if (hash(i + 40, fr) > 0.62) { cx.save(); cx.globalCompositeOperation = "lighter"; cx.fillStyle = "rgba(150,210,210," + (0.1 + 0.18 * amt * hash(i, fr + 9)) + ")"; cx.fillRect(0, y, W, bh * 0.45); cx.restore(); }
    }
  }

  // fr: frame number (30 per second). o: { tear:0..1, band:bool, blur:bool, bright:0..1 (a flash), noise:0..1, shake:[x,y] }
  V.compose = function (cx, S, t, o) {
    o = o || {}; var fr = Math.floor(t * 30 + 0.001), sh = o.shake || [0, 0];
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalCompositeOperation = "source-over"; cx.globalAlpha = 1; cx.filter = "none";
    cx.fillStyle = "#000"; cx.fillRect(0, 0, W, H);
    if (o.blur) cx.filter = "blur(" + (3 * K) + "px)";
    if (o.tear > 0.01) tear(cx, S, fr, o.tear, 3); else cx.drawImage(S, sh[0] * K, sh[1] * K);
    cx.filter = "none";
    // colour bleed: a warm ghost to the right, a cool one to the left, made by tinting a copy with a filter (cheap, no pixel loop)
    var gh = 3.2 * K * (1 + (o.noise || 0) * 1.5) * (o.tear > 0.01 ? 2 : 1);
    cx.save(); cx.globalCompositeOperation = "screen";
    cx.globalAlpha = 0.26; cx.filter = "sepia(1) saturate(4) hue-rotate(-38deg) brightness(0.85)"; cx.drawImage(S, gh + sh[0] * K, sh[1] * K);
    cx.globalAlpha = 0.2; cx.filter = "sepia(1) saturate(3) hue-rotate(125deg) brightness(0.8)"; cx.drawImage(S, -gh + sh[0] * K, sh[1] * K);
    cx.restore(); cx.filter = "none";
    // a soft horizontal smear of the brights (the video signal's low horizontal bandwidth): one blurred, additive, faint copy
    cx.save(); cx.globalCompositeOperation = "lighter"; cx.globalAlpha = 0.18; cx.filter = "blur(" + (2.4 * K) + "px) brightness(1.1)"; cx.drawImage(S, 5 * K, 0); cx.restore(); cx.filter = "none";
    // rolling noise band: a strip that crawls up, shifted sideways and washed
    var bp = (t * 0.4) % 1, by = H * (1 - bp), bhh = 70 * K;
    if (o.band !== false) { var sx = (hash(fr, 11) - 0.5) * 7 * K; cx.drawImage(S, 0, by, W, bhh, sx, by, W, bhh); cx.save(); cx.globalCompositeOperation = "lighter"; var bg = cx.createLinearGradient(0, by, 0, by + bhh); bg.addColorStop(0, "rgba(200,210,196,0)"); bg.addColorStop(0.5, "rgba(200,210,196,0.11)"); bg.addColorStop(1, "rgba(200,210,196,0)"); cx.fillStyle = bg; cx.fillRect(0, by, W, bhh); cx.restore(); }
    // head-switch line: the bottom 2 percent is a different, noisy, sideways-shifted strip
    var hh = Math.round(0.02 * H), hy = H - hh; cx.drawImage(S, 0, hy - 4 * K, W, hh, (hash(fr, 5) - 0.5) * 60 * K, hy, W, hh);
    cx.fillStyle = "rgba(0,0,0,0.35)"; cx.fillRect(0, hy, W, hh); cx.save(); cx.globalCompositeOperation = "lighter"; cx.fillStyle = "rgba(230,236,226," + (0.18 + 0.5 * hash(fr, 6)) + ")"; cx.fillRect(0, hy + hh * 0.42, W, Math.max(1, 1.4 * K)); cx.restore();
    // flash (the hard cut to the bulletin)
    if (o.bright > 0.01) { cx.fillStyle = "rgba(244,244,240," + o.bright + ")"; cx.fillRect(0, 0, W, H); }
  };

  // after the text layer: grain, scanlines, vignette (over everything, text included, but at low strength)
  V.finish = function (cx, t, o) {
    o = o || {}; var fr = Math.floor(t * 30 + 0.001), tile = tiles[Math.floor(fr / 2) % 4], ox = Math.floor(hash(Math.floor(fr / 2), 1) * 120), oy = Math.floor(hash(Math.floor(fr / 2), 2) * 200);
    var amp = 0.5 + (o.noise || 0) * 1.0 + (o.tear > 0.01 ? 0.5 : 0);
    cx.save(); cx.globalAlpha = clamp(0.55 * amp, 0, 1);
    cx.drawImage(tile, 0, 0, 180, 320, -ox * K * 0.5, -oy * K * 0.4, W + 90 * K, H + 160 * K);
    cx.restore();
    cx.save(); cx.fillStyle = cx.createPattern(scan, "repeat"); cx.setTransform(K, 0, 0, K, 0, 0); cx.fillRect(0, 0, W / K, H / K); cx.restore();
    cx.drawImage(vig, 0, 0);
  };

  g.FTV = V;
})(window);
