/* Filip Kramar – Website
   Animationen, Beispiel-Slider, Stil-Studio, Anfrage-Assistent und die Formulare der Unterseiten. */
(function () {
  'use strict';
  var C = window.SITE || {};
  var doc = document, root = doc.documentElement, body = doc.body;
  var $ = function (s, r) { return (r || doc).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); };
  var mq = function (q) { return window.matchMedia ? matchMedia(q) : { matches: false }; };
  var reduce = mq('(prefers-reduced-motion: reduce)').matches;
  var fine = mq('(hover: hover) and (pointer: fine)').matches;
  var IO = 'IntersectionObserver' in window;
  var clamp = function (v, a, b) { return Math.min(Math.max(v, a), b); };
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
    // "7 Tage" statt "7 Tagen", wenn der Satz es verlangt
    if (k === 'lieferzeit' && /Tage$/.test(e.textContent.trim())) v = v.replace(/Tagen$/, 'Tage');
    e.textContent = v;
  });
  $$('[data-cfg-num]').forEach(function (e) { var n = parseInt(C[e.getAttribute('data-cfg-num')], 10); if (n) e.textContent = n; });
  $$('[data-mail]').forEach(function (a) { a.href = 'mailto:' + MAIL; if (!a.children.length) a.textContent = MAIL; });
  $$('[data-year]').forEach(function (e) { e.textContent = new Date().getFullYear(); });

  /* ---------- kleiner Hinweis unten ---------- */
  var toastEl, toastT;
  function toast(text, act) {
    if (!toastEl) {
      toastEl = doc.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role', 'status');
      toastEl.innerHTML = '<i aria-hidden="true"></i><span></span><button type="button" hidden></button>'; body.appendChild(toastEl);
    }
    $('span', toastEl).textContent = text;
    var tb = $('button', toastEl);
    tb.hidden = !act;
    if (act) { tb.textContent = act.label; tb.onclick = function () { toastEl.classList.remove('is-on'); act.fn(); }; }
    clearTimeout(toastT);
    requestAnimationFrame(function () { toastEl.classList.add('is-on'); });
    toastT = setTimeout(function () { toastEl.classList.remove('is-on'); }, 3800);
  }

  /* ---------- Navigation ---------- */
  var nav = $('[data-nav]'), burger = $('[data-burger]'), menu = $('#menu');
  var isOpen = function () { return burger && burger.getAttribute('aria-expanded') === 'true'; };
  function onScrollNav() { if (nav) nav.classList.toggle('is-scrolled', window.scrollY > 8 || isOpen() || nav.hasAttribute('data-solid')); }
  onScrollNav();
  window.addEventListener('scroll', onScrollNav, { passive: true });
  function closeMenu() {
    if (!isOpen()) return;
    burger.setAttribute('aria-expanded', 'false'); menu.hidden = true; body.style.overflow = ''; onScrollNav();
  }
  if (burger && menu) {
    burger.addEventListener('click', function () {
      var open = !isOpen();
      burger.setAttribute('aria-expanded', String(open)); menu.hidden = !open;
      body.style.overflow = open ? 'hidden' : '';
      onScrollNav();
    });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', closeMenu); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && isOpen()) { closeMenu(); burger.focus(); } });
    window.addEventListener('resize', function () { if (window.innerWidth > 640) closeMenu(); });
  }
  // aktiven Menüpunkt markieren
  var navLinks = $$('.nav__links a').filter(function (a) { return a.getAttribute('href').charAt(0) === '#'; });
  if (navLinks.length && IO) {
    var secObs = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main > section[id]').forEach(function (s) { secObs.observe(s); });
  }

  /* ---------- Scroll-Reveal ---------- */
  var ins = $$('[data-in]');
  if (IO && !reduce) {
    // Geschwister nacheinander einblenden
    ins.forEach(function (el) {
      var sibs = Array.prototype.filter.call(el.parentElement.children, function (c) { return c.hasAttribute('data-in'); });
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
                 { el: phone && $('.phone__in', phone), src: function (h) { return 'assets/site/demos/' + h.slug + '-mobil.webp'; }, w: 480, h: 3600 }];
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
    if (IO) new IntersectionObserver(function (es) { hVisible = es[0].isIntersecting; restartHero(); }, { threshold: 0.25 }).observe(mock);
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
      var p = clamp((vh - r.top) / (vh * 0.9), 0, 1);
      var tilt = 16 * (1 - p) - 4;
      mock.style.setProperty('--tilt', Math.max(tilt, 0).toFixed(2) + 'deg');
      mock.style.setProperty('--sc', (0.94 + 0.06 * p).toFixed(3));
    }
    if (steps) {
      var s = steps.getBoundingClientRect();
      var prog = clamp((vh * 0.7 - s.top) / (s.height * 0.9), 0, 1);
      steps.style.setProperty('--p', prog.toFixed(3));
      $$('li', steps).forEach(function (li, i, all) { li.classList.toggle('is-on', prog >= i / (all.length - 1) - 0.02 && prog > 0); });
    }
  }
  function reqFx() { if (!ticking) { ticking = true; requestAnimationFrame(onScrollFx); } }
  window.addEventListener('scroll', reqFx, { passive: true });
  window.addEventListener('resize', reqFx);
  onScrollFx();

  /* ---------- Preis hochzählen ---------- */
  $$('[data-count]').forEach(function (el) {
    var end = parseInt(el.getAttribute('data-count'), 10);
    var pm = String(C.preis || '').match(/\d+/);
    if (pm) end = parseInt(pm[0], 10);
    el.textContent = end;
    if (reduce || !IO) return;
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
      });
      wrap.addEventListener('pointerleave', function () {
        card.classList.remove('is-moving'); card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg');
      });
    });
  }

  /* ---------- Stil-Studio ---------- */
  var BRANCHEN = {
    cafe: { name: 'Café', url: 'cafe-kornfeld.de' },
    holz: { name: 'Handwerk', url: 'tischlerei-holmberg.de' },
    salon: { name: 'Friseur', url: 'salon-ella.de' },
    yoga: { name: 'Yoga', url: 'atemhaus-lueneburg.de' }
  };
  var STILE = { modern: 'Modern', elegant: 'Elegant', kraeftig: 'Kräftig', natuerlich: 'Natürlich', dunkel: 'Dunkel' };
  var studio = $('[data-studio]');
  if (studio) {
    var panel = $('.studio__panel', studio), screen = $('[data-screen]', studio), frameBox = $('.studio__frame', studio);
    var iframe = $('iframe', studio), tap = $('[data-tap]', studio);
    var urlEl = $('[data-studio-url]', studio), labelEl = $('[data-studio-label]', studio), farbEl = $('[data-studio-farbname]', studio);
    var openEl = $('[data-studio-open]', studio), takeEl = $('[data-studio-take]', studio);
    var devBtns = $$('button[data-dev]', studio);
    var dev = 'desktop', loaded = false;
    var state = function () {
      var g = function (n) { var i = $('input[name="' + n + '"]:checked', panel); return i ? i.value : ''; };
      var f = $('input[name="s-farbe"]:checked', panel);
      return { b: g('s-branche') || 'cafe', s: g('s-stil') || 'modern', c: g('s-farbe') || 'auto', farbname: f ? f.getAttribute('data-name') : '' };
    };
    var qs = function (st) { return 'b=' + st.b + '&s=' + st.s + '&c=' + st.c; };
    var layout = function () {
      var W = screen.clientWidth, H = screen.clientHeight, small = W < 620;
      var iw, ih, s, l, t;
      if (dev === 'mobile' && !small) {
        iw = 390; ih = 844;
        s = Math.min((H - 56) / ih, (W - 60) / iw, 1);
        l = (W - iw * s) / 2; t = (H - ih * s) / 2;
      } else {
        iw = small ? 390 : 1280;
        s = W / iw; ih = H / s; l = 0; t = 0;
      }
      frameBox.style.width = iw + 'px'; frameBox.style.height = ih + 'px';
      frameBox.style.left = l + 'px'; frameBox.style.top = t + 'px';
      frameBox.style.transform = 'scale(' + s.toFixed(4) + ')';
    };
    var post = function (st) {
      if (!loaded || !iframe.contentWindow) return;
      iframe.contentWindow.postMessage({ type: 'stil', b: st.b, s: st.s, c: st.c }, '*');
    };
    var update = function (fromUser) {
      var st = state(), br = BRANCHEN[st.b] || BRANCHEN.cafe;
      urlEl.textContent = br.url;
      labelEl.textContent = br.name + ' · ' + STILE[st.s] + (st.c !== 'auto' ? ' · ' + st.farbname : '');
      if (fromUser && !reduce) { labelEl.classList.add('is-pop'); setTimeout(function () { labelEl.classList.remove('is-pop'); }, 260); }
      farbEl.textContent = st.farbname || 'Passend zum Stil';
      openEl.href = 'beispiele/stil/index.html?' + qs(st);
      post(st);
    };
    var load = function () {
      if (iframe.src) return;
      iframe.addEventListener('load', function () { loaded = true; post(state()); setTimeout(function () { screen.classList.add('is-ready'); }, 150); });
      iframe.src = iframe.getAttribute('data-src') + '&' + qs(state());
    };
    // Auswahl in die Anfrage übernehmen
    var take = function () {
      var st = state(), f = $('#order-form');
      if (!f) return;
      var sr = $('input[name="stil"][value="' + STILE[st.s] + '"]', f);
      if (sr) sr.checked = true;
      var fr = st.c === 'auto' ? $('input[name="farbe"]', f) : $('input[name="farbe"][value="' + st.farbname + '"]', f);
      if (fr) fr.checked = true;
      var hid = $('[data-studio-field]', f);
      if (hid) hid.value = (BRANCHEN[st.b] || BRANCHEN.cafe).name + '-Beispiel · ' + STILE[st.s] + ' · ' + (st.c === 'auto' ? 'Farbe passend zum Stil' : st.farbname);
      toast('Stil „' + STILE[st.s] + '“ ist in deiner Anfrage hinterlegt.');
    };
    window.addEventListener('message', function (e) {
      if (e.source !== iframe.contentWindow || !e.data) return;
      if (e.data.type === 'stil-ready') { loaded = true; screen.classList.add('is-ready'); }
      if (e.data.type === 'stil-anfrage') { take(); var t = $('#anfrage'); if (t) t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }
    });
    panel.addEventListener('change', function () {
      update(true);
      // einspaltig (Tablet/Handy): Vorschau liegt oberhalb – kurz Bescheid geben
      if (innerWidth <= 1080) {
        var r = screen.getBoundingClientRect();
        if (r.bottom < 90 || r.top > innerHeight) toast('Vorschau aktualisiert', { label: 'Ansehen', fn: function () { screen.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); } });
      }
    });
    devBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        dev = b.getAttribute('data-dev');
        devBtns.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        screen.setAttribute('data-dev', dev);
        layout();
      });
    });
    var setInteractive = function (on) {
      screen.classList.toggle('is-interactive', on);
      tap.textContent = on ? 'Fertig' : 'Zum Durchscrollen tippen';
    };
    tap.addEventListener('click', function () { setInteractive(!screen.classList.contains('is-interactive')); });
    if ('ResizeObserver' in window) new ResizeObserver(layout).observe(screen); else window.addEventListener('resize', layout);
    layout(); update(false);
    if (IO) {
      new IntersectionObserver(function (es) { if (es[0].isIntersecting) load(); }, { rootMargin: '900px 0px' }).observe(screen);
      new IntersectionObserver(function (es) { if (!es[0].isIntersecting) setInteractive(false); }).observe(screen);
    } else load();
    takeEl.addEventListener('click', take);
    // aus der Vollbild-Ansicht zurück: index.html?b=…&s=…&c=…#anfrage
    var sq = new URLSearchParams(location.search);
    if (STILE[sq.get('s')]) {
      ['b', 's', 'c'].forEach(function (k) {
        var i = $('input[name="s-' + { b: 'branche', s: 'stil', c: 'farbe' }[k] + '"][value="' + sq.get(k) + '"]', panel);
        if (i) i.checked = true;
      });
      update(false); setTimeout(take, 600);
    }
  }

  /* ---------- Beispielprojekte ---------- */
  var WORK = [
    { name: 'Physio Elbufer', url: 'physio-elbufer.de', slug: 'physio-elbufer', live: 'beispiele/physio-elbufer/index.html',
      text: 'Ruhige Praxisseite in Tiefblau und Koralle. Ein Klick auf die schmerzende Stelle zeigt passende Behandlungen und füllt die Terminanfrage aus.', tags: ['Beschwerden-Finder', 'Öffnungsstatus live', 'Wellen-Animation'] },
    { name: 'KLINGE Barbershop', url: 'klinge-barbershop.de', slug: 'klinge-barbershop', live: 'beispiele/klinge-barbershop/index.html',
      text: 'Riesige Schrift, eine drehende Barber-Säule und Buchung in drei Klicks: Service, Barber, Uhrzeit – mit Preis und Zusammenfassung daneben.', tags: ['Online-Buchung', 'Preisliste', 'Barber-Säule'] },
    { name: 'Lichtwerk – Elektro & Solar', url: 'lichtwerk-solar.de', slug: 'lichtwerk-elektro', live: 'beispiele/lichtwerk-elektro/index.html',
      text: 'Ein animiertes Haus zeigt, wie Sonnenstrom zu Speicher und Wallbox fließt. Der Solar-Rechner schätzt Ersparnis und Amortisation live beim Schieben.', tags: ['Solar-Rechner', 'Animierte Grafik', 'Notdienst'] },
    { name: 'FIRSTWERK – Dach & Holzbau', url: 'firstwerk-dach.de', slug: 'firstwerk-dach',
      text: 'Harter Rasterlook wie eine Bauzeichnung, technische Detailzeichnungen zu jeder Leistung und ein Dach-Check in 60 Sekunden.', tags: ['Rasterlook', 'Detailzeichnungen', 'Dach-Check'] }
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
      info.setAttribute('aria-labelledby', tabs[cur].id);
      if (focus) tabs[cur].focus();
      // Auf dem Handy liegt die Tab-Leiste quer: aktiven Tab ins Bild schieben, ohne die Seite zu bewegen
      var tl = tabs[cur].parentNode;
      if (tl.scrollWidth > tl.clientWidth + 2) {
        var dx = tabs[cur].getBoundingClientRect().left - tl.getBoundingClientRect().left - 16;
        tl.scrollTo({ left: tl.scrollLeft + dx, behavior: reduce ? 'auto' : 'smooth' });
      }
      info.classList.add('is-out'); wstage.classList.add('is-out');
      setTimeout(function () {
        setW('name', w.name); setW('text', w.text); setW('url', w.url);
        var lv = $('[data-w=live]', work), full = $('[data-w=full]', work);
        lv.hidden = !w.live;
        if (w.live) { lv.href = w.live; lv.setAttribute('aria-label', 'Live-Demo von ' + w.name + ' in neuem Tab ansehen'); }
        full.setAttribute('data-lightbox', 'assets/site/demos/' + w.slug + '-desktop.webp');
        full.setAttribute('data-lightbox-title', w.name);
        full.className = w.live ? 'btn btn--line' : 'btn';
        var tg = $('[data-w=tags]', work); tg.innerHTML = '';
        w.tags.forEach(function (t) { var li = doc.createElement('li'); li.textContent = t; tg.appendChild(li); });
        var d = $('[data-w=desk]', work), m = $('[data-w=mob]', work);
        d.src = 'assets/site/demos/' + w.slug + '-desktop.webp'; d.alt = 'Startseite der Beispiel-Website ' + w.name + ' auf dem Computer';
        m.src = 'assets/site/demos/' + w.slug + '-mobil.webp';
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
    // anhalten, solange jemand hinsieht oder etwas anklickt
    [wstage, info].forEach(function (el) {
      el.addEventListener('pointerenter', function () { work.classList.add('is-paused'); clearTimeout(wTimer); });
      el.addEventListener('pointerleave', function () { work.classList.remove('is-paused'); restart(); });
    });
    work.addEventListener('focusin', function () { work.classList.add('is-paused'); clearTimeout(wTimer); });
    work.addEventListener('focusout', function (e) { if (!work.contains(e.relatedTarget)) { work.classList.remove('is-paused'); restart(); } });
    if (reduce) work.classList.add('is-paused');
    // Bilder der anderen Projekte vorladen, sobald der Bereich in Sicht kommt
    if (IO) {
      new IntersectionObserver(function (es) {
        wVisible = es[0].isIntersecting;
        if (wVisible) {
          WORK.forEach(function (w) { new Image().src = 'assets/site/demos/' + w.slug + '-desktop.webp'; });
          restart();
        } else clearTimeout(wTimer);
      }, { threshold: 0.3 }).observe(work);
    }
  }

  /* ---------- Handy-Leiste ---------- */
  var dock = $('[data-dock]');
  if (dock && IO) {
    var heroOut = false, orderIn = false, footIn = false;
    var setDock = function () { dock.classList.toggle('is-on', heroOut && !orderIn && !footIn); };
    var h = $('.hero'), o = $('#anfrage'), ft = $('.foot');
    if (h) new IntersectionObserver(function (es) { heroOut = !es[0].isIntersecting; setDock(); }).observe(h);
    if (o) new IntersectionObserver(function (es) { orderIn = es[0].isIntersecting; setDock(); }).observe(o);
    if (ft) new IntersectionObserver(function (es) { footIn = es[0].isIntersecting; setDock(); }).observe(ft);
  }

  /* ---------- Lightbox ---------- */
  var lb = $('[data-lb]');
  if (lb) {
    var lbImg = $('[data-lb-img]', lb), lbTitle = $('[data-lb-title]', lb), lbClose = $('[data-lb-close]', lb), lbFrom;
    var closeLb = function () { lb.hidden = true; body.style.overflow = ''; if (lbFrom) lbFrom.focus(); };
    $$('[data-lightbox]').forEach(function (b) {
      b.addEventListener('click', function () {
        lbFrom = b;
        lbImg.src = b.getAttribute('data-lightbox'); lbImg.alt = 'Ganze Startseite: ' + b.getAttribute('data-lightbox-title');
        lbTitle.textContent = b.getAttribute('data-lightbox-title');
        lb.hidden = false; body.style.overflow = 'hidden'; $('.lightbox__scroll', lb).scrollTop = 0; lbClose.focus();
      });
    });
    lbClose.addEventListener('click', closeLb);
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target.classList.contains('lightbox__scroll')) closeLb(); });
    doc.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') closeLb();
      if (e.key === 'Tab') { e.preventDefault(); lbClose.focus(); }
    });
  }

  /* ---------- Inhaltsverzeichnis der Rechtsseiten ---------- */
  var toc = $$('.toc a');
  if (toc.length && IO) {
    var tocObs = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting) toc.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id); });
      });
    }, { rootMargin: '-15% 0px -75% 0px' });
    toc.forEach(function (a) { var t = doc.getElementById(a.getAttribute('href').slice(1)); if (t) tocObs.observe(t); });
  }

  /* =====================================================================
     Formulare
     ===================================================================== */
  var missing = function (v) { return !v || /PLATZHALTER/.test(v); };
  var host = location.hostname.replace(/^www\./, '');
  // Vorschau-Modus: überall außer auf der echten Domain wird nichts verschickt
  var demo = /[?&]demo/.test(location.search) || !C.domain || host !== C.domain;
  var store = {
    get: function (k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  var q = new URLSearchParams(location.search);
  var LABELS = { name: 'Name', email: 'E-Mail', unternehmen: 'Unternehmen', website: 'Aktuelle Website', angebot: 'Was bietest du an?', leistungen: 'Gewünschte Inhalte', stil: 'Stil', farbe: 'Farbe', wuensche: 'Wünsche', studio: 'Im Stil-Studio gewählt', datenschutz: 'Datenschutz akzeptiert', bestellung: 'Bestellnummer', bestellt_am: 'Bestellt am', erklaerung: 'Erklärung', eingegangen: 'Eingegangen', notiz: 'Notiz' };

  function mailto(data) {
    var lines = [];
    data.forEach(function (v, k) { if (typeof v === 'string' && v && k.charAt(0) !== '_') lines.push((LABELS[k] || k) + ': ' + v); });
    location.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(data.get('_subject') || 'Anfrage') + '&body=' + encodeURIComponent(lines.join('\n'));
  }
  // liefert 'sent' | 'mail' | 'demo'
  function send(data) {
    if (data.get('_gotcha')) return Promise.resolve('sent');
    if (demo) return new Promise(function (r) { setTimeout(function () { r('demo'); }, 800); });
    if (missing(C.formEndpoint)) { mailto(data); return Promise.resolve('mail'); }
    return fetch(C.formEndpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return 'sent'; });
  }
  function msg(form, sel, text) { var e = $(sel, form); if (!e) return; e.textContent = text; e.hidden = !text; }
  function okField(i) { return i.type === 'checkbox' ? i.checked : i.checkValidity() && i.value.trim() !== ''; }
  function markField(i, ok) { var m = i.type === 'checkbox' ? i.closest('.check') : i; if (m) m.classList.toggle('is-bad', !ok); i.setAttribute('aria-invalid', String(!ok)); }
  function badText(i) { return i.type === 'checkbox' ? 'Bitte setz noch das Häkchen.' : i.type === 'email' && i.value ? 'Bitte prüf deine E-Mail-Adresse.' : 'Bitte fülle die markierten Pflichtfelder aus.'; }
  function validate(scope, form) {
    var bad = null;
    $$('[required]', scope).forEach(function (i) { var ok = okField(i); markField(i, ok); if (!ok && !bad) bad = i; });
    if (bad) { bad.focus(); msg(form || scope, '.error', badText(bad)); }
    return !bad;
  }
  function liveClear(form) {
    form.addEventListener('input', function (e) {
      var t = e.target;
      if (t.hasAttribute('required') && t.getAttribute('aria-invalid') === 'true' && okField(t)) markField(t, true);
      if (!$$('.is-bad', form).length) msg(form, '.error', '');
    });
    form.addEventListener('change', function (e) {
      var t = e.target;
      if (t.type === 'checkbox' && t.required && t.checked) markField(t, true);
      if (!$$('.is-bad', form).length) msg(form, '.error', '');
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

  /* ---------- Anfrage-Assistent ---------- */
  var form = $('#order-form');
  if (form) {
    liveClear(form);
    var pages = $$('[data-page]', form), pagesBox = $('[data-wz-pages]', form);
    var stepLis = $$('.wz__steps li', form), wzBar = $('[data-wz-bar]', form), wzLive = $('[data-wz-live]', form);
    var backBtn = $('[data-wz-back]', form), nextBtn = $('[data-wz-next]', form), submitBtn = $('[data-wz-submit]', form);
    var summary = $('[data-summary]', form), cardEl = form.closest('.form-card');
    var page = 0;
    var val = function (n) {
      var c = $('input[name="' + n + '"]:checked', form);
      if (c) return c.value;
      var f = form.elements[n];
      return f && f.tagName ? String(f.value || '').trim() : '';
    };
    var go = function (i, focus) {
      i = clamp(i, 0, pages.length - 1);
      var back = i < page, from = pagesBox.offsetHeight;
      page = i;
      if (page === pages.length - 1) buildSummary();
      pages.forEach(function (p, j) { p.classList.toggle('is-on', j === page); p.classList.toggle('is-back', back); });
      stepLis.forEach(function (li, j) { li.classList.toggle('is-on', j === page); li.classList.toggle('is-done', j < page); });
      if (wzBar) wzBar.style.transform = 'scaleX(' + ((page + 1) / pages.length) + ')';
      form.classList.toggle('is-last', page === pages.length - 1);
      backBtn.hidden = page === 0;
      msg(form, '.error', '');
      if (wzLive) wzLive.textContent = 'Schritt ' + (page + 1) + ' von ' + pages.length + ': ' + $('legend', pages[page]).textContent;
      if (!reduce && focus !== undefined) {
        var to = pagesBox.offsetHeight;
        if (from !== to && pagesBox.animate) pagesBox.animate([{ height: from + 'px', overflow: 'hidden' }, { height: to + 'px', overflow: 'hidden' }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' });
      }
      if (focus) {
        var first = $('input:not([type=hidden]):not(.hp), textarea', pages[page]);
        var r = cardEl.getBoundingClientRect();
        if (r.top < 0) cardEl.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        // auf dem Handy nicht sofort die Tastatur aufklappen
        if (first && fine) first.focus({ preventScroll: true });
      }
    };
    var buildSummary = function () {
      var rows = [
        ['Name', val('name'), 0], ['E-Mail', val('email'), 0], ['Unternehmen', val('unternehmen'), 0],
        ['Angebot', val('angebot'), 1], ['Website', val('website'), 1],
        ['Inhalte', $$('input[name="leistungen"]:checked', form).map(function (c) { return c.value; }).join(', '), 1],
        ['Stil', [val('stil'), val('farbe')].filter(Boolean).join(' · '), 2], ['Wünsche', val('wuensche'), 2]
      ];
      summary.textContent = '';
      rows.forEach(function (r) {
        if (!r[1]) return;
        var dt = doc.createElement('dt'), dd = doc.createElement('dd'), sp = doc.createElement('span'), b = doc.createElement('button');
        dt.textContent = r[0]; sp.textContent = r[1].length > 140 ? r[1].slice(0, 137) + ' …' : r[1];
        b.type = 'button'; b.textContent = 'Ändern'; b.setAttribute('aria-label', r[0] + ' ändern');
        b.addEventListener('click', function () { go(r[2], true); });
        dd.appendChild(sp); dd.appendChild(b); summary.appendChild(dt); summary.appendChild(dd);
      });
    };
    go(0);
    nextBtn.addEventListener('click', function () { if (validate(pages[page], form)) go(page + 1, true); });
    backBtn.addEventListener('click', function () { go(page - 1, true); });
    form.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.type !== 'checkbox' && page < pages.length - 1) {
        e.preventDefault(); nextBtn.click();
      }
    });
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      msg(form, '.error', '');
      // erste Seite mit fehlender Angabe zeigen
      for (var i = 0; i < pages.length; i++) {
        var bad = $$('[required]', pages[i]).filter(function (f) { return !okField(f); });
        if (bad.length) { if (i !== page) go(i, true); validate(pages[i], form); return; }
      }
      var data = new FormData(form);
      data.set('leistungen', data.getAll('leistungen').join(', '));
      data.set('_subject', 'Gratis-Entwurf + Angebot: ' + data.get('unternehmen'));
      data.set('_replyto', data.get('email'));
      busy(submitBtn, true);
      send(data).then(function (how) {
        store.set('anfrage-email', data.get('email'));
        $('[data-out=name]').textContent = String(data.get('name')).trim().split(/\s+/)[0];
        $('[data-out=email]').textContent = data.get('email');
        var n = $('[data-note]'), t = noteFor(how);
        if (n) { n.textContent = t; n.hidden = !t; }
        form.hidden = true;
        var done = $('[data-state=sent]'); done.hidden = false; done.focus({ preventScroll: true });
        done.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
      }).catch(function () {
        busy(submitBtn, false);
        msg(form, '.error', 'Das hat leider nicht geklappt. Versuch es bitte nochmal oder schreib mir direkt an ' + MAIL + '.');
      });
    });
  }

  /* ---------- Angebot bezahlen (bezahlen.html?kunde=…&nr=…&email=…) ---------- */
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

  /* ---------- Material nachreichen ---------- */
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

  /* ---------- Widerruf (Widerrufsfunktion nach § 356a BGB) ---------- */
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
