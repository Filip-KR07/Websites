/* Filip Kramar – Website
   Animationen, Stil-Studio, Demo-Galerie, Anfrage-Assistent und die Formulare der Unterseiten. */
(function () {
  'use strict';
  var C = window.SITE || {};
  var doc = document, root = doc.documentElement, body = doc.body;
  var $ = function (s, r) { return (r || doc).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); };
  var mq = function (q) { return window.matchMedia ? matchMedia(q) : { matches: false, addEventListener: function () {} }; };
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

  /* ---------- Intro ---------- */
  var started = false;
  function start() { if (started) return; started = true; requestAnimationFrame(function () { root.classList.add('is-loaded'); }); }
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(start);
  setTimeout(start, 700);

  /* ---------- Navigation ---------- */
  var nav = $('[data-nav]'), burger = $('[data-burger]'), menu = $('#menu');
  var lastY = window.scrollY;
  function onScrollNav() {
    if (!nav) return;
    var y = window.scrollY, open = burger && burger.getAttribute('aria-expanded') === 'true';
    nav.classList.toggle('is-scrolled', y > 8 || open);
    if (!open && !nav.contains(doc.activeElement)) nav.classList.toggle('is-hidden', y > 700 && y > lastY + 2);
    if (y < lastY - 2 || y < 700) nav.classList.remove('is-hidden');
    lastY = y;
  }
  onScrollNav();
  window.addEventListener('scroll', onScrollNav, { passive: true });
  function closeMenu() {
    if (!burger || burger.getAttribute('aria-expanded') !== 'true') return;
    burger.setAttribute('aria-expanded', 'false'); menu.hidden = true; body.style.overflow = ''; onScrollNav();
  }
  if (burger && menu) {
    burger.addEventListener('click', function () {
      var open = burger.getAttribute('aria-expanded') !== 'true';
      burger.setAttribute('aria-expanded', String(open)); menu.hidden = !open;
      body.style.overflow = open ? 'hidden' : '';
      nav.classList.remove('is-hidden'); onScrollNav();
    });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', closeMenu); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') { closeMenu(); burger.focus(); } });
    window.addEventListener('resize', function () { if (window.innerWidth > 1080) closeMenu(); });
  }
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

  /* ---------- Überschriften Wort für Wort ---------- */
  $$('[data-split]').forEach(function (h) {
    if (h.children.length) return;
    var words = h.textContent.trim().split(/\s+/);
    h.textContent = '';
    words.forEach(function (w, i) {
      var o = doc.createElement('span'), n = doc.createElement('span');
      o.className = 'w'; n.textContent = w; o.style.setProperty('--i', i);
      o.appendChild(n); h.appendChild(o);
      if (i < words.length - 1) h.appendChild(doc.createTextNode(' '));
    });
  });

  /* ---------- Scroll-Reveal ---------- */
  var ins = $$('[data-in]');
  if (IO && !reduce) {
    ins.forEach(function (el) {
      var sibs = Array.prototype.filter.call(el.parentElement.children, function (c) { return c.hasAttribute('data-in'); });
      var i = sibs.indexOf(el);
      if (i > 0) el.style.setProperty('--dl', Math.min(i * 0.07, 0.42) + 's');
    });
    var revealObs = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); revealObs.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    ins.forEach(function (el) { revealObs.observe(el); });
  } else ins.forEach(function (el) { el.classList.add('is-in'); });

  $$('.incl li').forEach(function (li, i) { li.style.setProperty('--i', i); });

  /* ---------- Hero: Kartenstapel mit echten Demo-Websites ---------- */
  var stage = $('[data-stack]');
  if (stage) {
    var stack = $('.stack', stage), cards = $$('.stack__card', stage);
    var phoneImg = $('.hero__phone img', stage), nameEl = $('[data-stack-name]', stage);
    var order = cards.map(function (c, i) { return i; });
    var place = function () {
      order.forEach(function (ci, pos) { cards[ci].setAttribute('data-pos', pos); cards[ci].style.setProperty('--d', pos); });
    };
    place();
    var lazy = function () {
      $$('img[data-src]', stage).forEach(function (img) { img.src = img.getAttribute('data-src'); img.removeAttribute('data-src'); });
    };
    if (doc.readyState === 'complete') setTimeout(lazy, 300); else window.addEventListener('load', function () { setTimeout(lazy, 300); });
    var swapText = function (el, text) {
      if (!el) return;
      el.classList.add('is-swap');
      setTimeout(function () { el.textContent = text; el.classList.remove('is-swap'); }, 350);
    };
    var swapPhone = function (slug) {
      if (!phoneImg) return;
      var src = 'assets/site/hero/' + slug + '-mobil.webp', pre = new Image();
      pre.onload = function () {
        phoneImg.classList.add('is-swap');
        setTimeout(function () { phoneImg.src = src; phoneImg.classList.remove('is-swap'); }, 450);
      };
      pre.src = src;
    };
    var sTimer, sVisible = true, busyStack = false;
    var next = function () {
      if (busyStack) return;
      var top = cards[order[0]], nxt = cards[order[1]], nimg = $('img', nxt);
      if (nimg && (!nimg.complete || !nimg.naturalWidth)) { lazy(); schedule(800); return; }
      busyStack = true;
      top.classList.add('is-out');
      order.push(order.shift());
      setTimeout(function () {
        top.classList.remove('is-out');
        place(); busyStack = false;
      }, 650);
      // die übrigen Karten rücken sofort nach
      order.forEach(function (ci, pos) { if (cards[ci] !== top) { cards[ci].setAttribute('data-pos', pos); cards[ci].style.setProperty('--d', pos); } });
      swapText(nameEl, nxt.getAttribute('data-name'));
      swapPhone(nxt.getAttribute('data-slug'));
      schedule();
    };
    var schedule = function (ms) {
      clearTimeout(sTimer);
      if (reduce || !sVisible || doc.hidden) return;
      sTimer = setTimeout(next, ms || 4600);
    };
    if (IO) new IntersectionObserver(function (es) { sVisible = es[0].isIntersecting; schedule(); }, { threshold: 0.2 }).observe(stage);
    doc.addEventListener('visibilitychange', function () { schedule(); });
    schedule(5200);
    if (fine && !reduce) {
      var hero = stage.closest('.hero');
      hero.addEventListener('pointermove', function (e) {
        var r = hero.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
        stack.style.setProperty('--ry', (-16 + px * 12).toFixed(2) + 'deg');
        stack.style.setProperty('--rx', (8 - py * 10).toFixed(2) + 'deg');
      });
      hero.addEventListener('pointerleave', function () { stack.style.removeProperty('--ry'); stack.style.removeProperty('--rx'); });
    }
  }

  /* ---------- Laufbänder: laufen von selbst, Scrollen gibt Schwung ---------- */
  var tapes = $$('[data-tape]');
  if (tapes.length && !reduce) {
    var T = tapes.map(function (tr) {
      var unit = tr.innerHTML, wrapW = tr.parentElement.offsetWidth, copies = 1;
      while (tr.scrollWidth < wrapW * 2.2 && copies < 8) { tr.insertAdjacentHTML('beforeend', unit); copies++; }
      var gap = parseFloat(getComputedStyle(tr).columnGap) || 0;
      return { el: tr, dir: parseFloat(tr.getAttribute('data-tape')) || 1, x: 0, len: (tr.scrollWidth + gap) / copies };
    });
    var vel = 0, lastS = window.scrollY, tapeOn = true, raf = 0;
    window.addEventListener('scroll', function () {
      var y = window.scrollY; vel += (y - lastS) * 0.12; lastS = y;
    }, { passive: true });
    var loop = function () {
      vel *= 0.9;
      var boost = clamp(vel, -14, 14);
      T.forEach(function (t) {
        t.x -= (0.55 + Math.abs(boost)) * t.dir;
        if (t.x <= -t.len) t.x += t.len;
        if (t.x > 0) t.x -= t.len;
        t.el.style.transform = 'translate3d(' + t.x.toFixed(2) + 'px,0,0)';
      });
      raf = tapeOn ? requestAnimationFrame(loop) : 0;
    };
    if (IO) new IntersectionObserver(function (es) {
      tapeOn = es[0].isIntersecting;
      if (tapeOn && !raf) raf = requestAnimationFrame(loop);
    }).observe(tapes[0].closest('.tapes'));
    else raf = requestAnimationFrame(loop);
  }

  /* ---------- Leistungen: Mini-Animationen nur im Bild abspielen ---------- */
  if (IO) {
    var liveObs = new IntersectionObserver(function (es) {
      es.forEach(function (en) { en.target.classList.toggle('is-live', en.isIntersecting); });
    }, { threshold: 0.25 });
    $$('.tile').forEach(function (t) { liveObs.observe(t); });
  } else $$('.tile').forEach(function (t) { t.classList.add('is-live'); });

  $$('[data-cycle]').forEach(function (m) {
    var n = parseInt(m.getAttribute('data-cycle'), 10) || 3, ms = parseInt(m.getAttribute('data-cycle-ms'), 10) || 2600;
    var chips = $$('.mini__chips li', m.closest('.tile')), s = 0, t, vis = false;
    var set = function () { m.setAttribute('data-state', s); chips.forEach(function (c, i) { c.classList.toggle('is-on', i === s); }); };
    var tick = function () { clearTimeout(t); if (reduce || !vis || doc.hidden) return; t = setTimeout(function () { s = (s + 1) % n; set(); tick(); }, ms); };
    set();
    if (IO) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; tick(); }, { threshold: 0.3 }).observe(m);
    doc.addEventListener('visibilitychange', tick);
  });

  // Mauszeiger der Kontakt-Kachel fährt genau auf die Buttons
  var acts = $('.acts');
  if (acts) {
    var cur = $('.cursor', acts);
    var aim = function () {
      var r = acts.getBoundingClientRect();
      cur.style.setProperty('--c0x', (r.width * 0.5).toFixed(0) + 'px');
      cur.style.setProperty('--c0y', (r.height + 30).toFixed(0) + 'px');
      $$('.act', acts).forEach(function (a, i) {
        var b = a.getBoundingClientRect();
        cur.style.setProperty('--c' + (i + 1) + 'x', (b.left - r.left + b.width * 0.62).toFixed(0) + 'px');
        cur.style.setProperty('--c' + (i + 1) + 'y', (b.top - r.top + b.height * 0.55).toFixed(0) + 'px');
      });
    };
    aim();
    window.addEventListener('resize', aim);
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(aim);
  }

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
        var x = (e.clientX - r.left - r.width / 2) * 0.16, y = (e.clientY - r.top - r.height / 2) * 0.28;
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
        card.style.setProperty('--ry', ((px - 0.5) * 18).toFixed(2) + 'deg');
        card.style.setProperty('--rx', ((0.5 - py) * 14).toFixed(2) + 'deg');
        card.style.setProperty('--gx', (px * 100).toFixed(1) + '%'); card.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
      });
      wrap.addEventListener('pointerleave', function () {
        card.classList.remove('is-moving'); card.style.removeProperty('--rx'); card.style.removeProperty('--ry');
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
    var devBtns = $$('[data-dev]', studio).filter(function (b) { return b.tagName === 'BUTTON'; });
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
      new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) load();
      }, { rootMargin: '900px 0px' }).observe(screen);
      new IntersectionObserver(function (es) { if (!es[0].isIntersecting) setInteractive(false); }).observe(screen);
    } else load();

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

  /* ---------- Demos: horizontale Galerie ---------- */
  var hs = $('[data-hscroll]');
  if (hs) {
    var track = $('[data-track]', hs), vp = $('.demos__viewport', hs), bar = $('[data-progress]', hs), pin = $('.demos__pin', hs);
    var hint = $('.demos__hint', hs);
    var useHs = false, dist = 0;
    var check = function () {
      var want = !reduce && window.innerWidth >= 1000 && window.innerHeight >= 660;
      if (want !== useHs) { useHs = want; root.classList.toggle('hs', useHs); track.style.transform = ''; track.scrollLeft = 0; }
      if (useHs) {
        dist = Math.max(track.scrollWidth - vp.clientWidth, 0);
        hs.style.setProperty('--hs-h', (window.innerHeight + dist) + 'px');
      } else hs.style.removeProperty('--hs-h');
      if (hint) hint.firstChild.nodeValue = useHs ? 'Scrollen ' : (fine ? 'Ziehen oder scrollen ' : 'Wischen ');
      onHs();
    };
    var onHs = function () {
      var p;
      if (useHs) {
        var r = hs.getBoundingClientRect();
        p = dist ? clamp(-r.top / dist, 0, 1) : 0;
        track.style.transform = 'translate3d(' + (-p * dist).toFixed(1) + 'px,0,0)';
      } else {
        var m = track.scrollWidth - track.clientWidth;
        p = m > 0 ? track.scrollLeft / m : 0;
      }
      if (bar) bar.style.setProperty('--p', p.toFixed(4));
    };
    var hsTick = false;
    window.addEventListener('scroll', function () { if (useHs && !hsTick) { hsTick = true; requestAnimationFrame(function () { hsTick = false; onHs(); }); } }, { passive: true });
    track.addEventListener('scroll', onHs, { passive: true });
    window.addEventListener('resize', check);
    window.addEventListener('load', check);
    check();
    vp.addEventListener('scroll', function () { vp.scrollLeft = 0; });
    // Tastatur: fokussierte Karte ins Bild holen
    track.addEventListener('focusin', function (e) {
      if (!useHs) return;
      var card = e.target.closest('.demo, .demos__end');
      if (!card) return;
      var top = hs.getBoundingClientRect().top + window.scrollY;
      var p = clamp((card.offsetLeft - (vp.clientWidth - card.offsetWidth) / 2) / dist, 0, 1);
      window.scrollTo({ top: top + p * dist, behavior: reduce ? 'auto' : 'smooth' });
    });
    // Screenshots beim Darüberfahren durchscrollen
    var roll = function (card, on) {
      $$('.demo__scroll', card).forEach(function (box) {
        var img = $('img', box), dy = img.offsetHeight - box.clientHeight;
        if (dy <= 0) return;
        img.style.transition = 'transform ' + (on ? clamp(dy / 260, 3, 9) : 1.1).toFixed(1) + 's cubic-bezier(.45,0,.25,1)';
        img.style.transform = on ? 'translate3d(0,' + (-dy) + 'px,0)' : '';
      });
    };
    $$('.demo', track).forEach(function (card) {
      if (fine) {
        card.addEventListener('pointerenter', function () { roll(card, true); });
        card.addEventListener('pointerleave', function () { roll(card, false); });
      }
    });
    if (!fine && IO && !reduce) {
      var rollObs = new IntersectionObserver(function (es) {
        es.forEach(function (en) { roll(en.target, en.intersectionRatio > 0.7); });
      }, { threshold: [0, 0.7] });
      $$('.demo', track).forEach(function (c) { rollObs.observe(c); });
    }
    // Maus: mit gedrückter Taste ziehen (ohne Scroll-Pin)
    if (fine) {
      var drag = null;
      track.addEventListener('pointerdown', function (e) {
        if (useHs || e.button !== 0 || e.target.closest('a,button')) return;
        drag = { x: e.clientX, l: track.scrollLeft }; track.classList.add('is-drag');
      });
      window.addEventListener('pointermove', function (e) { if (drag) track.scrollLeft = drag.l - (e.clientX - drag.x); });
      window.addEventListener('pointerup', function () { drag = null; track.classList.remove('is-drag'); });
    }
  }

  /* ---------- Ablauf: Fortschritt beim Scrollen ---------- */
  var steps = $('[data-steps]'), counter = $('[data-counter]');
  if (steps) {
    var lis = $$('.step', steps), stTick = false;
    var onSteps = function () {
      stTick = false;
      var vh = window.innerHeight, s = steps.getBoundingClientRect();
      var prog = clamp((vh * 0.62 - s.top) / (s.height - 60), 0, 1);
      steps.style.setProperty('--p', prog.toFixed(3));
      var n = -1;
      lis.forEach(function (li) {
        var on = li.getBoundingClientRect().top < vh * 0.62;
        li.classList.toggle('is-on', on); if (on) n++;
      });
      if (counter) counter.style.setProperty('--n', Math.max(n, 0));
    };
    window.addEventListener('scroll', function () { if (!stTick) { stTick = true; requestAnimationFrame(onSteps); } }, { passive: true });
    window.addEventListener('resize', onSteps);
    onSteps();
  }

  /* ---------- Preis hochzählen ---------- */
  $$('[data-count]').forEach(function (el) {
    var end = parseInt(el.getAttribute('data-count'), 10);
    var pm = String(C.preis || '').match(/\d+/);
    if (pm) end = parseInt(pm[0], 10);
    el.textContent = end;
    if (reduce || !IO) return;
    el.textContent = '0';
    var ob = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      ob.disconnect();
      var t0 = performance.now(), dur = 1600;
      (function tick(now) {
        var k = Math.min((now - t0) / dur, 1), e = 1 - Math.pow(1 - k, 4);
        el.textContent = Math.round(end * e);
        if (k < 1) requestAnimationFrame(tick);
      })(t0);
    }, { threshold: 0.5 });
    ob.observe(el);
  });

  /* ---------- FAQ: weich auf- und zuklappen ---------- */
  $$('[data-faq] details').forEach(function (d) {
    var sum = $('summary', d), ans = $('.faq__a', d), anim;
    sum.addEventListener('click', function (e) {
      if (reduce || !ans.animate) return;
      e.preventDefault();
      if (anim) anim.cancel();
      var opening = !d.open;
      if (opening) d.open = true;
      var full = ans.scrollHeight;
      anim = ans.animate(
        opening ? [{ height: '0px', opacity: 0 }, { height: full + 'px', opacity: 1 }] : [{ height: full + 'px', opacity: 1 }, { height: '0px', opacity: 0 }],
        { duration: opening ? 480 : 340, easing: 'cubic-bezier(.22,1,.36,1)' }
      );
      ans.style.overflow = 'hidden';
      anim.onfinish = function () { if (!opening) d.open = false; ans.style.overflow = ''; anim = null; };
    });
  });

  /* ---------- Footer-Schriftzug ---------- */
  var word = $('[data-word]');
  if (word) {
    var txt = word.textContent.trim(); word.textContent = '';
    (txt + '.').split('').forEach(function (ch, i, all) {
      var s = doc.createElement('span'); s.className = 'ch' + (i === all.length - 1 ? ' lime' : '');
      s.style.setProperty('--i', i); s.textContent = ch === ' ' ? ' ' : ch; word.appendChild(s);
    });
    if (IO && !reduce) new IntersectionObserver(function (es, o) { if (es[0].isIntersecting) { word.classList.add('is-in'); o.disconnect(); } }, { threshold: 0.4 }).observe(word);
    else word.classList.add('is-in');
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
    if (bad) { bad.focus({ preventScroll: false }); msg(form || scope, '.error', badText(bad)); }
    return !bad;
  }
  function liveClear(form) {
    form.addEventListener('input', function (e) {
      var t = e.target;
      if (t.hasAttribute('required') && t.getAttribute('aria-invalid') === 'true' && okField(t)) markField(t, true);
      if (!$$('.is-bad', form).length) msg(form, '.error', '');
    });
    form.addEventListener('change', function (e) { var t = e.target; if (t.type === 'checkbox' && t.required && t.checked) markField(t, true); });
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
    var summary = $('[data-summary]', form), cardEl = form.closest('.formcard');
    var page = 0;
    var val = function (n) { var f = form.elements[n]; if (!f) return ''; if (f.length && !f.tagName) { var c = $('input[name="' + n + '"]:checked', form); return c ? c.value : ''; } return String(f.value || '').trim(); };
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
        if (from !== to && pagesBox.animate) pagesBox.animate([{ height: from + 'px' }, { height: to + 'px' }], { duration: 480, easing: 'cubic-bezier(.22,1,.36,1)' });
      }
      if (focus) {
        var first = $('input:not([type=hidden]):not(.hp), textarea', pages[page]);
        var r = cardEl.getBoundingClientRect();
        if (r.top < 0) cardEl.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        // auf dem Handy nicht sofort die Tastatur aufklappen
        if (first && fine) first.focus({ preventScroll: true });
      }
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
