/* Optik Fernweh: Brille, die scharf stellt, Ringtest, Fassungen und Kalender */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches, warte = ms => new Promise(r => setTimeout(r, ms));
/* Umriss der Gläser, Koordinaten im Bild 1500 x 660 */
const FASSUNG = {"prags":{"bild":"rund","glas":"M193.0 330.0L194.1 307.3L197.3 284.8L202.6 262.7L209.9 241.2L219.3 220.5L230.5 200.7L248.3 176.2L263.6 159.4L280.4 144.1L298.6 130.5L318.0 118.6L338.4 108.6L359.7 100.6L381.6 94.6L404.0 90.7L434.2 88.8L456.9 89.8L479.4 93.0L508.8 100.6L530.0 108.6L550.4 118.6L569.8 130.5L588.0 144.1L604.8 159.4L620.1 176.2L633.7 194.4L649.1 220.5L658.5 241.2L665.9 262.7L671.2 284.8L674.4 307.3L675.4 330.0L674.4 352.7L671.2 375.2L665.9 397.3L658.5 418.8L649.1 439.5L637.9 459.3L624.8 477.9L604.8 500.6L588.0 515.9L563.5 533.7L543.7 544.9L523.0 554.3L501.5 561.6L479.4 567.0L456.9 570.2L434.2 571.2L411.5 570.2L389.0 567.0L359.7 559.4L338.4 551.4L318.0 541.4L298.6 529.5L280.4 515.9L263.6 500.6L248.3 483.8L234.7 465.6L219.3 439.5L209.9 418.8L202.6 397.3L197.3 375.2L194.1 352.7ZM1307.0 330.0L1305.9 307.3L1302.7 284.8L1297.4 262.7L1290.1 241.2L1280.7 220.5L1269.5 200.7L1251.7 176.2L1236.4 159.4L1219.6 144.1L1201.4 130.5L1182.0 118.6L1161.6 108.6L1140.3 100.6L1118.4 94.6L1096.0 90.7L1065.8 88.8L1043.1 89.8L1020.6 93.0L991.2 100.6L970.0 108.6L949.6 118.6L930.2 130.5L912.0 144.1L895.2 159.4L879.9 176.2L866.3 194.4L850.9 220.5L841.5 241.2L834.1 262.7L828.8 284.8L825.6 307.3L824.6 330.0L825.6 352.7L828.8 375.2L834.1 397.3L841.5 418.8L850.9 439.5L862.1 459.3L875.2 477.9L895.2 500.6L912.0 515.9L936.5 533.7L956.3 544.9L977.0 554.3L998.5 561.6L1020.6 567.0L1043.1 570.2L1065.8 571.2L1088.5 570.2L1111.0 567.0L1140.3 559.4L1161.6 551.4L1182.0 541.4L1201.4 529.5L1219.6 515.9L1236.4 500.6L1251.7 483.8L1265.3 465.6L1280.7 439.5L1290.1 418.8L1297.4 397.3L1302.7 375.2L1305.9 352.7Z","mitte":[1066,330],"halb":[241,241]},"lissabon":{"bild":"panto","glas":"M146.5 363.8L140.8 305.7L140.6 278.9L141.8 262.9L145.4 240.9L149.0 227.2L156.1 208.0L165.5 190.3L176.9 174.1L190.5 159.4L206.1 146.2L223.7 134.5L236.6 127.5L257.5 118.4L280.5 111.0L305.7 105.1L323.8 102.1L353.6 99.0L388.8 97.6L435.4 97.9L468.2 99.9L496.8 103.5L522.7 108.8L546.4 115.8L568.1 124.3L587.7 134.5L605.3 146.2L625.7 164.1L638.5 179.4L649.3 196.0L657.9 214.2L664.4 233.9L668.7 255.4L670.8 278.9L670.6 305.7L667.5 343.8L663.3 372.7L657.7 397.1L650.5 419.1L641.8 439.4L627.8 464.0L615.6 480.6L597.1 500.6L576.1 517.9L558.9 529.1L533.8 541.6L513.3 549.0L491.3 554.9L467.5 559.1L431.0 562.1L391.3 562.4L361.2 561.0L327.8 556.5L305.2 551.2L277.6 541.6L258.6 532.5L235.3 517.9L214.3 500.6L195.8 480.6L179.8 458.1L169.6 439.4L158.3 412.0L151.6 389.2ZM1353.5 363.8L1359.2 305.7L1359.4 278.9L1358.2 262.9L1354.6 240.9L1351.0 227.2L1343.9 208.0L1334.5 190.3L1323.1 174.1L1309.5 159.4L1293.9 146.2L1276.3 134.5L1263.4 127.5L1242.5 118.4L1219.5 111.0L1194.3 105.1L1176.2 102.1L1146.4 99.0L1111.2 97.6L1064.6 97.9L1031.8 99.9L1003.2 103.5L977.3 108.8L953.6 115.8L931.9 124.3L912.3 134.5L894.7 146.2L874.3 164.1L861.5 179.4L850.7 196.0L842.1 214.2L835.6 233.9L831.3 255.4L829.2 278.9L829.4 305.7L832.5 343.8L836.7 372.7L842.3 397.1L849.5 419.1L858.2 439.4L872.2 464.0L884.4 480.6L902.9 500.6L923.9 517.9L941.1 529.1L966.2 541.6L986.7 549.0L1008.7 554.9L1032.5 559.1L1069.0 562.1L1108.7 562.4L1138.8 561.0L1172.2 556.5L1194.8 551.2L1222.4 541.6L1241.4 532.5L1264.7 517.9L1285.7 500.6L1304.2 480.6L1320.2 458.1L1330.4 439.4L1341.7 412.0L1348.4 389.2Z","mitte":[1094,330],"halb":[265,232]},"lofoten":{"bild":"kasten","glas":"M97.7 359.3L91.1 259.2L92.1 226.2L93.8 213.4L97.8 196.7L101.4 186.9L108.3 173.9L113.8 166.2L123.6 155.9L135.1 146.9L148.6 139.3L164.1 133.0L181.9 127.9L217.5 122.0L253.4 119.8L287.9 119.7L449.1 127.5L492.2 131.0L524.0 134.8L550.1 139.4L572.4 144.9L591.9 151.2L614.0 161.2L632.4 173.0L647.4 186.8L659.3 202.8L666.1 216.5L672.6 237.8L675.5 256.8L676.5 280.3L676.0 301.0L668.6 400.4L666.1 418.3L661.6 439.7L655.9 457.2L649.1 472.2L641.0 485.1L631.5 496.4L620.7 506.2L604.0 517.2L584.5 526.0L567.7 531.2L548.8 535.2L527.2 538.0L492.3 539.8L442.9 539.0L343.6 534.0L285.6 529.6L256.7 525.9L225.6 519.7L199.8 511.9L177.9 502.5L159.1 491.2L139.5 474.3L126.6 458.2L116.0 439.4L107.7 417.0L101.4 388.7ZM1402.3 359.3L1408.9 259.2L1407.9 226.2L1406.2 213.4L1402.2 196.7L1398.6 186.9L1391.7 173.9L1386.2 166.2L1376.4 155.9L1364.9 146.9L1351.4 139.3L1335.9 133.0L1318.1 127.9L1282.5 122.0L1246.6 119.8L1212.1 119.7L1050.9 127.5L1007.8 131.0L976.0 134.8L949.9 139.4L927.6 144.9L908.1 151.2L886.0 161.2L867.6 173.0L852.6 186.8L840.7 202.8L833.9 216.5L827.4 237.8L824.5 256.8L823.5 280.3L824.0 301.0L831.4 400.4L833.9 418.3L838.4 439.7L844.1 457.2L850.9 472.2L859.0 485.1L868.5 496.4L879.3 506.2L896.0 517.2L915.5 526.0L932.3 531.2L951.2 535.2L972.8 538.0L1007.7 539.8L1057.1 539.0L1156.4 534.0L1214.4 529.6L1243.3 525.9L1274.4 519.7L1300.2 511.9L1322.1 502.5L1340.9 491.2L1360.5 474.3L1373.4 458.2L1384.0 439.4L1392.3 417.0L1398.6 388.7Z","mitte":[1116,330],"halb":[293,210]},"manarola":{"bild":"katze","glas":"M111.8 311.6L103.9 259.6L102.3 234.8L102.7 220.9L105.2 202.5L110.1 186.4L117.3 172.2L126.8 159.8L138.5 149.1L152.5 140.0L168.8 132.6L187.5 126.7L208.4 122.6L231.9 120.0L258.1 119.2L287.5 120.2L321.3 123.2L364.2 128.9L428.2 139.3L466.9 146.9L499.0 154.8L527.3 163.4L552.5 172.8L575.1 183.0L601.5 198.0L618.6 210.3L637.8 228.2L652.9 247.6L661.7 263.4L669.7 286.1L673.1 304.7L674.0 325.3L672.4 349.6L662.6 407.7L658.6 422.8L651.5 442.1L643.2 458.9L633.6 473.7L622.6 486.8L605.9 501.8L591.8 511.3L571.0 521.7L553.8 527.7L535.3 532.3L508.1 536.0L485.6 537.0L460.5 536.2L431.6 533.6L344.8 519.8L315.8 513.3L290.8 506.1L268.2 498.0L241.0 485.7L222.5 475.2L199.9 459.7L179.7 442.3L161.8 423.0L146.2 401.6L136.1 384.2L124.8 358.7L117.8 337.1ZM1388.2 311.6L1396.1 259.6L1397.7 234.8L1397.3 220.9L1394.8 202.5L1389.9 186.4L1382.7 172.2L1373.2 159.8L1361.5 149.1L1347.5 140.0L1331.2 132.6L1312.5 126.7L1291.6 122.6L1268.1 120.0L1241.9 119.2L1212.5 120.2L1178.7 123.2L1135.8 128.9L1071.8 139.3L1033.1 146.9L1001.0 154.8L972.7 163.4L947.5 172.8L924.9 183.0L898.5 198.0L881.4 210.3L862.2 228.2L847.1 247.6L838.3 263.4L830.3 286.1L826.9 304.7L826.0 325.3L827.6 349.6L837.4 407.7L841.4 422.8L848.5 442.1L856.8 458.9L866.4 473.7L877.4 486.8L894.1 501.8L908.2 511.3L929.0 521.7L946.2 527.7L964.7 532.3L991.9 536.0L1014.4 537.0L1039.5 536.2L1068.4 533.6L1155.2 519.8L1184.2 513.3L1209.2 506.1L1231.8 498.0L1259.0 485.7L1277.5 475.2L1300.1 459.7L1320.3 442.3L1338.2 423.0L1353.8 401.6L1363.9 384.2L1375.2 358.7L1382.2 337.1Z","mitte":[1112,328],"halb":[286,209]}};

