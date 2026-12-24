/* Startseite: Hero mit Schnittkante, Beispiele beim Scrollen, Kassenzettel, Postfach, Name */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fein = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var HIN = 'cubic-bezier(0.77, 0, 0.175, 1)', RAUS = 'cubic-bezier(0.23, 1, 0.32, 1)';
  var klemm = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

  /* Menü schließt sich, sobald man etwas antippt */
  var menue = $('#menue');
  if (menue && menue.hidePopover) $$('a', menue).forEach(function (a) { a.addEventListener('click', function () { try { menue.hidePopover(); } catch (e) {} }); });

  /* Eine Ebene, die an ihrer linken Kante abgeschnitten ist. x = 0: ganz da, x = 1: rechts draußen.
     Fenster und Inhalt laufen gegengleich, dadurch reichen zwei Transforms und nichts muss neu gemalt werden. */
  function Ebene(el, innen) { this.el = el; this.innen = innen; this.x = 1; this.lauf = null; }
  Ebene.prototype.setze = function (x) {
    this.x = x;
    this.el.style.transform = 'translate3d(' + (x * 100).toFixed(3) + '%,0,0)';
    this.innen.style.transform = 'translate3d(' + (-x * 100).toFixed(3) + '%,0,0)';
  };
  Ebene.prototype.halt = function () {
    if (!this.lauf) return;
    var m = new DOMMatrixReadOnly(getComputedStyle(this.el).transform), b = this.el.offsetWidth || 1;
    this.lauf.forEach(function (a) { a.cancel(); }); this.lauf = null;
    this.setze(klemm(m.m41 / b, 0, 1));
  };
  Ebene.prototype.fahre = function (ziel, ms, kurve) {
    var ich = this, von = this.x;
    this.halt(); von = this.x;
    if (ruhig || Math.abs(von - ziel) < .001) { this.setze(ziel); return Promise.resolve(true); }
    var o = { duration: ms, easing: kurve || HIN, fill: 'both' };
    var a = this.el.animate([{ transform: 'translate3d(' + von * 100 + '%,0,0)' }, { transform: 'translate3d(' + ziel * 100 + '%,0,0)' }], o);
    var b = this.innen.animate([{ transform: 'translate3d(' + -von * 100 + '%,0,0)' }, { transform: 'translate3d(' + -ziel * 100 + '%,0,0)' }], o);
    var l = this.lauf = [a, b];
    return a.finished.then(function () { if (ich.lauf !== l) return false; ich.setze(ziel); a.cancel(); b.cancel(); ich.lauf = null; return true; }, function () { return false; });
  };

  /* ---------- Hero ---------- */
  (function () {
    var hero = $('[data-hero]'); if (!hero) return;
    var buehne = $('[data-buehne]', hero), leiste = $('.stile', hero), marke = $('.stile__marke', hero), pause = $('[data-pause]', hero);
    var stile = ['klar', 'edel', 'laut', 'warm', 'technisch', 'verspielt'], ebenen = {};
    var knoepfe = $$('[data-stil]', leiste);
    var griff = '<i class="look__griff"><b><svg viewBox="0 0 26 14" fill="none" stroke="#0c0c0d" stroke-width="2.200"><path d="M8 1L2 7l6 6M18 1l6 6-6 6"/></svg></b></i>';
    stile.forEach(function (k) {
      var el = $('[data-look="' + k + '"]', buehne); el.insertAdjacentHTML('beforeend', griff);
      ebenen[k] = new Ebene(el, $('.look__innen', el)); ebenen[k].setze(1);
    });
    /* Ruheplatz der Kante, passend zur Textbreite in start.css */
    var ruheX = function () { return buehne.offsetWidth < 720 || buehne.offsetHeight > buehne.offsetWidth ? .68 : .634; };
    var basis = 'klar', naechste = 'edel', wechselt = false, an = !ruhig, sichtbar = true, uhr = 0, zieht = null;
    var nach = function (k) { return stile[(stile.indexOf(k) + 1) % stile.length]; };

    function lade(k) {
      $$('img[loading=lazy]', ebenen[k].el).forEach(function (i) { i.loading = 'eager'; });
      var schmal = buehne.offsetWidth < 720;
      ({ edel: [schmal ? 'seide-hoch' : 'seide'], warm: ['schatten-nah', 'schatten-fern'] }[k] || []).forEach(function (n) { new Image().src = 'assets/site/img/' + n + '.webp'; });
    }
    function zeige() {
      stile.forEach(function (k) {
        var da = k === basis || k === naechste || ebenen[k].kommt;
        ebenen[k].el.classList.toggle('ist-da', !!da);
        ebenen[k].el.style.zIndex = k === basis ? 1 : k === naechste ? 2 : 3;
        $('.look__griff', ebenen[k].el).style.display = k === basis ? 'none' : 'block';
      });
    }
    function markiere() {
      var i = stile.indexOf(basis), quer = leiste.offsetWidth > 860 || !matchMedia('(max-width: 860px)').matches;
      marke.style.transform = quer ? 'translateX(' + i * 100 + '%)' : 'translate(' + (i % 3) * 100 + '%,' + Math.floor(i / 3) * 100 + '%)';
      knoepfe.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.stil === basis)); });
    }
    function stell(ms) { clearTimeout(uhr); if (an && sichtbar && !document.hidden) uhr = setTimeout(function () { weiter(); }, ms); }

    /* Der nächste Stil fährt ganz auf, gleichzeitig kommt der übernächste von rechts dazu */
    function weiter() {
      if (wechselt || zieht) return;
      wechselt = true;
      var alt = basis, neu = naechste, dann = nach(neu);
      if (dann === alt) dann = nach(dann);
      lade(dann);
      ebenen[dann].setze(1); ebenen[dann].kommt = true;
      basis = neu; zeigeWechsel(alt, neu, dann); markiere();
      var ms = 1250;
      ebenen[neu].fahre(0, ms).then(function () { });
      ebenen[dann].fahre(ruheX(), ms).then(function () {
        ebenen[dann].kommt = false; ebenen[alt].setze(1); naechste = dann; wechselt = false; zeige(); lade(nach(dann)); stell(3300);
      });
    }
    function zeigeWechsel(alt, neu, dann) {
      stile.forEach(function (k) { ebenen[k].el.classList.toggle('ist-da', k === alt || k === neu || k === dann); });
      ebenen[alt].el.style.zIndex = 1; ebenen[neu].el.style.zIndex = 2; ebenen[dann].el.style.zIndex = 3;
      $('.look__griff', ebenen[neu].el).style.display = $('.look__griff', ebenen[dann].el).style.display = 'block';
    }
    /* Direkt zu einem Stil: er wischt einmal über alles */
    function zu(k) {
      if (k === basis || wechselt) return;
      clearTimeout(uhr); lade(k);
      if (k === naechste) return weiter();
      wechselt = true;
      var alt = basis, alt2 = naechste, dann = nach(k);
      ebenen[k].setze(1); basis = k; markiere();
      stile.forEach(function (s) { ebenen[s].el.classList.toggle('ist-da', s === alt || s === alt2 || s === k); });
      ebenen[alt].el.style.zIndex = 1; ebenen[alt2].el.style.zIndex = 2; ebenen[k].el.style.zIndex = 3;
      $('.look__griff', ebenen[k].el).style.display = 'block';
      ebenen[k].fahre(0, 900).then(function () {
        [alt, alt2].forEach(function (s) { ebenen[s].setze(1); });
        naechste = dann; ebenen[dann].setze(1); zeige(); lade(dann);
        return ebenen[dann].fahre(ruheX(), 700, RAUS);
      }).then(function () { wechselt = false; stell(3300); });
    }
    function stopp(aus) {
      an = !aus;
      $('[data-an]', pause).toggleAttribute('hidden', aus); $('[data-aus]', pause).toggleAttribute('hidden', !aus);
      pause.setAttribute('aria-label', aus ? 'Wechsel fortsetzen' : 'Wechsel anhalten');
      if (aus) clearTimeout(uhr); else stell(300);
    }
    pause.addEventListener('click', function () { stopp(an); });
    knoepfe.forEach(function (b) {
      b.addEventListener('click', function () { stopp(true); zu(b.dataset.stil); window.dispatchEvent(new CustomEvent('stilwahl', { detail: b.dataset.stil })); });
      b.addEventListener('pointerenter', function () { lade(b.dataset.stil); });
    });

    /* Kante von Hand ziehen */
    buehne.addEventListener('pointerdown', function (e) {
      if (zieht || wechselt || !e.isPrimary || e.button) return;
      var r = buehne.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, l = ebenen[naechste];
      if (!e.target.closest('.look__griff b') && Math.abs(x - l.x) * r.width > 26) return;
      l.halt(); clearTimeout(uhr);
      zieht = { id: e.pointerId, ab: l.x - x, r: r, vx: 0, t: e.timeStamp, lx: x };
      buehne.setPointerCapture(e.pointerId); buehne.classList.add('zieht');
    });
    buehne.addEventListener('pointermove', function (e) {
      if (!zieht || e.pointerId !== zieht.id) return;
      var x = (e.clientX - zieht.r.left) / zieht.r.width, dt = Math.max(1, e.timeStamp - zieht.t);
      zieht.vx = zieht.vx * .6 + (x - zieht.lx) / dt * .4; zieht.lx = x; zieht.t = e.timeStamp;
      ebenen[naechste].setze(klemm(x + zieht.ab, 0, .995));
    });
    function los(e) {
      if (!zieht || e.pointerId !== zieht.id) return;
      var l = ebenen[naechste], v = zieht.vx; zieht = null; buehne.classList.remove('zieht');
      if (l.x < .2 || (v < -.0011 && l.x < .7)) return weiter();
      if (l.x > .93 || v > .0011) l.fahre(ruheX(), 480, RAUS);
      stell(6500);
    }
    buehne.addEventListener('pointerup', los); buehne.addEventListener('pointercancel', los);

    /* Tiefe: Formen folgen dem Zeiger ein kleines Stück */
    if (fein && !ruhig) {
      var zx = 0, zy = 0, ax = 0, ay = 0, bild = 0;
      var tick = function () {
        ax += (zx - ax) * .085; ay += (zy - ay) * .085;
        $$('.look.ist-da [data-tiefe]', buehne).forEach(function (f) { var t = +f.dataset.tiefe; f.style.transform = 'translate3d(' + (-ax * t).toFixed(2) + 'px,' + (-ay * t).toFixed(2) + 'px,0)'; });
        bild = Math.abs(zx - ax) + Math.abs(zy - ay) > .002 ? requestAnimationFrame(tick) : 0;
      };
      buehne.addEventListener('pointermove', function (e) {
        zx = e.clientX / innerWidth * 2 - 1; zy = e.clientY / innerHeight * 2 - 1;
        if (!bild) bild = requestAnimationFrame(tick);
      });
    }

    /* Die Maßlinie im technischen Stil misst wirklich */
    var masse = $('[data-breite]', buehne);
    new ResizeObserver(function () {
      masse.textContent = Math.round($('.look-technisch .poster', buehne).offsetWidth) + ' px';
      markiere(); if (!wechselt && !zieht && ebenen[naechste].x > .5) ebenen[naechste].setze(ruheX());
    }).observe(buehne);

    new IntersectionObserver(function (e) {
      sichtbar = e[0].isIntersecting; hero.classList.toggle('steht', !sichtbar);
      if (sichtbar) stell(2600); else clearTimeout(uhr);
    }, { threshold: .15 }).observe(buehne);
    document.addEventListener('visibilitychange', function () { if (document.hidden) clearTimeout(uhr); else stell(2600); });

    ebenen.klar.setze(0); if (ruhig) stopp(true);
    markiere(); lade('edel');
    var start = function () { zeige(); ebenen.edel.fahre(ruheX(), 1300).then(function () { lade('laut'); lade('warm'); stell(3300); }); };
    (document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, new Promise(function (r) { setTimeout(r, 1200); })]) : Promise.resolve()).then(function () { setTimeout(start, 350); });
  })();

  /* ---------- Beispiele: Scrollen schiebt die Schnittkante ---------- */
  (function () {
    var bahn = $('[data-bahn]'); if (!bahn) return;
    var karten = $$('[data-karte]', bahn), n = karten.length;
    var hoch = matchMedia('(max-width: 819px)').matches ? '-hoch' : '';
    var filme = karten.map(function (k) { return $('video', k); });
    var aktiv = -1, sichtbar = false;
    function spiel(i) {
      if (i === aktiv) return; aktiv = i;
      filme.forEach(function (v, j) {
        if (j === i && sichtbar && !ruhig) {
          if (!v.src) v.src = 'assets/site/video/' + v.dataset.video + hoch + '.mp4';
          var p = v.play(); if (p) p.catch(function () {});
        } else v.pause();
      });
    }
    if (ruhig) return;
    bahn.classList.add('an'); bahn.style.setProperty('--n', n);
    var ebenen = karten.map(function (k, i) { var e = new Ebene(k, $('.karte__innen', k)); k.style.zIndex = i + 1; e.setze(i ? 1 : 0); return e; });
    var fenster = $('.bsp__fenster', bahn), ist = 0, soll = 0, bild = 0, zuletzt = 0;
    function miss() { var r = bahn.getBoundingClientRect(), weg = r.height - fenster.offsetHeight; return klemm(-(r.top - (parseFloat(getComputedStyle(fenster).top) || 0)) / (weg || 1), 0, 1) * (n - 1 + .35); }
    function tick(t) {
      var dt = Math.min(64, t - zuletzt || 16); zuletzt = t;
      ist += (soll - ist) * (1 - Math.pow(.0014, dt / 1000 * 1.9));
      if (Math.abs(soll - ist) < .0006) ist = soll;
      for (var i = 1; i < n; i++) {
        var p = klemm((ist - (i - 1) - .3) / .7, 0, 1), x = 1 - p * p * (3 - 2 * p);
        if (Math.abs(x - ebenen[i].x) > .0002) ebenen[i].setze(x);
        karten[i].classList.toggle('weg', x > .9995);
      }
      var vorn = 0; for (i = 1; i < n; i++) if (ebenen[i].x < .5) vorn = i;
      spiel(vorn);
      bild = ist !== soll ? requestAnimationFrame(tick) : 0;
    }
    function roll() { soll = miss(); if (!bild) { zuletzt = 0; bild = requestAnimationFrame(tick); } }
    addEventListener('scroll', function () { if (sichtbar) roll(); }, { passive: true });
    addEventListener('resize', roll);
    new IntersectionObserver(function (e) { sichtbar = e[0].isIntersecting; if (sichtbar) { aktiv = -1; roll(); } else { filme.forEach(function (v) { v.pause(); }); aktiv = -1; } }).observe(bahn);
    /* Mit der Tastatur: Karte in den Blick holen, sobald ihr Link den Fokus bekommt */
    karten.forEach(function (k, i) {
      k.addEventListener('focusin', function (e) {
        if (!e.target.matches(':focus-visible')) return;
        var weg = bahn.offsetHeight - fenster.offsetHeight;
        scrollTo({ top: bahn.getBoundingClientRect().top + scrollY - 64 + weg * (i + .15) / (n - 1 + .35), behavior: 'instant' });
      });
    });
    roll();
  })();

  /* Die kleine Reihe: am Rechner läuft der Film unter dem Zeiger, auf dem Handy der, den man sieht */
  (function () {
    var links = $$('[data-mehr] a'); if (!links.length || ruhig) return;
    function los(v) { if (!v.src) v.src = 'assets/site/video/' + v.dataset.video + '.mp4'; var p = v.play(); if (p) p.catch(function () {}); }
    if (matchMedia('(hover: hover)').matches) {
      links.forEach(function (a) {
        var v = $('video', a), an = function () { los(v); }, aus = function () { v.pause(); };
        a.addEventListener('pointerenter', an); a.addEventListener('pointerleave', aus); a.addEventListener('focus', an); a.addEventListener('blur', aus);
      });
      return;
    }
    var sicht = new IntersectionObserver(function (e) { e.forEach(function (x) { if (x.isIntersecting) los(x.target); else x.target.pause(); }); }, { threshold: .6 });
    links.forEach(function (a) { sicht.observe($('video', a)); });
  })();

  /* Einmalige Auftritte beim Hinscrollen */
  function wenn(el, schwelle, tu) {
    if (!el) return;
    new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { o.disconnect(); tu(); } }, { threshold: schwelle }).observe(el);
  }

  /* Kassenzettel druckt sich Zeile für Zeile */
  (function () {
    var bon = $('[data-bon]'); if (!bon || ruhig) return;
    var papier = $('.bon__papier', bon), zeilen = $('.bon__blatt', papier).children.length + $$('.bon__liste li', papier).length + 2;
    papier.style.transform = 'translateY(-101%)';
    wenn($('.bon__schlitz', bon), 1, function () {
      papier.style.transform = '';
      papier.animate([{ transform: 'translateY(-101%)' }, { transform: 'none' }], { duration: 1700, easing: 'steps(' + zeilen + ', end)', fill: 'backwards' });
    });
  })();

  /* Postfach: Mails treffen nacheinander ein */
  (function () {
    var post = $('[data-post]'); if (!post || ruhig) return;
    post.classList.add('an');
    var o = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('da'); o.unobserve(e.target); } }); }, { rootMargin: '0px 0px -18% 0px' });
    $$('.mail', post).forEach(function (m) { o.observe(m); });
  })();

  /* Aus dem Namen fallen die Buchstaben heraus, die zu viel sind. In der Seite selbst steht er immer richtig. */
  (function () {
    var name = $('[data-name]'); if (!name || ruhig || !name.animate) return;
    var bild = $('.ich__bild', name), t = {};
    bild.insertAdjacentHTML('afterbegin', '<i class="weg" data-n="ph">Ph</i>'); bild.insertAdjacentHTML('beforeend', '<i class="weg" data-n="p">p</i>');
    $$('[data-n]', name).forEach(function (i) { t[i.dataset.n] = i; });
    name.classList.add('vorher');
    var sicht = new IntersectionObserver(function (e) {
      if (e[0].intersectionRatio >= .35) { sicht.disconnect(); spiele(); }
      else if (!e[0].isIntersecting && e[0].boundingClientRect.bottom < 0) { sicht.disconnect(); name.classList.remove('vorher'); t.ph.remove(); t.p.remove(); }
    }, { threshold: [0, .35] });
    sicht.observe(name);
    function spiele() {
      var dx = t.ph.offsetWidth - t.f.offsetWidth, rest = [t.r1, t.r2];
      name.classList.remove('vorher');
      var fall = [{ transform: 'none', easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: 'translateY(22%) rotate(5deg)', offset: .3, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: 'translateY(190%) rotate(24deg)' }];
      t.ph.animate(fall.map(function (k) { return Object.assign({}, k, { transform: k.transform.replace(/rotate\((\d+)/, 'rotate(-$1') }); }), { duration: 760, delay: 650, fill: 'both' });
      t.p.animate(fall, { duration: 760, delay: 800, fill: 'both' }).finished.then(function () { t.ph.remove(); t.p.remove(); }, function () {});
      t.f.animate([{ transform: 'translateY(-130%)' }, { transform: 'none' }], { duration: 620, delay: 1120, easing: RAUS, fill: 'backwards' });
      rest.forEach(function (r, i) { r.animate([{ transform: 'translateX(' + dx + 'px)' }, { transform: 'none' }], { duration: 640, delay: 1160 + i * 40, easing: HIN, fill: 'backwards' }); });
    }
  })();
})();
