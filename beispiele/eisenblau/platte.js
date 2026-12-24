/* Eisenblau: die Stahlplatte am Seitenanfang. Schweißraupe, Anlassfarben, Lichtbogen und Funken in WebGL2, ohne Bibliothek. */
(() => {
  'use strict';
  const feld = document.querySelector('[data-platte]'); if (!feld) return;
  const c = feld.querySelector('canvas'), brenner = feld.querySelector('[data-brenner]'), brennerAn = feld.querySelector('[data-brenner-an]'), urteil = document.querySelector('[data-urteil]');
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)'), klemme = (v, a, b) => Math.min(b, Math.max(a, v));
  const gl = c.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
  if (!gl || !(gl.getExtension('EXT_color_buffer_half_float') || gl.getExtension('EXT_color_buffer_float'))) { feld.classList.add('ohne-gl'); return; }

  /* ---------- Schrift aus einzelnen Strichen: Breite, Pfade. 100 Einheiten sind ein Großbuchstabe ---------- */
  const kleinesA = ['M13 47C17 37 27 32 38 32C54 32 62 40 62 56V100', 'M62 63H38C20 63 9 70 9 82C9 94 19 101 32 101C46 101 57 95 62 84'];
  const SCHRIFT = {
    D: [92, ['M10 100V0H35C68 0 84 20 84 50C84 80 68 100 35 100H10']], a: [74, kleinesA], 'ä': [74, [...kleinesA, 'M24 8', 'M49 8']],
    s: [66, ['M55 45C51 36 43 32 32 32C19 32 10 38 10 48.5C10 60 20 63.5 33 66C46 68.5 57 72 57 83.5C57 95 47 101 33 101C20 101 11 96 7 87']],
    h: [73, ['M10 -4V100', 'M10 60C13 42 25 32 39 32C55 32 62 42 62 58V100']], l: [36, ['M10 -4V82C10 95 16 101 29 100']],
    t: [51, ['M21 10V80C21 95 28 101 44 99', 'M4 33H44']], '.': [20, ['M10 97']], ' ': [30, []]
  };

  /* ---------- GL-Handwerk ---------- */
  const bau = (vs, fs) => {
    const p = gl.createProgram();
    for (const [art, q] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(art); gl.shaderSource(s, '#version 300 es\nprecision highp float;\n' + q); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); gl.attachShader(p, s);
    }
    gl.linkProgram(p); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u };
  };
  const textur = (w, h, innen, form, typ, daten, filter = gl.LINEAR, rand = gl.CLAMP_TO_EDGE) => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, innen, w, h, 0, form, typ, daten);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, rand); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, rand); return t;
  };
  const flaeche = (w, h) => {
    const t = textur(w, h, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, null), f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); return { t, f, w, h };
  };

  /* Ein Stempel ist ein Quadrat um einen Punkt der Naht, in Nahtrichtung gedreht */
  const STEMPEL_VS = `layout(location=0) in vec2 ecke; layout(location=1) in vec4 ort; layout(location=2) in vec4 mass; uniform vec2 px; uniform float weit; out vec2 e; flat out vec4 m;
    void main(){ m=mass; e=ecke*weit; vec2 q=ort.xy+(ort.zw*e.x+vec2(-ort.w,ort.z)*e.y)*mass.x; gl_Position=vec4(q/px*2.-1.,0.,1.); }`;
  /* Höhe der Raupe: gewölbt, und jede Schuppe liegt halb auf der davor. m = Radius, Schuppenbreite, Stärke, Art (0 Naht, 1 Punkt, 2 Loch) */
  const naht = bau(STEMPEL_VS, `in vec2 e; flat in vec4 m; out vec4 o;
    void main(){ float r=length(e); if(r>1.) discard; if(m.w>1.5){ o=vec4(0.,0.,0.,1.); return; }
      float quer=sqrt(max(0.,1.-e.y*e.y)), u=(e.x+quer)*m.x/m.y, vorn=max(e.x,0.);
      float h=pow(max(0.,1.-e.y*e.y-vorn*vorn),.46)*.52*m.x;
      if(m.w<.5 && u<1.){ float v=pow(max(u,0.),.72); h+=(mix(.5-.5*cos(6.28318*v),sin(3.14159*v),.55)-.55)*m.x*.105*quer; }
      if(m.w>.5) h=pow(max(0.,1.-r*r),.46)*.52*m.x*m.z;
      o=vec4(max(h,.02),min(u,1.),0.,0.); }`);
  /* Höchste Temperatur, die eine Stelle je hatte, in 1000 Grad. Daraus entstehen die Anlassfarben */
  const hitze = bau(STEMPEL_VS, `in vec2 e; flat in vec4 m; out vec4 o; void main(){ float r=length(e); o=vec4((.625*exp(-.435*r)+.9*smoothstep(1.35,.6,r))*m.z*smoothstep(4.7,3.6,r),0.,0.,1.); }`);
  const glut = bau(STEMPEL_VS, `in vec2 e; flat in vec4 m; out vec4 o; void main(){ o=vec4(m.z*smoothstep(1.5,.35,length(e)),0.,0.,1.); }`);

  const bild = bau('layout(location=0) in vec2 ecke; uniform vec2 px; out vec2 p; void main(){ p=vec2(ecke.x*.5+.5,.5-ecke.y*.5)*px; gl_Position=vec4(ecke,0.,1.); }', `
    uniform sampler2D N,H,G,S,F; uniform vec2 px; uniform vec4 bogen; uniform float dunkel,q; uniform vec2 maus; in vec2 p; out vec4 o;
    float hoehe(vec2 a){ return texture(N,a/px).r; }
    /* Werkstatt, die sich in der Raupe spiegelt: Oberlicht links, schmales Tor rechts, dunkler Boden */
    vec3 halle(vec3 r){
      vec3 c=mix(vec3(.030,.034,.042),vec3(.36,.41,.48),smoothstep(-.55,.95,r.y));
      c+=vec3(2.5,2.55,2.6)*smoothstep(.15,.0,max(abs(r.x+.34+maus.x*.18)-.20,abs(r.y-.52)-.12));
      c+=vec3(1.0,1.06,1.15)*smoothstep(.12,.0,abs(r.x-.66)-.05)*smoothstep(-.7,.1,r.y); return c; }
    void main(){
      vec2 uv=p/px; float e=1./q; vec4 n0=texture(N,uv); float h=n0.r;
      vec3 n=normalize(vec3(hoehe(p-vec2(e,0.))-hoehe(p+vec2(e,0.)),hoehe(p+vec2(0.,e))-hoehe(p-vec2(0.,e)),2.*e));
      float s1=texture(S,p/vec2(1024.,900.)).r, s2=texture(S,p/vec2(1730.,560.)+.37).g, str=s1*.62+s2*.38;
      /* gebürsteter Stahl: Licht zieht quer zum Strich lange Bahnen */
      float X=uv.x+(str-.5)*.055+maus.x*.09+(uv.y-.5)*.07;
      float bahn=.30+.52*exp(-pow((X-.27)/.19,2.))+.30*exp(-pow((X-.86)/.085,2.))+.13*exp(-pow((X-.61)/.05,2.));
      bahn*=mix(1.10,.72,uv.y)*(.62+.76*str); vec3 grund=vec3(.545,.580,.625);
      float T=texture(H,uv).r*(1.+.16*(str-.5)); vec3 anlass=texture(F,vec2(T/.7,.5)).rgb;
      vec3 stahl=grund*anlass, f=stahl*bahn;
      f*=1.-clamp((hoehe(p+vec2(-3.,-5.))-h)*.075,0.,.55);
      float m=smoothstep(.02,.9,h);
      vec3 r=vec3(2.*n.z*n.x,2.*n.z*n.y,2.*n.z*n.z-1.), raupenton=mix(vec3(.80,.83,.87),anlass,.25);
      vec3 raupe=halle(r)*raupenton*(.60+.40*smoothstep(0.,.32,n0.g))*(.90+.2*str); f=mix(f,raupe,m);
      f*=1.-.80*dunkel; f=mix(f,f*vec3(.72,.92,1.10),dunkel);
      /* Lichtbogen: beleuchtet Platte und Raupe von einem Punkt aus */
      vec2 d=bogen.xy-p; float d2=dot(d,d), w=sqrt(d2); vec3 l=normalize(vec3(d.x,-d.y,30.));
      float licht=bogen.z*(9000./(d2+2600.)); vec3 blau=vec3(.66,.84,1.08);
      f+=mix(stahl,raupenton*.8,m)*blau*licht*mix(.55+.45*l.z,max(dot(n,l),0.),m)*(.7+.6*str);
      f+=(1.-m)*blau*bogen.z*exp(-d.x*d.x/(260.+abs(d.y)*9.))*exp(-abs(d.y)/170.)*(.25+1.3*str*str)*anlass;
      f+=m*blau*licht*2.2*pow(max(dot(normalize(l+vec3(0.,0.,1.)),n),0.),40.);
      /* glühendes Metall */
      float g=texture(G,uv).r; vec3 heiss=vec3(2.1,.0,.0)*pow(g,.95)+vec3(1.6,.95,.02)*pow(g,1.9)+vec3(1.2,1.7,.75)*pow(g,4.6)+vec3(.9,1.6,2.4)*pow(g,10.); f+=heiss*mix(.10,1.,m)*mix(1.,.62+.75*n.z,m);
      f+=bogen.z*(blau*(exp(-w/38.)*1.0+exp(-w/210.)*.15)+vec3(5.)*exp(-d2/90.));
      if(n0.a>.02){ float loch=smoothstep(.2,.8,n0.a); f=mix(f,vec3(.006,.008,.011)+heiss*.35,loch); }
      f=1.-exp(-f*1.55); f=pow(f,vec3(1./2.2)); f+=(fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453)-.5)/255.; o=vec4(f,1.); }`);
  const funke = bau('layout(location=0) in vec4 a; uniform vec2 px; out vec2 v; void main(){ v=a.zw; gl_Position=vec4(a.x/px.x*2.-1.,1.-a.y/px.y*2.,0.,1.); }',
    `in vec2 v; out vec4 o; void main(){ float k=v.y*smoothstep(1.,.15,abs(v.x)); o=vec4(vec3(1.,.36+.55*v.y*v.y,.05+.75*pow(v.y,4.))*k*1.25,0.); }`);

  /* ---------- Texturen, die sich die Seite selbst zeichnet ---------- */
  function buerste() {
    const B = 1024, d = new Uint8Array(B * B * 4), kanal = k => {
      const f = new Float32Array(B * B); for (let y = 0; y < B; y++) { const g = (Math.random() - .5) * .5; for (let x = 0; x < B; x++) f[y * B + x] = g; }
      for (let i = 0; i < 17000; i++) { const y = Math.random() * B | 0, x = Math.random() * B | 0, l = 30 + Math.random() ** 2 * 560 | 0, a = (Math.random() - .5) * (Math.random() < .06 ? 1.9 : .62); for (let j = 0; j < l; j++) f[y * B + (x + j) % B] += a * Math.sin(Math.PI * j / l); }
      for (let i = 0; i < B * B; i++) d[i * 4 + k] = klemme(128 + f[i] * 58, 0, 255);
    }; kanal(0); kanal(1); const t = textur(B, B, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, d, gl.LINEAR_MIPMAP_LINEAR, gl.REPEAT); gl.generateMipmap(gl.TEXTURE_2D); return t;
  }
  /* Anlassfarben von Stahl, Grad Celsius und Farbe */
  const ANLASS = [[0, 255, 255, 255], [192, 255, 255, 255], [212, 255, 240, 196], [232, 250, 214, 132], [250, 216, 150, 84], [266, 170, 92, 104], [280, 122, 78, 172], [292, 66, 74, 196], [306, 58, 112, 226], [322, 122, 176, 236], [342, 186, 204, 214], [380, 196, 200, 204], [520, 176, 180, 186], [700, 150, 155, 162]];
  function farben() {
    const d = new Uint8Array(256 * 4); for (let i = 0; i < 256; i++) { const t = i / 255 * 700; let k = 1; while (k < ANLASS.length - 1 && ANLASS[k][0] < t) k++; const a = ANLASS[k - 1], b = ANLASS[k], u = klemme((t - a[0]) / (b[0] - a[0]), 0, 1); for (let j = 0; j < 3; j++) d[i * 4 + j] = a[j + 1] + (b[j + 1] - a[j + 1]) * u; d[i * 4 + 3] = 255; }
    return textur(256, 1, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, d);
  }
  const T_BUERSTE = buerste(), T_FARBEN = farben();

  const ecken = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ecken); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const vBild = gl.createVertexArray(); gl.bindVertexArray(vBild); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const vStempel = gl.createVertexArray(), bStempel = gl.createBuffer(); gl.bindVertexArray(vStempel); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, bStempel); for (const i of [1, 2]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, (i - 1) * 16); gl.vertexAttribDivisor(i, 1); }
  const vFunke = gl.createVertexArray(), bFunke = gl.createBuffer(); gl.bindVertexArray(vFunke); gl.bindBuffer(gl.ARRAY_BUFFER, bFunke); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);

  /* ---------- Zustand ---------- */
  let W = 0, H = 0, Q = 1, R = 12, fNaht, fHitze, fGlut, nahtBreite = 0;
  const stempel = []; let neu = 0; const funken = [];
  const bogen = { x: 0, y: 0, an: 0, soll: 0 }, licht = { x: 0, y: 0, zx: 0, zy: 0 }, br = { x: 0, y: 0, da: 0, soll: 0 };
  let dunkel = 0, dunkelSoll = 0, zeit = 0, letzte = 0, laeuft = false, sichtbar = true, plan = null, planOrt = 0, planPause = 0, hand = null, fertigSeit = -9;

  let ofen = 1, ofenZiel = 1;
  const stemple = (x, y, dx, dy, r = R, art = 0, kraft = 1, t = zeit) => { if (Math.random() < .09) ofenZiel = .80 + Math.random() * .34; ofen += (ofenZiel - ofen) * .10; stempel.push({ x, y, dx, dy, r: r * (art ? 1 : .95 + Math.random() * .10), l: r * .54, kraft, art, t, warm: ofen }); };
  function male(pr, ziel, liste, weit, was) {
    if (!liste.length) return; const d = new Float32Array(liste.length * 8); liste.forEach((s, i) => { d.set([s.x, s.y, s.dx, s.dy, s.r, s.l, was(s), s.art], i * 8); });
    gl.bindFramebuffer(gl.FRAMEBUFFER, ziel.f); gl.viewport(0, 0, ziel.w, ziel.h); gl.useProgram(pr.p); gl.uniform2f(pr.u.px, W, H); gl.uniform1f(pr.u.weit, weit);
    gl.bindVertexArray(vStempel); gl.bindBuffer(gl.ARRAY_BUFFER, bStempel); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, liste.length);
  }

  /* ---------- „Das hält.“ als Weg für den Brenner ---------- */
  function legeWort() {
    const zeilen = W < 640 ? ['Das', 'hält.'] : ['Das hält.'], breite = z => [...z].reduce((a, b) => a + SCHRIFT[b][0], 0) + 1;
    const w = feld.querySelector('[data-wort]'), links = w.offsetLeft, platz = w.offsetWidth, oben = w.offsetTop, hoch = w.offsetHeight;
    const m = Math.min(platz / Math.max(...zeilen.map(breite)), hoch / (zeilen.length * 108 + (zeilen.length - 1) * 30)); R = m * (W < 640 ? 7.6 : 7.3);
    const weg = [], p = document.createElementNS('http://www.w3.org/2000/svg', 'path'), rest = Math.max(0, hoch - m * (zeilen.length * 108 + (zeilen.length - 1) * 30)) * .42;
    zeilen.forEach((z, zi) => { let x = links - 10 * m + R; const y = oben + rest + 4 * m + zi * 138 * m; for (const b of z) { const [w, pf] = SCHRIFT[b]; for (const d of pf) {
      const strich = []; if (!/[A-Z].*[A-Z]/.test(d)) { const [px, py] = d.slice(1).split(' ').map(Number); strich.push({ x: x + px * m, y: y + py * m, punkt: true }); }
      else { p.setAttribute('d', d); const l = p.getTotalLength(), n = Math.max(2, Math.round(l * m / (R * .54))); for (let i = 0; i <= n; i++) { const a = p.getPointAtLength(l * i / n), e = p.getPointAtLength(Math.min(l, l * i / n + .4)), v = p.getPointAtLength(Math.max(0, l * i / n - .4)), k = Math.hypot(e.x - v.x, e.y - v.y) || 1; strich.push({ x: x + a.x * m, y: y + a.y * m, dx: (e.x - v.x) / k, dy: (e.y - v.y) / k }); } }
      if (!strich[0].punkt) strich[strich.length - 1].ende = true; weg.push(strich); } x += w * m; } });
    return weg;
  }
  const setze = (a, t = zeit) => { if (a.punkt) { stemple(a.x, a.y, 1, 0, R * 1.32, 1, 1, t); stemple(a.x, a.y, 1, 0, R * .92, 1, 1.32, t); stemple(a.x, a.y, 1, 0, R * .5, 1, 2.1, t); } else { stemple(a.x, a.y, a.dx, a.dy, R, 0, 1, t); if (a.ende) for (const [k, z] of [[.84, .98], [.62, .92], [.36, .82]]) stemple(a.x + a.dx * R * (1 - k) * .3, a.y + a.dy * R * (1 - k) * .3, a.dx, a.dy, R * k, 1, z / k, t); } };

  function richteEin(sofort) {
    W = feld.clientWidth; H = feld.clientHeight; Q = klemme(devicePixelRatio || 1, 1.25, W < 640 ? 2 : 1.6); if (W * H * Q * Q > 3.4e6) Q = Math.max(1, Math.sqrt(3.4e6 / (W * H)));
    c.width = Math.round(W * Q); c.height = Math.round(H * Q); for (const f of [fNaht, fHitze, fGlut]) if (f) { gl.deleteTexture(f.t); gl.deleteFramebuffer(f.f); }
    fNaht = flaeche(c.width, c.height); fHitze = flaeche(Math.round(W / 2), Math.round(H / 2)); fGlut = flaeche(Math.round(W / 3), Math.round(H / 3)); stempel.length = 0; neu = 0; funken.length = 0; nahtBreite = W;
    const weg = legeWort(); if (sofort) { for (const s of weg) for (const a of s) setze(a, zeit - 60); plan = null; feld.classList.add('fertig'); } else { plan = weg; planOrt = 0; planPause = .55; feld.classList.remove('fertig'); }
    weck();
  }

  /* ---------- Der Brenner schreibt ---------- */
  let gesamt = 0; const tempo = () => gesamt / (W < 640 ? 4.4 : 5.0);
  function schreibe(dt) {
    if (!gesamt) gesamt = plan.reduce((a, s) => a + s.length * R * .54, 0);
    if (planPause > 0) { planPause -= dt; const z = plan[0][0]; bogen.soll = 0; br.soll = 1; const k = 1 - Math.exp(-dt * 11); br.x += (z.x - br.x) * k; br.y += (z.y - br.y) * k; bogen.x = br.x; bogen.y = br.y; if (planPause > 0) return; }
    const s = plan[0], vor = planOrt; bogen.soll = 1; planOrt += s[0].punkt ? dt * 6 : dt * tempo() / (R * .54); const bis = Math.min(s.length, Math.ceil(planOrt));
    for (let i = Math.ceil(vor); i < bis; i++) setze(s[i], zeit); const a = s[Math.min(s.length - 1, Math.floor(planOrt))]; bogen.x = br.x = a.x; bogen.y = br.y = a.y;
    if (planOrt >= s.length - (s[0].punkt ? 0 : 1)) { for (let i = bis; i < s.length; i++) setze(s[i], zeit); plan.shift(); planOrt = 0; planPause = .13; if (!plan.length) { plan = null; gesamt = 0; bogen.soll = 0; dunkelSoll = 0; br.soll = 0; fertigSeit = zeit; feld.classList.add('fertig'); feld.classList.remove('dunkel'); } }
  }

  /* ---------- Funken ---------- */
  function spritze(dt) {
    const n = bogen.an * (W < 640 ? 130 : 250) * dt * (Math.random() < .12 ? 3.2 : .8); if (bogen.an > .02) for (let i = 0; i < n + Math.random() - .5; i++) { const w = Math.random() * Math.PI * 2, v = 110 + Math.random() ** 1.7 * 980; funken.push({ x: bogen.x, y: bogen.y, vx: Math.cos(w) * v, vy: Math.sin(w) * v - 120, a: 0, l: .24 + Math.random() ** 2.4 * 1.25, d: .8 + Math.random() ** 2 * 1.5 }); }
    for (let i = funken.length - 1; i >= 0; i--) { const f = funken[i]; f.a += dt; if (f.a > f.l || f.y > H + 20) { funken.splice(i, 1); continue; } f.vy += 1150 * dt; const b = Math.exp(-dt * 1.5); f.vx *= b; f.vy *= b; f.x += f.vx * dt; f.y += f.vy * dt; }
  }
  function maleFunken() {
    if (!funken.length) return; const d = new Float32Array(funken.length * 24); let o = 0;
    for (const f of funken) { const v = Math.hypot(f.vx, f.vy) || 1, l = Math.min(58, v * .042) + 2, ux = f.vx / v, uy = f.vy / v, nx = -uy * f.d * 1.5, ny = ux * f.d * 1.5, k = Math.pow(1 - f.a / f.l, .7), hx = f.x - ux * l, hy = f.y - uy * l;
      for (const [x, y, s, h] of [[f.x + nx, f.y + ny, 1, k], [f.x - nx, f.y - ny, -1, k], [hx + nx, hy + ny, 1, 0], [f.x - nx, f.y - ny, -1, k], [hx + nx, hy + ny, 1, 0], [hx - nx, hy - ny, -1, 0]]) { d[o++] = x; d[o++] = y; d[o++] = s; d[o++] = h; } }
    gl.useProgram(funke.p); gl.uniform2f(funke.u.px, W, H); gl.bindVertexArray(vFunke); gl.bindBuffer(gl.ARRAY_BUFFER, bFunke); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); gl.enable(gl.BLEND); gl.blendEquation(gl.FUNC_ADD); gl.blendFunc(gl.ONE, gl.ONE); gl.drawArrays(gl.TRIANGLES, 0, funken.length * 6); gl.disable(gl.BLEND);
  }

  /* ---------- Bild für Bild ---------- */
  const weck = () => { if (!laeuft && sichtbar) { laeuft = true; letzte = performance.now(); requestAnimationFrame(schritt); } };
  function schritt(jetzt) {
    let dt = Math.min(.05, (jetzt - letzte) / 1000); letzte = jetzt; zeit += dt; if (plan) schreibe(dt); if (hand) halte(dt);
    const schnell = 1 - Math.exp(-dt * 26); bogen.an += (bogen.soll - bogen.an) * schnell; if (bogen.an < .004) bogen.an = 0; if ((plan || hand) && !ruhig.matches) dunkelSoll = hand && !plan ? .82 : 1; else dunkelSoll = 0;
    dunkel += (dunkelSoll - dunkel) * (1 - Math.exp(-dt * (dunkelSoll > dunkel ? 9 : 2.6))); if (dunkel < .003) dunkel = 0; feld.classList.toggle('dunkel', dunkelSoll > 0 || dunkel > .35);
    licht.x += (licht.zx - licht.x) * (1 - Math.exp(-dt * 5)); licht.y += (licht.zy - licht.y) * (1 - Math.exp(-dt * 5)); if (!ruhig.matches) spritze(dt);
    zeichne(); fuehreBrenner(dt);
    const jung = stempel.length && zeit - stempel[stempel.length - 1].t < 3.4;
    if (sichtbar && (plan || hand || jung || funken.length || dunkel || bogen.an || Math.abs(licht.zx - licht.x) > .002 || Math.abs(br.soll - br.da) > .01)) requestAnimationFrame(schritt); else laeuft = false;
  }
  function zeichne() {
    gl.disable(gl.BLEND); if (neu < stempel.length) { male(naht, fNaht, stempel.slice(neu), 1.02, s => s.kraft); }
    const frisch = []; for (let i = stempel.length - 1; i >= 0 && (i >= neu || zeit - stempel[i].t < 2.4); i--) frisch.push(stempel[i]); neu = stempel.length;
    gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); gl.blendFunc(gl.ONE, gl.ONE); male(hitze, fHitze, frisch, 4.7, s => s.warm * (1 - Math.exp(-(zeit - s.t + .02) / .32)));
    gl.bindFramebuffer(gl.FRAMEBUFFER, fGlut.f); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); male(glut, fGlut, frisch, 1.6, s => Math.exp(-(zeit - s.t) / .62)); gl.disable(gl.BLEND); gl.blendEquation(gl.FUNC_ADD);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, c.width, c.height); gl.useProgram(bild.p); gl.bindVertexArray(vBild);
    [[fNaht.t, 'N'], [fHitze.t, 'H'], [fGlut.t, 'G'], [T_BUERSTE, 'S'], [T_FARBEN, 'F']].forEach(([t, n], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(bild.u[n], i); }); gl.activeTexture(gl.TEXTURE0);
    const flackern = ruhig.matches ? .8 : .74 + .26 * Math.random(); gl.uniform2f(bild.u.px, W, H); gl.uniform4f(bild.u.bogen, bogen.x, bogen.y, bogen.an * flackern, 0); gl.uniform1f(bild.u.dunkel, dunkel); gl.uniform1f(bild.u.q, Q); gl.uniform2f(bild.u.maus, licht.x, licht.y);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); maleFunken(); if (brennerAn) brennerAn.style.opacity = (bogen.an * flackern).toFixed(3);
  }
  function fuehreBrenner(dt) {
    if (!brenner) return; br.da += (br.soll - br.da) * (1 - Math.exp(-dt * 9)); if (br.da < .004 && !br.soll) br.da = 0; const weg = 1 - br.da;
    brenner.style.visibility = br.da ? 'visible' : 'hidden'; brenner.style.transform = `translate(${(br.x + weg * weg * 260).toFixed(1)}px, ${(br.y + weg * weg * 340).toFixed(1)}px)`; brenner.style.opacity = klemme(br.da * 2.2, 0, 1).toFixed(3); brenner.style.setProperty('--dunkel', dunkel.toFixed(3));
  }

  /* ---------- Selbst schweißen ---------- */
  const lage = e => { const b = feld.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  const frei = e => !e.target.closest('a, button, .kopf');
  const SPRUCH = { schnell: ['Zu schnell. Das hält bis Dienstag.', 'Hübsch. Aber das reißt.', 'So schnell schweißt hier nur der Azubi.'], ungleich: ['Mal so, mal so. Wie beim ersten Mal.', 'Da hat jemand gewackelt.', 'Hält. Zeigen würden wir es nicht.'], gut: ['Saubere Naht. Wann kannst du anfangen?', 'Schön gleichmäßig. Das kommt nach vorn.', 'Die Meisterin nickt. Das macht sie selten.'], punkt: ['Ein Punkt. Hält ein Blech, aber kein Geländer.', 'Geheftet. Jetzt noch die Naht.'], loch: ['Durchgebrannt. Passiert jedem genau einmal.', 'Loch. Das wird jetzt ein Lochblech.'] };
  const sagt = {}; const sage = art => { if (!urteil) return; const n = sagt[art] = (sagt[art] ?? -1) + 1; urteil.textContent = SPRUCH[art][n % SPRUCH[art].length]; urteil.classList.remove('neu'); void urteil.offsetWidth; urteil.classList.add('neu'); };
  function starte(x, y) { if (plan) { for (const s of plan) for (const a of s) setze(a, zeit - .8); plan = null; gesamt = 0; feld.classList.add('fertig'); } hand = { x, y, zx: x, zy: y, dx: 1, dy: 0, weg: 0, still: 0, zeit: 0, tempo: [], loch: false, erst: true }; bogen.x = br.x = x; bogen.y = br.y = y; bogen.soll = 1; br.soll = 1; feld.classList.add('selbst'); weck(); }
  function halte(dt) {
    const s = R * .54, dx = hand.zx - hand.x, dy = hand.zy - hand.y, d = Math.hypot(dx, dy); hand.zeit += dt;
    if (hand.erst) { stemple(hand.x, hand.y, 1, 0, R * .9, 1, 1); hand.erst = false; }
    if (d >= s) { const n = Math.min(90, Math.floor(d / s)), ux = dx / d, uy = dy / d; hand.tempo.push(d / dt); for (let i = 1; i <= n; i++) { hand.x += ux * s; hand.y += uy * s; const k = .35; const mx = hand.dx * (1 - k) + ux * k, my = hand.dy * (1 - k) + uy * k, l = Math.hypot(mx, my) || 1; hand.dx = hand.weg ? mx / l : ux; hand.dy = hand.weg ? my / l : uy; stemple(hand.x, hand.y, hand.dx, hand.dy, R * klemme(1.18 - d / dt / 5200, .62, 1.12)); hand.weg += s; } hand.still = 0; }
    else { hand.still += dt; if (hand.still > .16 && !hand.loch) { const r = R * (1 + Math.min(1.15, (hand.still - .16) * .62)), a = stempel[stempel.length - 1]; if (zeit - (hand.puls || 0) > .10) { hand.puls = zeit; stemple(hand.x, hand.y, hand.dx, hand.dy, r, 1, .92); } if (hand.still > 2.1) { hand.loch = true; for (let i = 0; i < 26; i++) funken.push({ x: hand.x, y: hand.y, vx: (Math.random() - .5) * 700, vy: -Math.random() * 500, a: 0, l: .4 + Math.random() * .8, d: 1.6 }); stempel.push({ x: hand.x, y: hand.y, dx: 1, dy: 0, r: R * 1.5, l: 5, kraft: 1, art: 2, t: zeit, warm: 1.15 }); lasse(); return; } } }
    bogen.x = br.x = hand.x; bogen.y = br.y = hand.y;
  }
  function lasse() {
    if (!hand) return; const h = hand; hand = null; bogen.soll = 0; clearTimeout(lasse.uhr); lasse.uhr = setTimeout(() => { if (!hand && !zeigt) { br.soll = 0; weck(); } }, 700);
    if (h.loch) return sage('loch'); if (h.weg < R * 3) return sage('punkt'); const m = h.tempo.reduce((a, b) => a + b, 0) / h.tempo.length, ab = Math.sqrt(h.tempo.reduce((a, b) => a + (b - m) ** 2, 0) / h.tempo.length) / m, schnitt = h.weg / h.zeit;
    sage(schnitt > 1150 ? 'schnell' : ab > .85 ? 'ungleich' : 'gut');
  }
  let zeigt = false; const maus = matchMedia('(hover: hover) and (pointer: fine)');
  feld.addEventListener('pointermove', e => { if (e.pointerType === 'touch' && !hand) return; const [x, y] = lage(e); licht.zx = x / W - .5; licht.zy = y / H - .5; if (hand) { hand.zx = x; hand.zy = y; } else if (maus.matches && !plan) { zeigt = frei(e) && feld.classList.contains('selbst'); if (zeigt) { if (br.da < .05) { br.x = x; br.y = y; } br.x = x; br.y = y; } br.soll = zeigt ? 1 : 0; } weck(); });
  feld.addEventListener('pointerleave', () => { zeigt = false; if (!plan && !hand) br.soll = 0; weck(); });
  feld.addEventListener('pointerdown', e => { if (e.pointerType === 'touch' || e.button || !frei(e)) return; e.preventDefault(); feld.setPointerCapture(e.pointerId); starte(...lage(e)); });
  for (const n of ['pointerup', 'pointercancel']) feld.addEventListener(n, e => { if (e.pointerType !== 'touch') lasse(); });
  /* Am Handy: kurz halten, dann schweißen. Wischen scrollt weiter ganz normal */
  let halteUhr = 0, ab0 = null;
  feld.addEventListener('touchstart', e => { if (e.touches.length > 1 || !frei(e)) return; const t = e.touches[0]; ab0 = [t.clientX, t.clientY]; clearTimeout(halteUhr); halteUhr = setTimeout(() => { starte(...lage(t)); }, 170); }, { passive: true });
  feld.addEventListener('touchmove', e => { const t = e.touches[0]; if (hand) { if (e.cancelable) e.preventDefault(); const [x, y] = lage(t); hand.zx = x; hand.zy = y; } else if (ab0 && Math.hypot(t.clientX - ab0[0], t.clientY - ab0[1]) > 9) clearTimeout(halteUhr); }, { passive: false });
  for (const n of ['touchend', 'touchcancel']) feld.addEventListener(n, () => { clearTimeout(halteUhr); if (hand) lasse(); });
  feld.addEventListener('contextmenu', e => { if (hand || frei(e) && !maus.matches) e.preventDefault(); });
  document.querySelector('[data-nochmal]')?.addEventListener('click', () => { gesamt = 0; if (urteil) urteil.textContent = urteil.dataset.start; feld.classList.remove('selbst'); richteEin(ruhig.matches); });

  new IntersectionObserver(([e]) => { sichtbar = e.isIntersecting; if (sichtbar) weck(); }).observe(feld);
  addEventListener('resize', () => { if (Math.abs(feld.clientWidth - nahtBreite) > 1 || Math.abs(feld.clientHeight - H) > 40) { gesamt = 0; richteEin(!plan); } });
  c.addEventListener('webglcontextlost', () => feld.classList.add('ohne-gl'));
  feld.classList.add('mit-gl'); const sofort = ruhig.matches || /[?&]fertig/.test(location.search) || scrollY > innerHeight * .6; richteEin(sofort);
})();
