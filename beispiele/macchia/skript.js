/* Osteria Macchia: Abendlicht mit echten Lichtkreisen, auslaufender Wein, Flecken, Teller zum Aufessen, Rechnung und Gastraum */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches, html = document.documentElement;
const klemme = (v, a, b) => Math.min(b, Math.max(a, v)), misch = (a, b, t) => a + (b - a) * t, sanft = (a, b, x) => { const t = klemme((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const lade = src => new Promise((ja, nein) => { const b = new Image(); b.onload = () => ja(b); b.onerror = nein; b.src = src; });
const euro = n => n.toFixed(2).replace('.', ',');
html.classList.add('js');

/* ---------- Uhrzeit: jede Station auf dem Tisch hat eine ---------- */
const tisch = $('[data-tisch]'), stationen = $$('[data-uhr]', tisch), zettel = $('[data-zettel]'), zUhr = $('[data-zettel-uhr]'), zText = $('[data-zettel-text]');
let marken = [], tischOben = 0, tischHoch = 0;
function messen() {
  const r = tisch.getBoundingClientRect(); tischOben = r.top + scrollY; tischHoch = r.height;
  marken = stationen.map(s => [s.offsetTop, +s.dataset.uhr]); marken.push([tischHoch, 1410]);
  kerzen.forEach(ortKerze);
}
const minuten = y => { for (let i = 1; i < marken.length; i++) if (y < marken[i][0]) return misch(marken[i - 1][1], marken[i][1], klemme((y - marken[i - 1][0]) / (marken[i][0] - marken[i - 1][0]), 0, 1)); return 1410; };
const alsUhr = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(Math.floor(m % 60)).padStart(2, '0');

/* ---------- Abend: kleine Leinwand über dem Tisch. Dunkelheit nach Uhrzeit, Kerzen schneiden Löcher hinein ---------- */
const abend = $('[data-abend]'), ax = abend.getContext('2d'), FEIN = 7;
const HIMMEL = [[1080, 255, 240, 214, 0], [1125, 255, 196, 112, .13], [1170, 252, 164, 70, .26], [1215, 190, 90, 24, .40], [1260, 78, 28, 7, .70], [1310, 32, 11, 6, .85], [1400, 15, 5, 5, .90], [1500, 15, 5, 5, .90]];
function himmel(m) { let i = 1; while (i < HIMMEL.length - 1 && m > HIMMEL[i][0]) i++; const a = HIMMEL[i - 1], b = HIMMEL[i], t = klemme((m - a[0]) / (b[0] - a[0]), 0, 1); return [1, 2, 3, 4].map(k => misch(a[k], b[k], t)); }
const kerzen = $$('[data-kerze]').map((el, i) => ({ el, r: +el.dataset.kerze, x: 0, y: 0, p: i * 1.7 }));
function ortKerze(k) { const e = k.el; k.da = e.offsetWidth > 0; let x = e.offsetWidth / 2, y = e.offsetHeight / 2; for (let n = e; n && n !== tisch; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; } k.x = x + (k.dx || 0); k.y = y + (k.dy || 0); k.m = minuten(k.y); }
let vw = 0, vh = 0, sichtbar = true, letztesLicht = 0;
function lichtgroesse() { vw = html.clientWidth; vh = abend.clientHeight || innerHeight; abend.width = Math.ceil(vw / FEIN); abend.height = Math.ceil(vh / FEIN); kerzen.forEach(k => { k.r = +(vw < 820 && k.el.dataset.handy || k.el.dataset.kerze); }); }
function maleAbend(t) {
  const oben = scrollY - tischOben, y0 = Math.max(0, Math.min(oben, tischHoch - vh)); ax.setTransform(1 / FEIN, 0, 0, 1 / FEIN, 0, 0); ax.globalCompositeOperation = 'source-over'; ax.clearRect(0, 0, vw + FEIN, vh + FEIN);
  const v = ax.createLinearGradient(0, 0, 0, vh); let dunkel = 0;
  for (let i = 0; i <= 5; i++) { const c = himmel(minuten(y0 + vh * i / 5)); dunkel = Math.max(dunkel, c[3]); v.addColorStop(i / 5, `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${c[3].toFixed(3)})`); }
  if (dunkel < .004) return; ax.fillStyle = v; ax.fillRect(0, 0, vw + FEIN, vh + FEIN);
  const eng = vw < 820 ? klemme(vw / 560, .94, 1.35) : klemme(vw / 1240, .86, 1.12), nah = kerzen.filter(k => k.da && k.y > y0 - 620 && k.y < y0 + vh + 620);
  for (const k of nah) {
    const s = ruhig ? 1 : 1 + .018 * Math.sin(t * .0061 + k.p) + .014 * Math.sin(t * .0137 + k.p * 3) + .008 * Math.sin(t * .029 + k.p * 5), r = k.r * 1.42 * eng * s, x = k.x + (ruhig ? 0 : 2 * Math.sin(t * .005 + k.p)), y = k.y - y0;
    const g = ax.createRadialGradient(x, y, 0, x, y, r); [[0, 1], [.30, .98], [.48, .90], [.62, .74], [.75, .48], [.86, .22], [.94, .07], [1, 0]].forEach(([a, b]) => g.addColorStop(a, `rgba(0,0,0,${b})`)); ax.globalCompositeOperation = 'destination-out'; ax.fillStyle = g; ax.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  /* Wo es noch dunkel ist, färbt die Kerze das Dunkel warm. Danach ein kleiner Schein um die Flamme */
  ax.globalCompositeOperation = 'source-atop';
  for (const k of nah) {
    const r = k.r * 1.95 * eng, x = k.x, y = k.y - y0, g = ax.createRadialGradient(x, y, 0, x, y, r); [[0, 226, 122, 40, .9], [.40, 206, 100, 30, .82], [.60, 150, 62, 18, .66], [.80, 90, 34, 12, .36], [1, 50, 18, 8, 0]].forEach(([p, a, b, c, o]) => g.addColorStop(p, `rgba(${a},${b},${c},${o})`)); ax.fillStyle = g; ax.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  ax.globalCompositeOperation = 'source-over';
  for (const k of nah) {
    const d = himmel(k.m)[3], r = k.r * 1.1 * eng, x = k.x, y = k.y - y0, g = ax.createRadialGradient(x, y, 0, x, y, r); [[0, 255, 200, 112, .40], [.3, 255, 188, 98, .20], [.65, 255, 172, 84, .10], [1, 255, 160, 70, 0]].forEach(([p, a, b, c, o]) => g.addColorStop(p, `rgba(${a},${b},${c},${(o * d).toFixed(3)})`)); ax.fillStyle = g; ax.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
}

/* ---------- Wein: das Glas liegt schon, die Pfütze läuft erst noch. Wo sie hinläuft, werden die Buchstaben hell ---------- */
const wein = $('[data-wein]');
(async () => {
  const x = wein.getContext('2d'), blatt = (b = 1000, h = 1500) => { const c = document.createElement('canvas'); c.width = b; c.height = h; return c.getContext('2d', { willReadFrequently: b < 1000 }); };
  const [bild, weg] = await Promise.all([lade('img/wein.webp'), lade('img/wein-weg.png'), document.fonts.load('800 80px "Sansita Swashed"').catch(() => {})]);
  /* Nass ist, wo es auf weißem Papier dunkel wirkt. Das klare Glas zählt nicht dazu */
  const NB = 500, NH = 750, nass = blatt(NB, NH); nass.fillStyle = '#fff'; nass.fillRect(0, 0, NB, NH); nass.drawImage(bild, 0, 0, NB, NH);
  const nd = nass.getImageData(0, 0, NB, NH); let a = new Float32Array(NB * NH), z = new Float32Array(NB * NH); for (let i = 0; i < a.length; i++) a[i] = 1 - sanft(160, 208, nd.data[i * 4 + 1]);
  /* zweimal weichzeichnen, dann wieder schärfen: glatte Ränder ohne Fransen */
  for (let n = 0; n < 4; n++) { const [reihen, laenge, schritt, sprung] = n % 2 ? [NB, NH, NB, 1] : [NH, NB, 1, NB]; for (let j = 0; j < reihen; j++) { const s = j * sprung; let summe = a[s] * 4; for (let i = 0; i <= 3; i++) summe += a[s + i * schritt]; for (let i = 0; i < laenge; i++) { z[s + i * schritt] = summe / 8; summe += a[s + Math.min(laenge - 1, i + 4) * schritt] - a[s + Math.max(0, i - 4) * schritt]; } } [a, z] = [z, a]; }
  for (let i = 0; i < a.length; i++) nd.data[i * 4 + 3] = 255 * sanft(.42, .62, a[i]); nass.putImageData(nd, 0, 0);
  /* Die Überschrift, Buchstabe für Buchstabe auf die gedrehte Leinwand gelegt */
  const schrift = blatt(), hell = blatt();
  const setzen = () => {
    const r = wein.getBoundingClientRect(), dreh = new DOMMatrix(getComputedStyle(wein).transform), k = 1000 / wein.offsetWidth;
    schrift.setTransform(1, 0, 0, 1, 0, 0); schrift.clearRect(0, 0, 1000, 1500); schrift.translate(500, 750); schrift.rotate(-Math.atan2(dreh.b, dreh.a)); schrift.scale(k, k); schrift.translate(-r.left - r.width / 2, -r.top - r.height / 2); schrift.fillStyle = '#fffaf0';
    for (const zeile of $$('.hallo h1 span:not(.nur-vorleser)')) {
      const s = getComputedStyle(zeile), b = document.createRange(), t = zeile.firstChild; b.selectNodeContents(zeile); schrift.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
      const m = schrift.measureText(t.data), q = b.getBoundingClientRect(), grund = q.top + (q.height - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent;
      for (let i = 0; i < t.length; i++) { b.setStart(t, i); b.setEnd(t, i + 1); schrift.fillText(t.data[i], b.getBoundingClientRect().left, grund); }
    }
  };
  const maske = blatt(weg.width, weg.height); maske.drawImage(weg, 0, 0); const d = maske.getImageData(0, 0, weg.width, weg.height), an = new Float32Array(weg.width * weg.height); for (let i = 0; i < an.length; i++) an[i] = d.data[i * 4] / 254;
  const male = f => {
    for (let i = 0; i < an.length; i++) d.data[i * 4 + 3] = an[i] < .012 ? 255 : 255 * klemme((f - an[i]) / .055, 0, 1);
    maske.putImageData(d, 0, 0); hell.globalCompositeOperation = 'source-over'; hell.clearRect(0, 0, 1000, 1500); hell.drawImage(schrift.canvas, 0, 0); hell.globalCompositeOperation = 'destination-in'; hell.drawImage(nass.canvas, 0, 0, 1000, 1500);
    x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, 1000, 1500); x.drawImage(bild, 0, 0); x.drawImage(hell.canvas, 0, 0); x.globalCompositeOperation = 'destination-in'; x.drawImage(maske.canvas, 0, 0, 1000, 1500);
  };
  let stand = ruhig ? 1.09 : 0, breite = html.clientWidth; setzen();
  addEventListener('resize', () => { if (html.clientWidth === breite && breite < 820) return; breite = html.clientWidth; setzen(); if (stand >= 1.09) male(stand); });
  if (ruhig) { male(stand); return; }
  const t0 = performance.now() + 420, dauer = 6200;
  (function lauf(t) { const p = klemme((t - t0) / dauer, 0, 1); stand = p < 1 ? (1 - Math.pow(1 - p, 2.7)) * 1.09 : 1.09; male(stand); if (p < 1) requestAnimationFrame(lauf); })(performance.now());
})().catch(() => {});

/* ---------- Flecken: Umriss aus Wellen und Rauschen, Soße bekommt Dicke und Glanz ---------- */
const lage = $('[data-flecken]');
const zufall = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
function rauschen(r) { const g = new Float32Array(4096); for (let i = 0; i < 4096; i++) g[i] = r(); return (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), a = x - xi, b = y - yi, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b), h = (p, q) => g[((p & 63) + (q & 63) * 64)]; return misch(misch(h(xi, yi), h(xi + 1, yi), u), misch(h(xi, yi + 1), h(xi + 1, yi + 1), u), v); }; }
const ART = {
  tomate: { rand: [232, 112, 34], rk: .32, dick: [206, 40, 14], tief: [150, 18, 6], stueck: .22 },
  pesto: { rand: [150, 158, 46], rk: .28, dick: [92, 128, 34], tief: [46, 76, 16], stueck: .5 },
  oel: { rand: [168, 140, 34], rk: .30 }, wein: { rand: [122, 16, 52], rk: .62 }, kaffee: { rand: [92, 48, 20], rk: .62 }
};
function fleck(x, y, gr, art, saat, still) {
  const a = ART[art], z = zufall(saat || Math.random() * 1e9), n = rauschen(z), w = []; for (let k = 2; k < 10; k++) w.push([k, (z() - .5) * .5 / Math.pow(k, .72), z() * 6.283]);
  const f = Math.min(2, window.devicePixelRatio || 1), feld = Math.ceil(gr * 4.4), P = Math.round(feld * f), m = P / 2, tropfen = []; const dr = z() * 6.283;
  for (let i = 0, z2 = 3 + z() * 6; i < z2; i++) { const g = dr + (z() - .5) * 2.4, e = gr * (1.22 + z() * .75); tropfen.push([Math.cos(g) * e, Math.sin(g) * e, gr * (.03 + z() * z() * .13)]); }
  const mache = (malen, klasse) => { const c = document.createElement('canvas'); c.width = c.height = P; const cx = c.getContext('2d'), d = cx.createImageData(P, P); malen(d.data); cx.putImageData(d, 0, 0); c.className = klasse; c.style.cssText = `left:${(x - feld / 2).toFixed(1)}px;top:${(y - feld / 2).toFixed(1)}px;width:${feld}px;height:${feld}px`; if (still) c.style.animation = 'none'; lage.appendChild(c); };
  /* Abstand zum Umriss: 1 ist der Rand */
  const umriss = (px, py, dehn, rau) => { const r = Math.hypot(px, py), t = Math.atan2(py, px); let R = 1; for (const [k, s, ph] of w) R += s * Math.sin(k * t + ph) * .5; R *= gr * dehn * (1 + (n(px * rau + 20, py * rau + 9) - .5) * .30); let e = r / R; for (const [tx, ty, tr] of tropfen) { const q = Math.hypot(px - tx, py - ty) / (tr * (dehn > 1 ? 1.5 : 1)); if (q < e) e = q; } return e; };
  mache(d => { for (let j = 0, i = 0; j < P; j++) for (let k = 0; k < P; k++, i += 4) {
    const px = (k - m) / f, py = (j - m) / f; if (px * px + py * py > gr * gr * 4.8) continue; const e = umriss(px, py, a.dick ? 1.28 : 1, .11), in_ = 1 - sanft(.955, 1.02, e); if (in_ <= 0) continue;
    const saum = Math.exp(-Math.pow((e - .955) / .045, 2)), fl = .74 + .5 * n(px * .05 + 3, py * .05 + 8) - .24 * (1 - e); d[i] = a.rand[0]; d[i + 1] = a.rand[1]; d[i + 2] = a.rand[2]; d[i + 3] = 255 * klemme(in_ * a.rk * (fl * (a.dick ? .9 : .66) + saum * (a.dick ? .5 : .95)), 0, 1); } }, 'nass');
  if (a.dick) mache(d => {
    const h = new Float32Array(P * P); for (let j = 0, i = 0; j < P; j++) for (let k = 0; k < P; k++, i++) { const px = (k - m) / f, py = (j - m) / f; if (px * px + py * py > gr * gr * 4.8) { h[i] = -1; continue; } const e = umriss(px, py, .86, .16); h[i] = e >= 1 ? -1 : Math.pow(1 - e, .40) * .8 + (n(px * .10, py * .10) - .5) * a.stueck * 1.15 * sanft(0, .4, 1 - e) + (n(px * .27, py * .27) - .5) * a.stueck * .34; }
    for (let j = 1, i = 0; j < P - 1; j++) for (let k = 1; k < P - 1; k++) { i = j * P + k; const o = i * 4; if (h[i] < 0) { const s = h[i - Math.round(1.6 * f) - Math.round(2 * f) * P]; if (s > 0) { d[o] = 60; d[o + 1] = 20; d[o + 2] = 10; d[o + 3] = 58; } continue; }
      const gx = (h[i + 1] - h[i - 1]) * f, gy = (h[i + P] - h[i - P]) * f, l = 1 / Math.sqrt(1 + (gx * gx + gy * gy) * 26), nx = -gx * 5.1 * l, ny = -gy * 5.1 * l, li = klemme(.62 + (nx * -.5 + ny * -.62) * .62, 0, 1.2), gl = Math.pow(klemme(nx * -.42 + ny * -.52 + l * .74, 0, 1), 26), s = klemme(h[i], 0, 1);
      for (let q = 0; q < 3; q++) d[o + q] = klemme(misch(a.tief[q], a.dick[q], .25 + s * .85) * (.5 + li * .78) + 236 * gl * .62, 0, 255); d[o + 3] = 255 * sanft(0, .20, h[i] + .02); } }, 'klecks');
}
function ring(x, y, r, art) {
  const a = ART[art], z = zufall(Math.random() * 1e9), n = rauschen(z), f = Math.min(2, window.devicePixelRatio || 1), feld = Math.ceil(r * 2.3), P = Math.round(feld * f), c = document.createElement('canvas'); c.width = c.height = P; const cx = c.getContext('2d'), d = cx.createImageData(P, P), luecke = z() * 6.283;
  for (let j = 0, i = 0; j < P; j++) for (let k = 0; k < P; k++, i += 4) { const px = (k - P / 2) / f, py = (j - P / 2) / f, e = Math.hypot(px, py) - r + (n(px * .03 + 5, py * .03 + 5) - .5) * 2.4; if (Math.abs(e) > 9) continue; const t = Math.atan2(py, px), voll = .35 + .75 * n(Math.cos(t) * 2.4 + 9, Math.sin(t) * 2.4 + 9) - .55 * Math.pow(Math.max(0, Math.cos(t - luecke)), 8), br = 1.5 + 2.6 * n(Math.cos(t) * 3 + 30, Math.sin(t) * 3 + 30); d.data[i] = a.rand[0]; d.data[i + 1] = a.rand[1]; d.data[i + 2] = a.rand[2]; d.data[i + 3] = 255 * klemme(voll, 0, 1) * .62 * (Math.exp(-Math.pow(e / br, 2)) * .7 + Math.exp(-Math.pow((e - br * 1.1) / 1.1, 2)) * .5); }
  cx.putImageData(d, 0, 0); c.className = 'ring'; c.style.cssText = `left:${x - feld / 2}px;top:${y - feld / 2}px;width:${feld}px;height:${feld}px`; lage.appendChild(c);
}
let zUhrwerk = 0; const kurz = () => { zettel.classList.remove('kurz'); clearTimeout(zUhrwerk); zUhrwerk = setTimeout(() => zettel.classList.add('kurz'), 3800); }; new MutationObserver(kurz).observe(zText, { childList: true }); kurz();
let anzahl = 0; const SAGT = { 1: 'Na also.', 2: 'Noch einer.', 3: 'Es wird gemütlich.', 5: 'Jetzt schmeckt es dir.', 8: 'Nonna ist stolz.', 12: 'Willst du ein Lätzchen?', 16: 'Das war jetzt Absicht.' };
const zaehle = () => { zText.textContent = anzahl === 0 ? 'Noch alles sauber.' : anzahl === 1 ? '1 Fleck. Na also.' : anzahl + ' Flecken. ' + (SAGT[anzahl] || SAGT[Object.keys(SAGT).filter(k => k <= anzahl).pop()]); };
const artBei = m => m < 1110 ? 'tomate' : m < 1150 ? 'oel' : m < 1200 ? (Math.random() < .5 ? 'pesto' : 'tomate') : m < 1275 ? 'tomate' : m < 1320 ? (Math.random() < .5 ? 'wein' : 'tomate') : m < 1355 ? 'wein' : 'kaffee';
function klecker(cx, cy, gr) { const r = tisch.getBoundingClientRect(), x = cx - r.left, y = cy - r.top; fleck(x, y, gr, artBei(minuten(y))); }
tisch.addEventListener('click', e => {
  const teller = e.target.closest('.serviert'); if (teller && !e.target.closest('[data-karte]')) { teller.classList.remove('ruck'); void teller.offsetWidth; teller.classList.add('ruck'); return; }
  if (e.target.closest('a, button, input, li, [data-teller], [data-bon]') || String(getSelection())) return;
  klecker(e.clientX, e.clientY, 20 + Math.random() * 26); anzahl++; zaehle(); schreibeBon();
  if (anzahl >= 20) { zText.textContent = 'Wir holen neues Papier.'; setTimeout(() => { lage.classList.add('frisch'); setTimeout(() => { lage.replaceChildren(); lage.classList.remove('frisch'); anzahl = 0; zaehle(); schreibeBon(); }, ruhig ? 0 : 820); }, 900); }
});

/* ---------- Gabel statt Mauszeiger. Wer schnell fuchtelt, tropft ---------- */
const gabel = $('[data-gabel]');
if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  html.classList.add('gabel-an'); gabel.hidden = false; gabel.classList.add('weg'); let zx = 0, zy = 0, x = 0, y = 0, sw = 0, vx = 0, da = false, seit = 0, getropft = 0, wach = false;
  const SX = .40, SY = .36;
  const lauf = () => { const ox = x, oy = y; x += (zx - x) * (ruhig ? 1 : .42); y += (zy - y) * (ruhig ? 1 : .42); vx = x - ox; sw += (klemme(vx * .9, -24, 24) - sw) * .16; gabel.style.transform = `translate3d(${(x - 176 * SX).toFixed(1)}px,${(y - 205 * SY).toFixed(1)}px,0) scaleX(-1) rotate(${(-sw).toFixed(2)}deg)`;
    seit += Math.hypot(x - ox, y - oy); if (!ruhig && da && Math.hypot(x - ox, y - oy) > 26 && seit > 900 && getropft < 60) { seit = 0; getropft++; klecker(x + 6, y + 30, 3 + Math.random() * 5); }
    if (Math.abs(zx - x) + Math.abs(zy - y) > .2 || Math.abs(sw) > .1) requestAnimationFrame(lauf); else wach = false; };
  addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; zx = e.clientX; zy = e.clientY; const el = e.target, frei = el.closest && el.closest('[data-tisch]') && !el.closest('a, .knopf, .kerze, .glas, .tasse, [data-bon]'); if (frei && !da) { x = zx; y = zy; } da = !!frei; gabel.classList.toggle('weg', !da); if (!wach) { wach = true; requestAnimationFrame(lauf); } }, { passive: true });
  html.addEventListener('pointerleave', () => { da = false; gabel.classList.add('weg'); });
  addEventListener('scroll', () => { if (!da) return; const el = document.elementFromPoint(zx, zy); if (!el || !el.closest('[data-tisch]')) { da = false; gabel.classList.add('weg'); } }, { passive: true });
}

/* ---------- Servieren ---------- */
const teller = $$('.serviert');
if (!ruhig && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); const t = e.target._t; setTimeout(() => t.classList.remove('kommt'), t._w || 0); }), { rootMargin: '0px 60px -12% 60px', threshold: .02 });
  teller.forEach(t => { const w = document.createElement('i'); w.style.cssText = `position:absolute;left:0;width:1px;height:${Math.max(80, t.offsetHeight * .7)}px;top:0;pointer-events:none`; let y = 0; const s = t.closest('section'); for (let n = t; n && n !== s; n = n.offsetParent) y += n.offsetTop; w.style.top = y + 'px'; s.appendChild(w); w._t = t; t.classList.add('kommt'); t._w = t.closest('.pasta__teller') ? 60 : t.closest('.hallo') ? 260 : 0; io.observe(w); });
}

