/* Filip Kramar – Interaktion und Animation (ohne Bibliotheken) */
{
  const doc = document.documentElement;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const C = window.SITE || {};
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]motion=off/.test(location.search);
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (reduce) doc.classList.add('no-motion');

  /* ---- Werte aus der Konfiguration ---- */
  if (!C.steuerhinweis) C.steuerhinweis = C.kleinunternehmer === false ? 'Festpreis inklusive 19 % Umsatzsteuer.' : 'Festpreis. Gemäß § 19 UStG wird keine Umsatzsteuer berechnet.';
  $$('[data-cfg]').forEach(el => { const v = C[el.dataset.cfg]; if (v) el.textContent = v; });
  $$('[data-mail]').forEach(el => { if (C.email) { el.href = 'mailto:' + C.email; if (!el.children.length) el.textContent = C.email; } });
  $$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
  $$('[data-today]').forEach(el => { el.textContent = new Date().toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' }); });

  /* ---- Kopfzeile ---- */
  const head = $('.head');
  let lastY = window.scrollY;
  const onHead = () => {
    const y = window.scrollY;
    if (head) {
      head.classList.toggle('is-solid', y > 8);
      if (!doc.classList.contains('menu-open')) head.classList.toggle('is-hidden', y > 260 && y > lastY + 2);
      if (y < lastY - 2) head.classList.remove('is-hidden');
    }
    lastY = y;
  };
  onHead();
  const burger = $('.burger');
  const setMenu = open => {
    doc.classList.toggle('menu-open', open);
    if (burger) { burger.setAttribute('aria-expanded', String(open)); $('span', burger).textContent = open ? 'Schließen' : 'Menü'; }
    const m = $('#menu'); if (m) m.inert = !open;
  };
  if (burger) {
    setMenu(false);
    burger.addEventListener('click', () => setMenu(!doc.classList.contains('menu-open')));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
    $$('#menu a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  }

  /* ---- Wörter aufteilen für Überschriften ---- */
  $$('[data-split]').forEach(el => {
    let i = 0;
    const walk = node => {
      Array.from(node.childNodes).forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const w = document.createElement('span'); w.className = 'w';
            const wi = document.createElement('span'); wi.className = 'wi'; wi.style.setProperty('--i', i++); wi.textContent = part;
            w.appendChild(wi); frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && !n.classList.contains('w')) walk(n);
      });
    };
    walk(el);
  });

  /* ---- Gestaffelte Kinder ---- */
  $$('[data-stagger]').forEach(p => { Array.from(p.children).forEach((c, i) => { if (!c.hasAttribute('data-reveal')) c.setAttribute('data-reveal', p.dataset.stagger || ''); c.style.setProperty('--i', i); }); });
  $$('.bom tbody tr').forEach((tr, i) => tr.style.setProperty('--i', i));

  /* ---- Zählwerk ---- */
  $$('[data-odo]').forEach(el => {
    const txt = el.textContent.trim(); el.setAttribute('aria-label', txt); el.textContent = '';
    const wrap = document.createElement('span'); wrap.className = 'odo'; wrap.setAttribute('aria-hidden', 'true');
    let k = 0;
    for (const ch of txt) {
      if (/\d/.test(ch)) {
        const col = document.createElement('span'); col.className = 'odo__d'; col.style.setProperty('--i', k++);
        let html = ''; for (let r = 0; r < 2; r++) for (let d = 0; d <= 9; d++) html += '<span>' + d + '</span>';
        col.innerHTML = html; col.dataset.to = String(10 + Number(ch)); wrap.appendChild(col);
      } else { const s = document.createElement('span'); s.textContent = ch; wrap.appendChild(s); }
    }
    el.appendChild(wrap);
    el.setAttribute('data-reveal-odo', '');
  });
  const runOdo = el => $$('.odo__d', el).forEach(c => { c.style.transform = 'translateY(-' + c.dataset.to + 'em)'; });

  /* ---- Einblenden beim Scrollen ---- */
  const targets = $$('[data-reveal], [data-split], [data-reveal-odo], .bom tbody tr, .timeline li');
  if (reduce || !('IntersectionObserver' in window)) {
    targets.forEach(el => { el.classList.add('is-in'); if (el.hasAttribute('data-reveal-odo')) runOdo(el); });
  } else {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        if (en.target.hasAttribute('data-reveal-odo')) runOdo(en.target);
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    targets.forEach(el => io.observe(el));
    // Sicherheitsnetz: nichts bleibt unsichtbar
    window.addEventListener('load', () => setTimeout(() => {
      targets.forEach(el => { const r = el.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) { el.classList.add('is-in'); if (el.hasAttribute('data-reveal-odo')) runOdo(el); } });
    }, 1200));
  }

  /* ---- Funkenflug: eine Leinwand für die ganze Seite ---- */
  const Sparks = (() => {
    if (reduce) return { emit() {}, glow() {} };
    const cv = document.createElement('canvas'); cv.className = 'fx'; cv.setAttribute('aria-hidden', 'true');
    Object.assign(cv.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', pointerEvents: 'none', zIndex: '60' });
    document.body.appendChild(cv);
    const ctx = cv.getContext('2d');
    let W = 0, H = 0, dpr = 1, parts = [], raf = 0, last = 0, glowAt = null;
    const size = () => { dpr = Math.min(window.devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size(); window.addEventListener('resize', size);
    const tick = t => {
      const dt = Math.min(.033, (t - last) / 1000 || .016); last = t;
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      if (glowAt) {
        const g = ctx.createRadialGradient(glowAt.x, glowAt.y, 0, glowAt.x, glowAt.y, 46);
        g.addColorStop(0, 'rgba(255,250,235,.95)'); g.addColorStop(.18, 'rgba(255,190,110,.55)'); g.addColorStop(1, 'rgba(255,110,60,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(glowAt.x, glowAt.y, 46, 0, Math.PI * 2); ctx.fill();
      }
      for (let i = parts.length; i--;) {
        const p = parts[i]; p.life += dt;
        if (p.life > p.max) { parts.splice(i, 1); continue; }
        p.vy += 980 * dt; p.vx *= .99;
        const ox = p.x, oy = p.y; p.x += p.vx * dt; p.y += p.vy * dt;
        const k = 1 - p.life / p.max;
        ctx.strokeStyle = 'rgba(255,' + Math.round(130 + 120 * k) + ',' + Math.round(50 + 190 * k * k) + ',' + Math.min(1, k * 1.5).toFixed(3) + ')';
        ctx.lineWidth = p.w;
        ctx.beginPath(); ctx.moveTo(ox - p.vx * dt * 1.6, oy - p.vy * dt * 1.6); ctx.lineTo(p.x, p.y); ctx.stroke();
      }
      ctx.globalCompositeOperation = 'source-over';
      raf = (parts.length || glowAt) ? requestAnimationFrame(tick) : 0;
      if (!raf) ctx.clearRect(0, 0, W, H);
    };
    const start = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    return {
      emit(x, y, n = 12, o = {}) {
        for (let i = 0; i < n; i++) {
          const a = (o.angle ?? -Math.PI / 2) + (Math.random() - .5) * (o.spread ?? Math.PI * 1.3);
          const s = (o.speed ?? 300) * (.3 + Math.random() * .9);
          parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0, max: (o.life ?? .75) * (.45 + Math.random() * .8), w: .7 + Math.random() * 1.3 });
        }
        if (parts.length > 600) parts.splice(0, parts.length - 600);
        start();
      },
      glow(pt) { glowAt = pt; if (pt) start(); }
    };
  })();
  window.Sparks = Sparks;

  /* ---- Startseite: Werkzeichnung baut sich auf ---- */
  const build = $('#build');
  if (build) {
    const browser = $('[data-browser]', build), view = $('.browser__view', build), shot = $('img', view);
    const phone = $('.phone__view img', build), phoneView = $('.phone__view', build);
    const rect = $('.outline rect', build), outline = $('.outline', build);
    const items = $$('.parts li', build);
    const marks = (shot.dataset.sections || '0').split(',').map(Number);
    let built = false, visible = true, scrollT = 0, dir = 1, lastT = 0, pauseUntil = 0;

    const setActive = frac => {
      let a = 0; marks.forEach((m, i) => { if (frac >= m - .001) a = i; });
      items.forEach((li, i) => li.classList.toggle('is-on', i === a));
    };
    const place = t => {
      // t: 0..1 Fortschritt durch die Seite
      const max = shot.offsetHeight - view.clientHeight;
      if (max > 0) shot.style.setProperty('--y', (-max * t).toFixed(1) + 'px');
      if (phone && phoneView) { const pm = phone.offsetHeight - phoneView.clientHeight; if (pm > 0) phone.style.setProperty('--y', (-pm * t).toFixed(1) + 'px'); }
      const viewFrac = max > 0 ? (max * t + view.clientHeight * .35) / shot.offsetHeight : 0;
      setActive(viewFrac);
    };
    items.forEach((li, i) => {
      li.tabIndex = 0;
      const go = () => {
        const max = shot.offsetHeight - view.clientHeight; if (max <= 0) return;
        scrollT = clamp((marks[i] * shot.offsetHeight) / max, 0, 1); place(scrollT); pauseUntil = performance.now() + 4000;
      };
      li.addEventListener('click', go); li.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    });

    const finish = () => {
      built = true; build.classList.add('is-built');
      if (rect) rect.style.strokeDashoffset = '0';
      place(0);
    };
    const drive = t => {
      if (!built || reduce) return;
      const dt = Math.min(.05, (t - lastT) / 1000 || 0); lastT = t;
      if (visible && t > pauseUntil) {
        scrollT += dir * dt / 16;
        if (scrollT >= 1) { scrollT = 1; dir = -1; pauseUntil = t + 1800; }
        if (scrollT <= 0) { scrollT = 0; dir = 1; pauseUntil = t + 2400; }
        place(scrollT);
      }
      requestAnimationFrame(drive);
    };

    if (reduce) { finish(); }
    else {
      const io = new IntersectionObserver(es => { visible = es[0].isIntersecting; }, { threshold: 0 }); io.observe(build);
      const run = () => {
        const dur = 1700, t0 = performance.now();
        rect.style.strokeDasharray = '1'; rect.style.strokeDashoffset = '1';
        const ease = x => 1 - Math.pow(1 - x, 3);
        const step = now => {
          const p = clamp((now - t0) / dur, 0, 1), e = ease(p);
          rect.style.strokeDashoffset = String(1 - e);
          const r = outline.getBoundingClientRect(), w = r.width, h = r.height, P = 2 * (w + h); let d = e * P, x, y;
          if (d < w) { x = d; y = 0; } else if (d < w + h) { x = w; y = d - w; } else if (d < 2 * w + h) { x = w - (d - w - h); y = h; } else { x = 0; y = h - (d - 2 * w - h); }
          const px = r.left + x, py = r.top + y;
          if (p < 1) { Sparks.glow({ x: px, y: py }); Sparks.emit(px, py, 3, { speed: 320, life: .6 }); requestAnimationFrame(step); }
          else { Sparks.glow(null); Sparks.emit(px, py, 30, { speed: 420, life: .9 }); finish(); setTimeout(() => { lastT = performance.now(); pauseUntil = lastT + 1600; requestAnimationFrame(drive); }, 100); }
        };
        requestAnimationFrame(step);
      };
      const ready = () => (shot.complete && shot.naturalWidth ? Promise.resolve() : new Promise(r => { shot.addEventListener('load', r, { once: true }); shot.addEventListener('error', r, { once: true }); }));
      ready().then(() => setTimeout(run, 450));
      window.addEventListener('resize', () => built && place(scrollT));
    }

    // Browser richtet sich beim Scrollen auf
    if (!reduce && browser) {
      const tilt = () => { const p = clamp(window.scrollY / 520, 0, 1); browser.style.transform = 'rotateX(' + (9 * (1 - p)).toFixed(2) + 'deg) scale(' + (.965 + .035 * p).toFixed(4) + ')'; };
      tilt(); window.addEventListener('scroll', tilt, { passive: true });
    }
  }

  /* ---- Ablauf: Schweißnaht wächst mit dem Scrollen ---- */
  $$('[data-flow]').forEach(flow => {
    const seam = $('.flow__seam', flow), steps = $$('.step', flow);
    const vertical = () => window.matchMedia('(max-width: 860px)').matches;
    let lastP = -1, idle = 0;
    const upd = () => {
      const r = flow.getBoundingClientRect(), vh = innerHeight;
      const p = reduce ? 1 : clamp((vh * .86 - r.top) / (vh * .5), 0, 1);
      flow.style.setProperty('--p', p.toFixed(4));
      steps.forEach((s, i) => s.classList.toggle('is-on', p >= (i / steps.length) + .02 || p === 1));
      if (!reduce && p > 0 && p < 1 && Math.abs(p - lastP) > .002) {
        const sr = seam.getBoundingClientRect();
        const x = vertical() ? sr.left + sr.width / 2 : sr.left + sr.width * p;
        const y = vertical() ? sr.top + sr.height * p : sr.top + sr.height / 2;
        Sparks.emit(x, y, 4, { speed: 260, life: .55, angle: vertical() ? 0 : -Math.PI / 2 });
        flow.style.setProperty('--glow', '1'); clearTimeout(idle); idle = setTimeout(() => flow.style.setProperty('--glow', '0'), 180);
      }
      lastP = p;
    };
    upd(); window.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd);
  });

  /* ---- Scroll-Effekte (Parallaxe) ---- */
  const par = $$('[data-parallax]');
  if (!reduce && par.length) {
    const upd = () => par.forEach(el => {
      const r = el.parentElement.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
      const k = parseFloat(el.dataset.parallax) || .15, c = (r.top + r.height / 2 - innerHeight / 2);
      el.style.transform = 'translate3d(0,' + (c * -k).toFixed(1) + 'px,0) scale(1.12)';
    });
    upd(); window.addEventListener('scroll', upd, { passive: true });
  }

  /* ---- Arbeiten: Screenshot fährt beim Überfahren durch ---- */
  const setScroll = () => $$('.work .browser__view img, [data-hover-scroll] img').forEach(img => {
    const v = img.parentElement; const d = img.offsetHeight - v.clientHeight; img.style.setProperty('--scroll', (d > 0 ? -d : 0) + 'px');
  });
  window.addEventListener('load', setScroll); window.addEventListener('resize', setScroll);

  /* ---- FAQ weich öffnen ---- */
  $$('.faq details').forEach(d => {
    const sum = $('summary', d), body = $('.faq__a', d);
    if (!sum || !body || reduce) return;
    sum.addEventListener('click', e => {
      e.preventDefault();
      if (d.dataset.busy) return;
      d.dataset.busy = '1';
      if (d.open) {
        const a = body.animate([{ height: body.offsetHeight + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 380, easing: 'cubic-bezier(.7,0,.2,1)' });
        a.onfinish = () => { d.open = false; delete d.dataset.busy; };
      } else {
        d.open = true; const h = body.offsetHeight;
        const a = body.animate([{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }], { duration: 480, easing: 'cubic-bezier(.2,.7,0,1)' });
        a.onfinish = () => { delete d.dataset.busy; };
      }
    });
  });

  /* ---- Magnetische Knöpfe und Funken beim Klick ---- */
  if (finePointer && !reduce) {
    $$('[data-magnetic]').forEach(el => {
      el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); el.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * .18).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * .3).toFixed(1) + 'px)'; });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }
  if (!reduce) {
    document.addEventListener('click', e => {
      const b = e.target.closest('.btn:not(.btn--ghost):not(.back)'); if (!b) return;
      const r = b.getBoundingClientRect(); Sparks.emit(e.clientX || r.left + r.width / 2, e.clientY || r.top, 22, { speed: 380, life: .7 });
    });
    $$('[data-spark-hover]').forEach(el => el.addEventListener('pointerenter', () => { const r = el.getBoundingClientRect(); Sparks.emit(r.right - 6, r.top + r.height / 2, 10, { speed: 260, angle: -Math.PI / 3, spread: 1.6, life: .55 }); }));
  }

  /* ---- Rechtstexte: Inhaltsverzeichnis folgt ---- */
  const toc = $$('.legal__toc a');
  if (toc.length && 'IntersectionObserver' in window) {
    const map = new Map(toc.map(a => [a.getAttribute('href').slice(1), a]));
    const io = new IntersectionObserver(es => es.forEach(en => {
      if (en.isIntersecting) { toc.forEach(a => a.classList.remove('is-on')); const a = map.get(en.target.id); if (a) a.classList.add('is-on'); }
    }), { rootMargin: '-20% 0px -70% 0px' });
    map.forEach((a, id) => { const h = document.getElementById(id); if (h) io.observe(h); });
  }

  window.addEventListener('scroll', onHead, { passive: true });
}
