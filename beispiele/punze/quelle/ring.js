/* Punze: Ring in Echtzeit. Wird mit esbuild zu ring.min.js gebündelt (siehe README, Abschnitt Beispiele). */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, BufferGeometry, BufferAttribute, MeshPhysicalMaterial, MeshBasicMaterial, ShaderMaterial,
  PMREMGenerator, SphereGeometry, TorusGeometry, TubeGeometry, PlaneGeometry, CatmullRomCurve3, CanvasTexture, DataTexture, RGBAFormat, RepeatWrapping, LinearFilter, LinearMipmapLinearFilter,
  Color, Vector3, Vector4, Matrix3, Matrix4, Quaternion, Euler, BackSide, DoubleSide, SRGBColorSpace, NoColorSpace, ACESFilmicToneMapping, MathUtils
} from 'three';

/* Eine einzige Lichtstimmung für Metall und Stein: dunkelroter Raum mit Softboxen, wie im Fotostudio */
const UMWELT = `
float feld(vec3 d, vec3 n, vec3 u, vec2 g, float w){ float k=dot(d,n); if(k<=.02) return 0.; vec3 r=normalize(cross(u,n)); vec3 o=cross(n,r); vec2 q=abs(vec2(dot(d,r),dot(d,o))/k)-g; return smoothstep(w,0.,max(q.x,q.y)); }
vec3 umwelt(vec3 d){
  vec3 c=mix(vec3(.022,.008,.008),vec3(.30,.19,.16),smoothstep(-.5,1.,d.y+.25*d.x));
  c+=9.*feld(d,normalize(vec3(-.75,.8,.55)),vec3(0.,0.,1.),vec2(.60,.34),.10)*vec3(1.,.955,.90);
  c+=5.*feld(d,normalize(vec3(1.,.22,.30)),vec3(0.,1.,0.),vec2(.13,1.1),.06)*vec3(1.,.93,.90);
  c+=3.2*feld(d,normalize(vec3(-.25,.05,1.)),vec3(0.,1.,0.),vec2(.10,.55),.06)*vec3(1.,.95,.92);
  c+=4.*feld(d,normalize(vec3(.35,.55,-1.)),vec3(0.,1.,0.),vec2(.55,.20),.08)*vec3(1.,.92,.88);
  c+=1.6*feld(d,normalize(vec3(.1,-1.,.45)),vec3(0.,0.,1.),vec2(.9,.35),.25)*vec3(1.,.62,.52);
  return c; }`;