/* ---------- Kerze, Glas und Tasse lassen sich verschieben ---------- */
$$('.kerze, .glas, .tasse').forEach(el => {
  const k = kerzen.find(q => q.el === el), kreis = el.dataset.ring; let dx = 0, dy = 0, sx = 0, sy = 0, id = null, weit = 0;
  const mitte = () => { let x = el.offsetWidth / 2, y = el.offsetHeight / 2; for (let n = el; n && n !== tisch; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; } return [x + dx, y + dy]; };
  const setz = () => { el.style.setProperty('--x', dx.toFixed(1) + 'px'); el.style.setProperty('--y', dy.toFixed(1) + 'px'); if (k) { k.dx = dx; k.dy = dy; ortKerze(k); } licht(); };
  const lassRing = () => { if (!kreis) return; const [x, y] = mitte(), b = el.offsetWidth; if (kreis === 'wein') ring(x + b * .02, y + b * .05, b * .20, 'wein'); else ring(x - b * .06, y + b * .02, b * .30, 'kaffee'); };
  const grenze = () => { const [x, y] = mitte(), b = el.offsetWidth / 2; dx += klemme(x, b * .6, tisch.clientWidth - b * .6) - x; dy += klemme(y, b, tischHoch - b) - y; };
  el.addEventListener('pointerdown', e => { if (e.button) return; id = e.pointerId; el.setPointerCapture(id); sx = e.clientX - dx; sy = e.clientY + scrollY - dy; weit = 0; el.classList.add('haelt'); lassRing(); });
  el.addEventListener('pointermove', e => { if (e.pointerId !== id) return; const nx = e.clientX - sx, ny = e.clientY + scrollY - sy; weit += Math.abs(nx - dx) + Math.abs(ny - dy); dx = nx; dy = ny; grenze(); setz(); });
  const los = e => { if (e.pointerId !== id) return; id = null; el.classList.remove('haelt'); if (weit > 12) lassRing(); };
  el.addEventListener('pointerup', los); el.addEventListener('pointercancel', los);
  el.addEventListener('keydown', e => { const r = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!r) return; e.preventDefault(); if (!e.repeat) lassRing(); dx += r[0] * 24; dy += r[1] * 24; grenze(); setz(); });
});

