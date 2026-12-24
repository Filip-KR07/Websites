/* Eisenblau: Geländer in Echtzeit. Wird mit esbuild zu planer.min.js gebündelt (siehe README, Abschnitt Beispiele). Maße in Metern. */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, InstancedMesh, BoxGeometry, CylinderGeometry, SphereGeometry, PlaneGeometry, MeshStandardMaterial, MeshPhysicalMaterial, MeshBasicMaterial, ShaderMaterial,
  PMREMGenerator, DirectionalLight, CanvasTexture, RepeatWrapping, SRGBColorSpace, NeutralToneMapping, PCFShadowMap, BackSide, DoubleSide, Color, Vector3, Matrix4, Quaternion, MathUtils
} from 'three';

const FARBEN = { anthrazit: '#33393e', 'weiß': '#eeeee9', eisenblau: '#2438c0', rostrot: '#64291f', 'moosgrün': '#243a2d' };

/* Zinkblumen: jede Zelle ein eigener Grauton */
function zinkblumen() {
  const B = 512, c = document.createElement('canvas'); c.width = c.height = B; const g = c.getContext('2d'), d = g.createImageData(B, B), P = Array.from({ length: 260 }, () => [Math.random() * B, Math.random() * B, 178 + Math.random() * 46]);
  for (let y = 0; y < B; y += 2) for (let x = 0; x < B; x += 2) { let n = 1e9, w = 0; for (const p of P) { let a = Math.abs(p[0] - x), b = Math.abs(p[1] - y); if (a > B / 2) a = B - a; if (b > B / 2) b = B - b; const q = a * a + b * b; if (q < n) { n = q; w = p[2]; } } for (const o of [0, 1, B, B + 1]) { const i = (y * B + x + o) * 4; d.data[i] = w - 5; d.data[i + 1] = w; d.data[i + 2] = w + 6; d.data[i + 3] = 255; } }
  g.putImageData(d, 0, 0); const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t;
}
function beton() {
  const B = 512, c = document.createElement('canvas'); c.width = c.height = B; const g = c.getContext('2d'); g.fillStyle = '#8f9393'; g.fillRect(0, 0, B, B);
  for (let i = 0; i < 900; i++) { const r = 8 + Math.random() * 60, x = Math.random() * B, y = Math.random() * B, h = Math.random() < .5; const v = g.createRadialGradient(x, y, 0, x, y, r); v.addColorStop(0, h ? 'rgba(255,255,255,.055)' : 'rgba(40,46,54,.05)'); v.addColorStop(1, 'rgba(128,128,128,0)'); g.fillStyle = v; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  for (let i = 0; i < 420; i++) { g.fillStyle = `rgba(38,42,48,${.12 + Math.random() * .32})`; g.beginPath(); g.arc(Math.random() * B, Math.random() * B, .5 + Math.random() ** 3 * 2.6, 0, 7); g.fill(); }
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
}
function lochbild() {
  const B = 256, c = document.createElement('canvas'); c.width = c.height = B; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, B, B); g.fillStyle = '#000';
  for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1], [.5, .5]]) { g.beginPath(); g.arc(x * B, y * B, B * .245, 0, 7); g.fill(); } const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; return t;
}

