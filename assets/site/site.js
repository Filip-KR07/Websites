/* Filip Kramar – Website: Animationen, Beispiel-Slider, Formulare (Anfrage, Bezahlen, Widerruf) */
(function () {
  'use strict';
  var C = window.SITE || {};
  var doc = document, root = doc.documentElement;
  var $ = function (s, r) { return (r || doc).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;
  root.classList.add('js');

  /* ---------- Konfiguration in die Seite schreiben ---------- */
  var MAIL = C.email || 'filipkramar77@gmail.com';
  if (!C.steuerhinweis) {
    var brutto = parseFloat(String(C.preis || '499').replace(/[^\d,]/g, '').replace(',', '.'));
    var ust = (brutto - brutto / 1.19).toFixed(2).replace('.', ',');
    C.steuerhinweis = C.kleinunternehmer === false
      ? 'Festpreis inklusive 19 % Umsatzsteuer (' + ust + ' €).'
      : 'Festpreis. Gemäß § 19 UStG wird keine Umsatzsteuer berechnet.';
  }
  $$('[data-cfg]').forEach(function (e) {
    var k = e.getAttribute('data-cfg'), v = C[k];
    if (!v) return;
    // "7 Tage" statt "7 Tagen", wenn der Satz es verlangt (FAQ)
    if (k === 'lieferzeit' && /Tage$/.test(e.textContent.trim())) v = v.replace(/Tagen$/, 'Tage');
    e.textContent = v;
  });
  $$('[data-cfg-num]').forEach(function (e) { var n = parseInt(C[e.getAttribute('data-cfg-num')], 10); if (n) e.textContent = n; });
  $$('[data-mail]').forEach(function (a) { a.href = 'mailto:' + MAIL; a.textContent = MAIL; });
  $$('[data-year]').forEach(function (e) { e.textContent = new Date().getFullYear(); });

  /* ---------- Navigation ---------- */
  var nav = $('[data-nav]'), burger = $('[data-burger]'), menu = $('#menu');
  function onScrollNav() { if (nav) nav.classList.toggle('is-scrolled', window.scrollY > 8); }
  onScrollNav();
  window.addEventListener('scroll', onScrollNav, { passive: true });
  function closeMenu() {
    if (!burger) return;
    burger.setAttribute('aria-expanded', 'false'); menu.hidden = true; doc.body.style.overflow = '';
  }
  if (burger && menu) {
    burger.addEventListener('click', function () {
      var open = burger.getAttribute('aria-expanded') !== 'true';
      burger.setAttribute('aria-expanded', String(open)); menu.hidden = !open;
      doc.body.style.overflow = open ? 'hidden' : '';
      if (open) nav.classList.add('is-scrolled'); else onScrollNav();
    });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', closeMenu); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeMenu(); burger.focus(); } });
    window.addEventListener('resize', function () { if (window.innerWidth > 640) closeMenu(); });
  }
  // aktiven Menüpunkt markieren
  var navLinks = $$('.nav__links a').filter(function (a) { return a.getAttribute('href').charAt(0) === '#'; });
  if (navLinks.length && 'IntersectionObserver' in window) {
    var secObs = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    navLinks.forEach(function (a) { var s = $(a.getAttribute('href')); if (s) secObs.observe(s); });
  }

  /* ---------- Scroll-Reveal ---------- */
  var ins = $$('[data-in]');
  if ('IntersectionObserver' in window && !reduce) {
    // Geschwister nacheinander einblenden
    ins.forEach(function (el) {
      var sibs = $$(':scope > [data-in]', el.parentElement);
      var i = sibs.indexOf(el);
      if (i > 0) el.style.setProperty('--dl', Math.min(i * 0.07, 0.5) + 's');
    });
    var revealObs = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); revealObs.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    ins.forEach(function (el) { revealObs.observe(el); });
  } else ins.forEach(function (el) { el.classList.add('is-in'); });

  /* ---------- Hero: echte Beispiel-Websites wechseln sich im Browser ab ---------- */
  var HERO = [
    { slug: 'physio-elbufer', url: 'physio-elbufer.de', name: 'Physio Elbufer' },
    { slug: 'klinge-barbershop', url: 'klinge-barbershop.de', name: 'KLINGE Barbershop' },
    { slug: 'lichtwerk-elektro', url: 'lichtwerk-solar.de', name: 'Lichtwerk' }
  ];
  var mock = $('[data-mock]'), phone = $('.phone'), hsw = $('[data-hswitch]');
  if (mock && hsw) {
    var HDUR = 7000, hi = 0, hTimer, hVisible = true, built = false;
    var views = [{ el: $('.mock__view', mock), src: function (h) { return 'assets/site/hero/' + h.slug + '.webp'; }, w: 1600, h: 1900 },
                 { el: phone && $('.phone__in', phone), src: function (h) { return 'assets/site/beispiel/' + h.slug + '-mobil.webp'; }, w: 480, h: 3600 }];
    var hb = $$('.hswitch__b', hsw), hLive = $('.hswitch__live', hsw), hUrl = $('[data-m=url]', mock);
    // die weiteren Bilder erst nach dem ersten Laden holen, damit der Start schnell bleibt
    var build = function () {
      if (built) return; built = true;
      views.forEach(function (v) {
        if (!v.el) return;
        HERO.forEach(function (h, j) {
          if (j === 0) return;
          var img = doc.createElement('img');
          img.className = 'shot'; img.alt = ''; img.decoding = 'async'; img.width = v.w; img.height = v.h; img.src = v.src(h);
          v.el.appendChild(img);
        });
      });
    };
    var swap = function (i) {
      views.forEach(function (v) {
        if (!v.el) return;
        var shots = $$('.shot', v.el), old = shots[hi], nu = shots[i];
        shots.forEach(function (x) { if (x !== old && x.classList.contains('was-on')) { x.classList.remove('was-on'); x.style.transform = ''; } });
        // das alte Bild bleibt genau dort stehen, wo es gerade ist, während das neue darüberfährt
        old.style.transform = getComputedStyle(old).transform;
        old.classList.remove('is-on'); old.classList.add('was-on');
        nu.style.transform = ''; nu.classList.remove('was-on'); nu.classList.add('is-on');
        setTimeout(function () { if (!old.classList.contains('is-on')) { old.classList.remove('was-on'); old.style.transform = ''; } }, 1300);
      });
      hi = i;
      var h = HERO[i];
      hUrl.textContent = h.url;
      hLive.href = 'beispiele/' + h.slug + '/index.html';
      hLive.setAttribute('aria-label', 'Live-Demo von ' + h.name + ' in neuem Tab öffnen');
      restartHero();
    };
    var showHero = function (i) {
      build();
      i = (i + HERO.length) % HERO.length;
      if (i === hi) { restartHero(); return; }
      var target = $$('.shot', views[0].el)[i];
      if (!target || (target.complete && target.naturalWidth)) { swap(i); return; }
      var done = false, go = function () { if (!done) { done = true; swap(i); } };
      if (target.decode) target.decode().then(go, go); else target.addEventListener('load', go);
      setTimeout(go, 2500);
    };
    var restartHero = function () {
      clearTimeout(hTimer);
      hb.forEach(function (b, j) {
        b.setAttribute('aria-pressed', String(j === hi));
        var bar = $('i', b); bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = '';
      });
      var paused = reduce || !hVisible || doc.hidden;
      hsw.classList.toggle('is-paused', paused);
      if (!paused) hTimer = setTimeout(function () { showHero(hi + 1); }, HDUR);
    };
    hsw.style.setProperty('--dur', HDUR / 1000 + 's');
    hb.forEach(function (b, j) { b.addEventListener('click', function () { showHero(j); }); });
    if (doc.readyState === 'complete') build(); else window.addEventListener('load', function () { setTimeout(build, 200); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { hVisible = es[0].isIntersecting; restartHero(); }, { threshold: 0.25 }).observe(mock);
    }
    doc.addEventListener('visibilitychange', restartHero);
    restartHero();
  }

  /* ---------- Scroll-gesteuerte Effekte ---------- */
  var stage = $('[data-tilt-scroll]'), steps = $('[data-steps]');
  var ticking = false;
  function onScrollFx() {
    ticking = false;
    var vh = window.innerHeight;
    if (stage && mock && !reduce) {
      var r = stage.getBoundingClientRect();
      // Browser startet leicht gekippt und legt sich beim Scrollen flach
      var p = Math.min(Math.max((vh - r.top) / (vh * 0.9), 0), 1);
      var tilt = 16 * (1 - p) - 4;
      mock.style.setProperty('--tilt', Math.max(tilt, 0).toFixed(2) + 'deg');
      mock.style.setProperty('--sc', (0.94 + 0.06 * p).toFixed(3));
    }
    if (steps) {
      var s = steps.getBoundingClientRect();
      var prog = Math.min(Math.max((vh * 0.7 - s.top) / (s.height * 0.9), 0), 1);
      steps.style.setProperty('--p', prog.toFixed(3));
      $$('li', steps).forEach(function (li, i, all) { li.classList.toggle('is-on', prog >= i / (all.length - 1) - 0.02 && prog > 0); });
    }
  }
  function reqFx() { if (!ticking) { ticking = true; requestAnimationFrame(onScrollFx); } }
  window.addEventListener('scroll', reqFx, { passive: true });
  window.addEventListener('resize', reqFx);
  onScrollFx();

  /* ---------- Zahlen hochzählen ---------- */
  $$('[data-count]').forEach(function (el) {
    var end = parseInt(el.getAttribute('data-count'), 10);
    var pm = String(C.preis || '').match(/\d+/);
    if (pm) end = parseInt(pm[0], 10);
    el.textContent = end;
    if (reduce || !('IntersectionObserver' in window)) return;
    var ob = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      ob.disconnect();
      var t0 = performance.now(), dur = 1400;
      (function tick(now) {
        var k = Math.min((now - t0) / dur, 1), e = 1 - Math.pow(1 - k, 4);
        el.textContent = Math.round(end * e);
        if (k < 1) requestAnimationFrame(tick);
      })(t0);
    }, { threshold: 0.6 });
    el.textContent = '0';
    ob.observe(el);
  });

  /* ---------- Hover-Effekte (nur Maus) ---------- */
  if (fine && !reduce) {
    $$('[data-spot]').forEach(function (c) {
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect();
        c.style.setProperty('--x', (e.clientX - r.left) + 'px'); c.style.setProperty('--y', (e.clientY - r.top) + 'px');
      });
    });
    $$('[data-magnet]').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        var x = (e.clientX - r.left - r.width / 2) * 0.18, y = (e.clientY - r.top - r.height / 2) * 0.3;
        b.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
      });
      b.addEventListener('pointerleave', function () { b.style.transform = ''; });
    });
    $$('[data-tilt]').forEach(function (card) {
      var wrap = card.parentElement;
      wrap.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        card.classList.add('is-moving');
        card.style.setProperty('--ry', ((px - 0.5) * 16).toFixed(2) + 'deg');
        card.style.setProperty('--rx', ((0.5 - py) * 14).toFixed(2) + 'deg');
        card.style.setProperty('--gx', (px * 100).toFixed(1) + '%'); card.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
      });
      wrap.addEventListener('pointerleave', function () {
        card.classList.remove('is-moving'); card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg');
      });
    });
  }

  /* ---------- Beispielprojekte ---------- */
  var WORK = [
    { kind: 'Demo · fiktiver Betrieb', name: 'Physio Elbufer', url: 'physio-elbufer.de', slug: 'physio-elbufer', alt: 'Physio Elbufer', live: 'beispiele/physio-elbufer/index.html',
      text: 'Ruhige Praxisseite in Tiefblau und Koralle. Ein Klick auf die schmerzende Stelle zeigt passende Behandlungen und füllt gleich die Terminanfrage aus.', tags: ['Beschwerden-Finder', 'Öffnungsstatus live', 'Wellen-Animation'] },
    { kind: 'Demo · fiktiver Betrieb', name: 'KLINGE Barbershop', url: 'klinge-barbershop.de', slug: 'klinge-barbershop', alt: 'KLINGE Barbershop', live: 'beispiele/klinge-barbershop/index.html',
      text: 'Riesige Schrift, eine drehende Barber-Säule und eine Buchung in drei Klicks: Service, Barber, Uhrzeit, mit Preis und Zusammenfassung daneben.', tags: ['Online-Buchung', 'Animierte Preisliste', 'Barber-Säule'] },
    { kind: 'Demo · fiktiver Betrieb', name: 'Lichtwerk – Elektro & Solar', url: 'lichtwerk-solar.de', slug: 'lichtwerk-elektro', alt: 'Lichtwerk', live: 'beispiele/lichtwerk-elektro/index.html',
      text: 'Ein animiertes Haus zeigt, wie Sonnenstrom zu Speicher und Wallbox fließt. Der Solar-Rechner schätzt Ersparnis und Amortisation live beim Schieben.', tags: ['Solar-Rechner', 'Animierte Grafik', '24/7 Notdienst'] },
    { kind: 'Demo · fiktiver Betrieb', name: 'FIRSTWERK – Dach & Holzbau', url: 'firstwerk-dach.de', slug: 'firstwerk-dach', alt: 'FIRSTWERK',
      text: 'Harter Rasterlook wie eine Bauzeichnung, dazu ein Dach-Check in 60 Sekunden und ein Notdienst-Hinweis für Sturmnächte.', tags: ['Rasterlook', 'Dach-Check', 'Sturm-Notdienst'] }
  ];
  var work = $('[data-work]');
  if (work) {
    var tabs = $$('.work__tab', work), info = $('.work__info', work), wstage = $('.work__stage', work);
    var cur = 0, wTimer, DUR = 9000, wVisible = false;
    var setW = function (k, v) { var e = $('[data-w="' + k + '"]', work); if (e) e.textContent = v; };
    var show = function (i, focus) {
      if (i === cur && !focus) return;
      cur = (i + WORK.length) % WORK.length;
      var w = WORK[cur];
      tabs.forEach(function (t, j) {
        var on = j === cur;
        t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
        var bar = $('.work__bar', t); bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = '';
      });
      if (focus) tabs[cur].focus();
      // Auf dem Handy liegt die Tab-Leiste quer: aktiven Tab ins Bild schieben, ohne die Seite zu bewegen
      var tl = tabs[cur].parentNode;
      if (tl.scrollWidth > tl.clientWidth + 2) {
        var dx = tabs[cur].getBoundingClientRect().left - tl.getBoundingClientRect().left - 16;
        tl.scrollTo({ left: tl.scrollLeft + dx, behavior: reduce ? 'auto' : 'smooth' });
      }
      info.classList.add('is-out'); wstage.classList.add('is-out');
      setTimeout(function () {
        setW('kind', w.kind); setW('name', w.name); setW('text', w.text); setW('url', w.url);
        var lv = $('[data-w=live]', work);
        if (lv) { lv.hidden = !w.live; if (w.live) { lv.href = w.live; lv.setAttribute('aria-label', 'Live-Demo von ' + w.alt + ' in neuem Tab ansehen'); } }
        var tl = $('[data-w=tags]', work); tl.innerHTML = '';
        w.tags.forEach(function (t) { var li = doc.createElement('li'); li.textContent = t; tl.appendChild(li); });
        var d = $('[data-w=desk]', work), m = $('[data-w=mob]', work);
        d.src = 'assets/site/beispiel/' + w.slug + '-desktop.webp'; d.alt = 'Startseite der Beispiel-Website ' + w.alt + ' auf dem Computer';
        m.src = 'assets/site/beispiel/' + w.slug + '-mobil.webp';
        [d, m].forEach(function (img) { img.style.animation = 'none'; void img.offsetWidth; img.style.animation = ''; });
        info.classList.remove('is-out'); wstage.classList.remove('is-out');
      }, 300);
      restart();
    };
    var restart = function () {
      clearTimeout(wTimer);
      if (reduce || !wVisible || work.classList.contains('is-paused')) return;
      wTimer = setTimeout(function () { show(cur + 1); }, DUR);
    };
    work.style.setProperty('--dur', DUR / 1000 + 's');
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { show(i); });
      t.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); show(cur + 1, true); }
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); show(cur - 1, true); }
      });
    });
    wstage.addEventListener('pointerenter', function () { work.classList.add('is-paused'); clearTimeout(wTimer); });
    wstage.addEventListener('pointerleave', function () { work.classList.remove('is-paused'); restart(); });
    if (reduce) work.classList.add('is-paused');
    // Bilder der anderen Projekte vorladen, sobald der Bereich in Sicht kommt
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        wVisible = es[0].isIntersecting;
        if (wVisible) {
          WORK.forEach(function (w) { new Image().src = 'assets/site/beispiel/' + w.slug + '-desktop.webp'; });
          restart();
        } else clearTimeout(wTimer);
      }, { threshold: 0.3 }).observe(work);
    }
  }

  /* ---------- Formulare ---------- */
  var missing = function (v) { return !v || /PLATZHALTER/.test(v); };
  var host = location.hostname.replace(/^www\./, '');
  // Vorschau-Modus: überall außer auf der echten Domain wird nichts verschickt
  var demo = /[?&]demo/.test(location.search) || !C.domain || host !== C.domain;
  var store = {
    get: function (k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  var q = new URLSearchParams(location.search);
  var LABELS = { name: 'Name', email: 'E-Mail', unternehmen: 'Unternehmen', website: 'Aktuelle Website', angebot: 'Was bietest du an?', leistungen: 'Gewünschte Inhalte', wuensche: 'Wünsche', datenschutz: 'Datenschutz akzeptiert', bestellung: 'Bestellnummer', bestellt_am: 'Bestellt am', erklaerung: 'Erklärung', eingegangen: 'Eingegangen', notiz: 'Notiz' };

  function mailto(data) {
    var lines = [];
    data.forEach(function (v, k) { if (typeof v === 'string' && v && k.charAt(0) !== '_') lines.push((LABELS[k] || k) + ': ' + v); });
    location.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(data.get('_subject') || 'Anfrage') + '&body=' + encodeURIComponent(lines.join('\n'));
  }
  // liefert 'sent' | 'mail' | 'demo'
  function send(data) {
    if (data.get('_gotcha')) return Promise.resolve('sent');
    if (demo) return new Promise(function (r) { setTimeout(function () { r('demo'); }, 700); });
    if (missing(C.formEndpoint)) { mailto(data); return Promise.resolve('mail'); }
    return fetch(C.formEndpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return 'sent'; });
  }
  function msg(form, sel, text) { var e = $(sel, form); if (!e) return; e.textContent = text; e.hidden = !text; }
  function validate(form) {
    var bad = null;
    $$('[required]', form).forEach(function (i) {
      var ok = i.type === 'checkbox' ? i.checked : i.checkValidity() && i.value.trim() !== '';
      var mark = i.type === 'checkbox' ? i.closest('.check') : i;
      if (mark) mark.classList.toggle('is-bad', !ok);
      if (!ok && !bad) bad = i;
    });
    if (bad) {
      bad.focus();
      msg(form, '.error', bad.type === 'checkbox' ? 'Bitte setz noch das Häkchen.' : bad.type === 'email' && bad.value ? 'Bitte prüf deine E-Mail-Adresse.' : 'Bitte fülle die markierten Pflichtfelder aus.');
    }
    return !bad;
  }
  function liveClear(form) {
    form.addEventListener('input', function (e) {
      var t = e.target, mark = t.type === 'checkbox' ? t.closest('.check') : t;
      if (mark && mark.classList.contains('is-bad')) {
        var ok = t.type === 'checkbox' ? t.checked : t.checkValidity() && t.value.trim() !== '';
        if (ok) mark.classList.remove('is-bad');
      }
    });
  }
  function busy(btn, on, text) {
    var lbl = $('span', btn) || btn;
    if (on) { btn.dataset.was = lbl.textContent; lbl.textContent = text || 'Wird gesendet …'; btn.disabled = true; }
    else { lbl.textContent = btn.dataset.was || lbl.textContent; btn.disabled = false; }
  }
  function noteFor(how) {
    if (how === 'demo') return 'Vorschau-Modus: Es wurde nichts verschickt. Auf ' + (C.domain || 'der echten Seite') + ' geht die Anfrage direkt an mich.';
    if (how === 'mail') return 'Dein Mail-Programm hat sich mit allen Angaben geöffnet. Bitte schick die Mail dort noch ab.';
    return '';
  }

  // Anfrage
  var form = $('#order-form');
  if (form) {
    liveClear(form);
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      msg(form, '.error', '');
      if (!validate(form)) return;
      var data = new FormData(form);
      data.set('leistungen', data.getAll('leistungen').join(', '));
      data.set('_subject', 'Website-Anfrage: ' + data.get('unternehmen'));
      data.set('_replyto', data.get('email'));
      var btn = $('button[type=submit]', form);
      busy(btn, true);
      send(data).then(function (how) {
        store.set('anfrage-email', data.get('email'));
        $('[data-out=name]').textContent = String(data.get('name')).trim().split(/\s+/)[0];
        $('[data-out=email]').textContent = data.get('email');
        var n = $('[data-note]'), t = noteFor(how);
        if (n) { n.textContent = t; n.hidden = !t; }
        form.hidden = true;
        var done = $('[data-state=sent]'); done.hidden = false; done.focus();
        done.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
      }).catch(function () {
        busy(btn, false);
        msg(form, '.error', 'Das hat leider nicht geklappt. Versuch es bitte nochmal oder schreib mir direkt an ' + MAIL + '.');
      });
    });
  }

  // Angebot bezahlen (bezahlen.html?kunde=…&nr=…&email=…)
  var pay = $('#pay-form');
  if (pay) {
    $$('[data-q]').forEach(function (e) { var v = q.get(e.getAttribute('data-q')); if (v) e.textContent = v; });
    if (q.get('nr')) store.set('bestellung-nr', q.get('nr'));
    if (q.get('email')) store.set('anfrage-email', q.get('email'));
    var paid = !!q.get('bezahlt');
    $$('[data-view]').forEach(function (e) { e.hidden = e.getAttribute('data-view') !== (paid ? 'paid' : 'offer'); });
    liveClear(pay);
    pay.addEventListener('submit', function (ev) {
      ev.preventDefault();
      msg(pay, '.error', '');
      if (!validate(pay)) return;
      if (demo && missing(C.stripePaymentLink)) { location.search = '?bezahlt=1&demo=1'; return; }
      if (missing(C.stripePaymentLink)) { msg(pay, '.error', 'Die Online-Zahlung ist gerade noch nicht freigeschaltet. Schreib mir kurz an ' + MAIL + ', dann schicke ich dir den Zahlungslink.'); return; }
      var url = new URL(C.stripePaymentLink);
      if (q.get('nr')) url.searchParams.set('client_reference_id', q.get('nr').replace(/[^\w-]/g, '_'));
      if (q.get('email')) url.searchParams.set('prefilled_email', q.get('email'));
      location.href = url.toString();
    });
  }

  // Material nachreichen (Text-Notiz; Dateien per Mail-Antwort)
  var up = $('#upload-form');
  if (up) {
    var um = $('#u-mail'); if (um) um.value = store.get('anfrage-email');
    liveClear(up);
    up.addEventListener('submit', function (ev) {
      ev.preventDefault();
      msg(up, '.error', ''); msg(up, '.okmsg', '');
      if (!validate(up)) return;
      var data = new FormData(up);
      data.set('_subject', 'Nachricht zur Bestellung' + (store.get('bestellung-nr') ? ' ' + store.get('bestellung-nr') : ''));
      data.set('bestellung', store.get('bestellung-nr'));
      var btn = $('button[type=submit]', up); busy(btn, true);
      send(data).then(function (how) {
        $('#u-note').value = '';
        msg(up, '.okmsg', how === 'sent' ? 'Danke, ist angekommen!' : noteFor(how));
      }).catch(function () {
        msg(up, '.error', 'Das hat nicht geklappt. Schreib mir bitte direkt an ' + MAIL + '.');
      }).then(function () { busy(btn, false); });
    });
  }

  // Widerruf (Widerrufsfunktion nach § 356a BGB)
  var wf = $('#widerruf-form');
  if (wf) {
    $('#w-mail').value = store.get('anfrage-email');
    $('#w-nr').value = store.get('bestellung-nr');
    liveClear(wf);
    wf.addEventListener('submit', function (ev) {
      ev.preventDefault();
      msg(wf, '.error', '');
      if (!validate(wf)) return;
      var data = new FormData(wf), zeit = new Date().toLocaleString('de-DE', { dateStyle: 'long', timeStyle: 'short' }) + ' Uhr';
      data.set('_subject', 'WIDERRUF: ' + data.get('name') + (data.get('bestellung') ? ' (' + data.get('bestellung') + ')' : ''));
      data.set('erklaerung', 'Hiermit widerrufe ich den von mir geschlossenen Vertrag über die Erstellung einer Website.');
      data.set('eingegangen', zeit);
      data.set('_replyto', data.get('email'));
      var btn = $('button[type=submit]', wf); busy(btn, true);
      send(data).then(function (how) {
        $('[data-out=zeit]').textContent = zeit;
        $('[data-out=email]').textContent = data.get('email');
        var n = $('[data-note]'), t = noteFor(how);
        if (n) { n.textContent = t; n.hidden = !t; }
        wf.hidden = true;
        var done = $('[data-state=sent]'); done.hidden = false; done.focus();
      }).catch(function () {
        busy(btn, false);
        msg(wf, '.error', 'Das hat nicht geklappt. Bitte schick deinen Widerruf per Mail an ' + MAIL + '.');
      });
    });
  }
})();