/* ---------- Bestellen: Kuli kreist ein, Nino schreibt mit ---------- */
const KRINGEL = ['M14 30C40 6 170 2 240 8c60 6 66 34 6 42C170 60 40 58 14 40 0 28 40 10 120 5', 'M286 26C270 4 120-2 48 8-8 18-4 46 60 52c80 8 200 6 226-18 10-16-40-28-110-30', 'M22 14C70-2 220 0 276 14c32 12 14 34-40 38C150 60 30 60 10 40-2 24 26 8 74 4'];
const bestellt = new Map(), liste = $('[data-bon-liste]'), bSatz = $('[data-bon-satz]'), bSumme = $('[data-bon-summe]'); let leer = false, zuletzt = '';
$$('[data-karte] li').forEach((li, i) => {
  const b = $('b', li), k = document.createElement('button'); k.type = 'button'; k.textContent = b.textContent; k.setAttribute('aria-pressed', 'false'); b.replaceWith(k);
  k.insertAdjacentHTML('afterend', `<svg class="kringel" viewBox="9 1 272 58" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" vector-effect="non-scaling-stroke" d="${KRINGEL[i % 3]}"/></svg>`);
  k.addEventListener('click', () => { const an = !bestellt.has(li.dataset.name); if (an) bestellt.set(li.dataset.name, +li.dataset.preis); else bestellt.delete(li.dataset.name); li.classList.toggle('bestellt', an); k.setAttribute('aria-pressed', an); zuletzt = an ? li.dataset.name : ''; schreibeBon(); if (an) zText.textContent = [`${li.dataset.name}. Notiert.`, `${li.dataset.name}. Gute Wahl.`, `${li.dataset.name}. Sagt Nino immer.`][bestellt.size % 3]; else zaehle(); });
});
function schreibeBon() {
  const alles = bestellt.size ? [...bestellt] : [['Focaccia', 6], ['Spaghetti', 12], ['Ragù', 15.5], ['Hauswein 0,5', 14], ['Tiramisù', 7.5]]; let summe = 0;
  bSatz.textContent = bestellt.size ? 'Das hattet ihr:' : 'Für zwei, wie immer:';
  liste.replaceChildren(...alles.map(([n, p]) => { const li = document.createElement('li'), frei = p === 0 || (leer && n === 'Tiramisù'); if (!frei) summe += p; const s = document.createElement(frei && p ? 's' : 'em'); s.textContent = n; const e = document.createElement('em'); e.textContent = frei ? 'geschenkt' : euro(p); li.append(s, e); if (n === zuletzt) li.className = 'neu'; return li; }));
  if (leer && !alles.some(a => a[0] === 'Tiramisù')) { const li = document.createElement('li'); li.innerHTML = '<em>Tiramisù</em><em>geschenkt</em>'; liste.append(li); }
  if (anzahl) { const li = document.createElement('li'); li.innerHTML = `<em>${anzahl === 1 ? '1 Fleck' : anzahl + ' Flecken'}</em><em>geschenkt</em>`; liste.append(li); }
  bSumme.textContent = euro(summe);
}
schreibeBon();

