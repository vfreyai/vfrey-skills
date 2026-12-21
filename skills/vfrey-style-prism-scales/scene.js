// Prism Scales: macro photography of iridescent butterfly-wing scales. WebGL2, no libraries.
// Pass A: the wing, tiled scales + thin-film colour, HDR colour with the circle of confusion in alpha.
// Pass D1..D3: 2x box downsamples. Pass B: disc gather (bokeh) from the pyramid. Pass C: tone map, lens, dither.
// Every frame is a pure function of t (seeded hashes only, no Math.random, no Date.now).
(function () {
  const FW = vfrey.frame.width, FH = vfrey.frame.height, T = vfrey.timing.durationSec;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const lerp = (a, b, t) => a + (b - a) * t;
  const mix = lerp;
  const io = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const sio = (x) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(x));

  // ------------------------------------------------------------------ spectral table (CIE 1931, Wyman fit) -> linear sRGB
  const LAMS = []; for (let l = 400; l <= 680; l += 20) LAMS.push(l);
  const g = (l, mu, s1, s2) => { const s = l < mu ? s1 : s2, d = (l - mu) / s; return Math.exp(-0.5 * d * d); };
  const cie = (l) => [1.056 * g(l, 599.8, 37.9, 31.0) + 0.362 * g(l, 442.0, 16.0, 26.7) - 0.065 * g(l, 501.1, 20.4, 26.2),
    0.821 * g(l, 568.8, 46.9, 40.5) + 0.286 * g(l, 530.9, 16.3, 31.1), 1.217 * g(l, 437.0, 11.8, 36.0) + 0.681 * g(l, 459.0, 26.0, 13.8)];
  const toRGB = (X) => [3.2406 * X[0] - 1.5372 * X[1] - 0.4986 * X[2], -0.9689 * X[0] + 1.8758 * X[1] + 0.0415 * X[2], 0.0557 * X[0] - 0.2040 * X[1] + 1.0570 * X[2]];
  const rows = LAMS.map((l) => toRGB(cie(l)));
  const tot = [0, 1, 2].map((c) => rows.reduce((a, r) => a + r[c], 0));
  const SPEC = rows.map((r) => r.map((v, c) => v / tot[c]));
  const f4 = (v) => v.toFixed(4);
  const SPEC_GLSL = "const float LAM[15] = float[15](" + LAMS.map((l) => l.toFixed(1)).join(",") + ");\nconst vec3 SPEC[15] = vec3[15](" + SPEC.map((r) => "vec3(" + r.map(f4).join(",") + ")").join(",") + ");";

  // ------------------------------------------------------------------ shaders
  const VS = `#version 300 es
void main(){ vec2 p = vec2((gl_VertexID<<1)&2, gl_VertexID&2); gl_Position = vec4(p*2.-1., 0., 1.); }`;

  const FS_A = `#version 300 es
precision highp float; precision highp int;
uniform vec2 uRes; uniform float uT;
uniform vec2 uP; uniform float uAz, uEl, uD, uW, uZf, uK, uCmax;
uniform vec3 uL; uniform float uE;
uniform int uMode; uniform float uCurve; uniform vec2 uTilt; uniform float uPaint; uniform vec3 uPaintDir;
uniform vec4 uDrop[4]; uniform float uBgCoc; uniform float uLam; uniform float uGlint; uniform float uTwink;
out vec4 oC;
const float PI = 3.14159265;
const float SW = 0.070, SL = 0.23, PR = 0.082, RIDGE = 0.0046;
const vec2 EYE = vec2(5.0, 6.0);
${SPEC_GLSL}
float h21(vec2 p){ vec3 p3 = fract(vec3(p.xyx)*.1031); p3 += dot(p3, p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
vec2 h22(vec2 p){ vec3 p3 = fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); p3 += dot(p3, p3.yzx+33.33); return fract((p3.xx+p3.yz)*p3.zy); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ return .55*vn(p) + .28*vn(p*2.07+7.3) + .17*vn(p*4.3+3.1); }

// ---- wing outline (mm), a rounded triangle with a scalloped margin
float sdTri(vec2 p, vec2 a, vec2 b, vec2 c){
  vec2 e0=b-a, e1=c-b, e2=a-c, v0=p-a, v1=p-b, v2=p-c;
  vec2 pq0=v0-e0*clamp(dot(v0,e0)/dot(e0,e0),0.,1.), pq1=v1-e1*clamp(dot(v1,e1)/dot(e1,e1),0.,1.), pq2=v2-e2*clamp(dot(v2,e2)/dot(e2,e2),0.,1.);
  float s = sign(e0.x*e2.y-e0.y*e2.x);
  vec2 d = min(min(vec2(dot(pq0,pq0), s*(v0.x*e0.y-v0.y*e0.x)), vec2(dot(pq1,pq1), s*(v1.x*e1.y-v1.y*e1.x))), vec2(dot(pq2,pq2), s*(v2.x*e2.y-v2.y*e2.x)));
  return -sqrt(d.x)*sign(d.y);
}
float sdPoly(vec2 p){
  const int N = 15;
  vec2 v[N] = vec2[N](vec2(-10.,-45.), vec2(-20.,-30.), vec2(-25.,-9.), vec2(-22.,12.), vec2(-14.,30.), vec2(2.,47.), vec2(12.,41.), vec2(20.,31.), vec2(27.,17.), vec2(31.,0.), vec2(32.,-14.), vec2(26.,-26.), vec2(15.,-36.), vec2(4.,-42.), vec2(-3.,-45.));
  float d = dot(p-v[0], p-v[0]); float s = 1.;
  for (int i=0, j=N-1; i<N; j=i, i++){
    vec2 e = v[j]-v[i]; vec2 w = p-v[i]; vec2 b = w - e*clamp(dot(w,e)/dot(e,e), 0., 1.);
    d = min(d, dot(b,b));
    bvec3 c = bvec3(p.y >= v[i].y, p.y < v[j].y, e.x*w.y > e.y*w.x);
    if (all(c) || all(not(c))) s *= -1.;
  }
  return s*sqrt(d);
}
float wingSDF(vec2 p){
  float d = sdPoly(p) - 1.5;
  float ang = atan(p.y+5., p.x-2.);
  return d + (1.0*(vn(p*0.15)-.5) + 0.55*(0.5+0.5*cos(ang*19.))*smoothstep(-6., 0., d + 8.));
}

// ---- thin-film multilayer: peak wavelength lam0 (nm) at normal incidence, N periods, tilt shifts it toward violet
vec3 structural(float cosI, float lam0, float N){
  float s2 = (1.-cosI*cosI)/1.5625;
  float ct = sqrt(max(0.02, 1.-s2));
  vec3 c = vec3(0.);
  for (int i=0;i<15;i++){
    float phi = lam0*ct/LAM[i];
    float s = sin(PI*phi); s = abs(s)<2e-3 ? 2e-3 : s;
    float r = sin(N*PI*phi)/(N*s);
    c += SPEC[i]*(r*r);
  }
  return max(c, 0.);
}

// ---- scale classes: what each scale is made of, decided at the scale centre so the pattern is made of beads
float gVein = 0.; float gIsVein = 0.;
struct Cls { vec3 pig; float st; float lam0; float gloss; float amp; };
Cls classify(vec2 c){
  Cls k; k.pig = vec3(0.01,0.007,0.005); k.st = 0.; k.lam0 = uLam; k.gloss = 0.05; k.amp = 1.;
  float e = -wingSDF(c);
  vec2 B0 = vec2(-8.,-50.); vec2 rv = c - B0; float rl = length(rv); float phi = atan(rv.y, rv.x);
  float veinD = 9.; float vk = 0.;
  for (int i=0;i<6;i++){ float ph = 0.72 + float(i)*0.17 + (i>3? -0.08:0.); float dd = abs(sin(phi-ph))*rl; if (dd<veinD){ veinD = dd; vk = float(i);} }
  gIsVein = 0.; float wob = fbm(c*0.5)-0.5; gVein = 1.-smoothstep(0.05, 0.5, veinD);
  if (uMode == 0){
    float lamN = (fbm(c*0.35+11.)-0.5)*2.;
    k.st = 1.; k.lam0 = uLam + 26.*lamN; k.amp = 1.0;
    if (e < 2.6 + 1.0*wob){ k.st = 0.; k.pig = vec3(0.006,0.005,0.004); k.gloss = 0.12;
      float ang = atan(c.y+5., c.x-2.); float u = fract(ang*8.0)-.5; float dd = length(vec2(u*1.2, (e-1.2)*0.55));
      if (dd < 0.20 && e>0.7) { k.pig = vec3(0.62,0.58,0.50); k.gloss = 0.2; } }
    else if (veinD < 0.22){ gIsVein = 1.; k.st = 0.; k.pig = vec3(0.006,0.004,0.003); k.gloss = 0.35; }
    else if (e < 5.0) { k.st = 1.-smoothstep(2.6,5.0,e)*0.3; }
  } else {
    float f = fbm(c*0.9+3.);
    float streak = vn(vec2(rl*1.1, phi*55.)); k.pig = mix(vec3(0.016,0.002,0.003), vec3(0.060,0.008,0.005), f*0.6+0.4*streak) * (0.75+0.5*streak) * (0.55+0.45*smoothstep(0.,14.,e)); k.gloss = 0.10;
    if (e < 2.4 + 1.0*wob){ k.pig = vec3(0.010,0.006,0.005); }
    else if (veinD < 0.26){ k.pig = vec3(0.012,0.007,0.006); }
    // the eyespot, ring by ring
    vec2 dv = c - EYE; float r = (length(dv) + 0.03*(vn(c*6.)-.5)*2.)/0.31;
    float ang = atan(dv.y, dv.x);
    if (r < 4.9){
      vec3 col; float st = 0.; float gl = 0.12; float lamE = 490.;
      if (r < 1.15){ col = vec3(0.006,0.005,0.006); gl = 0.7; }
      else if (r < 2.7){ col = vec3(0.008); st = 1.; gl = 0.1; }
      else if (r < 3.3){ col = vec3(0.007,0.006,0.007); gl = 0.35; }
      else if (r < 4.35){ float yb = smoothstep(-0.6, 1.0, dot(normalize(dv+1e-4), normalize(vec2(-0.7,0.7)))); col = mix(vec3(0.13,0.05,0.008), vec3(0.30,0.14,0.014), 0.30+0.70*yb) * (0.75+0.5*vn(c*28.)); gl = 0.22; }
      else { col = vec3(0.008,0.006,0.006); gl = 0.3; }
      // marker ink over the eyespot, swept on by the paint front
      float front = dot(dv, uPaintDir.xy)/1.5*0.5 + 0.5;
      if (front < uPaint*1.12 - 0.02 + 0.06*(vn(c*12.)-.5)) { col = vec3(0.004,0.0035,0.004); st = 0.; gl = 0.5; }
      k.pig = col; k.st = st; k.lam0 = lamE + 22.*(vn(c*4.+4.)-.5); k.gloss = gl; k.amp = 1.15;
    }
  }
  return k;
}

// ---- shingled scale lattice
struct Hit { bool ok; vec2 id; vec2 ctr; float s; float t; float sd; float shadow; };
float sdScale(vec2 q, vec2 id, out float s, out float t, out vec2 ctr){
  float odd = mod(id.y, 2.); vec2 jit = h22(id) - 0.5; float hh = h21(id+3.7);
  float cx = (id.x + 0.5*odd + jit.x*0.10)*SW;
  float y0 = id.y*PR + jit.y*0.012; float L = SL*(0.9+0.2*hh); float Wd = SW*0.64*(0.92+0.16*h21(id+9.1));
  s = (q.x - cx)/Wd; t = (q.y - y0)/L; ctr = vec2(cx, y0 + 0.5*L);
  float tt = clamp(t, 0., 1.);
  float root = 0.44 + 0.56*smoothstep(0.0, 0.5, tt);
  float tip = tt > 0.62 ? sqrt(max(0., 1.-pow((tt-0.62)/0.38, 2.))) : 1.;
  float hw = root*tip*(1.0 - 0.09*step(0.84,tt)*(0.5+0.5*cos(s*8.))) * Wd;
  float sdSide = abs(q.x-cx) - hw;
  float sdEnd = max(-t*L, (t-1.)*L);
  return max(sdSide, sdEnd);
}
Hit findScale(vec2 q, vec3 L){
  Hit h; h.ok = false; h.id = vec2(0); h.ctr = vec2(0); h.s = 0.; h.t = 0.; h.sd = 1.; h.shadow = 0.;
  float j0 = floor(q.y/PR);
  for (int k=3;k>=0;k--){
    float j = j0 - float(k); float odd = mod(j,2.);
    float xi = q.x/SW - 0.5*odd; float i0 = floor(xi+0.5); float fr = xi - i0; float i1 = i0 + (fr>0.? 1.:-1.);
    for (int m=0;m<2;m++){
      vec2 id = vec2(m==0? i0:i1, j); float s,t; vec2 ctr; float sd = sdScale(q, id, s, t, ctr);
      if (sd < 0.){ h.ok = true; h.id = id; h.ctr = ctr; h.s = s; h.t = t; h.sd = sd; break; }
    }
    if (h.ok){
      // shadow from the scales lying above this one, light shifted by their height
      vec2 qs = q + L.xy/max(L.z,0.25)*0.022; float sh = 0.;
      float jj0 = floor(qs.y/PR);
      for (int u=3;u>=0;u--){
        float jj = jj0 - float(u); if (jj >= h.id.y) continue; float od = mod(jj,2.);
        float x2 = qs.x/SW - 0.5*od; float a0 = floor(x2+0.5); float a1 = a0 + (x2-a0>0.?1.:-1.);
        for (int m=0;m<2;m++){ float s2,t2; vec2 c2; float d2 = sdScale(qs, vec2(m==0? a0:a1, jj), s2, t2, c2); sh = max(sh, 1.-smoothstep(-0.004, 0.016, d2)); }
      }
      h.shadow = sh; break;
    }
  }
  return h;
}

vec3 surfaceRad(vec2 xy, vec3 V, float pxmm, out float edgeDark){
  edgeDark = 1.;
  // gentle warp so the rows curve a little like a real wing
  vec2 q = xy + 0.22*vec2(sin(xy.y*0.9+1.3)+0.5*sin(xy.y*2.3), cos(xy.x*0.8+0.4)+0.4*sin(xy.x*2.9));
  vec3 L = normalize(uL);
  // wing-scale relief: a dome and a tilt, so the sheen runs across the wing
  vec2 nw = vec2(uTilt.x + uCurve*xy.x/40., uTilt.y + uCurve*xy.y/40.);
  float pitchPx = SW/pxmm;
  Hit h = findScale(q, L);
  vec3 rad;
  float sparkle = 0.;
  if (!h.ok){
    rad = vec3(0.010,0.0075,0.006)*uE*(0.4+0.6*max(L.z,0.)) * (0.6+0.4*h21(floor(q/0.03)));
    return rad;
  }
  Cls cl = classify(h.ctr);
  vec2 hr = h22(h.id+17.3); vec2 hr2 = h22(h.id+41.7);
  float tu = (hr.x-.5)*0.36 - h.s*0.20;
  float tv = 0.10 + 0.20*hr.y + (h.t-0.5)*0.34;
  float rv = smoothstep(1.0, 3.2, RIDGE/pxmm);
  float xmm = h.s*SW*0.64;
  float ridge = sin(6.2831853*xmm/RIDGE + hr2.x*6.28) + 0.35*sin(6.2831853*xmm/(RIDGE*0.53) + hr2.y*6.28);
  vec3 n = normalize(vec3(tu + 0.20*rv*ridge + nw.x, -tv + nw.y + 0.03*rv*sin(h.t*180.+hr2.y*6.), 1.));
  vec3 Hh = normalize(L+V);
  vec3 Tx = normalize(cross(vec3(0,1,0), n)); vec3 Ty = cross(n, Tx);
  float hx = dot(Hh,Tx), hy = dot(Hh,Ty);
  float lobe = exp(-(hx*hx/(0.20*0.20) + hy*hy/(0.075*0.075)));
  float lobeB = exp(-(hx*hx+hy*hy)/(0.34*0.34));
  float cosI = clamp(0.5*(dot(n,L)+dot(n,V)), 0.05, 1.);
  float sh = 1. - 0.78*h.shadow;
  float ao = mix(0.50, 1.0, smoothstep(0.0, 0.34, h.t));
  vec3 st = structural(cosI, cl.lam0, 6.);
  rad = cl.st*cl.amp*uE*st*(0.62*lobe + 0.17*lobeB)*sh;
  float nl = max(dot(n,L), 0.);
  rad += cl.pig*(0.72+0.56*hr2.x)*(uE*nl*0.85*sh + 0.10) + cl.pig*uE*(0.9*lobe+0.25*lobeB)*sh*(1.0-cl.st);
  float gloss = exp(-(hx*hx+hy*hy)/(0.07*0.07));
  rad += uE*(cl.gloss*0.55 + 0.04)*gloss*sh*vec3(1.0,0.97,0.92) * (0.5+0.5*lobe);
  rad += vec3(0.010,0.02,0.026)*(0.5+0.5*n.z);   // cool ambient from the dark room
  rad *= ao;
  edgeDark = mix(0.36, 1.0, smoothstep(0.0, max(2.2*pxmm, 0.006), -h.sd));
  // twinkle: a scale catches the light for a moment
  float ph = h21(h.id+5.1);
  float tw = pow(max(0., sin(uT*2.1 + ph*6.2831853)), 90.) * step(uTwink, h21(h.id+8.8));
  rad += tw*uGlint*vec3(1.1,1.5,2.4)*(cl.st>0.5? 1.0 : 0.3);
  // far away the individual scales average out: blend toward a mean look
  float lodF = smoothstep(2.6, 1.0, pitchPx);
  if (lodF > 0.){
    vec3 nm = normalize(vec3(nw, 1.)); vec3 Hm = normalize(L+V); float cm = clamp(0.5*(dot(nm,L)+dot(nm,V)),0.05,1.);
    float hd = length(Hm.xy/Hm.z - nm.xy);
    float edg = smoothstep(0.,7.,-wingSDF(xy)); Cls cq = cl; if (gIsVein > .5 && uMode == 0){ cq.st = 1.; cq.lam0 = uLam; } float stk = 0.82 + 0.36*vn(vec2(length(xy-vec2(-8.,-50.))*0.9, atan(xy.y+50., xy.x+8.)*70.));
    vec3 m = stk*(0.35+0.65*edg)*cq.st*cq.amp*uE*structural(cm, cq.lam0, 6.)*(0.20*exp(-hd*hd/0.12) + 0.09*exp(-hd*hd/0.5) + 0.12*(0.5+0.5*lobe));
    m += stk*cl.pig*(uE*max(dot(nm,L),0.)*0.85 + 0.10) + cl.gloss*0.03;
    m = mix(m, m*0.4, 0.7*gVein*(uMode==0?1.:0.25)); rad = mix(rad, m*mix(1.,0.55+0.9*ph,0.5), lodF*0.85);
    edgeDark = mix(edgeDark, 1., lodF);
  }
  return rad;
}

void main(){
  vec2 frag = gl_FragCoord.xy; float asp = uRes.y/uRes.x;
  vec2 ndc = vec2(frag.x/uRes.x - .5, (frag.y/uRes.y - .5)*asp);
  // camera
  vec3 f = normalize(vec3(-cos(uEl)*cos(uAz), -cos(uEl)*sin(uAz), -sin(uEl)));
  vec3 r = vec3(-sin(uAz), cos(uAz), 0.);
  vec3 up = cross(r, f);
  vec3 C = vec3(uP, 0.) - f*uD;
  vec3 dir = normalize(f + (ndc.x*uW/uD)*r + (ndc.y*uW/uD)*up);
  vec3 V = -dir;
  float coc = 0.; vec3 col;
  if (dir.z >= -0.001){ // above the horizon: nothing but the room
    col = vec3(0.01,0.02,0.02); coc = uBgCoc;
  } else {
    float tt = -C.z/dir.z; vec3 hit = C + tt*dir; float zc = tt*dot(dir,f);
    float pxmm = (uW/uRes.x)*(zc/uD)/max(abs(dir.z),0.25);
    coc = min(uK*abs(zc-uZf)/zc, uCmax);
    float wd = wingSDF(hit.xy);
    if (wd > 0.){
      // background: dark foliage far behind the wing, a few bright specks that turn into bokeh discs
      float tb = (-C.z+60.)/dir.z; vec3 hb = C + (-C.z-60.)/dir.z*dir; hb = C + ((-60.-C.z)/dir.z)*dir; vec2 g2 = (hb.xy + vec2(uT*4.5, uT*-3.0))/8.5;
      vec2 gi = floor(g2); vec2 gf = fract(g2)-.5; float hb1 = h21(gi+2.3); vec2 ofs = (h22(gi)-.5)*.6;
      float spk = step(0.80, hb1) * exp(-dot(gf-ofs,gf-ofs)/0.0006) * (0.55+0.45*sin(uT*1.9 + hb1*40.));
      vec3 sc = mix(vec3(0.5,1.0,0.3), vec3(0.2,0.9,0.7), h21(gi+9.));
      col = vec3(0.006,0.020,0.016) + 0.014*vec3(0.2,1.,0.5)*fbm(hb.xy*0.05) + spk*sc*(2.4+5.0*h21(gi+5.5));
      col *= 0.7 + 0.3*smoothstep(-40., 20., hit.y);
      coc = uBgCoc;
    } else {
      float ed; col = surfaceRad(hit.xy, V, pxmm, ed);
      // dewdrops
      for (int i=0;i<4;i++){
        vec4 d = uDrop[i]; if (d.w < .5) continue;
        vec2 rel = (hit.xy - d.xy)/d.z; float rr = length(rel);
        if (rr < 1.){
          float ed2; vec3 vi = normalize(V);
          vec3 nd = normalize(vec3(rel, sqrt(max(1e-3, 1.-rr*rr)*1.0)));
          vec3 In = surfaceRad(d.xy + rel*d.z*0.62 - nd.xy*0.02, normalize(V+vec3(0.,0.,0.6)), pxmm*0.62, ed2) * ed2;
          float fres = 0.04 + 0.96*pow(1.-max(dot(nd, vi),0.), 4.);
          vec3 Lr = normalize(uL); vec3 Rf = reflect(-vi, nd);
          float spec = pow(max(dot(Rf, Lr),0.), 220.);
          float soft = pow(max(dot(Rf, Lr),0.), 12.);
          vec3 env = vec3(0.02,0.04,0.05) + uE*0.55*soft*vec3(0.9,1.0,1.0);
          vec3 cc = In*(1.0 - 0.55*smoothstep(0.55,1.0,rr)) + env*fres*2.2;
          cc += uE*spec*6.*vec3(1.,1.,1.);
          // caustic: light gathered on the far side of the drop
          float cz = exp(-dot(rel + Lr.xy*0.55, rel + Lr.xy*0.55)/0.05);
          cc += In*0.9*cz*0.7;
          col = mix(col, cc, smoothstep(1.0, 0.94, rr));
          coc = max(coc*0.0 + uK*abs(zc-0.18*d.z-uZf)/zc, 0.);
        } else if (rr < 1.35) {
          float sh = smoothstep(1.35, 1.0, rr); col *= 1. - 0.55*sh*sh;
        }
      }
      col *= ed;
    }
  }
  oC = vec4(col, min(coc, uCmax));
}`;

  // ------------------------------------------------------------------ whole butterflies: real outlines, 3D tilt, wings that open
  const chaik = (pts, n) => { for (let k = 0; k < n; k++) { const o = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; o.push([0.75 * a[0] + 0.25 * b[0], 0.75 * a[1] + 0.25 * b[1]], [0.25 * a[0] + 0.75 * b[0], 0.25 * a[1] + 0.75 * b[1]]); } pts = o; } return pts; };
  const polyFn = (name, raw) => {
    const pts = chaik(raw, 2), n = pts.length, xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const bb = [Math.min(...xs) - 0.12, Math.max(...xs) + 0.12, Math.min(...ys) - 0.12, Math.max(...ys) + 0.12].map((v) => v.toFixed(3));
    return "float " + name + "(vec2 p){ if (p.x<" + bb[0] + "||p.x>" + bb[1] + "||p.y<" + bb[2] + "||p.y>" + bb[3] + ") return 1.; const int N=" + n + "; vec2 v[N]=vec2[N](" + pts.map((p) => "vec2(" + p[0].toFixed(4) + "," + p[1].toFixed(4) + ")").join(",") + ");" +
      " float d=dot(p-v[0],p-v[0]); float s=1.; for(int i=0,j=N-1;i<N;j=i,i++){ vec2 e=v[j]-v[i]; vec2 w=p-v[i]; vec2 b=w-e*clamp(dot(w,e)/dot(e,e),0.,1.); d=min(d,dot(b,b)); bvec3 c=bvec3(p.y>=v[i].y,p.y<v[j].y,e.x*w.y>e.y*w.x); if(all(c)||all(not(c))) s*=-1.; } return s*sqrt(d); }\n";
  };
  // outlines, right side, x out from the body, y toward the head (units: half a wingspan is about 1)
  const MORPHO_F = [[0.05, 0.20], [0.20, 0.36], [0.42, 0.50], [0.66, 0.60], [0.86, 0.66], [1.00, 0.66], [1.06, 0.58], [1.02, 0.44], [0.96, 0.30], [0.92, 0.14], [0.88, -0.02], [0.78, -0.06], [0.60, -0.04], [0.40, 0.00], [0.22, 0.02], [0.08, 0.06]];
  const MORPHO_H = [[0.05, 0.04], [0.30, 0.02], [0.55, 0.00], [0.74, -0.08], [0.84, -0.22], [0.86, -0.40], [0.78, -0.56], [0.62, -0.68], [0.42, -0.74], [0.24, -0.68], [0.12, -0.56], [0.06, -0.35], [0.05, -0.15]];
  const PEA_F = [[0.05, 0.18], [0.22, 0.34], [0.45, 0.46], [0.70, 0.52], [0.92, 0.50], [1.03, 0.42], [1.00, 0.30], [0.93, 0.21], [0.97, 0.10], [0.90, -0.02], [0.78, -0.06], [0.55, -0.04], [0.32, 0.00], [0.12, 0.06]];
  const PEA_H = [[0.05, 0.04], [0.35, 0.02], [0.60, -0.02], [0.78, -0.10], [0.87, -0.24], [0.82, -0.40], [0.72, -0.50], [0.62, -0.62], [0.50, -0.55], [0.38, -0.64], [0.26, -0.58], [0.14, -0.46], [0.07, -0.28]];
  const POLYS = polyFn("fm", MORPHO_F) + polyFn("hm", MORPHO_H) + polyFn("fp", PEA_F) + polyFn("hp", PEA_H);

  const FS_BF = `#version 300 es
precision highp float; precision highp int;
uniform vec2 uRes; uniform float uT, uWu; uniform vec2 uC;
uniform float uSp, uA, uB, uRho, uPhi, uE, uGlint, uTwink, uBgCoc, uLam, uEyeFlash;
uniform vec3 uL;
out vec4 oC;
const float PI = 3.14159265;
${SPEC_GLSL}
float h21(vec2 p){ vec3 p3 = fract(vec3(p.xyx)*.1031); p3 += dot(p3, p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
vec2 h22(vec2 p){ vec3 p3 = fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); p3 += dot(p3, p3.yzx+33.33); return fract((p3.xx+p3.yz)*p3.zy); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ return .55*vn(p) + .28*vn(p*2.07+7.3) + .17*vn(p*4.3+3.1); }
vec3 structural(float cosI, float lam0, float N){
  float s2 = (1.-cosI*cosI)/1.5625; float ct = sqrt(max(0.02, 1.-s2)); vec3 c = vec3(0.);
  for (int i=0;i<15;i++){ float phi = lam0*ct/LAM[i]; float s = sin(PI*phi); s = abs(s)<2e-3 ? 2e-3 : s; float r = sin(N*PI*phi)/(N*s); c += SPEC[i]*(r*r); }
  return max(c, 0.);
}
${POLYS}
float sdSeg(vec2 p, vec2 a, vec2 b){ vec2 pa=p-a, ba=b-a; return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.)); }
float sdEl(vec2 p, vec2 c, vec2 r){ return (length((p-c)/r)-1.)*min(r.x,r.y); }
bool solve(vec3 e1, vec3 e2, vec2 q, mat3 M, out float u, out float v, out float z){
  vec3 a = M*e1, b = M*e2; float det = a.x*b.y - a.y*b.x; u = 0.; v = 0.; z = 0.; if (abs(det) < 1e-3) return false;
  u = (q.x*b.y - q.y*b.x)/det; v = (a.x*q.y - a.y*q.x)/det; z = u*a.z + v*b.z; return true;
}
float wbend(vec2 p, float B){ float v = p.y - 0.12; return B*(0.34*p.x*p.x - 0.16*v*v + 0.05*sin(p.x*9. + p.y*3.)*p.x); }
vec2 wbendG(vec2 p, float B){ float v = p.y - 0.12; return B*vec2(0.68*p.x + 0.05*(sin(p.x*9.+p.y*3.) + p.x*9.*cos(p.x*9.+p.y*3.)), -0.32*v + 0.15*p.x*cos(p.x*9.+p.y*3.)); }
vec3 shPig(vec3 pig, vec3 n, float gl, float sh){
  vec3 L = normalize(uL); vec3 H = normalize(L + vec3(0.,0.,1.)); float nl = max(dot(n,L),0.); float hd = length(H.xy/H.z - n.xy/max(n.z,0.2));
  return pig*(uE*nl*0.85 + 0.10)*sh + uE*gl*0.30*exp(-hd*hd/0.05)*sh*vec3(1.,.97,.92);
}
vec3 shSt(float lam0, vec3 n, float amp){
  vec3 L = normalize(uL); vec3 H = normalize(L + vec3(0.,0.,1.)); float cosI = clamp(0.5*(dot(n,L)+n.z), 0.05, 1.); float hd = length(H.xy/H.z - n.xy/max(n.z,0.2));
  return amp*uE*structural(cosI, lam0, 6.)*(0.20*exp(-hd*hd/0.12) + 0.09*exp(-hd*hd/0.5) + 0.07);
}
// one wing pixel: fore = 1 for the forewing, p = wing coordinates, d = outline distance (negative inside), n = surface normal (camera frame)
vec3 wingColor(float fore, vec2 p, float d, vec3 n, float sh, float under){
  float e = -d; vec2 b0 = vec2(0.06, 0.10); vec2 rv = p - b0; float rl = length(rv), ph = atan(rv.y, rv.x);
  vec2 cell = floor(p*165.); vec2 jt = h22(cell) - 0.5; float grain = h21(cell + 3.1);
  n = normalize(n + vec3(jt*0.16, 0.));
  float wob = fbm(p*9.) - 0.5; float streak = vn(vec2(rl*38., ph*70.));
  vec3 col;
  if (uSp < 0.5){
    float bw = (fore > 0.5 ? 0.055 : 0.045)*smoothstep(0.10,0.34,p.x) + 0.04*wob*smoothstep(0.10,0.34,p.x) + fore*0.10*smoothstep(0.5,1.0,p.x)*smoothstep(0.35,0.6,p.y);
    if (e < bw){
      col = shPig(vec3(0.006,0.005,0.004), n, 0.03, sh);
      float N = fore > 0.5 ? 10. : 12.; float a = (fract(ph*N) - 0.5)/N*0.85; float dd = length(vec2(a, e - 0.020));
      if (dd < 0.0085 && e > 0.008 && p.x > 0.30) col = shPig(vec3(0.60,0.57,0.50), n, 0.2, sh);
    } else {
      float lam0 = uLam + 26.*(fbm(p*3.+11.)-.5)*2. + 14.*(grain-.5);
      col = shSt(lam0, n, 0.85 + 0.3*streak) * (0.40 + 0.60*smoothstep(bw, bw+0.07, e));
      col += shPig(vec3(0.010,0.008,0.006), n, 0.05, sh);
      float vf = abs(fract(ph*5.0 + 0.3) - 0.5)/5.0*rl;
      if (vf < 0.0025 && e > bw + 0.03) col *= 0.45;
    }
  } else {
    vec3 pig = mix(vec3(0.090,0.007,0.003), vec3(0.150,0.016,0.004), streak*0.7 + 0.3*fbm(p*6.));
    pig *= 0.85 + 0.3*grain;
    float rust = 1.;
    if (fore > 0.5){ pig = mix(pig, vec3(0.13,0.075,0.022), 0.75*smoothstep(0.42,0.52,p.y)*smoothstep(0.55,0.75,p.x)*step(0.5,fract(ph*9.+0.2)+0.3)); }
    else { pig = mix(pig, vec3(0.014,0.010,0.009)*(0.7+0.6*streak), smoothstep(0.30,0.62,p.x)); }
    pig = mix(pig, vec3(0.008,0.005,0.004), smoothstep(0.080+0.03*wob, 0.035, e));
    pig = mix(pig, vec3(0.030,0.011,0.005), 0.6*smoothstep(0.17, 0.07, e));
    { float vfp = abs(fract(ph*7.0 + 0.2) - 0.5)/7.0*rl; pig *= 1. - 0.55*smoothstep(0.0036, 0.0008, vfp)*smoothstep(0.03, 0.12, e);   // dark veins radiating from the body
      float rid = 0.5 + 0.5*sin(rl*520. + 6.0*vn(p*30.)); pig *= 0.86 + 0.20*rid*(0.5 + streak);   // fine scale-row ridges
      pig = mix(pig, vec3(0.20,0.15,0.11), 0.55*smoothstep(0.016, 0.004, e)); }   // pale fringe on the wing edge
    col = shPig(pig, n, 0.03, sh);
    // eyespots: forewing big, hindwing small
    vec2 ce = fore > 0.5 ? vec2(0.77, 0.28) : vec2(0.62, -0.20); float R = fore > 0.5 ? 0.185 : 0.115;
    vec2 pe = (p - ce); pe.y *= 1.12; float rr = length(pe)/R + 0.03*(vn(p*40.)-.5);
    float halo = smoothstep(2.6, 1.0, rr);
    if (fore > 0.5) col = mix(col, shPig(vec3(0.016,0.008,0.005), n, 0.08, sh), 0.75*halo);
    if (rr < 1.0){
      vec3 ec; float sb = smoothstep(0.02, 0.0, abs(rr-0.2)) * 0.;
      if (rr < 0.21) ec = shPig(vec3(0.004), n, 0.12, sh);
      else if (rr < (fore > 0.5 ? 0.52 : 0.46)) { ec = shSt(478. + 22.*(vn(p*50.)-.5), n, fore > 0.5 ? 0.62 : 0.5) * uEyeFlash * 0.55 + shPig(vec3(0.006,0.014,0.09), n, 0.1, sh); }
      else if (rr < 0.62 && fore < 0.5) ec = shPig(vec3(0.004,0.004,0.006), n, 0.2, sh);
      else if (rr < 0.64 && fore > 0.5) ec = shPig(vec3(0.005,0.004,0.004), n, 0.3, sh);
      else if (rr < 0.92 && fore > 0.5){ float cres = 0.55 + 0.45*dot(normalize(pe+1e-4), normalize(vec2(0.5,0.7))); ec = shPig(vec3(0.30,0.15,0.018)*cres*(0.8+0.4*grain), n, 0.15, sh); }
      else ec = shPig(vec3(0.012,0.007,0.005), n, 0.2, sh);
      float edge = smoothstep(1.0, 0.92, rr); col = mix(col, ec, fore > 0.5 || rr < 0.7 ? 1.0 : 0.0);
    }
    if (under > 0.) { vec3 ud = shPig(vec3(0.016,0.011,0.008)*(0.55 + 0.9*fbm(p*14.)*(0.6+0.8*streak)), n, 0.05, sh); col = mix(col, ud, under); }
  }
  float ed = mix(0.55, 1.0, smoothstep(0.0, 0.028, e));
  return col*ed;
}
void main(){
  vec2 frag = gl_FragCoord.xy; float asp = uRes.y/uRes.x;
  vec2 ndc = vec2(frag.x/uRes.x - .5, (frag.y/uRes.y - .5)*asp);
  vec2 s = ndc*uWu - uC; float cr = cos(uRho), sr = sin(uRho); vec2 q = vec2(cr*s.x + sr*s.y, -sr*s.x + cr*s.y); if (uSp > .5) q.y /= 1.38; mat2 Rz = mat2(cr, sr, -sr, cr);
  float ca = cos(uA), sa = sin(uA), cb = cos(uB), sb = sin(uB);
  mat3 M = mat3(1.,0.,0., 0.,ca,sa, 0.,-sa,ca) * mat3(cb,0.,-sb, 0.,1.,0., sb,0.,cb);
  // background: dark foliage far behind, a few bright specks that become bokeh discs
  vec2 g2 = ndc*vec2(1.0,1.0)*5.0 + vec2(uT*0.30, -uT*0.20); vec2 gi = floor(g2); vec2 gf = fract(g2) - .5; float hb1 = h21(gi+2.3); vec2 ofs = (h22(gi)-.5)*.5;
  float spk = step(0.82, hb1)*exp(-dot(gf-ofs,gf-ofs)/0.0007)*(0.55+0.45*sin(uT*1.9 + hb1*40.));
  vec3 sc = mix(vec3(0.5,1.0,0.3), vec3(0.2,0.9,0.7), h21(gi+9.));
  vec3 col = vec3(0.007,0.022,0.017) + 0.020*vec3(0.2,1.,0.5)*fbm(ndc*3.0+4.) + spk*sc*(2.4+5.0*h21(gi+5.5));
  col *= 0.75 + 0.35*smoothstep(-0.9, 0.6, ndc.y*asp*0. + ndc.y);
  float coc = uBgCoc; float pxu = uWu/uRes.x;
  // wings: two planes, lifted by uPhi about the body axis
  float bestZ = -1e9; vec3 wc = vec3(0.); float wcov = 0.;
  float cp = cos(uPhi), sp = sin(uPhi); float under = smoothstep(0.985, 1.025, uPhi);
  for (int si = 0; si < 2; si++){
    float sgn = si == 0 ? 1. : -1.; vec3 e1 = vec3(sgn*cp, 0., sp), e2 = vec3(0., 1., 0.); float u, v, z;
    if (!solve(e1, e2, q, M, u, v, z)) continue;
    vec3 enn = vec3(-sgn*sp, 0., cp); float B = 0.16 + 0.22*clamp(uPhi, 0., 1.2);
    for (int it = 0; it < 3; it++){ float hh = wbend(vec2(max(u,0.), v), B); vec3 off = M*(hh*enn); float uu, vv, zz; if (!solve(e1, e2, q - off.xy, M, uu, vv, zz)) break; u = uu; v = vv; }
    if (u < 0.0) continue;
    { float hh = wbend(vec2(u, v), B); z = u*(M*e1).z + v*(M*e2).z + hh*(M*enn).z; }
    vec2 p = vec2(u, v);
    float dF = uSp < .5 ? fm(p) : fp(p); float dH = uSp < .5 ? hm(p) : hp(p);
    float edgeN = (uSp < .5 ? 0.010 : 0.006)*(vn(p*14.)-.5) + (uSp > .5 ? 0.005*sin(atan(v+0.1,u-0.05)*23.) : 0.);
    dF += edgeN; dH += edgeN;
    float d = min(dF, dH); float cov = clamp(0.5 - d/(0.85*pxu), 0., 1.);
    if (cov <= 0.) continue;
    float fore = dF < dH ? 1. : 0.;
    vec2 bg = wbendG(p, B); vec3 npl = enn - (bg.x*e1 + bg.y*e2) + 0.55*((u - 0.55)*e1 + (v - (fore > 0.5 ? 0.25 : -0.30))*e2);
    vec3 n = normalize(npl); n = vec3(Rz*(M*n).xy, (M*n).z); n = normalize(n);
    float sh = 1.; if (fore < 0.5) sh = 1. - 0.6*exp(-max(dF, 0.)/0.035);
    vec3 c = wingColor(fore, p, d, n, sh, under);
    if (z + 0.002*fore > bestZ){ bestZ = z + 0.002*fore; wc = c; wcov = cov; }
  }
  if (wcov > 0.){ col = mix(col, wc, wcov); coc = mix(coc, 1.2, wcov); }
  // body and antennae lie in the base plane
  float bu, bv, bz;
  if (solve(vec3(1.,0.,0.), vec3(0.,1.,0.), q, M, bu, bv, bz)){
    vec2 p = vec2(bu, bv); vec2 ap = vec2(abs(p.x), p.y);
    float dAb = sdEl(ap, vec2(0., -0.27), vec2(0.040 + 0.012*smoothstep(-0.55,-0.05,p.y), 0.31));
    float dTh = sdEl(ap, vec2(0., 0.15), vec2(0.072, 0.14)); float dHd = sdEl(ap, vec2(0., 0.34), vec2(0.050, 0.048));
    float dB = min(min(dAb, dTh), dHd);
    float dA = 1.;
    vec2 P0 = vec2(0.03, 0.38), P1 = uSp < .5 ? vec2(0.10, 0.72) : vec2(0.09, 0.62), P2 = uSp < .5 ? vec2(0.26, 1.00) : vec2(0.20, 0.82);
    vec2 pa = P0;
    for (int i=1;i<=8;i++){ float t = float(i)/8.; vec2 pb = (1.-t)*(1.-t)*P0 + 2.*(1.-t)*t*P1 + t*t*P2; dA = min(dA, sdSeg(ap, pa, pb) - 0.0070 - 0.0060*smoothstep(0.80,1.0,t)); pa = pb; }
    float dd = min(dB, dA); float cov = clamp(0.5 - dd/(1.5*pxu), 0., 1.);
    if (cov > 0.){
      float hgt = sqrt(max(0., 1. - pow(clamp(ap.x/(dTh < dAb ? 0.075 : 0.045), 0., 1.), 2.)));
      vec3 nb = normalize(M*normalize(vec3(sign(p.x)*(1.-hgt)*1.6, 0., max(hgt, 0.15)))); nb = normalize(vec3(Rz*nb.xy, nb.z));
      vec2 cell = floor(p*260.); float fur = 0.5 + 0.9*h21(cell);
      vec3 pig = uSp < .5 ? vec3(0.011,0.008,0.006) : (dTh < dAb ? vec3(0.030,0.016,0.008) : vec3(0.014,0.008,0.006));
      vec3 bc = shPig(pig*fur, nb, 0.06, 1.) + shPig(vec3(0.02), nb, 0.1, 1.)*0.12*step(0.93, h21(cell+5.));
      if (dA < dB) bc = vec3(0.006,0.006,0.005) + vec3(0.025)*exp(-pow(max(dA+0.002,0.)/0.004,2.));
      col = mix(col, bc, cov); coc = mix(coc, 1.2, cov);
    }
  }
  oC = vec4(col, coc);
}`;

  const FS_DOWN = `#version 300 es
precision highp float; uniform sampler2D uS; uniform vec2 uRes; out vec4 oC;
void main(){ vec2 uv = gl_FragCoord.xy/uRes; vec2 px = 1.0/uRes; // source texel = half of the pixel: 4 bilinear taps, 2x2 box of 4x4
  vec4 a = texture(uS, uv + px*vec2(-.5,-.5)) + texture(uS, uv + px*vec2(.5,-.5)) + texture(uS, uv + px*vec2(-.5,.5)) + texture(uS, uv + px*vec2(.5,.5));
  oC = a*0.25; }`;

  const FS_B = `#version 300 es
precision highp float; uniform sampler2D T0, T1, T2, T3; uniform vec2 uRes; out vec4 oC;
vec4 smp(float l, vec2 uv){ float f = fract(l); int i = int(floor(l));
  vec4 a = i==0 ? texture(T0,uv) : (i==1 ? texture(T1,uv) : texture(T2,uv));
  vec4 b = i==0 ? texture(T1,uv) : (i==1 ? texture(T2,uv) : texture(T3,uv));
  return mix(a,b,f); }
void main(){
  vec2 uv = gl_FragCoord.xy/uRes; vec4 c = texture(T0, uv); float R = c.a;
  if (R < 0.7){ oC = c; return; }
  const int N = 56; vec3 acc = vec3(0.); float ws = 0.;
  float sp = R*sqrt(3.14159265/float(N)); float lod = clamp(log2(max(sp*0.9, 1.)), 0., 2.98);
  vec2 cen = (uv-0.5)*vec2(uRes.x/uRes.y, 1.); float vig = clamp(length(cen)*0.62, 0., 0.5);
  vec2 rad = normalize(cen + 1e-5);
  for (int i=0;i<N;i++){
    float r = sqrt((float(i)+.5)/float(N)); float a = float(i)*2.39996323;
    vec2 d = vec2(cos(a), sin(a))*r;
    d -= rad*dot(d,rad)*vig;              // cat's-eye: discs squeeze toward the corners
    vec2 off = d*R; vec4 s = smp(lod, uv + off/uRes);
    float w = clamp(s.a - length(off) + 1.0, 0., 1.) * (0.82 + 0.5*r*r);
    acc += s.rgb*w; ws += w;
  }
  vec3 col = ws > 1e-3 ? acc/ws : c.rgb;
  oC = vec4(col, R);
}`;

  const FS_C = `#version 300 es
precision highp float; uniform sampler2D uS; uniform vec2 uRes; uniform float uExp, uT; out vec4 oC;
float h21(vec2 p){ vec3 p3 = fract(vec3(p.xyx)*.1031); p3 += dot(p3, p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
vec3 aces(vec3 x){ return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14), 0., 1.); }
void main(){
  vec2 uv = gl_FragCoord.xy/uRes; vec2 cen = (uv-0.5)*vec2(uRes.x/uRes.y, 1.);
  float ca = 0.0022;
  vec3 col = vec3(texture(uS, uv + cen*ca).r, texture(uS, uv).g, texture(uS, uv - cen*ca).b);
  col *= uExp;
  // soft halation: a little light spills from the brightest highlights
  col = aces(col);
  float v = length(cen*vec2(1.0,0.62));
  col *= 1. - 0.62*smoothstep(0.30, 0.95, v);
  col = pow(col, vec3(1./2.2));
  col += (h21(gl_FragCoord.xy + floor(uT*6.)*17.7) - 0.5)*(1.4/255.);
  oC = vec4(col, 1.);
}`;

  // ------------------------------------------------------------------ GL plumbing
  const cv = document.getElementById("gl"); cv.width = FW; cv.height = FH;
  const gl = cv.getContext("webgl2", { antialias: false, preserveDrawingBuffer: true, alpha: false });
  const err = (e) => { document.body.insertAdjacentHTML("beforeend", "<pre style='position:absolute;left:0;top:0;color:#f66;font:14px monospace;background:#000;z-index:9;white-space:pre-wrap;width:100%'>" + (e && e.stack || e) + "</pre>"); };
  if (!gl) { err("no webgl2"); throw new Error("no webgl2"); }
  const hasF = gl.getExtension("EXT_color_buffer_float"); gl.getExtension("OES_texture_float_linear"); gl.getExtension("EXT_color_buffer_half_float");
  try { const e = gl.getExtension("WEBGL_debug_renderer_info"); console.error("GLINFO " + (e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : "?") + " | " + gl.getParameter(gl.VERSION) + " colorFloat=" + !!hasF); } catch (e) {}
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { const m = gl.getShaderInfoLog(s); const lines = src.split("\n"); const bad = (m.match(/ERROR: \d+:(\d+)/) || [])[1]; throw new Error("shader: " + m + (bad ? "\n>> " + lines[bad - 1] : "")); } return s; };
  const prog = (fs) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("link: " + gl.getProgramInfoLog(p)); const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name.replace(/\[0\]$/, "")] = gl.getUniformLocation(p, a.name); } return { p, u }; };
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  const mkTex = (w, h) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h }; };
  let PA, PBF, PD, PB, PC, T0, T1, T2, T3, TB;
  try {
    PA = prog(FS_A); PBF = prog(FS_BF); PD = prog(FS_DOWN); PB = prog(FS_B); PC = prog(FS_C);
    T0 = mkTex(FW, FH); T1 = mkTex(FW >> 1, FH >> 1); T2 = mkTex(FW >> 2, FH >> 2); T3 = mkTex(FW >> 3, FH >> 3); TB = mkTex(FW, FH);
    const st = gl.checkFramebufferStatus(gl.FRAMEBUFFER); if (st !== gl.FRAMEBUFFER_COMPLETE) throw new Error("framebuffer incomplete " + st);
  } catch (e) { err(e); throw e; }
  const bindTarget = (T) => { gl.bindFramebuffer(gl.FRAMEBUFFER, T ? T.f : null); gl.viewport(0, 0, T ? T.w : FW, T ? T.h : FH); };
  const bindTex = (u, unit, T) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, T.t); gl.uniform1i(u, unit); };

  // ------------------------------------------------------------------ the shot plan, cut on the voice
  const TL = vfrey.timing, LS = TL.lines.map((l) => l.start), WORDS = TL.words;
  const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, "");
  const wordT = (line, re, nth = 0) => { const m = WORDS.filter((w) => w.line === line && re.test(norm(w.text))); return m[nth] ? m[nth].start : (LS[line] ?? 0); };
  const has = (line, re) => WORDS.some((w) => w.line === line && re.test(norm(w.text)));
  const nL = TL.lines.length;
  const S = (i) => (i < nL ? LS[i] : T);
  // plan and chips come from cfg.js (window.PS_CFG): { plan: [{ shot, t }], paint: { line, word }, chips: [...] }; t is 0, or { line, word?, off? }
  const CFG = window.PS_CFG;
  const at = (x) => { if (x === 0 || x === undefined) return 0; const base = x.word ? wordT(x.line, new RegExp(x.word), x.nth || 0) : S(x.line); return base + (x.off || 0); };
  const SHOTS = CFG.plan.map((e, i) => ({ id: e.shot, t0: at(e.t) }));
  SHOTS.forEach((e, i) => { e.t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : T + 1; });
  const PAINT_T = CFG.paint && has(CFG.paint.line, new RegExp(CFG.paint.word)) ? wordT(CFG.paint.line, new RegExp(CFG.paint.word)) : null;
  const shotAt = (t) => { let s = SHOTS[0]; for (const x of SHOTS) if (t >= x.t0) s = x; return s; };
  const Ldir = (az, el) => [Math.cos(el) * Math.cos(az), Math.cos(el) * Math.sin(az), Math.sin(el)];
  const D2R = Math.PI / 180;
  const Lrel = (az, el, dAz, dEl) => Ldir(az + Math.PI + dAz * D2R, el + dEl * D2R);
  const DROPS = [[4.15, 6.30, 0.26, 1], [3.30, 7.15, 0.11, 1], [-2.75, -9.3, 0.20, 1], [5.7, -1.2, 0.15, 1]];
  const E0 = [5.0, 6.0];

  // returns the camera, light and focus for time t
  function params(t) {
    const s = shotAt(t), u = clamp((t - s.t0) / Math.max(0.5, s.t1 - s.t0)), tt = t - s.t0;
    const p = { P: [0, 0], az: 0, el: 60 * D2R, W: 3, D: 100, fo: 0, K: 1500, L: Ldir(0, 1), E: 4, mode: 0, curve: 0.2, tilt: [0, 0], paint: 0, pd: [0.7, 0.7], drops: [0, 0, 0, 0], bg: 36, exp: 1.0, lam: 522, glint: 1, twink: 0.975, cmax: 60 };
    switch (s.id) {
      case "macroA": // hook: dewdrop sharp in the middle, the focal band creeps up the wing
        p.P = [4.0 + 0.07 * tt, 6.0 + 0.08 * tt]; p.az = -70 * D2R; p.el = 66 * D2R; p.lam = 505; p.W = 3.0 - 0.02 * tt; p.fo = lerp(0.0, 1.2, sio(u * 0.95)); p.K = 2800;
        p.L = Lrel(p.az, p.el, -26 + 46 * u, -7 + 12 * u); p.drops = [1, 1, 0, 0]; p.exp = 1.15; break;
      case "macroB": // low raking angle: scales overlap like roof tiles, focus runs tip to root
        p.P = [-3.0 + 0.03 * tt, -9.6]; p.az = 75 * D2R; p.el = 40 * D2R; p.lam = 625; p.W = 1.0 - 0.006 * tt; p.fo = lerp(1.3, -1.0, sio(u)); p.K = 2000; p.twink = 0.90;
        p.L = Lrel(p.az, p.el, 46 - 84 * u, 3 + 9 * Math.sin(u * 3.1)); p.drops = [0, 0, 0, 0]; p.E = 4.5; p.curve = 0.1; p.exp = 1.2; break;
      case "macroC": // ridges and light: the sheen sweeps over the scales
        p.P = [5.8, -1.0]; p.az = 15 * D2R; p.el = 62 * D2R; p.lam = 520; p.W = 2.0 - 0.015 * tt; p.fo = lerp(-0.5, 0.35, sio(u)); p.K = 1900;
        p.L = Lrel(p.az, p.el, -10 + 22 * u, -6 + 30 * sio(u)); p.drops = [0, 0, 0, 1]; p.curve = 0.5; p.exp = 1.15; break;
      case "wideM": // the whole Morpho, tilted in 3D: blue, then violet, then dark
        p.bf = { sp: 0, a: -0.10 - 1.15 * sio(clamp(u * 1.1)), b: 0.30 * Math.sin(u * 3.6 + 0.4), rho: 0.30, phi: 0.10 + 0.05 * Math.sin(tt * 2.1), wu: 2.25, c: [0.0, 0.22 + 0.03 * Math.sin(tt * 1.3)], lam: 500, e: 3.6 };
        p.L = [-0.30, 0.50, 0.80]; p.bg = 38; p.exp = 1.0; break;
      case "eyeE": // peacock eyespot comes into focus
        p.P = [E0[0] + 0.05, E0[1] - 0.06]; p.az = -60 * D2R; p.el = 66 * D2R; p.W = 3.9 - 0.03 * tt; p.D = 100; p.fo = lerp(1.9, 0.0, 1 - Math.pow(1 - clamp(u * 1.3), 2)); p.K = 2600; p.mode = 1; p.cmax = 70;
        p.L = Lrel(p.az, p.el, 34 - 62 * u, 2 + 10 * Math.sin(u * 3.1)); p.tilt = [0.06 * Math.sin(tt * 1.7), 0.05 * Math.sin(tt * 1.3 + 1)]; p.twink = 0.90; p.E = 4.0; p.curve = 0.3; break;
      case "eyeF1": // painted over
        p.P = [E0[0], E0[1] + 0.10]; p.az = -50 * D2R; p.el = 68 * D2R; p.W = 3.9 - 0.02 * tt; p.fo = lerp(0.1, -0.5, u); p.K = 2400; p.mode = 1; p.cmax = 60;
        p.L = Lrel(p.az, p.el, 30 - 52 * u, 3 + 10 * Math.sin(u * 3.1)); p.tilt = [0.07 * Math.sin(tt * 1.5), 0.05 * Math.sin(tt * 1.1 + 2)]; p.twink = 0.90; p.E = 4.4; p.paint = PAINT_T !== null ? sm(PAINT_T - 0.15, PAINT_T + 1.4, t) : 0; p.pd = [Math.cos(-0.6), Math.sin(-0.6)]; break;
      case "eyeF1b": // closer, the ink goes on
        p.P = [E0[0] - 0.06, E0[1] + 0.16]; p.az = -15 * D2R; p.el = 62 * D2R; p.W = 3.3 - 0.015 * tt; p.fo = lerp(0.3, -0.3, u); p.K = 2400; p.mode = 1; p.cmax = 60;
        p.L = Lrel(p.az, p.el, -4 + 30 * u, 4 + 6 * Math.sin(u * 3.1)); p.tilt = [0.06 * Math.sin(tt * 1.5), 0.05 * Math.sin(tt * 1.1 + 2)]; p.twink = 0.90; p.E = 4.4;
        p.paint = PAINT_T !== null ? sm(PAINT_T - 0.15, PAINT_T + 1.4, t) : 0; p.pd = [Math.cos(-0.6), Math.sin(-0.6)]; break;
      case "eyeF2": // intact again, a glint through the blue ring
        p.P = [E0[0] - 0.08, E0[1] + 0.16]; p.az = 40 * D2R; p.el = 62 * D2R; p.W = 3.8 - 0.015 * tt; p.fo = lerp(1.0, -0.3, sio(u)); p.K = 2400; p.mode = 1; p.cmax = 60;
        p.L = Lrel(p.az, p.el, 30 - 56 * u, -6 + 14 * sio(u)); p.tilt = [0.07 * Math.sin(tt * 1.6), 0.05 * Math.sin(tt * 1.2)]; p.twink = 0.90; p.E = 4.6; p.paint = 0; break;
      case "wideP": { // the whole peacock butterfly flashes its wings open: the real defence (Vallin et al. 2005)
        const op = sm(0.55, 0.95, tt) * (1 - 0.65 * sm(2.0, 2.25, tt) * (1 - sm(2.5, 2.8, tt)));
        p.bf = { sp: 1, a: -0.15 + 0.05 * Math.sin(tt * 1.7), b: 0.10 * Math.sin(tt * 1.4 + 0.7), rho: 0.0, phi: 1.15 * (1 - op), wu: 1.96, c: [0.0, 0.21], lam: 462, e: 3.4, flash: 0.75 + 0.5 * op };
        p.L = [-0.35 + 0.25 * Math.sin(tt * 1.1), 0.45, 0.80]; p.bg = 38; p.exp = 1.0; break; }
    }
    return p;
  }

  // ------------------------------------------------------------------ chips (numbers the voice says), over the picture, above the caption band
  const root = document.getElementById("root");
  const chip = document.getElementById("chip");
  function dots(n, k, cols) { let h = ""; for (let i = 0; i < n; i++) h += '<i class="' + (i < k ? "on" : "") + '"></i>' + ((i + 1) % cols === 0 && i + 1 < n ? "<br>" : ""); return h; }
  const CHIPS = (CFG.chips || []).map((c) => ({ a: at(c.a), b: at(c.b), n1: c.n1, lab: c.lab, n2: c.n2, sub: c.sub, html: dots(c.dots[0], c.dots[1], c.dots[2]) }));
  CHIPS.forEach((c, i) => { c.el = document.createElement("div"); c.el.className = "chip"; c.el.innerHTML = '<div class="sub">' + c.sub + '</div><div class="num"><b>' + c.n1 + '</b><span class="lab">' + c.lab + '</span><span class="lab">of</span><b>' + c.n2 + '</b></div><div class="dots">' + c.html + "</div>"; c.el.style.opacity = 0; root.appendChild(c.el); });

  // ------------------------------------------------------------------ draw
  function draw(t) {
    const p = params(t);
    gl.bindVertexArray(vao); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    // pass A
    if (p.bf) {
      const B = p.bf; gl.useProgram(PBF.p); bindTarget(T0); const w = PBF.u;
      gl.uniform2f(w.uRes, FW, FH); gl.uniform1f(w.uT, t); gl.uniform1f(w.uWu, B.wu); gl.uniform2f(w.uC, B.c[0], B.c[1]); gl.uniform1f(w.uSp, B.sp);
      gl.uniform1f(w.uA, B.a); gl.uniform1f(w.uB, B.b); gl.uniform1f(w.uRho, B.rho); gl.uniform1f(w.uPhi, B.phi); gl.uniform1f(w.uE, B.e); gl.uniform1f(w.uGlint, 1); gl.uniform1f(w.uTwink, 0.93);
      gl.uniform1f(w.uBgCoc, p.bg); gl.uniform1f(w.uLam, B.lam); gl.uniform1f(w.uEyeFlash, B.flash === undefined ? 1 : B.flash); gl.uniform3f(w.uL, p.L[0], p.L[1], p.L[2]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    } else {
      gl.useProgram(PA.p); bindTarget(T0); const u = PA.u;
      gl.uniform2f(u.uRes, FW, FH); gl.uniform1f(u.uT, t); gl.uniform2f(u.uP, p.P[0], p.P[1]); gl.uniform1f(u.uAz, p.az); gl.uniform1f(u.uEl, p.el); gl.uniform1f(u.uD, p.D); gl.uniform1f(u.uW, p.W);
      gl.uniform1f(u.uZf, p.D + p.fo); gl.uniform1f(u.uK, p.K); gl.uniform1f(u.uCmax, p.cmax); gl.uniform3f(u.uL, p.L[0], p.L[1], p.L[2]); gl.uniform1f(u.uE, p.E);
      gl.uniform1i(u.uMode, p.mode); gl.uniform1f(u.uCurve, p.curve); gl.uniform2f(u.uTilt, p.tilt[0], p.tilt[1]); gl.uniform1f(u.uPaint, p.paint); gl.uniform3f(u.uPaintDir, p.pd[0], p.pd[1], 0);
      const dr = new Float32Array(16); DROPS.forEach((d, i) => { dr[i * 4] = d[0]; dr[i * 4 + 1] = d[1]; dr[i * 4 + 2] = d[2]; dr[i * 4 + 3] = p.drops[i] ? 1 : 0; });
      gl.uniform4fv(u.uDrop, dr); gl.uniform1f(u.uBgCoc, p.bg); gl.uniform1f(u.uLam, p.lam); gl.uniform1f(u.uGlint, p.glint); gl.uniform1f(u.uTwink, p.twink);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    // pyramid
    gl.useProgram(PD.p);
    [[T0, T1], [T1, T2], [T2, T3]].forEach(([a, b]) => { bindTarget(b); gl.uniform2f(PD.u.uRes, b.w, b.h); bindTex(PD.u.uS, 0, a); gl.drawArrays(gl.TRIANGLES, 0, 3); });
    // gather
    gl.useProgram(PB.p); bindTarget(TB); gl.uniform2f(PB.u.uRes, FW, FH); bindTex(PB.u.T0, 0, T0); bindTex(PB.u.T1, 1, T1); bindTex(PB.u.T2, 2, T2); bindTex(PB.u.T3, 3, T3); gl.drawArrays(gl.TRIANGLES, 0, 3);
    // composite
    gl.useProgram(PC.p); bindTarget(null); gl.uniform2f(PC.u.uRes, FW, FH); gl.uniform1f(PC.u.uExp, p.exp); gl.uniform1f(PC.u.uT, t); bindTex(PC.u.uS, 0, TB); gl.drawArrays(gl.TRIANGLES, 0, 3);
    // chips
    CHIPS.forEach((c) => { const o = sm(c.a, c.a + 0.3, t) * (1 - sm(c.b, c.b + 0.3, t)); c.el.style.opacity = o.toFixed(3); c.el.style.transform = "translateX(-50%) translateY(" + ((1 - o) * -16).toFixed(1) + "px)"; });
  }
  const safe = (t) => { try { draw(t); } catch (e) { err(e); throw e; } };
  vfrey.onFrame(safe); safe(0);
})();