/* ---------- Brille über der unscharfen Seite ---------- */
const blick = $('[data-blick]'), linse = $('[data-linse]'), innen = $('[data-innen]'), brille = $('[data-brille]'), glanz = $('[data-glanz]'), aufKnopf = $('[data-auf]');
let ort = 'prags', B = 0, H = 0, k0 = 1, K = 8, x = 0, y = 0, vx = 0, vy = 0, tx = 0, ty = 0, z = 0, auf = false, tz = 0, laeuft = false, letzte = 0, beruehrt = false;
const mix = (a, b, t) => a + (b - a) * t, sanft = t => t < .5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2;
function masse() {
  B = blick.clientWidth; H = blick.clientHeight; innen.style.width = B + 'px'; innen.style.height = H + 'px'; const f = FASSUNG[ort]; k0 = (B < 800 ? Math.min(B * 1.02, 560) : Math.min(B * .47, H * .92)) / 1500;
  K = Math.hypot(B / 2 / f.halb[0], H / 2 / f.halb[1]) * 1.12;
}
function setze() {
  const f = FASSUNG[ort], e = sanft(z), ax = mix(750, f.mitte[0], e), ay = mix(330, f.mitte[1], e), px = mix(x, B / 2, e), py = mix(y, H / 2, e), k = k0 * (K / k0) ** e, w = Math.max(-.16, Math.min(.16, vx * .00012)) * (1 - e);
  linse.style.transform = brille.style.transform = `translate3d(${px}px,${py}px,0) rotate(${w}rad) scale(${k}) translate(${-ax}px,${-ay}px)`;
  innen.style.transform = `translate(${ax}px,${ay}px) scale(${1 / k}) rotate(${-w}rad) translate3d(${-px}px,${-py}px,0)`; glanz.style.opacity = brille.style.opacity = z > .7 ? (1 - z) / .3 : '';
}
function runde(t) {
  if (!laeuft) return; const dt = Math.min(.034, (t - letzte) / 1000 || .016); letzte = t;
  for (let i = 0; i < 2; i++) { const h = dt / 2; vx += ((tx - x) * 95 - vx * 15) * h; vy += ((ty - y) * 95 - vy * 15) * h; x += vx * h; y += vy * h; }
  z += Math.sign(tz - z) * Math.min(Math.abs(tz - z), dt / (ruhig ? .01 : .95)); setze();
  if (z === tz && auf) blick.classList.add('aufgesetzt');
  if (Math.hypot(vx, vy) < 2 && Math.hypot(tx - x, ty - y) < .4 && z === tz) { laeuft = false; vx = vy = 0; x = tx; y = ty; setze(); return; } requestAnimationFrame(runde);
}
const los = () => { if (!laeuft) { laeuft = true; letzte = 0; requestAnimationFrame(runde); } };
const ziel = (a, b) => { tx = a; ty = b; if (ruhig) { x = tx; y = ty; vx = vy = 0; } los(); };
const ruheplatz = () => B < 800 ? [B * .5, H * .56] : [B * .5, H * .50];
function aufsetzen(an) { if (an === auf) return; auf = an; blick.classList.remove('aufgesetzt'); tz = an ? 1 : 0; aufKnopf.textContent = an ? 'Brille absetzen' : 'Brille aufsetzen'; aufKnopf.setAttribute('aria-pressed', an); los(); }
aufKnopf.addEventListener('click', () => aufsetzen(!auf));