export function baue(feld, start, ruhig) {
  const c = feld.querySelector('canvas'), massL = feld.querySelector('[data-mass-l]'), massH = feld.querySelector('[data-mass-h]'); let r;
  try { r = new WebGLRenderer({ canvas: c, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch { return null; }
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.toneMapping = NeutralToneMapping; r.toneMappingExposure = 1.02; r.shadowMap.enabled = true; r.shadowMap.type = PCFShadowMap;
  const s = new Scene(), k = new PerspectiveCamera(22, 1, .1, 80);
  /* Himmel über der Halle: hell von oben, eine Lichtkante von rechts, warmer Boden */
  const raum = new Scene(); raum.add(new Mesh(new SphereGeometry(10, 40, 24), new ShaderMaterial({ side: BackSide, vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec3 d;
    float feld(vec3 v,vec3 n,vec2 g,float w){ float k=dot(v,n); if(k<.05) return 0.; vec3 r=normalize(cross(vec3(0.,1.,.001),n)),o=cross(n,r); vec2 q=abs(vec2(dot(v,r),dot(v,o))/k)-g; return smoothstep(w,0.,max(q.x,q.y)); }
    void main(){ vec3 v=normalize(d); vec3 c=mix(vec3(.20,.19,.18),vec3(.74,.80,.88),smoothstep(-.25,.75,v.y)); c+=4.6*feld(v,normalize(vec3(-.7,.75,.6)),vec2(.5,.32),.12); c+=2.4*feld(v,normalize(vec3(1.,.25,.15)),vec2(.14,1.),.08); c+=1.3*feld(v,normalize(vec3(.1,.2,1.)),vec2(.9,.12),.2); gl_FragColor=vec4(c,1.); }` })));
  const pm = new PMREMGenerator(r); s.environment = pm.fromScene(raum, .02).texture; pm.dispose();
  const sonne = new DirectionalLight('#fff6ea', 2.5); sonne.position.set(-3.6, 5.2, 4.2); sonne.castShadow = true; sonne.shadow.mapSize.set(2048, 2048); sonne.shadow.radius = 4; sonne.shadow.bias = -.0004; sonne.shadow.normalBias = .012; Object.assign(sonne.shadow.camera, { left: -5, right: 5, top: 3.2, bottom: -3.2, near: .5, far: 16 }); s.add(sonne);

  const zink = zinkblumen(), stahl = new MeshPhysicalMaterial({ map: zink, metalness: .82, roughness: .42, envMapIntensity: 1.05 }), rostfrei = new MeshStandardMaterial({ color: '#c9ced4', metalness: 1, roughness: .24 }), schraube = new MeshStandardMaterial({ color: '#9aa0a8', metalness: 1, roughness: .32 });
  const betonT = beton(), platteM = new MeshStandardMaterial({ map: betonT, roughness: .88 }), lochT = lochbild(), blech = new MeshPhysicalMaterial({ map: zink, alphaMap: lochT, alphaTest: .5, side: DoubleSide, metalness: .82, roughness: .44 });
  const glas = new MeshPhysicalMaterial({ color: '#cfe4dc', transparent: true, opacity: .17, roughness: .03, metalness: 0, clearcoat: 1, envMapIntensity: 1.6, side: DoubleSide, depthWrite: false }), kante = new MeshStandardMaterial({ color: '#6fa592', roughness: .2, transparent: true, opacity: .75 });
  const linie = new MeshBasicMaterial({ color: '#2c3fc7', toneMapped: false });
  const alles = new Group(); s.add(alles); const kasten = new BoxGeometry(1, 1, 1), rund = new CylinderGeometry(.5, .5, 1, 28), sechs = new CylinderGeometry(.5, .5, 1, 6);
  const viele = (g, m, n) => { const i = new InstancedMesh(g, m, n); i.castShadow = i.receiveShadow = true; i.frustumCulled = false; i.count = 0; alles.add(i); return i; };
  const boden = viele(kasten, platteM, 1); boden.castShadow = false;
  const T = { pfosten: viele(kasten, stahl, 9), fuss: viele(kasten, stahl, 9), schraube: viele(sechs, schraube, 36), stab: viele(new CylinderGeometry(.5, .5, 1, 14), stahl, 72), quer: viele(kasten, stahl, 48), lauf: viele(rund, stahl, 1), kappe: viele(new SphereGeometry(.5, 24, 14), stahl, 2), seil: viele(new CylinderGeometry(.5, .5, 1, 10), rostfrei, 60), spanner: viele(new CylinderGeometry(.5, .5, 1, 14), rostfrei, 24), blech: viele(new PlaneGeometry(1, 1), blech, 8), glas: viele(kasten, glas, 8), kante: viele(kasten, kante, 32), halter: viele(kasten, rostfrei, 32), mass: viele(kasten, linie, 6) };
  T.glas.castShadow = T.kante.castShadow = T.mass.castShadow = T.mass.receiveShadow = false;
  /* Zinkblumen und Löcher sollen auf jedem Teil gleich groß sein, egal wie lang es ist */
  const skaliert = (m, dichte) => { m.onBeforeCompile = h => { h.vertexShader = h.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>
    #ifdef USE_INSTANCING
      vec3 gr=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz)), an=abs(normal); vec2 mu=an.x>.5?vec2(gr.z,gr.y):an.y>.5?vec2(gr.x,gr.z):vec2(gr.x,gr.y); vec2 versatz=instanceMatrix[3].xy*.37;
      #ifdef USE_MAP
        vMapUv=uv*mu*${dichte[0].toFixed(2)}+versatz;
      #endif
      #ifdef USE_ALPHAMAP
        vAlphaMapUv=uv*mu*${dichte[1].toFixed(2)};
      #endif
    #endif`); }; }; skaliert(stahl, [2.8, 1]); skaliert(blech, [2, 1 / .078]); skaliert(platteM, [.62, 1]);

  const z = { ...start, l: start.l, h: start.h / 100, art: start.f, da: ruhig ? 1 : 0, soll: { ...start, h: start.h / 100 } }, dreh = { a: -.50, e: .20, za: -.50, ze: .20 }; const M = new Matrix4(), Q = new Quaternion(), P = new Vector3(), S = new Vector3(), QX = new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), Math.PI / 2), Q0 = new Quaternion();
  const popp = new Float32Array(9).fill(ruhig ? 1 : 0); let B = 1, H = 1, laeuft = false, sicht = false, letzte = 0; if (feld.clientWidth < 640) dreh.a = dreh.za = -.80;
  const setze = (t, i, x, y, zz, a, b, d, q = Q0) => { t.setMatrixAt(i, M.compose(P.set(x, y, zz), q, S.set(Math.max(a, 1e-4), Math.max(b, 1e-4), Math.max(d, 1e-4)))); }, fertig = (t, n) => { t.count = n; t.instanceMatrix.needsUpdate = true; };
  const feder = t => 1 - Math.exp(-6 * t) * Math.cos(9 * t);

  function stelleAuf(dt) {
    const l = z.l, h = z.h, n = Math.ceil(z.soll.l / 1.3 - .001) + 1, abst = l / (n - 1), links = -l / 2, lh = h - .0212, fuell = z.da; let i, q = 0;
    setze(boden, 0, 0, -.1, -.45, l + .5, .2, 1.25); fertig(boden, 1);
    for (i = 0; i < n; i++) { const hoch = Math.max(.02, feder(popp[i])) * (lh - .02), x = links + i * abst; setze(T.pfosten, i, x, .01 + hoch / 2, 0, .04, hoch, .04); setze(T.fuss, i, x, .006, 0, .13, .012, .13); [[-.043, -.043], [.043, -.043], [-.043, .043], [.043, .043]].forEach(([a, b], j) => setze(T.schraube, i * 4 + j, x + a, .018, b, .021, .014, .021)); }
    fertig(T.pfosten, n); fertig(T.fuss, n); fertig(T.schraube, n * 4); setze(T.lauf, 0, 0, lh, 0, .0424, l + .10, .0424, QX); fertig(T.lauf, 1); for (i of [0, 1]) setze(T.kappe, i, (i ? 1 : -1) * (l / 2 + .05), lh, 0, .018, .0424, .0424); fertig(T.kappe, 2);
    const u = .085, o = h - .075, hh = o - u; for (const t of ['stab', 'seil', 'spanner', 'blech', 'glas', 'kante', 'halter']) T[t].count = 0;
    if (z.art === 'stab') {
      setze(T.quer, q++, 0, u, 0, l - .04, .010, .040); setze(T.quer, q++, 0, o, 0, (l - .04) * Math.min(1, fuell * 1.4), .010, .040); let m = 0;
      for (i = 0; i < n - 1; i++) { const je = Math.max(1, Math.ceil(abst / .125) - 1); for (let j = 1; j <= je && m < 72; j++) { const x = links + i * abst + abst * j / (je + 1), f = MathUtils.clamp(fuell * 1.9 - .9 * (x - links) / l, 0, 1), f2 = f * f * (3 - 2 * f); setze(T.stab, m++, x, u + hh * f2 / 2, 0, .013, hh * f2, .013); } } fertig(T.stab, m);
    } else if (z.art === 'flach') { for (i = 0; i < 5; i++) { const f = MathUtils.clamp(fuell * 2 - i * .2, 0, 1), w = (l + .04) * (1 - (1 - f) ** 3); setze(T.quer, q++, links - .02 + w / 2, u + .02 + hh * (i + .35) / 4.7, .026, w, .045, .008); } }
    else if (z.art === 'seil') { let m = 0; for (i = 0; i < 6; i++) { const f = MathUtils.clamp(fuell * 2 - i * .18, 0, 1), w = l * (1 - (1 - f) ** 3), y = u + hh * (i + .5) / 6; setze(T.seil, m, links + w / 2, y, 0, .0075, w, .0075, QX); setze(T.spanner, m * 2, links + .075, y, 0, .017, .085 * f, .017, QX); setze(T.spanner, m * 2 + 1, -links - .075, y, 0, .017, .085 * f, .017, QX); m++; } fertig(T.seil, m); fertig(T.spanner, m * 2); }
    else if (z.art === 'loch' || z.art === 'glas') { let m = 0, e = 0, ha = 0; for (i = 0; i < n - 1; i++) { const x = links + (i + .5) * abst, b = abst - .075, f = MathUtils.clamp(fuell * 1.8 - i * .8 / n, 0, 1), f2 = 1 - (1 - f) ** 3, hb = hh - .01, y = u + hb / 2 + (1 - f2) * .5;
        if (z.art === 'loch') { setze(T.blech, m++, x, u + hb * f2 / 2, 0, b, hb * f2, 1); for (const [sx, sy, bx, by] of [[0, 1, b + .02, .02], [0, -1, b + .02, .02], [1, 0, .02, hb], [-1, 0, .02, hb]]) setze(T.quer, q++, x + sx * b / 2, u + hb * f2 / 2 + sy * hb * f2 / 2, 0, bx, sy ? by : hb * f2, .02); }
        else { setze(T.glas, m++, x, y, 0, b * f2, hb, .011); for (const [sx, sy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) setze(T.kante, e++, x + sx * b * f2 / 2, y + sy * hb / 2, 0, sy ? b * f2 : .003, sy ? .003 : hb, .0115); for (const a of [-1, 1]) for (const v of [-1, 1]) setze(T.halter, ha++, x + a * (b / 2 + .004), u + hb / 2 + v * hb * .32, 0, .05 * f2, .046, .026); } }
      if (z.art === 'loch') fertig(T.blech, m); else { fertig(T.glas, m); fertig(T.kante, e); fertig(T.halter, ha); } }
    fertig(T.quer, q);
    /* Maßlinien */
    const y0 = -.30, xr = l / 2 + .36, d = .006; setze(T.mass, 0, 0, y0, .19, l, d, d); setze(T.mass, 1, -l / 2, y0, .19, d, .07, d); setze(T.mass, 2, l / 2, y0, .19, d, .07, d); setze(T.mass, 3, xr, h / 2, 0, d, h, d); setze(T.mass, 4, xr, 0, 0, .07, d, d); setze(T.mass, 5, xr, h, 0, .07, d, d); fertig(T.mass, 6);
    for (i = 0; i < 9; i++) popp[i] = i < n ? Math.min(1, popp[i] + dt * 1.6) : 0;
  }
  function kamera() {
    const seite = B / H, l = z.l, hw = Math.tan(k.fov / 2 * Math.PI / 180), a = Math.abs(Math.sin(dreh.a)), breit = (l + 1.25) * Math.cos(dreh.a) + 1.1 * a, weit = Math.max(breit / 2 / (hw * seite) * .97 + l * .42 * a, (z.h + .62 + l * .20 * a) / hw / 2 * 1.10 + .4);
    k.position.set(Math.sin(dreh.a) * Math.cos(dreh.e) * weit, z.h * .40 + Math.sin(dreh.e) * weit, Math.cos(dreh.a) * Math.cos(dreh.e) * weit); k.lookAt(.07, z.h * .40 - .03, -.12); k.updateMatrixWorld();
    const auf = (e, x, y, zz, dx, dy) => { P.set(x, y, zz).project(k); e.style.transform = `translate(${((P.x + 1) / 2 * B + dx).toFixed(1)}px, ${((1 - P.y) / 2 * H + dy).toFixed(1)}px) translate(-50%, 0)`; }; auf(massL, 0, -.30, .19, 0, 10); if (B < 640) auf(massH, l / 2 + .36, z.h, 0, -6, -28); else auf(massH, l / 2 + .36, z.h / 2, 0, 46, -12);
  }
  function schritt(t) {
    const dt = Math.min(.05, (t - letzte) / 1000); letzte = t; const e = ruhig ? 1 : 1 - Math.exp(-dt * 9), fl = z.soll.l - z.l, fh = z.soll.h - z.h; z.l += fl * e; z.h += fh * e; if (z.art !== z.soll.f) { z.da -= dt * 5; if (z.da <= 0 || ruhig) { z.art = z.soll.f; z.da = ruhig ? 1 : 0; } } else z.da = Math.min(1, z.da + dt * 1.15);
    dreh.a += (dreh.za - dreh.a) * (ruhig ? 1 : 1 - Math.exp(-dt * 8)); dreh.e += (dreh.ze - dreh.e) * (ruhig ? 1 : 1 - Math.exp(-dt * 8)); stelleAuf(dt); kamera(); r.render(s, k);
    if (sicht && (Math.abs(fl) + Math.abs(fh) > .0006 || z.da < 1 || z.art !== z.soll.f || Math.abs(dreh.za - dreh.a) + Math.abs(dreh.ze - dreh.e) > .0004 || popp[0] < 1 || popp.some((p, i) => i < T.pfosten.count && p < 1))) requestAnimationFrame(schritt); else laeuft = false;
  }
  const los = () => { if (!laeuft && sicht) { laeuft = true; letzte = performance.now(); requestAnimationFrame(schritt); } };
  function faerbe(o) { const f = FARBEN[o]; for (const m of [stahl, blech]) { m.map = f ? null : zink; m.color.set(f || '#ffffff'); m.metalness = f ? 0 : .82; m.roughness = f ? .46 : .42; m.clearcoat = f ? .25 : 0; m.clearcoatRoughness = .35; m.needsUpdate = true; } }
  const groesse = () => { B = feld.clientWidth; H = feld.clientHeight; r.setSize(B, H, false); k.aspect = B / H; k.updateProjectionMatrix(); los(); };
  let griff = null; c.addEventListener('pointerdown', e => { griff = [e.clientX, e.clientY, dreh.za, dreh.ze]; c.setPointerCapture(e.pointerId); });
  c.addEventListener('pointermove', e => { if (!griff) return; dreh.za = MathUtils.clamp(griff[2] - (e.clientX - griff[0]) * .0062, -1.15, 1.15); if (e.pointerType !== 'touch') dreh.ze = MathUtils.clamp(griff[3] + (e.clientY - griff[1]) * .004, .02, .62); los(); });
  for (const n of ['pointerup', 'pointercancel']) c.addEventListener(n, () => { griff = null; });
  c.addEventListener('keydown', e => { const w = { ArrowLeft: [-.16, 0], ArrowRight: [.16, 0], ArrowUp: [0, .08], ArrowDown: [0, -.08] }[e.key]; if (!w) return; e.preventDefault(); dreh.za = MathUtils.clamp(dreh.za + w[0], -1.15, 1.15); dreh.ze = MathUtils.clamp(dreh.ze + w[1], .02, .62); los(); });
  faerbe(start.o); new ResizeObserver(groesse).observe(feld); groesse(); new IntersectionObserver(([e]) => { sicht = e.isIntersecting; los(); }, { rootMargin: '10% 0px' }).observe(feld);
  return { stelle(n) { if (n.o !== z.soll.o) faerbe(n.o); z.soll = { ...n, h: n.h / 100 }; los(); } };
}
