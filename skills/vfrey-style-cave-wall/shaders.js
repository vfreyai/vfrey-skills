// GLSL for the cave wall: a baked height pass (rock relief) and the per-frame torch shader.
(function (G) {
  const NOISE = `
uvec2 ihash(uvec2 v){ v = v*1664525u + 1013904223u; v.x += v.y*1664525u; v.y += v.x*1664525u; v ^= v>>16u; v.x += v.y*1664525u; v.y += v.x*1664525u; v ^= v>>16u; return v; }
vec2 hash2(vec2 c){ uvec2 h = ihash(uvec2(ivec2(c) + ivec2(40000))); return vec2(h)/4294967295.0*2.0-1.0; }
float hash1(vec2 c){ uvec2 h = ihash(uvec2(ivec2(c) + ivec2(40000))); return float(h.x)/4294967295.0; }
float gnoise(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*f*(f*(f*6.0-15.0)+10.0);
  return mix(mix(dot(hash2(i),f), dot(hash2(i+vec2(1,0)),f-vec2(1,0)),u.x), mix(dot(hash2(i+vec2(0,1)),f-vec2(0,1)), dot(hash2(i+vec2(1,1)),f-vec2(1,1)),u.x),u.y); }
float fbm(vec2 p, int oct){ float a=0.5, s=0.0; mat2 m=mat2(1.6,1.2,-1.2,1.6); for(int i=0;i<8;i++){ if(i>=oct) break; s+=a*gnoise(p); p=m*p; a*=0.5; } return s; }
float ridged(vec2 p, int oct){ float a=0.5, s=0.0; mat2 m=mat2(1.6,1.2,-1.2,1.6); for(int i=0;i<8;i++){ if(i>=oct) break; float n=1.0-abs(gnoise(p))*1.9; s+=a*n*n; p=m*p; a*=0.5; } return s; }
// voronoi: x = F1, y = F2 (cell size 1)
vec2 voro(vec2 p){ vec2 i=floor(p), f=fract(p); float d1=8.0, d2=8.0; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=vec2(float(x),float(y)); vec2 o=0.5+0.45*hash2(i+g); float d=length(g+o-f); if(d<d1){ d2=d1; d1=d; } else if(d<d2){ d2=d; } } return vec2(d1,d2); }
`;
  const VERT = `#version 300 es
in vec2 aPos; out vec2 vUv; void main(){ vUv = aPos*0.5+0.5; gl_Position = vec4(aPos,0.0,1.0); }`;

  // ---------- bake: R height (px), G crack/crevice, B clay film, A wet / calcite ----------
  const BAKE = `#version 300 es
precision highp float; precision highp int;
in vec2 vUv; out vec4 o;
uniform vec2 uWorld; uniform vec2 uPend; uniform vec4 uPaw[6]; uniform vec2 uFlow;
${NOISE}
float paw(vec2 p, vec4 c){ // c = x, y, angle, scale ; a cave bear paw print, depth 0..1
  vec2 q=p-c.xy; float ca=cos(c.z), sa=sin(c.z); q=vec2(ca*q.x+sa*q.y, -sa*q.x+ca*q.y)/c.w;
  float pad = 1.0 - smoothstep(0.7, 1.0, length(q/vec2(46.0,38.0)));
  float t=0.0; for(int i=0;i<5;i++){ float a=(float(i)-2.0)*0.36; vec2 tc=vec2(sin(a)*66.0, -cos(a)*74.0+6.0); t=max(t, 1.0 - smoothstep(0.65,1.0,length((q-tc)/vec2(14.0,19.0)))); }
  return max(pad,t);
}
void main(){
  vec2 p = vUv * uWorld;
  float h = 0.0;
  h += 95.0 * (fbm(p/1250.0 + 3.1, 4)) ;
  float rg = ridged(p/360.0 + 9.7, 4); h += 46.0*(rg-0.45);
  // faults: thin irregular cracks along the zero lines of warped noise; width held constant by dividing by the gradient
  vec2 wp = p + 70.0*vec2(fbm(p/330.0+2.0,3), fbm(p/330.0+8.0,3));
  float crackMask = 0.0;
  { vec2 q = wp/520.0 + 3.3; float n = gnoise(q); vec2 g = vec2(gnoise(q+vec2(0.01,0.0))-gnoise(q-vec2(0.01,0.0)), gnoise(q+vec2(0.0,0.01))-gnoise(q-vec2(0.0,0.01)))/0.02; float dist = abs(n)/max(length(g),0.05)*520.0;
    crackMask = (1.0-smoothstep(1.5,6.0,dist)) * smoothstep(0.28,0.55,fbm(p/950.0+2.0,3)+0.5); }
  { vec2 q = wp/210.0 + 11.1; float n = gnoise(q); vec2 g = vec2(gnoise(q+vec2(0.01,0.0))-gnoise(q-vec2(0.01,0.0)), gnoise(q+vec2(0.0,0.01))-gnoise(q-vec2(0.0,0.01)))/0.02; float dist = abs(n)/max(length(g),0.05)*210.0;
    crackMask = max(crackMask, 0.8*(1.0-smoothstep(0.8,3.5,dist)) * smoothstep(0.5,0.72,fbm(p/420.0+41.0,3)+0.5)); }
  h -= 2.5*crackMask;
  // bedding ledges: wavering horizontal steps
  float sy = p.y/260.0 + 1.1*fbm(p/540.0+5.0,3); float st = fract(sy); h += 3.5*sin(6.2832*sy);
  h += 8.0*fbm(p/64.0+2.2,4);
  // ceiling roll-over and floor
  h += max(0.0, (170.0 - p.y))*0.55;
  float floorT = 1810.0 + 60.0*fbm(vec2(p.x/380.0, 1.7), 3);
  float fl = smoothstep(floorT-60.0, floorT+90.0, p.y);
  float floorH = (p.y-floorT)*0.42 + 20.0*fbm(p/150.0+4.4,4) + 5.0*fbm(p/40.0,3);
  h = mix(h, floorH + 20.0, fl);
  // paw prints pressed into the clay
  float pw=0.0; for(int i=0;i<6;i++){ pw=max(pw, paw(p,uPaw[i])); } h -= 15.0*pw*fl;
  // the rock pendant: a rounded tongue of rock bulging out of the wall (where the mammoth is)
  vec2 pd = (p-uPend)/vec2(330.0, 470.0); float pend = exp(-(pow(abs(pd.x),3.0)*1.7 + pd.y*pd.y*1.2 - 0.0)*1.0);
  h += 230.0*pend*(1.0-0.55*smoothstep(0.2,1.2,pd.y)) + 6.0*pend*fbm(p/20.0,3);
  // a calcite drapery: fluted flowstone with a rounded swell
  vec2 fq = (p-uFlow)/vec2(300.0, 900.0); float flow = exp(-(fq.x*fq.x*2.2 + pow(abs(fq.y),4.0)*0.4));
  float rib = 0.5+0.5*sin(p.x/24.0 + 5.0*fbm(vec2(p.x/110.0, p.y/700.0),3));
  h += flow*(60.0 + 7.0*rib);
  // clay film (brown, soft) and a wet sheen on the flowstone and floor
  float clay = smoothstep(0.52, 0.78, fbm(p/520.0+21.0,4)+0.5) ;
  clay = max(clay*0.8, fl*0.9);
  float wet = max(flow*0.95, fl*0.35) * (0.6+0.4*rib) + 0.18*smoothstep(0.55,0.8,fbm(p/230.0+55.0,3)+0.5);
  o = vec4(h, crackMask, clay, clamp(wet,0.0,1.0));
}`;

  // ---------- the frame shader ----------
  const FRAG = `#version 300 es
precision highp float; precision highp int;
in vec2 vUv; out vec4 outc;
uniform vec2 uRes, uCam, uWorld; uniform float uZoom, uT;
uniform sampler2D uH, uA0, uA1;
uniform vec3 uL; uniform vec3 uLcol; uniform float uFall, uCone, uConeR, uBump;
uniform vec4 uPanel[5]; uniform vec2 uPanelA[5]; uniform vec3 uGW[5];
uniform vec4 uFlame;      // x,y = flame base on screen, z = height px, w = alive 0..1
uniform vec4 uFlame2;     // x = sway px, y = flicker 0..1 (scale), z = gust, w = lamp glow
uniform float uAtlas;
${NOISE}
float baked(vec2 p){ return textureLod(uH, p/uWorld, 0.0).r; }
vec4 bakedAll(vec2 p){ return textureLod(uH, p/uWorld, 0.0); }
void art(vec2 p, out vec4 a0, out vec4 a1, out vec3 gw){
  a0=vec4(0.0); a1=vec4(0.0); gw=vec3(0.0);
  for(int i=0;i<5;i++){ vec4 r=uPanel[i]; vec2 q=p-r.xy; if(q.x>=0.0 && q.y>=0.0 && q.x<r.z && q.y<r.w){ vec2 uv=(uPanelA[i]+q)/uAtlas; a0=texture(uA0,uv); a1=texture(uA1,uv); gw=uGW[i]; } }
}
float fineH(vec2 p){ return 3.2*gnoise(p/23.0) + 1.7*gnoise(p/9.0) + 0.8*gnoise(p/3.6); }
float totalH(vec2 p){ vec4 a0,a1; vec3 gw; art(p,a0,a1,gw); return (baked(p) + fineH(p))*uBump - 11.0*a0.b; }
vec3 aces(vec3 x){ return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.0,1.0); }

float flameShape(vec2 q, float H, float t, out float core){ // q: x right, y up from the flame base
  core=0.0; float u=q.y/H; if(u<-0.12||u>1.08) return 0.0;
  float uc=clamp(u,0.0,1.0);
  float sway = uFlame2.x*uc*uc + 15.0*gnoise(vec2(t*5.3, uc*2.6))*uc + 8.0*gnoise(vec2(t*11.0+3.0, uc*5.0))*uc;
  float w = 46.0*(1.0-0.2*uFlame2.z)*pow(sin(3.14159*pow(uc,0.62)), 0.9)*(1.0-0.55*uc) + 3.0;
  float x = q.x - sway;
  float d = abs(x)/max(w,1.0);
  float a = (1.0-smoothstep(0.55,1.0,d)) * smoothstep(-0.12,0.05,u) * (1.0-smoothstep(0.82,1.08,u+0.1*gnoise(vec2(t*9.0,x*0.08))));
  core = (1.0-smoothstep(0.0,0.62,d)) * smoothstep(-0.05,0.18,u) * (1.0-smoothstep(0.1,0.6,u));
  return a;
}

void main(){
  vec2 frag = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 p = uCam + (frag - 0.5*uRes)/uZoom;
  vec4 bk = bakedAll(p);
  // shimmer of the firelight: art lines waver by a pixel or two
  vec2 wob = 1.3*vec2(gnoise(p/80.0+uT*1.7), gnoise(p/80.0+9.0-uT*1.4))*uFlame2.y;
  float e=1.5;
  float h0 = totalH(p);
  float hx1=totalH(p+vec2(e,0.0)), hx0=totalH(p-vec2(e,0.0)), hy1=totalH(p+vec2(0.0,e)), hy0=totalH(p-vec2(0.0,e));
  vec3 n = normalize(vec3(-(hx1-hx0)/(2.0*e), -(hy1-hy0)/(2.0*e), 1.0));
  // cavity / convexity from the baked height at two radii
  float c14 = bk.r - 0.25*(baked(p+vec2(14.0,0.0))+baked(p-vec2(14.0,0.0))+baked(p+vec2(0.0,14.0))+baked(p-vec2(0.0,14.0)));
  float c40 = bk.r - 0.25*(baked(p+vec2(40.0,0.0))+baked(p-vec2(40.0,0.0))+baked(p+vec2(0.0,40.0))+baked(p-vec2(0.0,40.0)));
  float ao = clamp(1.0 + 0.045*c14 + 0.012*c40, 0.25, 1.15);
  // albedo: pale limestone, brown clay film, dark crevices, scraped paler patches
  vec4 a0,a1; vec3 gw; art(p+wob, a0,a1,gw);
  float vary = 0.5+0.5*gnoise(p/170.0+3.0);
  vec3 lime = mix(vec3(0.56,0.47,0.36), vec3(0.70,0.60,0.46), vary);
  lime *= 0.9 + 0.2*gnoise(p/7.0);
  vec3 clay = vec3(0.40,0.26,0.16)*(0.85+0.3*gnoise(p/45.0));
  vec3 alb = mix(lime, clay, bk.b*0.78);
  alb = mix(alb, vec3(0.80,0.71,0.56)*(0.95+0.1*gnoise(p/11.0)), a0.a*0.75*(1.0-bk.b*0.4));
  alb *= 1.0 - 0.62*smoothstep(0.1,0.9,bk.g);
  // charcoal: dry strokes that skip the pits of the rock
  float cavity = smoothstep(-7.0, 3.0, c14);
  float cc = a0.r + dot(a1.rgb, gw);
  float grain = 0.95 + 0.4*gnoise(p/2.1) + 0.15*gnoise(p/0.9);
  float cd = clamp(cc * grain * mix(0.5,1.0,cavity), 0.0, 1.0);
  cd = smoothstep(0.06, 0.5, cd*1.4);
  alb = mix(alb, vec3(0.045,0.040,0.036), cd*0.95);
  // red ochre soaks into the stone: it takes the stone's colour variation
  float od = clamp(a0.g * (0.7+0.5*gnoise(p/2.6)) * mix(0.55,1.0,cavity), 0.0, 1.0);
  od = smoothstep(0.08,0.62,od*1.25);
  vec3 ochre = vec3(0.50,0.13,0.07) * (0.7+0.6*gnoise(p/9.0));
  alb = mix(alb, ochre*(0.55+0.7*alb.r*1.6), od*0.93);
  alb *= 1.0 - 0.25*smoothstep(0.0, 1.0, a0.b);  // engraved lines: older, darker rock inside
  // light
  vec3 P = vec3(p, h0);
  vec3 Lv = uL - P; float d = length(Lv); vec3 l = Lv/d;
  float ndl = dot(n,l);
  float diff = max(ndl,0.0);
  float att = 1.0/(1.0 + pow(d/uFall, 2.4));
  float lat = length(p-uL.xy);
  att *= mix(1.0, 1.0-smoothstep(uConeR*0.62, uConeR, lat), uCone);
  // height-march shadow: do the ridges between this point and the light hide it?
  float lxy = length(Lv.xy); float reach = min(1.0, 430.0/max(lxy,1.0)); float occ=0.0;
  for(int i=1;i<=16;i++){ float s=float(i)/16.0*reach; float hz = h0 + Lv.z*s; float hq = baked(p+Lv.xy*s)*uBump; float dz = hq - hz; occ = max(occ, smoothstep(-2.0, 9.0, dz) * (1.0-0.5*s/reach)); }
  float shadow = 1.0 - 0.93*occ;
  vec3 col = alb * uLcol * diff * att * shadow * mix(0.62,1.0,ao) * 1.0;
  // faint skylight-less ambient bounce so the dark reads as dark rock, not as nothing
  col += alb * uLcol * 0.020 * att * 0.0;
  col += alb * vec3(0.020,0.017,0.015) * ao * uFlame.w * 0.5;
  // wet sheen and calcite glitter
  vec3 hv = normalize(l + vec3(0.0,0.0,1.0)); float sp = pow(max(dot(n,hv),0.0), 38.0);
  float glit = step(0.78, 0.5+0.5*gnoise(p/2.4 + n.xy*11.0));
  col += uLcol * sp * (0.05 + 0.75*bk.a) * (0.45+1.6*glit*bk.a) * att * shadow;
  // tone: filmic curve, warm shadows
  col *= 1.9;
  col = aces(col);
  col = pow(col, vec3(0.94,0.98,1.06));
  // flame glow on the lens
  float fa = uFlame.w;
  vec2 fb = vec2(uFlame.x, uFlame.y);
  float gd = length((frag - fb - vec2(0.0,-uFlame.z*0.4))/vec2(1.0,0.9));
  col += vec3(1.0,0.52,0.18) * 0.32 * exp(-gd*gd/(2.0*150.0*150.0)) * fa * (0.8+0.4*uFlame2.y);
  // the torch itself: a bound head, a hand-hewn shaft, the flame
  if(fa > 0.001){
    vec2 q = vec2(frag.x - fb.x, fb.y - frag.y);  // x right, y up from flame base
    // head: charred bundle below the flame base
    vec2 hq = (frag - (fb + vec2(0.0, 62.0)))/vec2(40.0, 84.0); float hd = length(hq);
    if(hd < 1.25){
      float em = smoothstep(0.35,0.8, 0.5+0.5*gnoise(frag/6.0 + vec2(0.0, uT*0.7))*1.6) * (1.0 - smoothstep(-0.9, 0.9, hq.y)*0.65);
      vec3 hc = mix(vec3(0.035,0.025,0.02), vec3(1.0,0.42,0.1)*1.5, em*0.85*uFlame2.y);
      hc += vec3(1.0,0.5,0.2)*0.4*(1.0-hd)*fa;
      col = mix(col, hc, (1.0-smoothstep(0.92,1.18,hd + 0.08*gnoise(frag/9.0))) );
    }
    // shaft: from the head toward the lower left, getting thicker as it comes toward us
    vec2 a = fb + vec2(0.0,140.0); vec2 dir = normalize(vec2(-0.30,1.0)); vec2 rel = frag - a; float al = dot(rel, dir); vec2 perp = vec2(-dir.y, dir.x); float pl = dot(rel, perp);
    if(al > 0.0){ float wd = 22.0 + al*0.055; float sd = abs(pl)/wd;
      if(sd < 1.0){ float rim = smoothstep(0.55,1.0,sd); vec3 wc = vec3(0.045,0.03,0.022)*(0.7+0.6*gnoise(vec2(al/9.0, pl/5.0))); wc += vec3(1.0,0.4,0.12)*0.30*fa*exp(-al/200.0)*smoothstep(-0.2,0.9,-pl/wd) * (0.7+0.5*uFlame2.y); col = mix(col, wc, 1.0-smoothstep(0.9,1.0,sd)); } }
    float core; float fm = flameShape(q, uFlame.z, uT, core);
    vec3 fc = mix(vec3(1.0,0.34,0.07), vec3(1.0,0.78,0.24), smoothstep(0.0,0.7,core+0.2*fm));
    fc = mix(fc, vec3(1.0,0.97,0.78), smoothstep(0.35,1.0,core));
    col = mix(col, fc*1.35, clamp(fm*fa,0.0,1.0)*0.96);
    col += vec3(1.0,0.45,0.1)*0.5*fm*fa*(1.0-core);
    // sparks
    for(int i=0;i<16;i++){
      float fi=float(i); float life = 1.2 + 1.2*hash1(vec2(fi,3.0)); float ph = fract(uT/life + hash1(vec2(fi,7.0))); float cyc = floor(uT/life + hash1(vec2(fi,7.0)));
      float jx = hash1(vec2(fi,cyc))*2.0-1.0, jy = hash1(vec2(fi+31.0,cyc));
      vec2 sp = fb + vec2(jx*36.0 + 26.0*sin(ph*6.0+fi)*ph + uFlame2.x*0.4*ph, -uFlame.z*0.55 - ph*(240.0+260.0*jy));
      float r = 2.3 + 2.0*hash1(vec2(fi,cyc+9.0)); float k = (1.0-ph)*(1.0-ph);
      col += vec3(1.0,0.62,0.18)*1.6*k*exp(-dot(frag-sp,frag-sp)/(r*r))*fa*step(0.3,hash1(vec2(fi,cyc+2.0)));
    }
  }
  // headlamp lens glow when the lamp is the light
  col += vec3(0.7,0.85,1.0)*0.0;
  // vignette, grain
  vec2 vq = (frag/uRes - 0.5); float vig = 1.0 - smoothstep(0.25, 0.95, length(vq*vec2(1.0,0.82)));
  col *= mix(0.55, 1.0, vig);
  float gr = hash1(frag + floor(uT*24.0)*vec2(17.0,31.0)) - 0.5;
  col += gr*0.035;
  outc = vec4(clamp(col,0.0,1.0),1.0);
}`;
  G.CaveShaders = { VERT, BAKE, FRAG };
})(window);