/* Maus: die Brille kommt mit. Finger: Brille anfassen und ziehen, sonst scrollt die Seite ganz normal. */
let griff = null, weit = 0; const punkt = e => { const r = blick.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
blick.addEventListener('pointermove', e => {
  const [a, b] = punkt(e); if (griff && e.pointerId === griff.id) { weit = Math.max(weit, Math.hypot(a - griff.a, b - griff.b)); ziel(Math.max(0, Math.min(B, griff.x + a - griff.a)), Math.max(40, Math.min(H, griff.y + b - griff.b))); }
  else if (e.pointerType === 'mouse' && !auf && !e.target.closest('.regal, .kopf')) { beruehrt = true; ziel(a, b); }
});
brille.addEventListener('pointerdown', e => { if (griff || auf) return; const [a, b] = punkt(e); beruehrt = true; weit = 0; if (e.pointerType !== 'mouse') { griff = { id: e.pointerId, a, b, x: tx, y: ty }; brille.setPointerCapture(e.pointerId); } });
const lass = e => { if (griff && e.pointerId === griff.id) griff = null; }; brille.addEventListener('pointerup', lass); brille.addEventListener('pointercancel', lass);
brille.addEventListener('click', () => { if (weit < 8) aufsetzen(true); });

/* Andere Fassung, anderer Ort: einmal blinzeln, dazwischen wird getauscht */
let dran = 0;
async function nimm(n, dannAuf) {
  const ich = ++dran; if (n !== ort) {
    $$('[data-ort]').forEach(b => b.setAttribute('aria-pressed', b.dataset.ort === n)); const f = FASSUNG[n], hoch = matchMedia('(max-aspect-ratio: 9/10)').matches ? '-hoch' : '', vor = [`img/ort-${n}${hoch}.webp`, `img/ort-${n}${hoch}-weich.webp`, `img/${f.bild}.webp`].map(s => { const i = new Image(); i.src = s; return i.decode().catch(() => {}); });
    await Promise.race([Promise.all(vor), warte(1500)]); if (ich !== dran) return; blick.classList.add('zu'); await warte(ruhig ? 0 : 170); if (ich !== dran) return;
    ort = n; for (const [q, w] of [['[data-scharf]', ''], ['[data-weich]', '-weich']]) { $(q + ' source').srcset = `img/ort-${n}-hoch${w}.webp`; $(q + ' img').src = `img/ort-${n}${w}.webp`; } $('img', brille).src = `img/${f.bild}.webp`; linse.style.clipPath = `path('${f.glas}')`; masse(); setze();
    await warte(ruhig ? 0 : 70); blick.classList.remove('zu');
  } if (dannAuf) { await warte(260); aufsetzen(true); }
}
$$('[data-ort]').forEach(b => b.addEventListener('click', () => nimm(b.dataset.ort)));

linse.style.clipPath = `path('${FASSUNG.prags.glas}')`; masse(); [tx, ty] = ruheplatz(); x = ruhig ? tx : B * 1.35; y = ruhig ? ty : H * .30; setze(); blick.classList.add('bereit');
new ResizeObserver(() => { const a = B, b = H; masse(); if (a && (a !== B || b !== H)) { tx = tx / a * B; ty = ty / b * H; x = tx; y = ty; } los(); }).observe(blick);
/* Kurzer Auftritt: über die ersten Zeilen, dann in die Mitte. Sobald jemand die Maus bewegt, ist Schluss damit. */
if (!ruhig) (async () => { const weg = B < 800 ? [[.42, .22], [.56, .33]] : [[.40, .30], [.60, .52]]; ziel(B * weg[0][0], H * weg[0][1]); await warte(1150); if (!beruehrt && !auf) ziel(B * weg[1][0], H * weg[1][1]); await warte(1100); if (!beruehrt && !auf) ziel(...ruheplatz()); })();

/* ---------- Ringtest ---------- */
const test = $('[data-test]'), scheibe = $('[data-scheibe]'), ring = $('[data-ring]'), ansage = $('[data-ansage]'), GROSS = [170, 104, 64, 40, 25, 15, 9, 5.5], WO = ['oben', 'rechts', 'unten', 'links']; let nr = 0, richtig = 0, wo = 1, gesperrt = false;
function ringe() { let n; do n = Math.floor(Math.random() * 4); while (n === wo); wo = n; ring.style.width = ring.style.height = Math.min(GROSS[nr], scheibe.clientWidth * .56) + 'px'; ring.style.transform = `rotate(${wo * 90 - 90}deg)`; }
async function blinzeln(dazwischen) { scheibe.classList.add('zu'); await warte(ruhig ? 0 : 150); dazwischen(); await warte(ruhig ? 0 : 60); scheibe.classList.remove('zu'); }
async function antwort(r) {
  if (gesperrt || nr >= 8) return; gesperrt = true; const b = $(`[data-r="${r}"]`), g = $(`[data-r="${wo}"]`), ok = r === wo; if (ok) richtig++; g.classList.add('war'); if (!ok) b.classList.add('nein'); ansage.textContent = ok ? ['Stimmt.', 'Genau.', 'Richtig.', 'Ja.'][nr % 4] : `Die Lücke war ${WO[wo]}.`; await warte(ok ? 330 : 900); g.classList.remove('war'); b.classList.remove('nein'); nr++;
  if (nr < 8) { await blinzeln(ringe); if (ok) ansage.textContent = `Ring ${nr + 1} von 8.`; }
  else { ansage.textContent = richtig === 8 ? 'Alle acht. Die letzte Lücke war schmaler als ein halber Millimeter.' : richtig > 4 ? `${richtig} von 8. Die letzte Lücke war schmaler als ein halber Millimeter.` : `${richtig} von 8. Das kann am Bildschirm liegen. Oder Sie kommen mal vorbei.`; test.classList.add('fertig'); } gesperrt = false;
}
$$('[data-r]').forEach(b => b.addEventListener('click', () => antwort(+b.dataset.r)));
test.addEventListener('keydown', e => { const r = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 }[e.key]; if (r !== undefined && nr < 8) { e.preventDefault(); antwort(r); } });
/* Pfeiltasten auch ohne Fokus, solange das Rad gut sichtbar ist. Hoch und runter bleiben dann beim Scrollen. */
addEventListener('keydown', e => { if (e.defaultPrevented || e.target.closest('input, textarea, select')) return; const r = { ArrowRight: 1, ArrowLeft: 3 }[e.key]; if (r === undefined) return; const k = $('[data-rad]').getBoundingClientRect(); if (k.top > -40 && k.bottom < innerHeight + 40) antwort(r); });
$('[data-nochmal]').addEventListener('click', () => { nr = richtig = 0; test.classList.remove('fertig'); ansage.textContent = 'Ring 1 von 8.'; blinzeln(ringe); }); ringe();

