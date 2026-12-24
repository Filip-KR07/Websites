/* Ponyhof: Pony schneiden, Preise nach Länge, Farbkarte, Köpfe, Öffnungszeiten. Die Haare selbst stecken in haar.js. */
(() => {
  'use strict';
  const $ = (s, w = document) => w.querySelector(s), $$ = (s, w = document) => [...w.querySelectorAll(s)], klemme = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches, feinZeiger = matchMedia('(hover: hover) and (pointer: fine)').matches, wurzel = document.documentElement, zufall = (a, b) => a + Math.random() * (b - a);

  /* Jede Haarfarbe bringt ihre Seitenfarben mit: Grund, Tinte, zweite Fläche, dunkle Fläche, helle Schrift darauf */
  const THEMEN = [
    { name: 'Kupfer', haar: ['#2c0d06', '#a53f17', '#ea9150'], f: ['#b9e6d3', '#0f2c25', '#f7c4cd', '#0f2c25', '#b9e6d3'] },
    { name: 'Platin', haar: ['#5d4a2c', '#cfb27c', '#fff1cc'], f: ['#11523f', '#f8f1d8', '#f3b8c4', '#2a0f1b', '#f8f1d8'] },
    { name: 'Rabe', haar: ['#04050b', '#121a31', '#4a6ca8'], f: ['#eef04f', '#10142e', '#b5d2ff', '#10142e', '#eef04f'] },
    { name: 'Kaugummi', haar: ['#5a0f35', '#dd3f86', '#ffb1cf'], f: ['#2340c9', '#fff0f6', '#ffd9a8', '#141f5c', '#ffc9df'] },
    { name: 'Kirsche', haar: ['#1c0206', '#7a0f20', '#df4a56'], f: ['#ffbccb', '#3a0612', '#cfe8ff', '#3a0612', '#ffbccb'] },
    { name: 'Frosch', haar: ['#071a0b', '#2f7a33', '#a5e08a'], f: ['#ffcf4a', '#1c2a10', '#d5efdc', '#17301a', '#ffcf4a'] },
    { name: 'Omas Silber', haar: ['#1d2126', '#7c858d', '#e6ecf1'], f: ['#ff7a4d', '#1f0c05', '#d9e3ea', '#2b1a14', '#ffd8c8'] },
    { name: 'Espresso', haar: ['#0d0604', '#3f2316', '#a0714f'], f: ['#a9d4f5', '#14202b', '#ffe08a', '#1f130d', '#a9d4f5'] }
  ];
  let thema = 0; const koepfeMitHaar = [];
  let laeufe = 0;
  function faerbe(i) {
    if (ruhig || !document.startViewTransition || document.hidden) return streiche(i);
    const n = ++laeufe; wurzel.classList.add('faerbt'); const v = document.startViewTransition(() => streiche(i)); v.ready.catch(() => {}); v.finished.catch(() => {}).then(() => { if (n === laeufe) wurzel.classList.remove('faerbt'); });
  }
  function streiche(i) {
    thema = (i + THEMEN.length) % THEMEN.length; const t = THEMEN[thema]; ['grund', 'tinte', 'flaeche', 'dunkel', 'hell'].forEach((n, k) => wurzel.style.setProperty('--' + n, t.f[k])); wurzel.style.setProperty('--haar', t.haar[1]);
    koepfeMitHaar.forEach(h => h.faerbe(t.haar)); $$('[data-farbliste] button').forEach((b, k) => b.setAttribute('aria-pressed', k === thema));
  }
  const kann = !!document.createElement('canvas').getContext('webgl2') && !!window.Haar; if (!kann) wurzel.classList.add('ohne-gl');
  const FEIN = { haare: 44, dicke: 1.25, abstand: 9, kamm: 80, ruhig };

  /* ---------- Anfang: der Pony ---------- */
  const flaeche = $('[data-flaeche]'), schere = $('[data-schere]'), halb = $$('img', schere), spruch = $('[data-spruch]');
  if (kann) {
    let W = 0, H = 0, geschnitten = false, nochNie = true; const seite = () => parseFloat(getComputedStyle(flaeche).paddingLeft) - 28, ponyY = () => klemme(H * .185 - (H < 600 ? 12 : 0), 80, 200);
    const langBei = (x, s) => { const rand = Math.min(x, W - x), n = klemme(1 - rand / (s * 1.12)); return H * (.93 - .16 * n + .05 * Math.sin(x * .021) + .03 * Math.random()); };
    const haar = Haar($('[data-haar]'), { ...FEIN, farbe: THEMEN[0].haar, licht: 210, ketten: (w, h) => { W = w; H = h; const s = seite(); return Array.from({ length: Math.ceil((w + 60) / 9) }, (_, i) => { const x = -30 + i * 9 + zufall(0, 6), innen = x > s && x < w - s, L = langBei(x, s); return { x, y: -14, L: geschnitten && innen ? ponyY() + 14 + zufall(-3, 3) : L, voll: L, stumpf: geschnitten && innen ? 1 : 0, tiefe: Math.random(), welle: zufall(3, 7), wl: zufall(60, 110) }; }); }, nach: bewege });
    koepfeMitHaar.push(haar);

    /* Schere: folgt dem Zeiger, klappt beim Schneiden auf und zu */
    const s = { x: 0, y: 0, zx: 0, zy: 0, w: 0, zw: 0, auf: 9, takt: 0, haelt: false, da: false, lx: 0, ly: 0, spiegel: 1, zs: 1, auto: false };
    const SPRUECHE = [[0, 'Jetzt du. Halten, ziehen, schneiden.'], [.01, 'Geht doch.'], [.12, 'Steht dir. Ehrlich.'], [.30, 'Mutig.'], [.55, 'Das wächst nach. In zwei Jahren.'], [.80, 'So kurz kostet bei uns 33 €.']];
    function sage() { const voll = haar.ketten.reduce((a, k) => a + k.voll, 0), ist = haar.ketten.reduce((a, k) => a + k.ziel, 0), nachPony = haar.ketten.reduce((a, k) => a + (k.x0 > seite() && k.x0 < W - seite() ? ponyY() : k.voll), 0), ab = klemme(1 - ist / Math.min(voll, nachPony)); const t = nochNie ? SPRUECHE[0][1] : SPRUECHE.filter((q, i) => i === 1 || i && ab >= q[0]).pop()[1]; if (spruch.textContent !== t) spruch.textContent = t; }
    function schnipp(x, y) { const ab = haar.schneide(s.lx, s.ly, x - (s.auto ? 0 : s.zs * 30), y); s.lx = x; s.ly = y; if (ab && !s.auto) { nochNie = false; sage(); } }
    function bewege(dt) {
      const f = 1 - Math.pow(.0000008, dt); s.x += (s.zx - s.x) * f; s.y += (s.zy - s.y) * f; s.w += (s.zw - s.w) * (1 - Math.pow(.002, dt)); s.spiegel += (s.zs - s.spiegel) * (1 - Math.pow(.0004, dt));
      if (s.haelt) { s.takt += dt * 8.5; if (s.takt >= 1) { s.takt %= 1; schnipp(s.x, s.y); } s.auf = 15 * Math.pow(Math.abs(Math.cos(Math.PI * s.takt)), .8); } else s.auf += (6.5 - s.auf) * .16;
      halb[0].style.transform = `rotate(${-s.auf}deg)`; halb[1].style.transform = `rotate(${s.auf}deg)`; schere.style.transform = `translate3d(${s.x.toFixed(1)}px,${s.y.toFixed(1)}px,0) rotate(${s.w.toFixed(2)}deg) scaleX(${s.spiegel.toFixed(3)})`;
    }
    const ablegen = () => { s.zx = W + 420; s.zy = H * .5; s.zw = 10; s.da = false; };
    s.x = s.zx = W + 420; s.y = s.zy = H * .3;

    /* Der erste Schnitt läuft von allein, damit die Überschrift frei wird */
    const warte = ms => new Promise(ok => setTimeout(ok, ms));
    async function ersterSchnitt() {
      if (geschnitten) return; if (ruhig || location.search.includes('fertig')) { geschnitten = true; haar.richte(); nochNie = true; return; }
      s.auto = true; await warte(700); const r = seite(), x1 = W - r * .98, x2 = r * .98, y = ponyY(); s.zx = x1 + 60; s.zy = y; s.zw = 0; await warte(620); s.lx = x1 + 6; s.ly = y; s.haelt = true; const dauer = klemme((x1 - x2) * 1.35, 620, 1900), t0 = performance.now();
      await new Promise(ok => { const lauf = t => { const p = klemme((t - t0) / dauer); s.zx = x1 + (x2 - x1) * p; s.zy = y + Math.sin(p * 9) * 2.5; if (p < 1 || Math.abs(s.x - x2) > 10) requestAnimationFrame(lauf); else ok(); }; requestAnimationFrame(lauf); });
      schnipp(x2, y); s.haelt = false; s.auto = false; geschnitten = true; sage(); if (!s.da) ablegen();
    }
    const hin = e => { const b = flaeche.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    const zieh = e => { const [x, y] = hin(e); if (s.haelt && !s.auto) { const dx = x - s.zx; if (Math.abs(dx) > 5) s.zs = dx > 0 ? -1 : 1; s.zw = klemme(Math.atan2(y - s.ly, Math.max(30, Math.abs(x - s.lx))) * 57.3 * -s.zs, -32, 32); } else s.zw = 0; if (!s.auto) { s.zx = x; s.zy = y; } haar.kaemme(x, y, s.haelt ? 0 : 1); };
    let finger = null;
    flaeche.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { s.da = true; zieh(e); } });
    flaeche.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { s.da = true; schere.style.opacity = e.target.closest('a, button') ? 0 : 1; zieh(e); } else if (finger && e.pointerId === finger.id) { const [x, y] = hin(e); if (!s.haelt && Math.abs(x - finger.x) > 9) { s.haelt = true; s.zs = x > finger.x ? -1 : 1; s.lx = finger.x; s.ly = finger.y; s.x = s.zx = finger.x; s.y = s.zy = finger.y; s.takt = .3; } if (s.haelt) zieh(e); } });
    flaeche.addEventListener('pointerleave', () => { haar.lasse(); if (!s.auto) { s.haelt = false; ablegen(); } });
    flaeche.addEventListener('pointerdown', e => { if (s.auto || e.button > 0 || e.target.closest('a, button')) return; const [x, y] = hin(e); if (e.pointerType === 'mouse') { flaeche.setPointerCapture(e.pointerId); s.haelt = true; s.takt = .3; s.lx = x - 5; s.ly = y; s.x = s.zx = x; s.y = s.zy = y; } else finger = { id: e.pointerId, x, y }; });
    const los = e => { if (s.haelt && !s.auto) { schnipp(s.zx, s.zy); s.haelt = false; s.zw = 0; s.zs = 1; } if (finger) { finger = null; haar.lasse(); ablegen(); } if (e.type === 'pointercancel') ablegen(); }; flaeche.addEventListener('pointerup', los); flaeche.addEventListener('pointercancel', los);
    /* Alles wächst nach, auch der Pony. Wer ihn nicht selbst schneidet, dem hilft nach ein paar Sekunden die Schere */
    let hilfe = 0; $('[data-wachs]').addEventListener('click', () => {
      if (s.auto) return; clearTimeout(hilfe); nochNie = true; if (ruhig) { haar.wachse(k => k.x0 > seite() && k.x0 < W - seite() ? ponyY() + 14 : k.voll); sage(); return; }
      haar.wachse(); geschnitten = false; sage(); hilfe = setTimeout(() => { if (nochNie && !s.haelt) ersterSchnitt(); }, 4200);
    });
    $('[data-umfaerben]').addEventListener('click', () => faerbe(thema + 1));
    let breite = innerWidth, uhr; addEventListener('resize', () => { clearTimeout(uhr); uhr = setTimeout(() => { if (Math.abs(innerWidth - breite) < 2 && Math.abs(flaeche.clientHeight - H) < 90) return; breite = innerWidth; haar.richte(); if (!s.da) ablegen(); }, 160); });
    document.fonts.ready.then(ersterSchnitt); window.ponyhof = { haar, faerbe, s };
  }

  /* ---------- Preise nach Länge ---------- */
  const preise = $('[data-preise]');
  if (preise) {
    const messen = $('[data-messen]'), kamm = $('[data-kamm]'), regler = $('[data-laenge]'), MARKEN = [[3, 'Streichholz'], [10, 'Ohr'], [22, 'Kinn'], [36, 'Schulter'], [55, 'Brust'], [78, 'Taille']], BIS = [[6, 'kürzer wird es nicht'], [14, 'bis zum Ohr'], [27, 'bis zum Kinn'], [40, 'bis zur Schulter'], [52, 'bis über die Schulter'], [66, 'bis zur Brust'], [99, 'bis zur Taille. Respekt.']];
    let cm = 42, H = 0, h2 = null, B = 0; const versatz = () => parseFloat(getComputedStyle(kamm).getPropertyValue('--v')) || 0; const y = c => 26 + c * (H - 120) / 80, aus = v => klemme(Math.round((v - 26) / ((H - 120) / 80)), 3, 80);
    const liste = $('[data-mass]'); MARKEN.forEach(([c, n]) => { const li = document.createElement('li'); li.innerHTML = `<button type="button" tabindex="-1">${n}</button>`; li.dataset.c = c; $('button', li).addEventListener('click', () => setze(c)); liste.append(li); });
    if (kann) {
      h2 = Haar($('canvas', messen), { ...FEIN, abstand: 10, farbe: THEMEN[0].haar, licht: 200, kamm: 60, ketten: (w, h) => { H = h; B = w; const v = versatz(), breit = Math.min(w - 2 * v - 90, 390), n = Math.round(breit / 8), m = w / 2 + v; return Array.from({ length: n }, (_, i) => ({ x: m - breit / 2 + i * breit / n + zufall(0, 5), y: -14, L: y(cm) + 14 + zufall(-2, 2), voll: y(80) + 14, stumpf: 1, tiefe: Math.random(), welle: zufall(3, 6), wl: zufall(70, 120) })); } });
      koepfeMitHaar.push(h2); messen.addEventListener('pointermove', e => { if (zieht) return; const b = messen.getBoundingClientRect(); h2.kaemme(e.clientX - b.left, e.clientY - b.top); }); messen.addEventListener('pointerleave', () => h2.lasse());
    } else H = messen.clientHeight;
    const P = { schneiden: c => 32 + .36 * c, alles: c => 44 + .55 * c, ansatz: () => 58, farbe: c => 62 + 1.1 * c, straehnen: c => 78 + 1.1 * c }, felder = $$('[data-p]'), titel = $('[data-jahr]');
    function zeig() {
      kamm.style.transform = `translate(-50%, ${(y(cm) - kamm.offsetHeight * .40).toFixed(1)}px)`; $('[data-cm]').textContent = cm; $('[data-bis]').textContent = BIS.find(q => cm <= q[0])[1]; regler.value = cm; regler.setAttribute('aria-valuetext', cm + ' Zentimeter, ' + BIS.find(q => cm <= q[0])[1]);
      felder.forEach(f => f.textContent = Math.round(P[f.dataset.p](cm)) + ' €'); titel.style.fontVariationSettings = `"YEAR" ${Math.round(1979 + 46 * Math.pow(1 - (cm - 3) / 77, 1.6))}`; let nah = null; $$('li', liste).forEach(li => { li.style.top = y(+li.dataset.c) + 'px'; if (!nah || Math.abs(li.dataset.c - cm) < Math.abs(nah.dataset.c - cm)) nah = li; }); $$('li', liste).forEach(li => li.classList.toggle('an', li === nah));
    }
    let steht = cm; function setze(c) { c = klemme(c, 3, 80); if (c === cm) return; cm = c; zeig(); if (!h2) return; const px = (H - 120) / 80; if (cm > steht) { h2.wachse(() => y(cm) + 14); steht = cm; } else if ((steht - cm) * px > 12 || !zieht) schneideBis(); }
    function schneideBis() { if (!h2 || steht <= cm) return; h2.schneide(-60, y(cm), B + 60, y(cm)); steht = cm; }
    let zieht = null; kamm.addEventListener('pointerdown', e => { if (e.button > 0) return; e.preventDefault(); zieht = { y: e.clientY, c: cm }; kamm.setPointerCapture(e.pointerId); }); kamm.addEventListener('pointermove', e => { if (zieht) setze(aus(y(zieht.c) + e.clientY - zieht.y)); }); const fertig = () => { if (zieht) { zieht = null; schneideBis(); } }; kamm.addEventListener('pointerup', fertig); kamm.addEventListener('pointercancel', fertig);
    regler.addEventListener('input', () => setze(+regler.value)); regler.addEventListener('focus', () => kamm.classList.add('wahl')); regler.addEventListener('blur', () => kamm.classList.remove('wahl'));
    const lege = () => { H = messen.clientHeight; zeig(); }; let uhr, breite = innerWidth; addEventListener('resize', () => { clearTimeout(uhr); uhr = setTimeout(() => { if (h2 && (innerWidth !== breite || messen.clientHeight !== H)) { breite = innerWidth; h2.richte(); steht = cm; } lege(); }, 180); }); lege(); $('img', kamm).addEventListener('load', zeig);
    $('[data-was]')?.addEventListener('focus', () => { const n = $('[data-notiz]'); if (!n.value && cm !== 42) n.value = `Meine Haare sind etwa ${cm} cm lang.`; }, { once: true });
  }

  /* ---------- Büschel an festen Stellen: Farbkarte und Öffnungszeiten ---------- */
  function bueschel(wo, canvas, stellen, opt = {}) {
    if (!kann) return null; const h = Haar(canvas, { ...FEIN, abstand: opt.abstand, haare: opt.haare ?? 40, kamm: 70, farbe: THEMEN[0].haar, licht: 160, ketten: (w, hoehe) => { const c = canvas.getBoundingClientRect(), k = []; stellen().forEach((st, i) => { if (st.L < 4) return; const n = opt.n ?? 8, b = opt.breit?.(st) ?? 44; for (let j = 0; j < n; j++) k.push({ x: st.x - c.left + (j - (n - 1) / 2) * b / n + zufall(-2, 2), y: (st.y ?? c.top) - c.top - 6, L: st.L + 6 + zufall(-4, 4), stumpf: 1, tiefe: Math.random(), welle: zufall(4, 9), wl: zufall(70, 130), farbe: st.farbe, name: i }); }); return k; } });
    let da = false; new IntersectionObserver(([e]) => { if (e.isIntersecting && !da) { da = true; h.richte(); if (opt.waechst && !ruhig) { h.setze(k => 30); h.wachse(); } } }, { threshold: .25 }).observe(wo);
    wo.addEventListener('pointermove', e => { const b = canvas.getBoundingClientRect(); h.kaemme(e.clientX - b.left, e.clientY - b.top); }); wo.addEventListener('pointerleave', () => h.lasse());
    let uhr, breite = innerWidth; addEventListener('resize', () => { clearTimeout(uhr); uhr = setTimeout(() => { if (innerWidth !== breite) { breite = innerWidth; h.richte(); } }, 200); }); return h;
  }
  const karte = $('[data-karte-haar]'), farbliste = $('[data-farbliste]');
  THEMEN.forEach((t, i) => { const li = document.createElement('li'); li.innerHTML = `<button type="button" aria-pressed="${i === 0}" style="--f:${t.haar[1]}"><span>${t.name}</span></button>`; li.firstChild.addEventListener('click', () => faerbe(i)); farbliste.append(li); });
  bueschel(karte, $('canvas', karte), () => $$('button', farbliste).map((b, i) => { const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + 24, L: r.height - 92 - (i % 3) * 9, farbe: THEMEN[i].haar }; }), { n: 8, breit: () => klemme($('li', farbliste).clientWidth * .42, 30, 46), abstand: () => klemme($('li', farbliste).clientWidth * .055, 4, 6) });

  const zeiten = $('[data-zeiten]'), tage = $$('.zeiten li'), hoeheTag = () => $('.zeiten ol').clientHeight - 60; const legeTage = () => tage.forEach(li => li.style.setProperty('--l', Math.round(li.dataset.std / 11 * hoeheTag()) + 'px')); legeTage(); addEventListener('resize', legeTage);
  const zh = bueschel($('.zeiten__haar'), $('.zeiten__haar canvas'), () => tage.map(li => { const r = li.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top, L: li.dataset.std / 11 * hoeheTag() }; }), { n: 7, breit: () => klemme(tage[0].clientWidth * .52, 16, 40), abstand: () => klemme(tage[0].clientWidth * .075, 2.6, 6), waechst: true }); if (zh) koepfeMitHaar.push(zh);
  { const j = new Date(), t = (j.getDay() + 6) % 7, st = j.getHours() + j.getMinutes() / 60, li = tage[t], z = $('span', li).textContent.match(/(\d+) bis (\d+)/); li.classList.add('heute'); if (z) $('[data-offen]').textContent = st >= +z[1] && st < +z[2] ? `Je länger die Strähne, desto länger der Tag. Jetzt gerade ist offen, bis ${z[2]} Uhr.` : 'Je länger die Strähne, desto länger der Tag. Gerade ist zu.'; }

  /* ---------- Köpfe schauen zum Zeiger, am Handy drehen sie sich beim Scrollen ---------- */
  const WINKEL = [-40, -30, -20, -10, 0, 10, 20, 30, 40], sek = $('[data-koepfe]');
  const koepfe = $$('[data-kopf]').map(c => { const k = { c, x: c.getContext('2d'), bilder: [], w: 0, zw: 0, gemalt: null }; return k; });
  function lade(k, i) { return new Promise(ok => { const b = new Image(); b.onload = () => { k.bilder[i] = b; if (i === 4) male(k, true); ok(); }; b.onerror = ok; b.src = `img/kopf/${k.c.dataset.kopf}-${i}.webp`; }); }
  function male(k, neu) {
    const p = klemme((k.w + 40) / 10, 0, 8), i = Math.min(7, Math.floor(p)), f = klemme((p - i - .32) / .36), s = `${i}:${f.toFixed(2)}`; if (s === k.gemalt && !neu) return; const a = k.bilder[i] ?? k.bilder[4], b = k.bilder[i + 1] ?? k.bilder[4]; if (!a) return; k.gemalt = s; const { width: W, height: H } = k.c; k.x.globalCompositeOperation = 'source-over'; k.x.clearRect(0, 0, W, H);
    if (f <= 0 || a === b) k.x.drawImage(a, 0, 0, W, H); else if (f >= 1) k.x.drawImage(b, 0, 0, W, H); else { k.x.globalAlpha = 1 - f; k.x.drawImage(a, 0, 0, W, H); k.x.globalCompositeOperation = 'lighter'; k.x.globalAlpha = f; k.x.drawImage(b, 0, 0, W, H); k.x.globalAlpha = 1; }
  }
  let sekSicht = false, geladen = false, mausDa = 0, mx = 0;
  new IntersectionObserver(([e]) => { if (e.isIntersecting && !geladen) { geladen = true; (async () => { await Promise.all(koepfe.map(k => lade(k, 4))); for (const i of [2, 6, 0, 8, 1, 3, 5, 7]) await Promise.all(koepfe.map(k => lade(k, i))); koepfe.forEach(k => male(k, true)); })(); } }, { rootMargin: '900px 0px' }).observe(sek);
  function dreh() {
    if (!sekSicht) return; const jetzt = performance.now(), b0 = sek.getBoundingClientRect();
    koepfe.forEach((k, i) => { const r = k.c.getBoundingClientRect(), m = r.left + r.width / 2; k.zw = ruhig ? 0 : jetzt - mausDa < 6000 ? klemme((mx - m) / (innerWidth * .55), -1, 1) * 40 : Math.sin(jetzt / 2100 + i * .8) * 16 + klemme((innerHeight * .5 - (r.top + r.height / 2)) / innerHeight, -.7, .7) * (i % 2 ? 34 : -34) * (feinZeiger ? 0 : 1); k.w += (k.zw - k.w) * .11; male(k); }); requestAnimationFrame(dreh);
  }
  new IntersectionObserver(([e]) => { const v = sekSicht; sekSicht = e.isIntersecting; if (sekSicht && !v) dreh(); }).observe(sek);
  sek.addEventListener('pointermove', e => { mx = e.clientX; mausDa = performance.now(); });
})();