/* ---------- Aufessen ---------- */
(async () => {
  const rahmen = $('[data-teller]'), c = $('[data-voll]'), x = c.getContext('2d', { willReadFrequently: true }), knopf = $('[data-hilfe]'), lob = $('[data-lob]'), lobtext = $('[data-lobtext]'), vorher = lobtext.innerHTML; let voll, fertig = false, alt = null, zaehler = 0, laeuft = false;
  await new Promise(ja => { if (!('IntersectionObserver' in window)) return ja(); const io = new IntersectionObserver(e => { if (e[0].isIntersecting) { io.disconnect(); ja(); } }, { rootMargin: '900px' }); io.observe(rahmen); });
  voll = await lade('img/teller-voll.webp'); const auf = () => { x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, 800, 1200); x.drawImage(voll, 0, 0); }; auf();
  const probe = document.createElement('canvas'); probe.width = 32; probe.height = 48; const px = probe.getContext('2d', { willReadFrequently: true });
  const rest = () => { px.clearRect(0, 0, 32, 48); px.drawImage(c, 0, 0, 32, 48); const d = px.getImageData(0, 0, 32, 48).data; let s = 0, g = 0; for (let j = 0; j < 48; j++) for (let i = 0; i < 32; i++) { const a = i * 25 + 12 - 64, b = j * 25 + 12 - 600; if (a * a + b * b < 500 * 500) { g++; if (d[(j * 32 + i) * 4 + 3] > 110) s++; } } return s / g; };
  /* vier Zinken plus breite Bahn */
  const strich = (a, b, br = 96) => { x.globalCompositeOperation = 'destination-out'; x.lineCap = 'round'; x.lineJoin = 'round'; const w = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2; x.lineWidth = br; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0] + .1, b[1]); x.stroke(); x.lineWidth = 15; for (const q of [-.72, -.58, .58, .72]) { const ox = Math.cos(w) * br * q, oy = Math.sin(w) * br * q; x.beginPath(); x.moveTo(a[0] + ox, a[1] + oy); x.lineTo(b[0] + ox + .1, b[1] + oy); x.stroke(); } };
  const ort = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 800, (e.clientY - r.top) / r.height * 1200]; };
  const ende = () => { if (fertig) return; fertig = true; leer = true; let a = 1; (function f() { a -= ruhig ? 1 : .06; x.globalCompositeOperation = 'destination-out'; x.globalAlpha = .16; x.fillRect(0, 0, 800, 1200); x.globalAlpha = 1; if (a > 0) requestAnimationFrame(f); else x.clearRect(0, 0, 800, 1200); })(); lob.textContent = 'Brav'; lobtext.textContent = 'Das Tiramisù geht aufs Haus. Nino hat es schon auf der Rechnung durchgestrichen.'; knopf.textContent = 'Nachschlag'; schreibeBon(); };
  const pruefe = () => { if (!fertig && rest() < .16) ende(); };
  const biss = p => { const z = [p[0] + (Math.random() - .5) * 60, p[1] + (Math.random() - .5) * 60]; for (let i = 0; i < 3; i++) { const w = Math.random() * 6.28; strich([z[0] - Math.cos(w) * 70, z[1] - Math.sin(w) * 70], [z[0] + Math.cos(w) * 70, z[1] + Math.sin(w) * 70], 120); } };
  rahmen.addEventListener('pointermove', e => { if (fertig || laeuft) return; if (e.pointerType === 'touch' && !e.pressure) return; const p = ort(e); if (alt && Math.hypot(p[0] - alt[0], p[1] - alt[1]) < 400) strich(alt, p); alt = p; if (++zaehler % 12 === 0) pruefe(); });
  rahmen.addEventListener('pointerleave', () => { alt = null; pruefe(); });
  rahmen.addEventListener('pointerdown', e => { alt = ort(e); }); rahmen.addEventListener('pointerup', e => { if (e.pointerType === 'touch') alt = null; });
  rahmen.addEventListener('click', e => { if (fertig || laeuft) return; biss(ort(e)); pruefe(); });
  knopf.addEventListener('click', () => {
    if (laeuft) return;
    if (fertig) { fertig = false; auf(); lob.textContent = 'Iss auf'; lobtext.innerHTML = vorher; knopf.textContent = 'Nino, hilf mir'; return; }
    if (ruhig) { ende(); return; } laeuft = true; const t0 = performance.now(); let v = null;
    (function f(t) { const p = klemme((t - t0) / 2900, 0, 1), w = p * 6.283 * 6.5, r = 30 + p * 490, n = [64 + Math.abs(Math.cos(w)) * r, 600 + Math.sin(w) * r]; if (v) strich(v, n, 130); v = n; if (p < 1) requestAnimationFrame(f); else { laeuft = false; ende(); } })(t0);
  });
})().catch(() => {});