/* ---------- Fassungen: das Auge geht auf, wenn die Zeile dran ist ---------- */
const baender = $$('[data-band]'); let maus = null, mitte = null; const oeffne = () => baender.forEach(b => b.classList.toggle('offen', b === (maus || mitte)));
const io = new IntersectionObserver(l => { l.forEach(e => { if (e.isIntersecting) mitte = e.target; else if (mitte === e.target) mitte = null; }); oeffne(); }, { rootMargin: '-50% 0px -49% 0px' }); baender.forEach(b => io.observe(b));
if (matchMedia('(hover: hover) and (pointer: fine)').matches) baender.forEach(b => { b.addEventListener('pointerenter', () => { maus = b; oeffne(); }); b.addEventListener('pointerleave', () => { maus = null; oeffne(); }); });
/* Auch hier gilt: scharf ist nur, was durch die Gläser zu sehen ist */
const umriss = () => baender.forEach(b => {
  const g = $('.band__brille', b).getBoundingClientRect(), r = b.getBoundingClientRect(), k = g.width / 1500, X = g.left - r.left - b.clientLeft, Y = g.top - r.top - b.clientTop;
  $('[data-klar]', b).style.clipPath = `path('${FASSUNG[b.dataset.band].glas.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, a, c) => (a * k + X).toFixed(1) + ' ' + (c * k + Y).toFixed(1))}')`;
});
new ResizeObserver(umriss).observe(baender[0]);
$$('[data-nimm]').forEach(b => b.addEventListener('click', () => { aufsetzen(false); scrollTo({ top: 0, behavior: ruhig ? 'auto' : 'smooth' }); setTimeout(() => nimm(b.dataset.nimm, true), ruhig ? 0 : 750); }));

