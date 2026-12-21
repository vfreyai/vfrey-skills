// Gravity Well: the black hole, one WebGL2 fragment shader. Every pixel is a light ray bent by the Schwarzschild field
// (a = -1.5 h^2 p / r^5, rs = 1), so the stars, the back of the disc and the front band are lensed by the same maths.
// Pure function of its uniforms (time included): seek-safe. Second pass: mip-chain bloom, vignette, dither.
(function (g) {
  "use strict";
  var VS = "#version 300 es\nin vec2 p; out vec2 vUv; void main(){ vUv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }";
  var HEAD = "#version 300 es\nprecision highp float;\nin vec2 vUv; out vec4 o;\n";
  var FS1 = HEAD + [
    "uniform vec2 uRes, uCen;",
    "uniform float uT, uR, uInc, uYaw, uRoll, uSpin, uRin, uRout, uExp, uSeed, uStar, uHeat;",
    "const float FOC = 2.0, BC = 2.598076;",
    "float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }",
    "float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);",
    "  return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }",
    "float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++){ s += a * vn(p); p = p * 2.03 + 7.1; a *= 0.5; } return s; }",
    // a four-stop disc ramp: red-brown, orange, gold, hot white
    "vec3 ramp(float t){",
    "  vec3 c0 = vec3(0.30, 0.09, 0.04), c1 = vec3(0.88, 0.40, 0.14), c2 = vec3(1.0, 0.77, 0.36), c3 = vec3(1.0, 0.96, 0.86);",
    "  vec3 c = mix(c0 * 0.35, c0, smoothstep(0.0, 0.2, t));",
    "  c = mix(c, c1, smoothstep(0.18, 0.42, t));",
    "  c = mix(c, c2, smoothstep(0.4, 0.7, t));",
    "  return mix(c, c3, smoothstep(0.68, 1.0, t)); }",
    // stars on the celestial sphere, found in the direction the ray leaves
    "vec3 starlayer(vec2 sph, float sc, float rad, float prob, float seed){",
    "  vec2 q = sph * sc; vec2 id = floor(q), f = fract(q); vec3 acc = vec3(0.0);",
    "  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++){",
    "    vec2 c = id + vec2(float(i), float(j)); float h = h21(c + seed);",
    "    if (h > prob) continue;",
    "    vec2 pos = vec2(h21(c * 1.7 + 3.1 + seed), h21(c * 2.3 + 9.7 + seed)) + vec2(float(i), float(j));",
    "    float d = length(f - pos); float k = exp(-d * d / (rad * rad));",
    "    float tt = h21(c + 41.0); vec3 tint = tt < 0.18 ? vec3(0.78, 0.86, 1.0) : (tt < 0.5 ? vec3(1.0) : vec3(1.0, 0.86, 0.68));",
    "    float br = 0.35 + 0.65 * h21(c + 77.0); acc += tint * k * br * (0.85 + 0.15 * sin(uT * (0.7 + 2.0 * tt) + 40.0 * h)); }",
    "  return acc; }",
    "vec3 sky(vec3 d){",
    "  vec2 sph = vec2(atan(d.z, d.x), asin(clamp(d.y, -1.0, 1.0)));",
    "  vec3 col = vec3(0.012, 0.010, 0.020);",
    // dust: a warm brown band along the galactic plane plus slow plum clouds, never bright
    "  float band = exp(-pow((sph.y + 0.25 * sin(sph.x * 1.3 + uSeed)) / 0.30, 2.0));",
    "  float cl = fbm(sph * vec2(3.2, 4.4) + uSeed * 3.0);",
    "  col += vec3(0.150, 0.075, 0.052) * band * (0.25 + 0.95 * cl) * 0.55;",
    "  col += vec3(0.070, 0.036, 0.075) * fbm(sph * 2.2 + 11.0 + uSeed) * 0.55;",
    "  float lane = smoothstep(0.52, 0.70, fbm(sph * vec2(7.0, 9.0) + 3.0));",
    "  col *= 1.0 - 0.55 * lane * band;",
    "  vec3 st = starlayer(sph, 70.0, 0.055, 0.16, uSeed) * 0.75 + starlayer(sph, 34.0, 0.060, 0.12, uSeed + 5.0) * 1.1 + starlayer(sph, 15.0, 0.075, 0.09, uSeed + 9.0) * 1.9;",
    "  return col + st * uStar; }",
    "void main(){",
    "  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y - uCen;",
    "  float cr = cos(uRoll), sr = sin(uRoll); p = vec2(cr * p.x + sr * p.y, -sr * p.x + cr * p.y);",
    "  float x = BC / sqrt(FOC * FOC + uR * uR) * 0.0 + 0.0; float D = BC * sqrt(FOC * FOC + uR * uR) / uR;",
    "  vec3 cam = D * vec3(sin(uYaw) * cos(uInc), sin(uInc), cos(uYaw) * cos(uInc));",
    "  vec3 fw = normalize(-cam), rt = normalize(cross(fw, vec3(0.0, 1.0, 0.0))), up = cross(rt, fw);",
    "  vec3 vel = normalize(fw * FOC + rt * p.x + up * p.y), pos = cam;",
    "  float b2 = dot(cross(pos, vel), cross(pos, vel)); float b = sqrt(b2);",
    "  vec3 col = vec3(0.0); float tr = 1.0; bool fell = false, out_ = false;",
    "  float hot = 0.0;",
    "  for (int i = 0; i < 150; i++){",
    "    float r2 = dot(pos, pos), r = sqrt(r2);",
    "    if (r < 1.0){ fell = true; break; }",
    "    float dt = clamp(0.075 * r - 0.02, 0.035, 1.5);",
    "    vel = vel - 1.5 * b2 * pos / (r2 * r2 * r) * dt;",
    "    vec3 np = pos + vel * dt;",
    "    if (pos.y * np.y < 0.0){",
    "      float k = pos.y / (pos.y - np.y); vec3 hit = mix(pos, np, k); float rd = length(hit.xz);",
    "      if (rd > uRin && rd < uRout){",
    "        float phi = atan(hit.z, hit.x);",
    "        float om = uSpin * pow(rd, -1.5);",
    "        float ph = phi + uT * om;",
    "        float u = (rd - uRin) / (uRout - uRin);",
    "        float n1 = vn(vec2(ph * 5.0 + uSeed, rd * 2.4));",
    "        float s1 = vn(vec2(ph * 1.6 + n1 * 1.5, rd * 42.0 + uSeed));",
    "        float s2 = vn(vec2(ph * 2.7 - n1, rd * 97.0));",
    "        float strand = (0.30 + 0.80 * s1) * (0.55 + 0.60 * s2) * (0.55 + 0.90 * n1);",
    "        vec3 vo = vec3(hit.z, 0.0, -hit.x) / rd * sqrt(0.5 / max(rd - 0.85, 0.5));",
    "        float dop = 1.0 / sqrt(max(1.0 - dot(vo, vo), 0.2)) / max(1.0 - dot(vo, -normalize(vel)), 0.25);",
    "        float prof = pow(uRin / rd, 1.9) * smoothstep(0.0, 0.05, u) * (1.0 - smoothstep(0.62, 1.0, u));",
    "        float tmp = clamp(pow(uRin / rd, 0.95) * 0.88 * clamp(pow(dop, 0.7), 0.5, 1.5) * (0.80 + 0.35 * strand) + uHeat, 0.0, 1.0);",
    "        float I = strand * prof * pow(dop, 3.0) * 2.7;",
    "        vec3 em = ramp(tmp) * I;",
    "        float al = clamp(0.55 * prof * (0.5 + strand) * 1.7, 0.0, 0.95);",
    "        col += tr * em * al; tr *= 1.0 - al * 0.92; hot += al;",
    "      }",
    "    }",
    "    pos = np;",
    "    if (r > 26.0 && dot(pos, vel) > 0.0){ out_ = true; break; }",
    "  }",
    "  vec3 bg = vec3(0.0);",
    "  if (!fell){ bg = sky(normalize(vel)); float ring = exp(-pow((b - BC) / (0.028 * BC), 2.0)) * step(BC, b);",
    "    bg += vec3(1.0, 0.93, 0.78) * ring * 1.35; }",
    "  col += tr * bg;",
    // the thin white photon ring at the edge of the shadow, on top of everything seen through it
    "  col = 1.0 - exp(-col * uExp);",
    "  gl_FragColor_ = vec4(col, 1.0);",
    "}",
  ].join("\n").replace("gl_FragColor_", "o");
  var FS2 = HEAD + [
    "uniform sampler2D uTex; uniform vec2 uRes; uniform float uBloom, uVig, uSeed;",
    "float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }",
    "void main(){",
    "  vec3 c = texture(uTex, vUv).rgb;",
    "  vec3 bl = textureLod(uTex, vUv, 3.0).rgb * 0.40 + textureLod(uTex, vUv, 4.0).rgb * 0.34 + textureLod(uTex, vUv, 5.0).rgb * 0.28 + textureLod(uTex, vUv, 6.0).rgb * 0.22;",
    "  c += bl * uBloom * vec3(1.0, 0.82, 0.62);",
    "  vec2 q = vUv - vec2(0.5, 0.46); float v = smoothstep(0.30, 0.95, length(q * vec2(0.9, 0.62) * 2.0));",
    "  c *= 1.0 - uVig * v;",
    "  c += (h21(gl_FragCoord.xy + uSeed) - 0.5) * (2.0 / 255.0);",
    "  o = vec4(c, 1.0);",
    "}",
  ].join("\n");

  function sh(gl, type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error("shader: " + gl.getShaderInfoLog(s)); return s; }
  function prog(gl, vs, fs) { var p = gl.createProgram(); gl.attachShader(p, sh(gl, gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl, gl.FRAGMENT_SHADER, fs)); gl.bindAttribLocation(p, 0, "p"); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("link: " + gl.getProgramInfoLog(p)); return p; }

  function create(canvas, w, h) {
    var gl = canvas.getContext("webgl2", { antialias: false, preserveDrawingBuffer: true, alpha: false });
    if (!gl) throw new Error("webgl2 missing");
    canvas.width = w; canvas.height = h;
    var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    var p1 = prog(gl, VS, FS1), p2 = prog(gl, VS, FS2);
    var tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    var fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    var U = function (p, n) { return gl.getUniformLocation(p, n); };
    function draw(o) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, w, h); gl.useProgram(p1);
      gl.uniform2f(U(p1, "uRes"), w, h); gl.uniform2f(U(p1, "uCen"), o.cx, o.cy);
      var f = { uT: o.t, uR: o.R, uInc: o.inc, uYaw: o.yaw || 0, uRoll: o.roll || 0, uSpin: o.spin == null ? 2.4 : o.spin, uRin: o.rin || 3.0, uRout: o.rout || 7.2, uExp: o.exp || 1.35, uSeed: o.seed || 0, uStar: o.star == null ? 1 : o.star, uHeat: o.heat || 0 };
      for (var k in f) gl.uniform1f(U(p1, k), f[k]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindTexture(gl.TEXTURE_2D, tex); gl.generateMipmap(gl.TEXTURE_2D);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.useProgram(p2);
      gl.uniform2f(U(p2, "uRes"), w, h); gl.uniform1f(U(p2, "uBloom"), o.bloom == null ? 0.85 : o.bloom); gl.uniform1f(U(p2, "uVig"), o.vig == null ? 0.5 : o.vig); gl.uniform1f(U(p2, "uSeed"), o.seed || 0);
      gl.uniform1i(U(p2, "uTex"), 0); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    return { draw: draw };
  }
  g.BH = { create: create };
})(typeof window !== "undefined" ? window : globalThis);