/* ---------- Steine als konvexe Körper aus Ebenen (Normale, Abstand) ---------- */
const G = Math.PI / 180;
function brillant() {
  const E = [[0, 1, 0, .32]], um = (n, start, winkel, r, y, oben) => { const s = Math.sin(winkel * G), c = Math.cos(winkel * G) * (oben ? 1 : -1); for (let i = 0; i < n; i++) { const a = (start + 360 / n * i) * G; E.push([s * Math.cos(a), c, s * Math.sin(a), r * s + y * c]); } };
  um(8, 0, 34.5, 1, .025, true); um(8, 22.5, 22, .57 * Math.cos(22.5 * G), .32, true); um(16, 11.25, 41.5, .995, .025, true);
  um(16, 11.25, 90, .985, 0, true); um(8, 0, 40.8, 1, -.025, false); um(16, 11.25, 42.4, .995, -.025, false); return E;
}
function smaragdschliff() {
  const E = [[0, 1, 0, .30]], A = .78, B = 1.06, seiten = [[1, 0, A], [-1, 0, A], [0, 1, B], [0, -1, B]]; const k = Math.SQRT1_2; for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) seiten.push([x * k, z * k, (A + B) * k * .87]);
  const stufe = (w, ein, y, oben) => { const s = Math.sin(w * G), c = Math.cos(w * G) * (oben ? 1 : -1); for (const [x, z, d] of seiten) E.push([x * s, c, z * s, (d - ein) * s + y * c]); };
  stufe(90, 0, 0, true); stufe(50, 0, .03, true); stufe(40, .105, .155, true); stufe(29, .23, .26, true); stufe(56, 0, -.03, false); stufe(45, .17, -.28, false); stufe(35, .40, -.51, false); return E;
}
/* Flächen ausrechnen: jede Ebene ist ein großes Viereck, das von allen anderen Ebenen beschnitten wird */
function koerper(E) {
  const pos = [], nor = [];
  E.forEach((e, i) => {
    const n = new Vector3(e[0], e[1], e[2]).normalize(), m = n.clone().multiplyScalar(e[3]), u = new Vector3(Math.abs(n.y) > .9 ? 1 : 0, Math.abs(n.y) > .9 ? 0 : 1, 0).cross(n).normalize(), v = n.clone().cross(u);
    let P = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([a, b]) => m.clone().addScaledVector(u, a * 4).addScaledVector(v, b * 4));
    E.forEach((f, j) => { if (j === i || !P.length) return; const fn = new Vector3(f[0], f[1], f[2]), Q = []; for (let a = 0; a < P.length; a++) { const p = P[a], q = P[(a + 1) % P.length], dp = fn.dot(p) - f[3], dq = fn.dot(q) - f[3]; if (dp <= 1e-7) Q.push(p); if ((dp < -1e-7 && dq > 1e-7) || (dp > 1e-7 && dq < -1e-7)) Q.push(p.clone().lerp(q, dp / (dp - dq))); } P = Q; });
    for (let a = 1; a + 1 < P.length; a++) for (const p of [P[0], P[a], P[a + 1]]) { pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z); }
  });
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(nor), 3)); return g;
}
const MAX = 73;
function steinMaterial(E) {
  const P = E.map(e => new Vector4(...e)); while (P.length < MAX) P.push(new Vector4(0, 1, 0, 9));
  return new ShaderMaterial({
    uniforms: { P: { value: P }, auge: { value: new Vector3() }, welt: { value: new Matrix3() }, farbe: { value: new Vector3() }, ior: { value: 2.42 }, streu: { value: .028 }, zeit: { value: 0 } },
    vertexShader: 'varying vec3 vP; varying vec3 vN; void main(){ vP=position; vN=normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform vec4 P[${MAX}]; uniform vec3 auge; uniform mat3 welt; uniform vec3 farbe; uniform float ior; uniform float streu; varying vec3 vP; varying vec3 vN; ${UMWELT}
    /* kleine, sehr helle Punkte im Raum: daher kommt das Funkeln */
    float punkt(vec3 d, vec3 p, float g){ return smoothstep(g,g+.0035,dot(d,normalize(p))); }
    vec3 raum(vec3 d){ vec3 c=umwelt(d); c=mix(c*.55,c*1.25,smoothstep(.2,2.5,c.g)); float r=sin(d.x*23.+d.y*9.)*sin(d.y*21.-d.z*7.)*sin(d.z*19.+d.x*11.); c+=vec3(1.,.96,.92)*smoothstep(.42,.72,r)*5.*smoothstep(-.35,.3,d.y); float s=punkt(d,vec3(.3,1.,.5),.993)+punkt(d,vec3(-.9,.5,.9),.994)+punkt(d,vec3(.8,.7,.8),.995)+punkt(d,vec3(-.2,.9,-.7),.993)+punkt(d,vec3(.9,.4,-.5),.994)+punkt(d,vec3(-1.,.7,-.2),.994)+punkt(d,vec3(.1,.35,1.),.995)+punkt(d,vec3(-.5,.2,1.),.996); return c+s*30.; }
    float fres(float c, float r0){ return r0+(1.-r0)*pow(1.-clamp(c,0.,1.),5.); }
    void main(){
      vec3 N=normalize(vN), rd=normalize(vP-auge); float r0=pow((ior-1.)/(ior+1.),2.), F=fres(-dot(rd,N),r0);
      vec3 aus=vec3(0.), d=refract(rd,N,1./ior), o=vP; float a=1.-F, lang=0.;
      for(int b=0;b<6;b++){
        float t=1e9; vec3 m=vec3(0.,1.,0.);
        for(int i=0;i<${MAX};i++){ float k=dot(P[i].xyz,d); if(k>1e-4){ float h=(P[i].w-dot(P[i].xyz,o))/k; if(h<t){ t=h; m=P[i].xyz; } } }
        t=max(t,0.); o+=d*t; lang+=t; vec3 tr=exp(-farbe*lang); vec3 g=refract(d,-m,ior);
        if(dot(g,g)>.1){ float R=fres(dot(g,m),r0); vec3 gr=refract(d,-m,ior-streu), gb=refract(d,-m,ior+streu); if(dot(gr,gr)<.1) gr=g; if(dot(gb,gb)<.1) gb=g;
          aus+=a*(1.-R)*tr*vec3(raum(welt*gr).r,raum(welt*g).g,raum(welt*gb).b); a*=R; if(a<.03) break; }
        d=reflect(d,m);
      }
      aus+=a*exp(-farbe*lang)*.12; vec3 c=aus+F*raum(welt*reflect(rd,N));
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
  });
}

/* ---------- Ringschiene ---------- */
const RI = 1, N = 420, M = 64;
function schiene(breite, dick) {
  const pos = new Float32Array((N + 1) * (M + 1) * 3), uv = new Float32Array((N + 1) * (M + 1) * 2), idx = [];
  for (let i = 0; i <= N; i++) {
    const a = i / N * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    for (let j = 0; j <= M; j++) {
      const w = j / M * Math.PI * 2, cw = Math.cos(w), sw = Math.sin(w), aussen = sw > 0;
      const x = Math.sign(cw) * Math.pow(Math.abs(cw), aussen ? .62 : .34) * breite / 2, h = Math.sign(sw) * Math.pow(Math.abs(sw), aussen ? .82 : .40) * dick / 2, r = RI + dick / 2 + h, k = i * (M + 1) + j;
      pos[k * 3] = c * r; pos[k * 3 + 1] = s * r; pos[k * 3 + 2] = x; uv[k * 2] = i / N; uv[k * 2 + 1] = aussen ? x / .9 + .5 : (cw > 0 ? .5 + breite / 1.8 : .5 - breite / 1.8);
      if (i < N && j < M) { const p = k, q = k + M + 1; idx.push(p, p + 1, q, q, p + 1, q + 1); }
    }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(pos, 3)); g.setAttribute('uv', new BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  /* Nähte schließen, sonst sieht man eine Kante */
  const n = g.attributes.normal, naht = (p, q) => { const v = new Vector3(n.getX(p) + n.getX(q), n.getY(p) + n.getY(q), n.getZ(p) + n.getZ(q)).normalize(); n.setXYZ(p, v.x, v.y, v.z); n.setXYZ(q, v.x, v.y, v.z); };
  for (let j = 0; j <= M; j++) naht(j, N * (M + 1) + j); for (let i = 0; i <= N; i++) naht(i * (M + 1), i * (M + 1) + M);
  return g;
}
/* Hammerschlag: viele flache Mulden, die sich gegenseitig anschneiden */
function hammerschlag() {
  const W = 1536, H = 192, U = 7.1, V = .9, D = [], z = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  for (let i = 0; i < 190; i++) D.push([z() * U, z() * V, .13 + z() * .06, z() * .3]);
  const h = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const px = x / W * U, py = y / H * V; let b = 9; for (const d of D) { let dx = Math.abs(px - d[0]); if (dx > U / 2) dx = U - dx; if (dx > .5) continue; const dy = py - d[1], e = (dx * dx + dy * dy) / (d[2] * d[2]) + d[3]; if (e < b) b = e; } h[y * W + x] = Math.min(b, 1.6); }
  const p = new Uint8Array(W * H * 4), L = .030, sx = W / U, sy = H / V;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const a = h[y * W + (x + 1) % W] - h[y * W + (x + W - 1) % W], b = h[Math.min(H - 1, y + 1) * W + x] - h[Math.max(0, y - 1) * W + x]; let nx = -a * L * sx / 2, ny = -b * L * sy / 2; const l = 1 / Math.hypot(nx, ny, 1), k = (y * W + x) * 4; p[k] = (nx * l * .5 + .5) * 255; p[k + 1] = (ny * l * .5 + .5) * 255; p[k + 2] = (l * .5 + .5) * 255; p[k + 3] = 255; }
  const t = new DataTexture(p, W, H, RGBAFormat); t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.colorSpace = NoColorSpace; t.anisotropy = 8; t.needsUpdate = true; return t;
}

