/* Minus Zwölf: Eiskugeln stapeln (mit Gleichgewicht), Vitrine, Eistorte, Öffnungszeiten */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches, klemme = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  /* Name, Datei, Hintergrund, große Schrift, Text, Kugelfarbe für die Torte, Zutaten, vegan */
  var SORTEN = [
    ['Erdbeer', 'erdbeer', '#ffa9be', '#d30a36', '#4d0417', '#f0798f', 'Erdbeeren, Zucker, ein Spritzer Zitrone', 1],
    ['Pistazie', 'pistazie', '#cfe08a', '#4f7a1c', '#1d2e06', '#b3bf6e', 'geröstete Pistazien, Milch, Meersalz', 0],
    ['Schoko', 'schoko', '#5a2c1a', '#ffb59a', '#ffe9dd', '#5b2f1e', 'dunkler Kakao, Wasser statt Milch', 1],
    ['Vanille', 'vanille', '#ffe9a8', '#b87000', '#4a3000', '#f6dfa0', 'mit echten Schoten, man sieht die Punkte', 0],
    ['Zitrone', 'zitrone', '#fff23d', '#ec5500', '#3d3200', '#f7ea6a', 'der ganze Saft und ein bisschen Schale', 1],
    ['Heidelbeer', 'heidelbeer', '#a99bf0', '#4321a8', '#1d0a5c', '#6e5aa8', 'Heidelbeeren und Joghurt', 0],
    ['Minze', 'minze', '#a9eed6', '#0e8f6d', '#053d2e', '#9edcc4', 'Pfefferminze und dunkle Schokolade', 0],
    ['Mango', 'mango', '#ffc255', '#d23200', '#4a1600', '#f8a935', 'reife Mangos, sonst fast nichts', 1],
    ['Haselnuss', 'haselnuss', '#e0b184', '#7a3e12', '#371802', '#b98352', 'dunkel geröstet und fein gemahlen', 0],
    ['Stracciatella', 'stracciatella', '#f1ede4', '#1c1c1c', '#1c1c1c', '#f3efe6', 'Sahneeis mit Schokosplittern', 0]
  ].map(function (s) { return { n: s[0], d: 'img/' + s[1] + '.webp', bg: s[2], w: s[3], i: s[4], k: s[5], z: s[6], v: s[7] }; });
  var PREIS = 1.9, SPRUCH = ['Such dir unten was aus.', 'Eine Kugel, sehr vernünftig.', 'Zwei. Passt noch in eine Hand.', 'Drei. Jetzt gerade halten.', 'Vier. Nimm eine Serviette mit.', 'Fünf. Beim Laufen nicht hinschauen.', 'Sechs. Das wackelt.', 'Sieben. Wir haben dich gewarnt.'];

  /* ---------- Turm ---------- */
  var theke = $('[data-theke]'), mass = $('[data-mass]'), korb = $('[data-kugeln]'), waffel = $('.waffel'), ablage = $('[data-ablage]'), KB = 240, WB = KB * .8, WH = WB * 602 / 448, ABST = KB * .345;
  var kugeln = [], unterwegs = 0, neig = 0, tempo = 0, zugX = 0, turmX = 0, turmV = 0, skala = 1, faellt = false;
  waffel.style.width = WB + 'px'; waffel.style.left = -WB / 2 + 'px';
  ablage.innerHTML = SORTEN.map(function (s, i) { return '<li><button type="button" data-s="' + i + '"><img src="' + s.d + '" width="560" height="448" alt="" draggable="false">' + s.n + '</button></li>'; }).join('');

  function farbe(s) { var r = document.documentElement.style; r.setProperty('--bg', s.bg); r.setProperty('--wort', s.w); r.setProperty('--ink', s.i); }
  function geld(v) { return v.toFixed(2).replace('.', ',') + ' €'; }
  function stand(text) {
    var n = kugeln.length + unterwegs; $('[data-zahl]').textContent = n === 1 ? '1 Kugel' : n + ' Kugeln'; $('[data-preis]').textContent = geld(n * PREIS); $('[data-spruch]').textContent = text || SPRUCH[Math.min(n, 7)]; $('[data-neu]').hidden = !n || faellt;
  }
  function hoehe(i) { return WH - KB * .33 + i * ABST; }   /* Unterkante der i-ten Kugel über dem Boden */
  function zielskala() { var n = kugeln.length + unterwegs, frei = theke.clientHeight * (innerWidth <= 760 ? .74 : .8) - 130, braucht = hoehe(Math.max(n, 1) - 1) + KB * .8; return Math.min(innerWidth <= 760 ? .74 : 1.12, frei / braucht); }
  function lege(s, sofort) {
    var img = new Image(); img.src = s.d; img.alt = ''; img.className = 'kugel'; img.style.width = KB + 'px'; img.style.left = -KB / 2 + 'px'; img.style.bottom = '0'; img.width = 560; img.height = 448;
    korb.appendChild(img); kugeln.push({ e: img, s: s, platt: sofort ? 0 : 1, dreh: (Math.random() - .5) * 10, x: 0, y: 0, r: 0 }); farbe(s); stand(); if (!sofort) tempo += (Math.random() - .5) * .02 * kugeln.length;
    if (kugeln.length >= 8) setTimeout(kippe, 260);
  }
  function wirf(i, knopf) {
    if (faellt || kugeln.length + unterwegs >= 8) return; var s = SORTEN[i];
    if (ruhig || !knopf) { lege(s, ruhig); return; }
    unterwegs++; stand(); var von = $('img', knopf).getBoundingClientRect(), m = mass.getBoundingClientRect(), platz = kugeln.length + unterwegs - 1, sk = zielskala();
    var f = new Image(); f.src = s.d; f.alt = ''; f.className = 'flug'; f.style.width = KB + 'px'; document.body.appendChild(f);
    var h = KB * .8, a = { x: von.left + von.width / 2 - KB / 2, y: von.top + von.height / 2 - h / 2, s: von.width / KB }, b = { x: m.left - KB / 2 + turmX * sk, y: m.bottom - (hoehe(platz) + h / 2) * sk - h / 2, s: sk }, spitze = Math.min(a.y, b.y) - 150, t0 = performance.now(), dauer = 520 + Math.abs(a.x - b.x) * .12;
    (function flug(t) {
      var p = klemme((t - t0) / dauer, 0, 1), x = a.x + (b.x - a.x) * (1 - Math.pow(1 - p, 1.6)), auf = .46, y = p < auf ? a.y + (spitze - a.y) * (1 - Math.pow(1 - p / auf, 2)) : spitze + (b.y - spitze) * Math.pow((p - auf) / (1 - auf), 2), g = a.s + (b.s - a.s) * Math.min(1, p * 1.5);
      f.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) rotate(' + (1 - p) * -140 + 'deg) scale(' + g + ')';
      if (p < 1) requestAnimationFrame(flug); else { f.remove(); unterwegs--; if (!faellt) { lege(s); tempo += (b.x > a.x ? 1 : -1) * .006 * Math.min(kugeln.length, 5); } else stand(); }
    })(t0);
  }
  function kippe() {
    if (faellt || !kugeln.length) return; faellt = true; var seite = neig + tempo * 4 >= 0 ? 1 : -1, n = kugeln.length;
    kugeln.forEach(function (k, i) { k.vx = seite * (90 + i * 95) + (Math.random() - .5) * 90; k.vy = 160 + Math.random() * 240 + i * 22; k.vr = seite * (120 + Math.random() * 260); });
    stand('Pflatsch. Kommt vor. Die nächste geht aufs Haus.');
    setTimeout(function () { kugeln.forEach(function (k) { k.e.remove(); }); kugeln = []; faellt = false; neig = tempo = 0; $('[data-zahl]').textContent = '0 Kugeln'; $('[data-preis]').textContent = geld(0); $('[data-neu]').hidden = true; }, ruhig ? 500 : 1500); if (ruhig) kugeln.forEach(function (k) { k.e.style.opacity = 0; });
    if (navigator.vibrate) navigator.vibrate([30, 40, 60]); return n;
  }
  var letzte = performance.now(), sichtbar = true;
  function runde(t) {
    requestAnimationFrame(runde); var dt = Math.min(.033, (t - letzte) / 1000); letzte = t; if (!sichtbar) return;
    skala += (zielskala() - skala) * (1 - Math.exp(-dt * 9)); mass.style.transform = 'scale(' + skala.toFixed(4) + ')';
    var n = kugeln.length;
    if (!ruhig) {
      var ax = (zugX - turmX) * 60 - turmV * 11; turmV += ax * dt; turmX += turmV * dt;
      /* Je höher der Turm, desto weicher steht er. Ab sieben Kugeln reicht wenig, damit er kippt. */
      var halt = Math.max(4, 46 - n * 5.4), wind = Math.sin(t / 900) * .05 * n / 6 + Math.sin(t / 2300) * .04;
      tempo += (-halt * neig - 1.5 * tempo - ax * .00022 * (1 + n * .25) + wind) * dt; neig += tempo * dt;
      if (!faellt && n > 3 && Math.abs(neig) > .42) kippe();
      waffel.style.transform = 'translate3d(' + turmX.toFixed(1) + 'px,0,0) rotate(' + (neig * 5).toFixed(2) + 'deg)';
    }
    for (var i = 0; i < n; i++) {
      var k = kugeln[i];
      if (faellt && !ruhig) { k.vy -= 2300 * dt; k.x += k.vx * dt; k.y += k.vy * dt; k.r += k.vr * dt; }
      else { k.x = turmX + neig * Math.pow(i + 1, 1.45) * KB * .16; k.y = hoehe(i) - Math.abs(neig) * i * 5; k.r = k.dreh + neig * (i + 1) * 9; k.platt *= Math.exp(-dt * 7); }
      var q = ruhig ? 0 : k.platt * Math.cos(k.platt * 9) * .2;
      k.e.style.transform = 'translate3d(' + k.x.toFixed(1) + 'px,' + (-k.y).toFixed(1) + 'px,0) rotate(' + k.r.toFixed(1) + 'deg) scale(' + (1 + q).toFixed(3) + ',' + (1 - q).toFixed(3) + ')';
    }
  }
  ablage.addEventListener('click', function (e) { var b = e.target.closest('[data-s]'); if (b) wirf(+b.dataset.s, b); });
  theke.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse' && !e.target.closest('.ablage')) zugX = (e.clientX / innerWidth - .5) * Math.min(260, innerWidth * .2); });
  $('[data-neu]').addEventListener('click', function () { if (!faellt) { neig = neig || .01; kippe(); $('[data-spruch]').textContent = 'Weg damit. Such dir was Neues aus.'; } });
  new IntersectionObserver(function (e) { sichtbar = e[0].isIntersecting; }).observe(theke);
  skala = zielskala(); requestAnimationFrame(runde);
  var start = [6, 4, 0]; farbe(SORTEN[0]); start.forEach(function (i, n) { setTimeout(function () { if (!faellt && kugeln.length === n) lege(SORTEN[i], ruhig); }, ruhig ? 0 : 420 + n * 300); });

  /* ---------- Schmelzende Kante ---------- */
  var tropfen = $('[data-tropfen]'), sorten = $('.sorten'), dran = false;
  function schmilz() { dran = false; var r = sorten.getBoundingClientRect(), p = ruhig ? .8 : klemme((innerHeight - r.top) / (innerHeight * 1.1), 0, 1); tropfen.style.transform = 'scaleY(' + (.22 + p * .9).toFixed(3) + ')'; }
  addEventListener('scroll', function () { if (!dran) { dran = true; requestAnimationFrame(schmilz); } }, { passive: true }); schmilz();

  /* ---------- Vitrine ---------- */
  var jetzt = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Berlin' })); $('[data-tag]').textContent = 'Heute, ' + ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'][jetzt.getDay()] + ',';
  $('[data-vitrine]').innerHTML = SORTEN.map(function (s, i) { return '<li><button type="button" class="fach" data-f="' + i + '" style="--b:' + s.bg + ';--w:' + s.w + ';--i:' + s.i + '"><b>' + s.n + '</b><span>' + s.z + '</span><img src="' + s.d + '" width="560" height="448" alt="" loading="lazy">' + (s.v ? '<em>vegan</em>' : '') + '<i class="nur-vorleser">Auf die Waffel legen</i></button></li>'; }).join('');
  $('[data-vitrine]').addEventListener('click', function (e) { var b = e.target.closest('[data-f]'); if (!b) return; scrollTo({ top: 0, behavior: ruhig ? 'auto' : 'smooth' }); setTimeout(function () { wirf(+b.dataset.f); }, ruhig ? 0 : 750); });

  /* ---------- Eistorte ---------- */
  var TP = { 6: 24, 10: 36, 16: 52 }, oben = 7, unten = 0;
  [['oben', oben], ['unten', unten]].forEach(function (x) { $('[data-' + x[0] + ']').innerHTML = SORTEN.map(function (s, i) { return '<label title="' + s.n + '"><input type="radio" name="' + x[0] + '" value="' + i + '" aria-label="' + s.n + '"' + (i === x[1] ? ' checked' : '') + '><span><img src="' + s.d + '" width="560" height="448" alt="" loading="lazy"></span></label>'; }).join(''); });
  function torte() {
    var g = +$('[name=g]:checked').value, n = +$('#kerzen').value, sk = { 6: .82, 10: .92, 16: 1.02 }[g], out = '';
    $('[data-o]').setAttribute('fill', SORTEN[+$('[name=oben]:checked').value].k); $('[data-u]').setAttribute('fill', SORTEN[+$('[name=unten]:checked').value].k);
    $('[data-g]').style.transform = 'scale(' + sk + ')'; $('[data-tpreis]').textContent = TP[g] + ' €'; $('[data-kz]').textContent = n; $('[data-gruss]').textContent = $('#gruss').value; $('.gruss').style.fontSize = Math.min(46, 780 / Math.max(10, $('#gruss').value.length)) * sk + 'px';
    var F = ['#e3123f', '#fff23d', '#ffffff', '#4321a8', '#ff7a00'];
    for (var i = 0; i < n; i++) { var w = Math.PI * 2 * i / n + .35, x = 320 + Math.cos(w) * 168 * sk * (n < 2 ? 0 : 1), y = 470 + (186 + Math.sin(w) * 36 * (n < 2 ? 0 : 1) - 470) * sk; out += '<g data-y="' + y + '"><rect x="' + (x - 6) + '" y="' + (y - 66) + '" width="12" height="68" rx="5" fill="' + F[i % 5] + '"/><path d="M' + x + ' ' + (y - 98) + 'c11 14 10 28 0 30c-10-2-11-16 0-30z" fill="#ff9a1f"/><path d="M' + x + ' ' + (y - 86) + 'c5 7 5 15 0 16c-5-1-5-9 0-16z" fill="#fff23d"/></g>'; }
    var d = document.createElement('div'); d.innerHTML = '<svg>' + out + '</svg>'; var l = $$('g', d).sort(function (a, b) { return a.dataset.y - b.dataset.y; }).map(function (e) { return e.outerHTML; }).join(''); $('[data-kerzen]').innerHTML = l;
  }
  $('.torte__form').addEventListener('input', torte); torte();

  /* ---------- Offen oder zu? ---------- */
  (function () {
    var m = jetzt.getMonth(), h = jetzt.getHours(), t = jetzt.getDay(), s = '';
    if (m >= 10 || m < 2) { var ziel = new Date(jetzt.getFullYear() + (m >= 10 ? 1 : 0), 2, 1), tage = Math.ceil((ziel - jetzt) / 864e5); s = 'Winterpause. Noch ' + (tage === 1 ? 'ein Tag' : tage + ' Tage'); }
    else if (t !== 1 && h >= 12 && h < 21) s = 'Offen. Bis 21 Uhr'; else if (t !== 1 && h < 12) s = 'Noch zu. Um 12 geht es los'; else s = 'Gerade zu. ' + ((t === 1 || t === 0) ? 'Dienstag' : 'Morgen') + ' ab 12';
    $('[data-stand]').textContent = s;
  })();
})();