/* ---------- Gastraum: Grundbild und je Tisch eine Lichtebene ---------- */
const TISCHE = [
  [1, .1278, .1591, 2, .080, .135, 'am Fenster, in der Ecke. Gut für erste Dates und für Kündigungen.'], [2, .3172, .1591, 2, .080, .135, 'am Fenster. Du siehst, wer zu spät kommt.'], [3, .5066, .1591, 2, .080, .135, 'am Fenster. Hier hat 2014 jemand Ja gesagt.'],
  [4, .7216, .2152, 4, .126, .146, 'am Fenster, für vier. Erst Sonne, dann Kerze.'], [5, .1468, .4621, 4, .088, .206, 'an der Wand. Ruhig, bis Nino singt.'], [6, .3551, .4773, 4, .124, .198, 'rund. Hier kommen alle an das Brot.', 1],
  [7, .5729, .4773, 4, .126, .146, 'mittendrin. Alle werden fragen, was du da auf dem Teller hast.'], [11, .7623, .4773, 4, .088, .206, 'an der Küche. Man hört Carla schimpfen. Kostet nichts extra.'],
  [9, .2036, .7803, 2, .084, .130, 'an der Tür. Falls du schnell wegmusst.'], [8, .4356, .8030, 6, .200, .150, 'für sechs. Für Geburtstage und Familien, die noch miteinander reden.'], [10, .6866, .7803, 4, .088, .206, 'an der Theke. Der Kaffee hat es hier nicht weit.']
];
const LICHT = { 1: [0, 0], 2: [213, 0], 3: [546, 0], 4: [925, 0], 5: [0, 163], 6: [280, 179], 7: [663, 179], 8: [421, 538], 9: [13, 513], 10: [863, 513], 11: [996, 179] };
const rl = $('[data-raumleinwand]'), rx = rl.getContext('2d'), rahmen = $('[data-raumbild]'), plaetze = $('[data-tische]'), buch = $('[data-buch]'), satz = $('[data-buch-satz]'), hochkant = matchMedia('(max-width: 819px)');
const wahl = { leute: 2, tag: null, zeit: '19:30', tisch: null }; let grund = null; const glut = {}, stand = {}, ziel = {}; TISCHE.forEach(t => { stand[t[0]] = 0; ziel[t[0]] = 0; });
const knoepfe = TISCHE.map(t => { const b = document.createElement('button'); b.type = 'button'; b.className = 'platz' + (t[7] ? ' rund' : ''); b.innerHTML = `<span>Tisch ${t[0]}</span>`; b.addEventListener('click', () => { wahl.tisch = t[0]; zeigeRaum(); }); plaetze.appendChild(b); return b; });
function setzePlaetze() {
  const h = hochkant.matches; rl.width = h ? 1100 : 1760; rl.height = h ? 1760 : 1100;
  /* Im Hochformat dreht sich der Raum um 90 Grad: links wird oben */
  TISCHE.forEach((t, i) => { const [x, y, b, l] = h ? [1 - t[2], t[1], t[5], t[4]] : [t[1], t[2], t[4], t[5]]; knoepfe[i].style.cssText = `left:${x * 100}%;top:${y * 100}%;width:${b * 100}%;height:${l * 100}%`; }); maleRaum(performance.now());
}
let raumDa = false, raumLauf = 0;
function maleRaum(t) {
  if (!grund) return; const h = hochkant.matches; rx.setTransform(1, 0, 0, 1, 0, 0); if (h) { rx.translate(1100, 0); rx.rotate(Math.PI / 2); } rx.globalCompositeOperation = 'source-over'; rx.globalAlpha = 1; rx.drawImage(grund, 0, 0); rx.globalCompositeOperation = 'lighter';
  TISCHE.forEach(([n], i) => { const g = glut[n]; if (!g || stand[n] < .01) return; const f = ruhig ? 1 : .93 + .045 * Math.sin(t * .0071 + i * 2.1) + .03 * Math.sin(t * .0163 + i * 4.7); rx.globalAlpha = klemme(stand[n] * f * (wahl.tisch === n ? 1 : wahl.tisch ? .8 : .92), 0, 1); rx.drawImage(g, LICHT[n][0], LICHT[n][1]); }); rx.globalAlpha = 1;
}
function raumSchritt(t) { raumLauf = 0; let los = false; TISCHE.forEach(([n]) => { const d = ziel[n] - stand[n]; if (Math.abs(d) > .004) { stand[n] += d * (ruhig ? 1 : .09); los = true; } else stand[n] = ziel[n]; }); maleRaum(t); if (raumDa && (los || !ruhig)) raumLauf = requestAnimationFrame(raumSchritt); }
const weckRaum = () => { if (raumDa && !raumLauf) raumLauf = requestAnimationFrame(raumSchritt); };
new IntersectionObserver(e => { raumDa = e[0].isIntersecting; if (raumDa) { if (!grund) ladeRaum(); weckRaum(); } }, { rootMargin: '500px' }).observe(rahmen);
let geladen = false; async function ladeRaum() { if (geladen) return; geladen = true; const [b, ...l] = await Promise.all([lade('img/raum.webp'), ...TISCHE.map(t => lade(`img/licht-${t[0]}.webp`))]); grund = b; l.forEach((g, i) => { glut[TISCHE[i][0]] = g; }); maleRaum(performance.now()); weckRaum(); }