const METALL = { gelbgold: [1, .79, .34], rosegold: [.97, .58, .46], weissgold: [.86, .83, .78], silber: [.97, .955, .93] };
const STEIN = { brillant: { ior: 2.42, streu: .03, farbe: [.02, .02, .015] }, saphir: { ior: 1.77, streu: .012, farbe: [1.9, 1.05, .10] }, smaragd: { ior: 1.58, streu: .010, farbe: [2.0, .22, 1.0] } };

export function starte(leinwand, ruhig) {
  const maler = new WebGLRenderer({ canvas: leinwand, antialias: true, alpha: true, powerPreference: 'high-performance' });
  maler.toneMapping = ACESFilmicToneMapping; maler.toneMappingExposure = .92; maler.outputColorSpace = SRGBColorSpace;
  const szene = new Scene(), kamera = new PerspectiveCamera(24, 1, .1, 60), ring = new Group(); szene.add(ring);

  const pm = new PMREMGenerator(maler), raum = new Scene();
  raum.add(new Mesh(new SphereGeometry(10, 48, 24), new ShaderMaterial({ side: BackSide, vertexShader: 'varying vec3 v; void main(){ v=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec3 v; ${UMWELT} void main(){ gl_FragColor=vec4(umwelt(normalize(v)),1.); }` })));
  szene.environment = pm.fromScene(raum, .012).texture;

  const metall = new MeshPhysicalMaterial({ metalness: 1, roughness: .1, normalMap: hammerschlag(), envMapIntensity: 1 }); metall.normalScale.set(0, 0);
  const glatt = new MeshPhysicalMaterial({ metalness: 1, roughness: .1 });
  const reif = new Mesh(schiene(.34, .15), metall); ring.add(reif);

  /* Gravur und Stempel innen */
  const bild = document.createElement('canvas'); bild.width = 4096; bild.height = 256; const g2 = bild.getContext('2d'), tafel = new CanvasTexture(bild); tafel.colorSpace = SRGBColorSpace; tafel.anisotropy = 8; tafel.wrapS = RepeatWrapping;
  const band = new BufferGeometry(), bp = [], bu = [], bi = []; for (let i = 0; i <= 256; i++) { const u = i / 256, a = (u - .5) * Math.PI * 2 - Math.PI / 2, x = Math.cos(a) * .9985, y = Math.sin(a) * .9985; bp.push(x, y, .196, x, y, -.196); bu.push(u, 0, u, 1); if (i < 256) { const k = i * 2; bi.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
  band.setAttribute('position', new BufferAttribute(new Float32Array(bp), 3)); band.setAttribute('uv', new BufferAttribute(new Float32Array(bu), 2)); band.setIndex(bi);
  const innen = new Mesh(band, new MeshBasicMaterial({ map: tafel, transparent: true, side: DoubleSide, depthWrite: false, toneMapped: false })); ring.add(innen);

  /* Fassungen: sechs Krappen für den Brillanten, vier für den Smaragd */
  const fassung = {}, stein = {}, oben = new Group(); oben.position.y = 1.15; ring.add(oben);
  function krappen(name, punkte, r, y0, y1) {
    const f = new Group(); for (const [x, z] of punkte) { const l = Math.hypot(x, z), nx = x / l, nz = z / l; f.add(new Mesh(new TubeGeometry(new CatmullRomCurve3([new Vector3(nx * .02, -.03, nz * .02), new Vector3(x * .52, y0 * .42, z * .52), new Vector3(x * .97, y0 + .02, z * .97), new Vector3(x * 1.015, y1, z * 1.015), new Vector3(x * .93, y1 + .035, z * .93)]), 28, r, 10), glatt)); const k = new Mesh(new SphereGeometry(r * 1.18, 16, 12), glatt); k.position.set(x * .93, y1 + .035, z * .93); f.add(k); }
    f.visible = false; oben.add(f); fassung[name] = f; return f;
  }
  const RS = .37, k6 = []; for (let i = 0; i < 6; i++) k6.push([Math.cos((i * 60 + 30) * G) * RS * 1.03, Math.sin((i * 60 + 30) * G) * RS * 1.03]);
  krappen('rund', k6, .021, .30, .40); { const t = new Mesh(new TorusGeometry(RS * .60, .016, 12, 72), glatt); t.rotation.x = Math.PI / 2; t.position.y = .165; fassung.rund.add(t); }
  krappen('eckig', [[.25, .345], [-.25, .345], [.25, -.345], [-.25, -.345]], .026, .27, .37); { const t = new Mesh(new TorusGeometry(.2, .016, 12, 72), glatt); t.rotation.x = Math.PI / 2; t.position.y = .13; fassung.eckig.add(t); }
  const EB = brillant(), ES = smaragdschliff();
  for (const [n, E, s, y] of [['brillant', EB, RS, .345], ['saphir', EB, RS, .345], ['smaragd', ES, .355, .325]]) { const m = new Mesh(koerper(E), steinMaterial(E)); m.scale.setScalar(s); m.position.y = y; m.userData.y = y; m.visible = false; const d = STEIN[n]; m.material.uniforms.ior.value = d.ior; m.material.uniforms.streu.value = d.streu; m.material.uniforms.farbe.value.set(...d.farbe); oben.add(m); stein[n] = m; }

  /* weicher Schatten am Boden */
  const sch = document.createElement('canvas'); sch.width = sch.height = 128; const sg = sch.getContext('2d'), gr = sg.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(12,0,3,.75)'); gr.addColorStop(.45, 'rgba(12,0,3,.32)'); gr.addColorStop(1, 'rgba(12,0,3,0)'); sg.fillStyle = gr; sg.fillRect(0, 0, 128, 128);
  const schatten = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: new CanvasTexture(sch), transparent: true, depthWrite: false, toneMapped: false })); schatten.rotation.x = -Math.PI / 2; schatten.position.y = -1.42; szene.add(schatten);

  /* ---------- Zustand ---------- */
  const ziel = { metall: 'gelbgold', flaeche: 'poliert', stein: 'brillant', breite: 3, gravur: '', stufe: 'fertig' };
  const POSE = { fertig: [-.62, .26, 0, 1], innen: [.16, .92, 0, 1.22], stein: [-.35, .55, 0, 1.12], breit: [-.95, .30, 0, 1.02], wachs: [-.75, .34, .16, 1], guss: [-.42, .20, -.10, 1.02], fassen: [-.30, .30, 0, 1.04], punze: [.14, .98, 0, 1.5] };
  let pose = 'fertig', gier = -.62, nick = .26, roll = 0, naeh = 1, zg = 0, zn = 0, vg = 0, vn = 0, haelt = false, breite = .34, altB = 0, farbe = new Color(1, .79, .34), rauh = .1, ham = 0, metallisch = 1, glut = 0, fall = {}, ruheT = 0, versatz = [0, 0], vz = [0, 0], bild0 = '';
  Object.keys(stein).forEach(n => fall[n] = 0);

  function graviere() {
    const t = ziel.stufe === 'punze' || !ziel.gravur ? '' : ziel.gravur, k = t + '|' + ziel.metall; if (k === bild0) return; bild0 = k; g2.clearRect(0, 0, 4096, 256); g2.textBaseline = 'middle'; g2.textAlign = 'center';
    const schreib = (s, x, f) => { g2.font = f; g2.lineJoin = 'round'; g2.fillStyle = 'rgba(255,240,225,.55)'; g2.fillText(s, x + 2, 131); g2.fillStyle = 'rgba(44,10,8,.88)'; g2.fillText(s, x, 128); };
    if (t) schreib(t, 2048, '400 118px "Imbue", serif');
    /* Stempel: Meisterzeichen und Feingehalt */
    const fein = ziel.metall === 'silber' ? '925' : '585'; g2.strokeStyle = 'rgba(44,10,8,.85)'; g2.lineWidth = 6; const sx = t ? 2048 + g2.measureText(t).width / 2 + 210 : 2048; g2.strokeRect(sx - 104, 92, 72, 74); schreib('P', sx - 68, '600 66px "Imbue", serif'); g2.strokeRect(sx - 12, 92, 136, 74); schreib(fein, sx + 56, '600 62px "Hanken", sans-serif');
    tafel.needsUpdate = true;
  }
  function groesse() { const b = leinwand.clientWidth, h = leinwand.clientHeight, q = Math.min(devicePixelRatio || 1, innerWidth < 800 ? 1.75 : 2); if (!b || !h) return; maler.setPixelRatio(q); maler.setSize(b, h, false); kamera.aspect = b / h; kamera.updateProjectionMatrix(); }

  const q = new Quaternion(), e = new Euler(), inv = new Matrix4(), v = new Vector3(), zf = new Color(); let zuletzt = 0;
  function bildZeichnen(t) {
    const dt = Math.min(.05, (t - zuletzt) / 1000 || .016); zuletzt = t; const w = r => ruhig ? 1 : 1 - Math.exp(-dt * r), st = ziel.stufe;
    /* Material */
    const wachs = st === 'wachs', guss = st === 'guss';
    zf.setRGB(...(wachs ? [.045, .16, .34] : METALL[ziel.metall])); farbe.lerp(zf, w(5)); metallisch += ((wachs ? 0 : 1) - metallisch) * w(6);
    rauh += ((wachs ? .46 : guss ? .42 : ziel.flaeche === 'matt' ? .37 : ziel.flaeche === 'gehaemmert' ? .16 : .085) - rauh) * w(5); ham += (((ziel.flaeche === 'gehaemmert' && !wachs && !guss) ? 1 : 0) - ham) * w(5); glut += ((guss ? 1 : 0) - glut) * w(guss ? 5 : 2.2);
    for (const m of [metall, glatt]) { m.color.copy(farbe); m.metalness = metallisch; m.roughness = m === glatt ? Math.min(rauh, wachs || guss ? 1 : .16) : rauh; m.emissive.setRGB(1, .13, .006); m.emissiveIntensity = glut * (.86 + Math.sin(t / 420) * .14); } szene.environmentIntensity = 1 - glut * .84; metall.normalScale.setScalar(ham);
    innen.material.opacity += ((wachs || guss ? 0 : 1) - innen.material.opacity) * w(6); graviere();
    const zb = .10 + ziel.breite * .078; breite += (zb - breite) * w(10); if (Math.abs(breite - altB) > .0012) { altB = breite; const alt = reif.geometry; reif.geometry = schiene(breite, .125 + breite * .06); alt.dispose(); oben.position.y = 1.125 + breite * .06; }
    /* Stein schwebt beim Fassen von oben ein */
    const an = wachs || guss ? '' : ziel.stein; for (const n in stein) { const s = stein[n], zf2 = n === an ? 1 : 0; fall[n] += (zf2 - fall[n]) * w(zf2 ? 4.2 : 9); s.visible = fall[n] > .02; s.position.y = s.userData.y + (1 - fall[n]) * 1.5; s.rotation.y = (1 - fall[n]) * 2.4 + (n === 'smaragd' ? 0 : .2); s.scale.setScalar((n === 'smaragd' ? .355 : RS) * Math.min(1, .55 + fall[n] * .45)); }
    fassung.rund.visible = ziel.stein === 'brillant' || ziel.stein === 'saphir'; fassung.eckig.visible = ziel.stein === 'smaragd';
    /* Haltung */
    const p = POSE[st !== 'fertig' ? st : pose]; if (!haelt) { zg += vg * dt; zn += vn * dt; vg *= Math.exp(-dt * 2.6); vn *= Math.exp(-dt * 2.6); if (t - ruheT > 2600) { const r = 1 - Math.exp(-dt * 1.4); zg -= (zg - Math.round(zg / (Math.PI * 2)) * Math.PI * 2) * r; zn -= zn * r; } } zn = MathUtils.clamp(zn, -1.1, 1.1);
    const atem = ruhig ? 0 : 1; gier += (p[0] + Math.sin(t / 2600) * .26 * atem - gier) * w(3.4); nick += (p[1] + Math.sin(t / 3700) * .05 * atem - nick) * w(3.4); roll += (p[2] - roll) * w(3.4); naeh += (p[3] - naeh) * w(3.4); versatz[0] += (vz[0] - versatz[0]) * w(3.4); versatz[1] += (vz[1] - versatz[1]) * w(3.4);
    e.set(nick + zn, gier + zg, roll, 'XYZ'); ring.quaternion.setFromEuler(e); ring.position.y = ruhig ? 0 : Math.sin(t / 1900) * .03;
    const hoch = kamera.aspect < .9, abst = (hoch ? 7.4 / Math.max(.72, kamera.aspect * 1.12) : 8.5) / naeh; kamera.position.set(0, .30, abst); kamera.lookAt(0, .34, 0); kamera.setViewOffset(1000, 1000 / kamera.aspect, -versatz[0] * 1000, -versatz[1] * 1000 / kamera.aspect, 1000, 1000 / kamera.aspect);
    const sb = Math.abs(Math.cos(gier + zg)); schatten.scale.set(2.1 * sb + 1.0, 1.1, 1); schatten.material.opacity = .85 * (1 - Math.min(1, Math.abs(nick + zn - .28) * .9));
    szene.updateMatrixWorld(); kamera.updateMatrixWorld();
    for (const n in stein) { const s = stein[n]; if (!s.visible) continue; inv.copy(s.matrixWorld).invert(); s.material.uniforms.auge.value.copy(v.copy(kamera.position)).applyMatrix4(inv); s.matrixWorld.decompose(v, q, new Vector3()); s.material.uniforms.welt.value.setFromMatrix4(new Matrix4().makeRotationFromQuaternion(q)); }
    maler.render(szene, kamera);
  }
  groesse(); new ResizeObserver(groesse).observe(leinwand);
  let laeuft = false; const runde = t => { if (!laeuft) return; bildZeichnen(t); requestAnimationFrame(runde); };
  new IntersectionObserver(x => { const s = x[0].isIntersecting && !document.hidden; if (s && !laeuft) { laeuft = true; requestAnimationFrame(runde); } else if (!s) laeuft = false; }).observe(leinwand);
  document.addEventListener('visibilitychange', () => { const r = leinwand.getBoundingClientRect(), s = !document.hidden && r.bottom > 0 && r.top < innerHeight; if (s && !laeuft) { laeuft = true; requestAnimationFrame(runde); } else if (!s) laeuft = false; });

  /* Drehen mit Maus oder Finger. Waagerecht dreht, senkrecht darf man auf dem Handy weiter scrollen. */
  let lx = 0, ly = 0, lt = 0, pid = null;
  leinwand.addEventListener('pointerdown', x => { if (pid !== null) return; pid = x.pointerId; haelt = true; lx = x.clientX; ly = x.clientY; lt = x.timeStamp; vg = vn = 0; leinwand.setPointerCapture(pid); });
  leinwand.addEventListener('pointermove', x => { if (x.pointerId !== pid) return; const dx = (x.clientX - lx) * .009, dy = x.pointerType === 'mouse' ? (x.clientY - ly) * .007 : 0, d = Math.max(.008, (x.timeStamp - lt) / 1000); zg += dx; zn += dy; vg = MathUtils.clamp(dx / d, -7, 7); vn = MathUtils.clamp(dy / d, -5, 5); lx = x.clientX; ly = x.clientY; lt = x.timeStamp; });
  const los = x => { if (x.pointerId !== pid) return; pid = null; haelt = false; ruheT = performance.now(); if (x.timeStamp - lt > 90) vg = vn = 0; }; leinwand.addEventListener('pointerup', los); leinwand.addEventListener('pointercancel', los);

  return { setze(z) { Object.assign(ziel, z); }, pose(n) { pose = n; ruheT = 0; }, versatz(x, y) { vz = [x, y]; }, dreh(g) { vg = g; ruheT = performance.now(); }, zeichne: bildZeichnen };
}
