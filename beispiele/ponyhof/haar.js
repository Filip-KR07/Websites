/* Ponyhof: Haare in Echtzeit. Jede Strähne ist eine Kette aus Punkten, die der Prozessor schwingen lässt. Die einzelnen Haare darauf zeichnet die Grafikkarte. */
window.Haar = (() => {
  'use strict';
  const wert = v => typeof v === 'function' ? v() : v, N = 14, Q = 28, klemme = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const VS = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform sampler2D D; uniform vec2 px; uniform int basis,S; uniform float dicke,abst; out vec4 a; out vec3 T; out vec3 w; flat out int zeile;
vec2 k(int r,int i){ return texelFetch(D,ivec2(i,r),0).xy; }
float h(float x){ return fract(sin(x*127.1)*43758.5453); }
void main(){
  int r=basis+gl_InstanceID/S; zeile=r; float n=float(gl_InstanceID%S); vec4 m=texelFetch(D,ivec2(${N + 1},r),0), z=texelFetch(D,ivec2(${N + 2},r),0);
  float r1=h(m.z+n*1.37),r2=h(m.z*1.7+n*2.11+3.),r3=h(m.z*2.3+n*.73+7.),r4=h(m.z*.9+n*3.31+11.);
  int q=gl_VertexID/4, e=gl_VertexID%4; float t=(float(q)+float(e>>1))/${Q}.*(1.-mix(.24*r4*r4,.010*r4,z.x)), seite=float(e&1)*2.-1.;
  float u=t*${N}.; int i=min(int(u),${N - 1}); float f=u-float(i); vec2 p1=k(r,i),p2=k(r,i+1),p0=i>0?k(r,i-1):2.*p1-p2,p3=i<${N - 1}?k(r,i+2):2.*p2-p1;
  vec2 p=.5*(2.*p1+(p2-p0)*f+(2.*p0-5.*p1+4.*p2-p3)*f*f+(3.*p1-p0-3.*p2+p3)*f*f*f), g=.5*((p2-p0)+2.*(2.*p0-5.*p1+4.*p2-p3)*f+3.*(3.*p1-p0-3.*p2+p3)*f*f); g=normalize(g+vec2(0.,1e-4));
  float s=m.y+t*m.x, breit=abst*mix(1.0,2.15,smoothstep(0.,210.,s))*mix(1.,mix(.34,1.,z.x),smoothstep(.62,1.,t)); vec2 q2=vec2(-g.y,g.x);
  float gauss=(r1+r2+h(n*5.1+m.z)-1.5)*1.15*mix(1.,min(1.,m.x/70.),z.x), ph=m.z*6.283, wl=z.w, am=z.z*smoothstep(0.,260.,s);
  float v=gauss*breit+am*(sin(s/wl+ph)+.35*sin(s/wl*2.3+ph*1.7+r1*1.6))+sin(s/(31.+r3*60.)+r2*40.)*(.5+1.9*r3*r3)*smoothstep(0.,120.,s);
  float ab=am*cos(s/wl+ph)/wl; p+=q2*v; g=normalize(g+q2*ab); q2=vec2(-g.y,g.x);
  float d=dicke*(.70+.55*r3)*mix(1.-.75*smoothstep(.72,1.,t),1.,z.x)*z.y; p+=q2*seite*d*.5;
  a=vec4(s,r3,m.w,t); T=vec3(g.x,-g.y,(r4-.5)*.55+ab*.9); w=vec3(p,r2); gl_Position=vec4(p.x/px.x*2.-1.,1.-p.y/px.y*2.,0.,1.); if(z.y<.01) gl_Position=vec4(2.,2.,0.,1.);
}`;
  const FS = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; in vec4 a; in vec3 T; in vec3 w; flat in int zeile; out vec4 o; uniform sampler2D D; uniform vec2 px,licht; uniform vec3 A[3],B[3]; uniform float front;
vec3 ton(vec3 f[3],float x){ return x<.5?mix(f[0],f[1],x*2.):mix(f[1],f[2],x*2.-1.); }
void main(){
  float welle=.5+.5*sin(w.x*.013+a.x*.0035)*sin(w.x*.0051+1.3), strom=clamp(.16+.34*a.y*a.y+.22*a.z+.24*welle+.10*sin(a.x*.012+w.z*9.)+.16*smoothstep(260.,820.,a.x),0.,1.);
  float neu=smoothstep(front-90.,front,w.y+w.z*70.); vec4 e0=texelFetch(D,ivec2(${N + 3},zeile),0); vec3 f; if(e0.w>.5){ vec3 E[3]; E[0]=e0.rgb; E[1]=texelFetch(D,ivec2(${N + 4},zeile),0).rgb; E[2]=texelFetch(D,ivec2(${N + 5},zeile),0).rgb; f=ton(E,strom); } else f=mix(ton(B,strom),ton(A,strom),neu);
  vec3 t=normalize(T), v=vec3(0.,0.,1.), l=normalize(vec3((licht.x-w.x)*.42,w.y-licht.y,430.)), hh=normalize(l+v); l.y=-l.y; hh.y=-hh.y;
  float tl=dot(t,l), dif=1.-tl*tl; float riss=(a.y-.5)*.13+(a.z-.5)*.10+(welle-.5)*.16; vec3 t1=normalize(t+vec3(0.,.02+riss,0.)+vec3(0.,0.,.03)), t2=normalize(t+vec3(0.,-.15+riss*1.3,0.));
  float d1=dot(t1,hh), d2=dot(t2,hh), s1=exp(-d1*d1*210.), s2=exp(-d2*d2*38.);
  float tief=mix(.24,1.,smoothstep(-.05,.85,a.z)), wurzel=mix(.34,1.,smoothstep(0.,150.,a.x)), hell=.72+.5*welle;
  vec3 c=f*(.16+.62*dif)*tief*wurzel*hell; c+=f*s2*.75*tief*hell; c+=mix(f*1.3,vec3(1.,.95,.9),.50)*s1*.85*tief*(.25+.75*a.y)*hell;
  c=c/(1.+max(max(c.r,c.g),c.b)*.15); o=vec4(pow(c,vec3(1./2.2)),1.);
}`;
  const KEINE = new Array(12).fill(0);
  const linear = h => [1, 3, 5].map(i => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2));

  return function (c, opt) {
    const gl = c.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' }); if (!gl) return null;
    const p = gl.createProgram(); for (const [art, q] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const s = gl.createShader(art); gl.shaderSource(s, q); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); } gl.linkProgram(p); gl.useProgram(p);
    const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n.replace('[0]', '')] = gl.getUniformLocation(p, n); }
    const idx = new Uint16Array(Q * 6); for (let q = 0; q < Q; q++) idx.set([0, 1, 2, 1, 3, 2].map(k => q * 4 + k), q * 6); gl.bindVertexArray(gl.createVertexArray()); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
    const tex = gl.createTexture(), BREIT = N + 6; let haare = opt.haare, langsam = 0, bilder = 0, W = 0, H = 0, dpr = 1, ketten = [], daten, reihen = 0; const fallend = [], POOL = 260;
    let A = opt.farbe.map(linear), B = A, front = 1e4, licht = { x: 0, y: 0, zx: 0, zy: 0 }, zeit = 0, laeuft = false, sicht = true, letzte = 0, ruheSeit = 0; const zeiger = { x: -999, y: -999, vx: 0, vy: 0, an: false };

    /* Kette: Punkte jetzt und einen Schritt vorher, Länge, Anfang (für abgeschnittene Stücke), Zufallszahl, Tiefe */
    const kette = (x, y, L, tiefe, saat, extra = {}) => { const k = { x0: x, y0: y, L, ziel: L, voll: extra.voll ?? L, s0: 0, saat, tiefe, stumpf: extra.stumpf ?? 0, an: 1, name: extra.name, farbe: extra.farbe ? [...linear(extra.farbe[0]), 1, ...linear(extra.farbe[1]), 1, ...linear(extra.farbe[2]), 1] : null, welle: extra.welle ?? 3, wl: extra.wl ?? 70, P: new Float32Array((N + 1) * 2), V: new Float32Array((N + 1) * 2) }; for (let i = 0; i <= N; i++) { k.P[i * 2] = x; k.P[i * 2 + 1] = y + L * i / N; } k.V.set(k.P); return k; };
    function richte() {
      W = c.clientWidth; H = c.clientHeight; dpr = Math.min(devicePixelRatio || 1, 2); c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); gl.viewport(0, 0, c.width, c.height);
      ketten = opt.ketten(W, H).map(k => kette(k.x, k.y, k.L, k.tiefe, k.saat ?? Math.random() * 97, k)).sort((a, b) => a.tiefe - b.tiefe); fallend.length = 0; reihen = ketten.length + POOL; daten = new Float32Array(BREIT * reihen * 4);
      gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, BREIT, reihen, 0, gl.RGBA, gl.FLOAT, null); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
      gl.uniform2f(u.px, W, H); gl.uniform1i(u.S, haare); gl.uniform1f(u.dicke, Math.max(opt.dicke, 1.25 / dpr) * Math.sqrt(opt.haare / haare)); gl.uniform1f(u.abst, wert(opt.abstand)); weck();
    }
    const punkt = (k, t) => { const v = klemme(t) * N, i = Math.min(N - 1, v | 0), f = v - i; return [k.P[i * 2] + (k.P[i * 2 + 2] - k.P[i * 2]) * f, k.P[i * 2 + 1] + (k.P[i * 2 + 3] - k.P[i * 2 + 1]) * f, k.V[i * 2] + (k.V[i * 2 + 2] - k.V[i * 2]) * f, k.V[i * 2 + 1] + (k.V[i * 2 + 3] - k.V[i * 2 + 1]) * f]; };
    const teile = (k, von, bis) => { const P = new Float32Array((N + 1) * 2), V = new Float32Array((N + 1) * 2); for (let i = 0; i <= N; i++) { const q = punkt(k, von + (bis - von) * i / N); P[i * 2] = q[0]; P[i * 2 + 1] = q[1]; V[i * 2] = q[2]; V[i * 2 + 1] = q[3]; } return { P, V }; };

    /* Schnitt entlang einer Strecke: jede Kette, die sie kreuzt, wird dort getrennt */
    function schneide(x1, y1, x2, y2) {
      let n = 0, ab = 0; if (x1 > x2) [x1, y1, x2, y2] = [x2, y2, x1, y1]; const rand = wert(opt.abstand) * .7;
      for (const k of ketten) { let c = -1; for (let i = 0; i < N; i++) { const ax = k.P[i * 2], ay = k.P[i * 2 + 1], bx = k.P[i * 2 + 2], by = k.P[i * 2 + 3], mx = (ax + bx) / 2; if (mx < x1 - rand || mx > x2 + rand) continue; const f = klemme((mx - x1) / (x2 - x1 || 1)), y = y1 + (y2 - y1) * f; if (ay <= y && by >= y) { c = (i + (y - ay) / (by - ay || 1)) / N; break; } }
        if (c <= .012 || c > .992) continue; n++; const rest = teile(k, c, 1), L = k.L; ab += L * (1 - c); if (fallend.length < POOL && !opt.ruhig && L * (1 - c) > 9) { const s = (Math.random() - .5) * 2.4; for (let i = 0; i <= N; i++) { rest.V[i * 2] -= s * (1 - i / N) * .7 + (Math.random() - .5) * .2; rest.V[i * 2 + 1] -= .6; } let echt = 0; for (let i = 0; i < N; i++) echt += Math.hypot(rest.P[i * 2 + 2] - rest.P[i * 2], rest.P[i * 2 + 3] - rest.P[i * 2 + 1]); fallend.push({ ...k, P: rest.P, V: rest.V, L: echt, ziel: echt, s0: k.s0 + L * c, frei: true, alter: 0 }); }
        const oben = teile(k, 0, c); k.P = oben.P; k.V = oben.V; k.L = k.ziel = L * c; k.stumpf = 1; }
      if (n) weck(); return ab;
    }
    function rechne(dt) {
      const f = dt * dt, luft = Math.pow(.978, dt * 60); zeit += dt; const wind = opt.ruhig ? 0 : 46 + 34 * Math.sin(zeit * .31);
      for (const liste of [ketten, fallend]) for (const k of liste) {
        const P = k.P, V = k.V; if (k.L !== k.ziel) { const d = (k.voll * .85 + 60) * dt; k.L = k.ziel > k.L ? Math.min(k.ziel, k.L + d) : k.ziel; }
        const l = k.L / N, lf = k.frei ? Math.pow(.962, dt * 60) : luft; if (k.frei) k.alter += dt;
        for (let i = k.frei ? 0 : 1; i <= N; i++) { const a = i * 2, x = P[a], y = P[a + 1]; let vx = (x - V[a]) * lf, vy = (y - V[a + 1]) * lf;
          vx += wind * f * Math.sin(zeit * 1.25 + x * .0062 + y * .004) * (k.frei ? 2.6 : i / N); if (k.frei) vx += Math.sin(k.alter * 3.1 + k.saat + i * .22) * 300 * f;
          if (zeiger.an) { const dx = x - zeiger.x, dy = y - zeiger.y, w = Math.exp(-(dx * dx + dy * dy) / (opt.kamm * opt.kamm)); if (w > .02) { vx += klemme(zeiger.vx * dt, -26, 26) * w * .34; vy += klemme(zeiger.vy * dt, -20, 20) * w * .14; } }
          V[a] = x; V[a + 1] = y; P[a] = x + klemme(vx, -40, 40); P[a + 1] = y + klemme(vy, -46, 46) + 2100 * f; }
        for (let d = 0; d < 7; d++) { if (!k.frei) { P[0] = k.x0; P[1] = k.y0; } for (let i = 0; i < N; i++) { const a = i * 2, dx = P[a + 2] - P[a], dy = P[a + 3] - P[a + 1], e = Math.sqrt(dx * dx + dy * dy) || 1e-4, z = (e - l) / e, h1 = k.frei ? .5 : i ? .42 : 0, h2 = k.frei ? .5 : i ? .58 : 1; P[a] += dx * z * h1; P[a + 1] += dy * z * h1; P[a + 2] -= dx * z * h2; P[a + 3] -= dy * z * h2; } }
      }
      for (let i = fallend.length - 1; i >= 0; i--) { let oben = 1e9; for (let j = 0; j <= N; j++) oben = Math.min(oben, fallend[i].P[j * 2 + 1]); if (oben > H + 30 || fallend[i].alter > 6) fallend.splice(i, 1); }
    }
    function zeichne() {
      let r = 0; const lege = k => { const o = r * BREIT * 4; for (let i = 0; i <= N; i++) { daten[o + i * 4] = k.P[i * 2]; daten[o + i * 4 + 1] = k.P[i * 2 + 1]; } daten.set([k.L, k.s0, k.saat, k.tiefe, k.stumpf, k.an, k.welle, k.wl, ...(k.farbe ?? KEINE)], o + (N + 1) * 4); r++; }; ketten.forEach(lege); fallend.forEach(lege);
      gl.bindTexture(gl.TEXTURE_2D, tex); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, BREIT, r, gl.RGBA, gl.FLOAT, daten, 0); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(u.licht, licht.x, licht.y); gl.uniform3fv(u.A, A.flat()); gl.uniform3fv(u.B, B.flat()); gl.uniform1f(u.front, front); gl.uniform1i(u.basis, 0); gl.drawElementsInstanced(gl.TRIANGLES, Q * 6, gl.UNSIGNED_SHORT, 0, r * haare);
    }
    function schritt(t) {
      if (++bilder > 12 && haare > opt.haare * .45) { langsam = t - letzte > 24 ? langsam + 1 : Math.max(0, langsam - .5); if (langsam > 26) { haare = Math.round(haare * .7); langsam = 0; gl.uniform1i(u.S, haare); gl.uniform1f(u.dicke, Math.max(opt.dicke, 1.25 / dpr) * Math.sqrt(opt.haare / haare)); } }
      const dt = klemme((t - letzte) / 1000, .001, .034); letzte = t; for (let i = 0, n = dt > .02 ? 2 : 1; i < n; i++) rechne(dt / n); licht.x += (licht.zx - licht.x) * .06; licht.y += (licht.zy - licht.y) * .06; zeiger.vx *= .82; zeiger.vy *= .82;
      if (front < H + 200) { front += dt * (H * 1.05 + 260); if (front >= H + 200) { A = B; front = 1e4; } } zeichne(); opt.nach?.(dt); if (sicht && !opt.ruhig || sicht && t < ruheSeit) requestAnimationFrame(schritt); else laeuft = false;
    }
    const weck = () => { ruheSeit = performance.now() + 3200; if (!laeuft && sicht) { laeuft = true; letzte = performance.now(); requestAnimationFrame(schritt); } };
    new IntersectionObserver(([e]) => { sicht = e.isIntersecting; if (sicht) weck(); }).observe(c);
    richte(); licht.x = licht.zx = W * .42; licht.y = licht.zy = opt.licht ?? H * .3;
    return {
      schneide, weck, richte, get ketten() { return ketten; }, get fallend() { return fallend.length; },
      kaemme(x, y, kraft = 1) { if (zeiger.an) { zeiger.vx = zeiger.vx * .4 + (x - zeiger.x) * 36 * kraft; zeiger.vy = zeiger.vy * .4 + (y - zeiger.y) * 36 * kraft; } zeiger.x = x; zeiger.y = y; zeiger.an = true; licht.zx = x; licht.zy = klemme(y, 0, H * .8) * .6 + H * .10; weck(); }, lasse() { zeiger.an = false; },
      faerbe(f) { A = front < 1e4 ? B : A; B = f.map(linear); front = opt.ruhig ? H + 150 : -60; weck(); }, setze(l) { for (const k of ketten) { const v = l(k) / k.L; k.L = k.ziel = l(k); for (let i = 0; i <= N; i++) { k.P[i * 2 + 1] = k.y0 + (k.P[i * 2 + 1] - k.y0) * v; k.V[i * 2] = k.P[i * 2]; k.V[i * 2 + 1] = k.P[i * 2 + 1]; } } weck(); }, wachse(l) { for (const k of ketten) { k.ziel = l ? l(k) : k.voll; if (k.ziel >= k.voll * .98) k.stumpf = 0; } weck(); },
      laenge() { return ketten.reduce((a, k) => a + k.L, 0) / ketten.length; }
    };
  };
})();