const TAG = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'], TAGE = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'], ABEND = ['18:00', '18:30', '19:00', '19:30', '20:00', '20:30'], MITTAG = ['12:00', '12:30', '13:00', '13:30', '14:00'];
const heute = new Date(), tage = []; for (let i = 0; tage.length < 6; i++) { const d = new Date(heute.getFullYear(), heute.getMonth(), heute.getDate() + i); if (d.getDay() === 1) continue; if (i === 0 && heute.getHours() >= (d.getDay() === 0 ? 13 : 20)) continue; tage.push(d); }
wahl.tag = tage[0];
const radio = (ort, name, werte, text, gilt, tu) => { ort.replaceChildren(...werte.map((w, i) => { const l = document.createElement('label'), r = document.createElement('input'), s = document.createElement('span'); r.type = 'radio'; r.name = name; r.id = `${name}-${i}`; r.checked = gilt(w); s.textContent = text(w); r.addEventListener('change', () => { tu(w); zeigeRaum(); }); l.append(r, s); return l; })); };
const zeiten = () => { let l = wahl.tag.getDay() === 0 ? MITTAG : ABEND; if (wahl.tag.toDateString() === heute.toDateString()) l = l.filter(z => +z.slice(0, 2) * 60 + +z.slice(3) > heute.getHours() * 60 + heute.getMinutes() + 15); if (!l.includes(wahl.zeit)) wahl.zeit = l[Math.min(l.length - 1, 3)]; radio($('[data-zeiten]'), 'zeit', l, z => z, z => z === wahl.zeit, z => { wahl.zeit = z; }); };
const frei = n => { const t = TISCHE.find(q => q[0] === n); if (t[3] < wahl.leute || (t[3] === 6 && wahl.leute < 5) || (t[3] === 4 && wahl.leute < 2)) return false; const s = zufall(n * 7919 + wahl.tag.getDate() * 131 + wahl.tag.getMonth() * 17 + wahl.zeit.charCodeAt(1) * 53 + wahl.zeit.charCodeAt(3) * 11)(); return n === 8 ? s > .12 : s > .34; };
function zeigeRaum() {
  if (wahl.tisch && !frei(wahl.tisch)) wahl.tisch = null; const an = TISCHE.filter(t => frei(t[0])).map(t => t[0]);
  TISCHE.forEach((t, i) => { const f = an.includes(t[0]), b = knoepfe[i]; ziel[t[0]] = f ? 1 : 0; b.disabled = !f; b.setAttribute('aria-pressed', wahl.tisch === t[0]); b.setAttribute('aria-label', `Tisch ${t[0]}, ${t[3]} Plätze, ${f ? 'frei' : 'nicht frei'}. ${t[6]}`); });
  const t = TISCHE.find(q => q[0] === wahl.tisch), wer = wahl.leute === 1 ? 'eine Person' : ['', '', 'zwei', 'drei', 'vier', 'fünf', 'sechs'][wahl.leute] + ' Leute', wann = `${TAGE[wahl.tag.getDay()]}, ${wahl.zeit} Uhr`;
  satz.textContent = t ? `Tisch ${t[0]}, ${t[6]}` : an.length ? `${wann}, ${wer}. ${an.length === 1 ? 'Ein Tisch ist' : an.length + ' Tische sind'} noch frei. Tipp auf eine Kerze.` : `${wann}, ${wer}. Da ist alles voll. Nimm eine andere Uhrzeit.`;
  $('[data-buchen]').textContent = t ? `Tisch ${t[0]} eintragen, ${TAG[wahl.tag.getDay()]} ${wahl.zeit}` : 'Tisch eintragen'; weckRaum(); if (ruhig) raumSchritt(0);
}
radio($('[data-leute]'), 'leute', [1, 2, 3, 4, 5, 6], n => n, n => n === 2, n => { wahl.leute = n; });
radio($('[data-tage]'), 'tag', tage, d => d.toDateString() === heute.toDateString() ? 'Heute' : `${TAG[d.getDay()]} ${d.getDate()}.${d.getMonth() + 1}.`, d => d === wahl.tag, d => { wahl.tag = d; zeiten(); });
zeiten(); setzePlaetze(); zeigeRaum(); hochkant.addEventListener('change', setzePlaetze);
buch.addEventListener('submit', e => { if (wahl.tisch) return; e.preventDefault(); e.stopPropagation(); satz.textContent = 'Fast. Tipp erst noch auf einen Tisch, an dem eine Kerze brennt.'; rahmen.scrollIntoView({ behavior: ruhig ? 'auto' : 'smooth', block: 'center' }); }, true);

