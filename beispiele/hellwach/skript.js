/* Elektro Hellwach: Zugschnur mit Seilphysik, Dimmer und Lichtfarbe, Sicherungskasten als Preisliste, Kabel bis zur Leuchtschrift */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches, html = document.documentElement;
  var klemme = function (v, a, b) { return Math.min(b, Math.max(a, v)); }, misch = function (a, b, t) { return a + (b - a) * t; };

  /* ---------- Licht ---------- */
  var raum = $('[data-raum]'), schein = $('[data-schein]'), riesig = $('[data-riesig]'), griff = $('[data-griff]'), tipp = $('[data-tipp]');
  var reglerH = $('#hell'), reglerF = $('#farbe'), an = false, stufe = 78, jetzt = 0, lauf = 0, fi = true;
  $$('span', riesig).forEach(function (s) { s.innerHTML = s.textContent.split('').map(function (c) { return '<i>' + c + '</i>'; }).join(''); });
  var zeichen = $$('i', riesig);
  var TON = [[2200, 255, 157, 74], [2700, 255, 198, 142], [3000, 255, 214, 170], [4000, 255, 236, 214], [5000, 255, 250, 244], [6500, 214, 226, 255]];
  var ORT = [[2450, 'Kerze'], [2850, 'Wohnzimmer'], [3400, 'Küche'], [4600, 'Werkstatt'], [9999, 'Tageslicht']];

  function zeige(b) {
    jetzt = b; schein.style.opacity = b;
    var br = 50 + 100 * Math.pow(b, .8), g = 200 + 700 * Math.pow(b, .9);
    for (var i = 0; i < zeichen.length; i++) { zeichen[i].style.fontStretch = br.toFixed(1) + '%'; zeichen[i].style.fontWeight = Math.round(g); }
  }
  function fahre(ziel, flackern) {
    cancelAnimationFrame(lauf); var von = jetzt, t0 = performance.now();
    /* Höchstens zwei kurze Zuckungen, damit niemandem schwindlig wird */
    var plan = flackern && !ruhig ? [[0, von], [70, ziel * .5], [170, ziel * .12], [300, ziel * .12], [380, ziel * .8], [900, ziel]] : [[0, von], [ruhig ? 200 : 380, ziel]];
    (function f(t) {
      var d = t - t0, i = 0; while (i < plan.length - 2 && d > plan[i + 1][0]) i++;
      var a = plan[i], b = plan[i + 1], p = klemme((d - a[0]) / (b[0] - a[0]), 0, 1); zeige(misch(a[1], b[1], 1 - Math.pow(1 - p, 2)));
      if (d < plan[plan.length - 1][0]) lauf = requestAnimationFrame(f); else zeige(ziel);
    })(t0);
  }
  function schalte(neu, sanft) {
    if (neu && !fi) { meldung('Der FI ist noch unten. Schieb erst den wieder hoch.'); return; }
    an = neu; html.dataset.licht = an ? 'an' : 'aus'; griff.setAttribute('aria-pressed', String(an)); reglerH.value = an ? stufe : 0;
    $('[data-hell]').textContent = an ? stufe + ' %' : 'aus'; fahre(an ? misch(.18, 1, stufe / 100) : 0, an && !sanft); tipp.classList.add('weg');
  }
  function farbe() {
    var k = +reglerF.value, i = 0; while (i < TON.length - 2 && k > TON[i + 1][0]) i++;
    var a = TON[i], b = TON[i + 1], p = (k - a[0]) / (b[0] - a[0]);
    html.style.setProperty('--ton', 'rgb(' + [1, 2, 3].map(function (n) { return Math.round(misch(a[n], b[n], p)); }).join(',') + ')');
    var o = ORT.filter(function (x) { return k < x[0]; })[0][1]; $('[data-farbe]').textContent = k + ' Kelvin, ' + o; reglerF.setAttribute('aria-valuetext', k + ' Kelvin, ' + o);
  }
  reglerH.addEventListener('input', function () {
    var v = +reglerH.value; if (v < 3) { if (an) schalte(false); return; }
    stufe = v; if (!an) { schalte(true, true); return; }
    $('[data-hell]').textContent = v + ' %'; cancelAnimationFrame(lauf); zeige(misch(.18, 1, v / 100));
  });
  reglerF.addEventListener('input', function () { farbe(); if (!an) schalte(true, true); }); farbe();

  /* ---------- Zugschnur ---------- */
  var lein = $('[data-schnur]'), cx = lein.getContext('2d'), N = 14, P = [], anker = { x: 0, y: 0 }, glied = 16, W = 0, H = 0, halt = null, bereit = true, wach = true, ruheSeit = 0;
  function masse() {
    var r = raum.getBoundingClientRect(), q = Math.min(2, devicePixelRatio || 1), hoch = innerWidth / innerHeight <= 1; W = r.width; H = r.height;
    lein.width = W * q; lein.height = H * q; cx.setTransform(q, 0, 0, q, 0, 0);
    /* Wo liegt die Lampe gerade? So rechnen wie object-fit: cover */
    var iw = hoch ? 1000 : 2000, ih = hoch ? 1600 : 1250, ox = hoch ? .56 : .5, oy = hoch ? 0 : .38, bh = hoch ? H * 1.22 : H, s = Math.max(W / iw, bh / ih), u = hoch ? .69 : .79, v = hoch ? .366 : .318;
    anker.x = (W - iw * s) * ox + u * iw * s; anker.y = (bh - ih * s) * oy + v * ih * s;
    glied = klemme(H * (hoch ? .3 : .25), 110, 230) / (N - 1);
    P = []; for (var i = 0; i < N; i++) P.push({ x: anker.x, y: anker.y + i * glied, px: anker.x - (i === N - 1 ? 1.5 : 0), py: anker.y + i * glied });
    /* Größe der Schrift auf der Wand: passt bei voller Breite genau zwischen die Ränder */
    var merk = zeichen.map(function (z) { return [z.style.fontStretch, z.style.fontWeight]; });
    riesig.style.fontSize = '100px'; zeichen.forEach(function (z) { z.style.fontStretch = '150%'; z.style.fontWeight = 900; });
    $$('span', riesig).forEach(function (l) { l.style.fontSize = ''; });
    var breite = function (l) { return l.reduce(function (a, z) { return a + z.getBoundingClientRect().width; }, 0); };
    var zeilen = [0, 4].map(function (n) { return riesig.clientWidth / breite(zeichen.slice(n, n + 4)) * 99 + 'px'; });
    var platz = riesig.clientWidth; riesig.style.fontSize = Math.min(platz / breite(zeichen) * 100, H * .36) + 'px';
    if (hoch) riesig.style.fontSize = '';
    $$('span', riesig).forEach(function (l, i) { l.style.fontSize = hoch ? zeilen[i] : ''; });
    zeichen.forEach(function (z, i) { z.style.fontStretch = merk[i][0]; z.style.fontWeight = merk[i][1]; });
    wach = true; if (ruhig) male();
  }
  function schritt() {
    var i, k, a, b, dx, dy, d, f;
    for (i = 1; i < N; i++) { a = P[i]; dx = (a.x - a.px) * .985; dy = (a.y - a.py) * .985; a.px = a.x; a.py = a.y; a.x += dx; a.y += dy + .62; }
    for (k = 0; k < 14; k++) {
      P[0].x = anker.x; P[0].y = anker.y;
      if (halt) { P[N - 1].x = halt.x; P[N - 1].y = halt.y; }
      for (i = 0; i < N - 1; i++) { a = P[i]; b = P[i + 1]; dx = b.x - a.x; dy = b.y - a.y; d = Math.sqrt(dx * dx + dy * dy) || 1; f = (d - glied) / d; var wa = i === 0 ? 0 : 1, wb = halt && i === N - 2 ? 0 : (i === N - 2 ? .35 : 1), w = wa + wb || 1; a.x += dx * f * wa / w; a.y += dy * f * wa / w; b.x -= dx * f * wb / w; b.y -= dy * f * wb / w; }
    }
  }
  function male() {
    cx.clearRect(0, 0, W, H); cx.lineCap = 'round'; cx.lineJoin = 'round';
    var zug = function (ox, oy) { cx.beginPath(); cx.moveTo(P[0].x + ox, P[0].y + oy); for (var i = 1; i < N - 1; i++) cx.quadraticCurveTo(P[i].x + ox, P[i].y + oy, (P[i].x + P[i + 1].x) / 2 + ox, (P[i].y + P[i + 1].y) / 2 + oy); cx.lineTo(P[N - 1].x + ox, P[N - 1].y + oy); };
    if (jetzt > .02) { zug(16, 10); cx.strokeStyle = 'rgba(0,0,0,' + .28 * jetzt + ')'; cx.lineWidth = 4; cx.stroke(); }
    zug(0, 0); var h = misch(96, 226, jetzt); cx.strokeStyle = 'rgb(' + h + ',' + h * .93 + ',' + h * .8 + ')'; cx.lineWidth = 2.5; cx.stroke();
    var a = P[N - 3], e = P[N - 1], w = Math.atan2(e.x - a.x, e.y - a.y) * -180 / Math.PI;
    griff.style.transform = 'translate3d(' + e.x.toFixed(1) + 'px,' + e.y.toFixed(1) + 'px,0) rotate(' + w.toFixed(1) + 'deg)';
    if (!tipp.classList.contains('weg')) tipp.style.transform = 'translate3d(' + (e.x + (W < 620 ? -tipp.offsetWidth - 34 : 48)).toFixed(1) + 'px,' + (e.y + 14).toFixed(1) + 'px,0)';
  }
  var sichtbar = true, naechster = 0, restzeit = 0, letzte = 0;
  function runde(t) {
    requestAnimationFrame(runde); if (!sichtbar || !wach) { letzte = t; return; }
    restzeit += Math.min(50, t - letzte); letzte = t; var n = 0; while (restzeit >= 16.6 && n < 3) { schritt(); restzeit -= 16.6; n++; }
    if (!halt && !an && !tipp.classList.contains('weg') && t > naechster) { P[N - 1].px += 7; naechster = t + 4200; }
    male(); var e = P[N - 1], v = Math.abs(e.x - e.px) + Math.abs(e.y - e.py); if (halt || v > .06) ruheSeit = t; if (t - ruheSeit > 1200 && tipp.classList.contains('weg') && Math.abs(jetzt - (an ? misch(.18, 1, stufe / 100) : 0)) < .001) wach = false;
  }
  function laenge() { return (N - 1) * glied; }
  function zieh(x, y) {
    var dx = x - anker.x, dy = y - anker.y, d = Math.sqrt(dx * dx + dy * dy) || 1, L = laenge(), max = L + 34 * (1 - Math.exp(-Math.max(0, d - L) / 60)), m = d > L ? max / d : 1;
    halt = { x: anker.x + dx * m, y: anker.y + dy * m }; wach = true;
    if (bereit && d > L + 26) { bereit = false; if (navigator.vibrate) navigator.vibrate(12); schalte(!an); }
  }
  var start = null;
  griff.addEventListener('pointerdown', function (e) { if (start) return; griff.setPointerCapture(e.pointerId); var r = raum.getBoundingClientRect(); start = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: P[N - 1].x - (e.clientX - r.left), dy: P[N - 1].y - (e.clientY - r.top), weit: 0 }; });
  griff.addEventListener('pointermove', function (e) { if (!start || e.pointerId !== start.id) return; var r = raum.getBoundingClientRect(); start.weit = Math.max(start.weit, Math.abs(e.clientX - start.x) + Math.abs(e.clientY - start.y)); if (start.weit > 4) zieh(e.clientX - r.left + start.dx, e.clientY - r.top + start.dy); });
  var los = function (e) { if (!start || (e.pointerId !== undefined && e.pointerId !== start.id)) return; var w = start.weit; start = null; halt = null; bereit = true; ruheSeit = performance.now(); if (w <= 4) griff.dataset.tipp = '1'; else griff.dataset.tipp = '0'; };
  griff.addEventListener('pointerup', los); griff.addEventListener('pointercancel', los);
  /* Tippen, Enter oder Leertaste: die Schnur zieht sich selbst */
  griff.addEventListener('click', function (e) {
    if (e.detail !== 0 && griff.dataset.tipp === '0') return;
    if (ruhig) { schalte(!an); return; }
    var t0 = performance.now(), sx = P[N - 1].x, sy = P[N - 1].y; wach = true;
    (function f(t) { var p = klemme((t - t0) / 150, 0, 1); halt = { x: sx, y: sy + 26 * Math.sin(p * Math.PI / 2) }; if (p < 1) requestAnimationFrame(f); else { halt = null; ruheSeit = t; schalte(!an); } })(t0);
  });
  new IntersectionObserver(function (e) { sichtbar = e[0].isIntersecting; }).observe(raum);

  /* ---------- Sicherungskasten ---------- */
  var ARBEIT = [['Lampe', 'Lampe aufhängen', 'mit Dübeln, auch in Altbaudecken', 49, 'B10'], ['Steckdose', 'Steckdose setzen', 'neue Dose, inklusive Schlitz in der Wand', 119, 'B16'], ['Herd', 'Herd anschließen', 'mit Messung und Unterschrift', 89, 'C16'], ['Dimmer', 'Dimmer einbauen', 'passend zu deinen LEDs, damit nichts flackert', 69, 'B10'], ['Sicherung', 'Sicherung tauschen', 'wenn sie ohne Grund rausfliegt', 65, 'B16'], ['Prüfung', 'Wohnung prüfen', 'alle Stromkreise, du bekommst ein Protokoll', 149, 'B6'], ['Netzwerk', 'Netzwerkdose', 'vom Router bis ins Arbeitszimmer', 129, 'B10'], ['Zähler', 'Zählerschrank erneuern', 'Preis nach Besichtigung', 0, 'C32']];
  var ein = ARBEIT.map(function () { return false; }), mod = $('[data-module]'), plan = $('[data-plan]'), kasten = $('.arbeiten');
  mod.innerHTML = ARBEIT.map(function (a, i) { return '<div class="mod" data-i="' + i + '"><small>' + a[4] + '</small><span class="hebel"></span><b>' + a[0] + '</b></div>'; }).join('');
  plan.innerHTML = ARBEIT.map(function (a, i) { return '<li><button type="button" role="switch" aria-checked="false" data-i="' + i + '"><i></i><b>' + a[1] + '</b><small>' + a[2] + '</small><em>' + (a[3] ? a[3] + ' €' : 'Angebot') + '</em></button></li>'; }).join('');
  function meldung(t) { $('[data-meldung]').textContent = t; }
  function rechne() {
    var n = 0, s = 0, offen = false; ein.forEach(function (e, i) { $('.mod[data-i="' + i + '"]').dataset.an = e ? 1 : 0; $('button[data-i="' + i + '"]').setAttribute('aria-checked', String(e)); if (e) { n++; s += ARBEIT[i][3]; if (!ARBEIT[i][3]) offen = true; } });
    $('[data-anzahl]').textContent = n ? (n === 1 ? 'Eine Arbeit' : n + ' Arbeiten') + (offen ? ', Zählerschrank kommt dazu' : '') : 'Noch ist alles aus.';
    var b = $('[data-summe]'), von = parseInt(b.textContent, 10) || 0, t0 = performance.now(); if (ruhig || von === s) { b.textContent = s + ' €'; return; }
    cancelAnimationFrame(b._l); (function f(t) { var p = klemme((t - t0) / 320, 0, 1); b.textContent = Math.round(misch(von, s, 1 - Math.pow(1 - p, 3))) + ' €'; if (p < 1) b._l = requestAnimationFrame(f); })(t0);
  }
  kasten.addEventListener('click', function (e) {
    var m = e.target.closest('[data-i]');
    if (e.target.closest('[data-pruef]')) { if (fi) { fi = false; $('[data-fi-modul]').dataset.an = 0; kasten.classList.add('fi-raus'); if (an) schalte(false); meldung('Klack. So soll es sein, der FI funktioniert. Jetzt den großen Hebel wieder hochschieben.'); } return; }
    if (e.target.closest('[data-fi]') || e.target.closest('[data-fi-modul]')) { if (!fi) { fi = true; $('[data-fi-modul]').dataset.an = 1; kasten.classList.remove('fi-raus'); schalte(true); meldung('Strom ist wieder da. In einem halben Jahr noch einmal.'); } return; }
    if (m) { var i = +m.dataset.i; ein[i] = !ein[i]; rechne(); }
  });
  $('[data-fi-modul]').dataset.an = 1; rechne();

  /* ---------- Kabel ---------- */
  var strecke = $('[data-strecke]'), k = [$('[data-k1]'), $('[data-k2]'), $('[data-k3]')], stecker = $('[data-stecker]'), dose = $('[data-dose]'), schild = $('[data-schild]'), lang = 0, stand = -1, drin = false;
  function kabelweg() {
    var s = strecke.getBoundingClientRect(), d = dose.getBoundingClientRect(), n = $('.nummer').getBoundingClientRect(), kb = $('[data-kasten]').getBoundingClientRect(), h2 = $('.weg h2').getBoundingClientRect(), w = s.width, y = function (r) { return r - s.top; };
    var zx = d.left - s.left - 40, zy = d.top - s.top + d.height * .53, breit = w > 899, d1;
    if (breit) {
      var x0 = kb.left - s.left + kb.width * .5, x1 = w * .3, yl = y(n.top) - 46, r = Math.min(58, (y(n.top) - y(h2.bottom) - 70) / 4);
      d1 = 'M' + x0 + ' -90 C' + x0 + ' 40 ' + (w * .52) + ' 20 ' + (w * .52) + ' ' + (y(h2.top) + 40) + ' S' + (w * .5) + ' ' + yl + ' ' + x1 + ' ' + yl +
        ' c-' + r * 1.3 + ' 0 -' + r * 1.3 + ' -' + r * 1.9 + ' 0 -' + r * 1.9 + ' s' + r * 1.4 + ' ' + r * 1.9 + ' -20 ' + r * 1.9 + ' C' + w * .1 + ' ' + yl + ' -40 ' + (yl + 10) + ' -30 ' + (y(n.bottom) + 20) + ' S' + w * .2 + ' ' + (y(n.bottom) + 150) + ' ' + w * .42 + ' ' + (y(n.bottom) + 130) + ' S' + (zx - 260) + ' ' + zy + ' ' + zx + ' ' + zy;
    } else {
      /* schmal: Kabel bleibt am Rand und kommt von oben in die Dose */
      var vx = d.left - s.left + d.width * (.5 - 8 / 220), vy = d.top - s.top - d.height * .15, xr = w - 26; d1 = 'M' + w * .5 + ' -60 C' + w * .5 + ' 40 ' + xr + ' 10 ' + xr + ' 130 S' + (xr - 14) + ' ' + y(n.top) * .5 + ' ' + (xr + 4) + ' ' + y(n.top) * .72 + ' S' + (xr + 6) + ' ' + (y(n.bottom) + 120) + ' ' + xr + ' ' + (vy - 190) + ' S' + vx + ' ' + (vy - 110) + ' ' + vx + ' ' + vy;
    }
    k.forEach(function (p) { p.setAttribute('d', d1); }); lang = k[1].getTotalLength(); k.forEach(function (p) { p.style.strokeDasharray = lang + ' ' + (lang + 60); }); stand = -1; kabel();
  }
  function kabel() {
    var s = strecke.getBoundingClientRect(), d = dose.getBoundingClientRect(), start = innerHeight * .8 - s.top, ende = d.top + d.height * .5 - s.top + Math.min(0, innerHeight * .2 - 160) ;
    var p = ruhig ? 1 : klemme(start / ende, 0, 1); if (Math.abs(p - stand) < .0004) return; stand = p;
    var L = lang * p, a = k[1].getPointAtLength(L), b = k[1].getPointAtLength(Math.max(0, L - 6)), w = p > .995 ? 0 : Math.atan2(a.y - b.y, a.x - b.x) * 180 / Math.PI;
    k.forEach(function (q) { q.style.strokeDashoffset = lang - L; }); stecker.style.transform = 'translate3d(' + a.x.toFixed(1) + 'px,' + a.y.toFixed(1) + 'px,0) rotate(' + w.toFixed(1) + 'deg)'; stecker.style.opacity = L < 60 || p > .995 ? 0 : 1;
    var neu = p > .995; if (neu !== drin) { drin = neu; dose.classList.toggle('drin', drin); $$('span', schild).forEach(function (z, i) { clearTimeout(z._u); z._u = setTimeout(function () { z.classList.toggle('an', drin); }, drin && !ruhig ? 120 + i * 55 : 0); }); }
  }
  var geplant = false; addEventListener('scroll', function () { if (!geplant) { geplant = true; requestAnimationFrame(function () { geplant = false; kabel(); }); } }, { passive: true });
  function schildgroesse() { var z = $$('span', schild); schild.style.fontSize = '100px'; var b = z.reduce(function (a, s) { return a + s.getBoundingClientRect().width; }, 0); schild.style.fontSize = schild.clientWidth / b * 99 + 'px'; }

  var alles = function () { masse(); schildgroesse(); kabelweg(); }, uhr, bw = 0;
  addEventListener('resize', function () { clearTimeout(uhr); uhr = setTimeout(function () { if (innerWidth !== bw || Math.abs(raum.clientHeight - H) > 4) { bw = innerWidth; alles(); } }, 120); });
  zeige(0); (document.fonts && document.fonts.ready ? Promise.all([document.fonts.load('900 40px Anybody'), document.fonts.ready]) : Promise.resolve()).then(function () { bw = innerWidth; alles(); requestAnimationFrame(runde); });
})();
