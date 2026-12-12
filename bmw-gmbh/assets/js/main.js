/* Bauunternehmung Müller & Winger – Interaktion & Animation (ohne Bibliotheken) */
(function () {
  'use strict';
  window.__mwReady = true;

  var root = document.documentElement;
  var motion = root.classList.contains('motion');
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var hasIO = 'IntersectionObserver' in window;

  /* Jahreszahlen aktuell halten */
  var year = new Date().getFullYear();
  $$('[data-year]').forEach(function (el) { el.textContent = year; });
  $$('[data-since]').forEach(function (el) {
    var y = year - parseInt(el.getAttribute('data-since'), 10);
    if (y > 0) el.textContent = y;
  });

  /* Header-Schatten beim Scrollen */
  var header = $('[data-header]');
  var onScroll = function () { if (header) header.classList.toggle('is-scrolled', window.scrollY > 8); };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* Mobiles Menü */
  var toggle = $('.menu-toggle');
  var menu = $('#mobile-menu');
  if (toggle && menu) {
    var label = $('.menu-toggle-label', toggle);
    var isOpen = function () { return toggle.getAttribute('aria-expanded') === 'true'; };
    var setOpen = function (open) {
      toggle.setAttribute('aria-expanded', String(open));
      if (label) label.textContent = open ? 'Schließen' : 'Menü';
      root.classList.toggle('menu-open', open);
      if (open) {
        menu.hidden = false;
        requestAnimationFrame(function () { menu.classList.add('is-open'); });
      } else {
        menu.classList.remove('is-open');
        setTimeout(function () { if (!isOpen()) menu.hidden = true; }, motion ? 300 : 0);
      }
    };
    toggle.addEventListener('click', function () { setOpen(!isOpen()); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isOpen()) { setOpen(false); toggle.focus(); }
    });
    var wide = window.matchMedia('(min-width: 1141px)');
    var onWide = function (e) { if (e.matches && isOpen()) setOpen(false); };
    if (wide.addEventListener) wide.addEventListener('change', onWide);
  }

  /* Einblenden beim Scrollen */
  var reveals = $$('[data-reveal]');
  if (motion && hasIO) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* Zähler */
  var counters = $$('[data-count]');
  var runCount = function (el) {
    var target = parseInt(el.textContent, 10);
    if (isNaN(target)) return;
    var t0 = null, dur = 1500;
    var tick = function (now) {
      if (t0 === null) t0 = now;
      var p = Math.min(1, (now - t0) / dur);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    };
    el.textContent = '0';
    requestAnimationFrame(tick);
  };
  if (motion && hasIO && counters.length) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { runCount(en.target); cio.unobserve(en.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { cio.observe(el); });
  }

  /* Bauplan: zeichnet sich einmal, wenn er ins Bild kommt */
  var plan = $('[data-plan]');
  if (plan) {
    if (motion && hasIO) {
      var pio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { plan.classList.add('is-drawing'); pio.disconnect(); }
        });
      }, { threshold: 0.45 });
      pio.observe($('.plan-svg', plan) || plan);
      var replay = $('[data-plan-replay]', plan);
      if (replay) replay.addEventListener('click', function () {
        plan.classList.remove('is-drawing');
        void plan.offsetWidth;
        plan.classList.add('is-drawing');
      });
    } else {
      plan.classList.add('is-static');
    }
  }

  /* Leichte Parallaxe im Hero-Bild (nur große Bildschirme) */
  var par = $('[data-parallax]');
  if (par && motion && window.matchMedia('(min-width: 961px)').matches) {
    var ticking = false;
    var update = function () {
      ticking = false;
      var r = par.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      par.style.transform = 'translate3d(0,' + (r.top * -0.07).toFixed(1) + 'px,0)';
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  /* Kontaktformular (Versand über Formspree, sonst Ausweg per E-Mail-Programm) */
  var form = $('[data-form]');
  if (form) {
    var status = $('.form-status', form);
    var submit = $('button[type="submit"]', form);
    var required = $$('[required]', form);
    var isValid = function (el) {
      var v = el.value.trim();
      if (!v) return false;
      return el.type !== 'email' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
    };
    var mark = function (el, bad) {
      el.setAttribute('aria-invalid', bad ? 'true' : 'false');
      var err = document.getElementById('e-' + el.name);
      if (err) err.hidden = !bad;
      el.closest('.field').classList.toggle('has-error', bad);
    };
    required.forEach(function (el) {
      el.addEventListener('blur', function () { if (el.value) mark(el, !isValid(el)); });
      el.addEventListener('input', function () { if (el.getAttribute('aria-invalid') === 'true') mark(el, !isValid(el)); });
    });
    var say = function (type, strong, text, link) {
      status.className = 'form-status form-status--' + type;
      status.textContent = '';
      var b = document.createElement('strong'); b.textContent = strong + ' ';
      status.appendChild(b);
      status.appendChild(document.createTextNode(text));
      if (link) {
        var a = document.createElement('a'); a.href = link.href; a.textContent = link.text;
        status.appendChild(document.createTextNode(' '));
        status.appendChild(a);
      }
      status.hidden = false;
      status.focus();
    };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = required.filter(function (el) { var b = !isValid(el); mark(el, b); return b; });
      if (bad.length) { bad[0].focus(); return; }
      var endpoint = form.getAttribute('action') || '';
      var data = new FormData(form);
      if (data.get('_gotcha')) return;
      if (endpoint.indexOf('FORMSPREE-ID') !== -1) {
        var body = 'Name: ' + data.get('name') + '\nE-Mail: ' + data.get('email') +
          (data.get('telefon') ? '\nTelefon: ' + data.get('telefon') : '') + '\n\n' + data.get('nachricht');
        say('info', 'Hinweis zum Entwurf:',
          'Das Formular wird beim Livegang freigeschaltet. Bis dahin können Sie Ihre Nachricht mit Ihrem E-Mail-Programm an ' +
          form.getAttribute('data-mail') + ' senden oder uns unter 06205 / 10 44 70 anrufen.',
          { href: 'mailto:' + form.getAttribute('data-mail') + '?subject=' + encodeURIComponent('Anfrage über die Website') +
            '&body=' + encodeURIComponent(body), text: 'Nachricht per E-Mail senden' });
        return;
      }
      submit.disabled = true;
      submit.classList.add('is-busy');
      fetch(endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
        .then(function (r) {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          form.reset();
          required.forEach(function (el) { mark(el, false); });
          say('ok', 'Vielen Dank!', 'Ihre Nachricht ist bei uns eingegangen. Wir melden uns schnellstmöglich bei Ihnen.');
        })
        .catch(function () {
          say('error', 'Das hat leider nicht geklappt.',
            'Bitte rufen Sie uns an unter 06205 / 10 44 70 oder schreiben Sie an ' + form.getAttribute('data-mail') + '.');
        })
        .then(function () { submit.disabled = false; submit.classList.remove('is-busy'); });
    });
  }

  /* Karte erst nach Klick laden (keine Datenübertragung an Google vorher) */
  $$('[data-map]').forEach(function (m) {
    var btn = $('[data-map-load]', m);
    if (!btn) return;
    btn.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = m.getAttribute('data-src');
      f.title = 'Karte: Wilhelmstr. 78, 68799 Reilingen';
      f.setAttribute('allowfullscreen', '');
      f.referrerPolicy = 'no-referrer-when-downgrade';
      m.textContent = '';
      m.appendChild(f);
      m.classList.add('is-loaded');
    });
  });

  /* Galerie mit Großansicht */
  var gallery = $('[data-gallery]');
  var dlg = $('#lightbox');
  if (gallery && dlg && typeof dlg.showModal === 'function') {
    var links = $$('.g-link', gallery);
    var img = $('.lb-img', dlg);
    var cap = $('.lb-cap', dlg);
    var count = $('.lb-count', dlg);
    var idx = 0, lastFocus = null;

    var show = function (i) {
      idx = (i + links.length) % links.length;
      var a = links[idx];
      img.classList.remove('is-ready');
      img.onload = function () { img.classList.add('is-ready'); };
      img.src = a.getAttribute('href');
      img.alt = ($('img', a) || {}).alt || '';
      cap.textContent = a.getAttribute('data-caption') || '';
      count.textContent = (idx + 1) + ' / ' + links.length;
      var next = new Image();
      next.src = links[(idx + 1) % links.length].getAttribute('href');
    };

    links.forEach(function (a, i) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        lastFocus = a;
        show(i);
        dlg.showModal();
        root.classList.add('lb-open');
      });
    });
    $('.lb-prev', dlg).addEventListener('click', function () { show(idx - 1); });
    $('.lb-next', dlg).addEventListener('click', function () { show(idx + 1); });
    $('.lb-close', dlg).addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('close', function () {
      root.classList.remove('lb-open');
      if (lastFocus) lastFocus.focus();
    });
    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); show(idx - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); show(idx + 1); }
    });
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg || e.target.classList.contains('lb-stage')) dlg.close();
    });
    var x0 = null;
    dlg.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    dlg.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
      x0 = null;
    });
  }
})();