/* ---------- Offen oder zu, nach Frankfurter Zeit ---------- */
(() => {
  const j = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Berlin' })), t = j.getDay(), m = j.getHours() * 60 + j.getMinutes(), plan = d => d === 1 ? null : d === 0 ? [720, 960] : [1080, 1380], h = plan(t), o = $('[data-offen]'), u = v => v / 60;
  if (h && m >= h[0] && m < h[1]) o.textContent = `Jetzt gerade offen, noch bis ${u(h[1])} Uhr.`; else if (h && m < h[0]) o.textContent = `Heute ab ${u(h[0])} Uhr. Der Ofen läuft schon.`;
  else { let d = 1; while (!plan((t + d) % 7)) d++; o.textContent = `Jetzt gerade zu. ${d === 1 ? 'Morgen' : TAGE[(t + d) % 7]} wieder ab ${u(plan((t + d) % 7)[0])} Uhr.`; }
})();

/* ---------- Taktgeber ---------- */
let geplant = false;
function licht() { if (!geplant) { geplant = true; requestAnimationFrame(t => { geplant = false; maleAbend(t); }); } }
function rolle() {
  const y = scrollY - tischOben, m = minuten(y + innerHeight * .55); zUhr.textContent = alsUhr(y < 30 ? 1080 : m); zettel.classList.toggle('weg', y + innerHeight * .8 > tischHoch); licht();
}
new IntersectionObserver(e => { sichtbar = e[0].isIntersecting; }).observe(tisch);
if (!ruhig) (function flacker(t) { if (sichtbar && t - letztesLicht > 40 && minuten(scrollY - tischOben + vh) > 1140) { letztesLicht = t; maleAbend(t); } requestAnimationFrame(flacker); })(0);
const neu = () => { lichtgroesse(); messen(); rolle(); };
addEventListener('scroll', rolle, { passive: true }); addEventListener('resize', neu); addEventListener('load', neu); neu(); if (document.fonts) document.fonts.ready.then(neu);
new ResizeObserver(() => { messen(); licht(); }).observe(tisch);
})();