/* ---------- Kalender: jeder freie Termin ist ein Ring, die Lücke zeigt die Stunde ---------- */
const zu = d => { const m = d.getMonth() + 1, t = d.getDate(); return d.getDay() === 0 || (m === 12 && t >= 24) || (m === 1 && t <= 2) || (m === 1 && t === 6) || (m === 5 && t === 1) || (m === 10 && t === 3) || (m === 11 && t === 1); };
const tage = [], d0 = new Date(); for (let i = 1; tage.length < 6; i++) { const d = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + i); if (!zu(d)) tage.push(d); }
const RING = $('path', ring).getAttribute('d'), STUNDEN = [9, 10, 11, 13, 14, 15, 16, 17]; let gewaehlt = null;
$('[data-plan]').innerHTML = tage.map(d => { const sa = d.getDay() === 6, lang = d.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' }); return `<div class="plan__tag"><p>${d.toLocaleDateString('de-DE', { weekday: 'short' }).replace('.', '')}<b>${d.getDate()}.${d.getMonth() + 1}.</b></p>` + STUNDEN.map(s => { const frei = (!sa || (s > 9 && s < 14)) && (d.getDate() * 7 + s * 5 + d.getMonth() * 3) % 11 > 4; return frei ? `<button type="button" aria-pressed="false" data-termin="${lang}, ${s} Uhr" data-stunde="${s}" aria-label="${lang}, ${s} Uhr"><svg viewBox="-50 -50 100 100" aria-hidden="true"><path d="${RING}" transform="rotate(${s % 12 * 30 - 90})"/></svg></button>` : '<i></i>'; }).join('') + '</div>'; }).join('');
/* Große Ring-Uhr daneben: dreht immer auf dem kürzeren Weg zur gewählten Stunde */
let grad = 0; const stelle = s => { const z = s % 12 * 30 - 90; grad += ((z - grad) % 360 + 540) % 360 - 180; $('[data-uhr]').style.transform = `rotate(${grad}deg)`; }; stelle(new Date().getHours());
function zusammen() { const a = $('[name=anlass]:checked'); $('[data-buchen]').disabled = !gewaehlt; $('[data-zusammen]').textContent = gewaehlt ? `${gewaehlt}: ${a.value}. Dauert ${a.dataset.dauer} und kostet ${a.dataset.preis || 'nichts'}.` : 'Suchen Sie sich einen Ring aus.'; }
$('[data-plan]').addEventListener('click', e => { const b = e.target.closest('[data-termin]'); if (!b) return; $$('[data-termin]').forEach(n => n.setAttribute('aria-pressed', n === b)); gewaehlt = b.dataset.termin; $('[data-uhrzeit]').textContent = b.dataset.stunde + ' Uhr'; stelle(+b.dataset.stunde); zusammen(); }); $('.anlass').addEventListener('change', zusammen);
})();
