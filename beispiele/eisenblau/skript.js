/* Eisenblau: Nähte an den Kanten, die Stangen, der Kran und der Geländer-Planer. Die Platte oben steckt in platte.js. */
(() => {
  'use strict';
  const $ = (s, w = document) => w.querySelector(s), $$ = (s, w = document) => [...w.querySelectorAll(s)], klemme = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)'), schmal = matchMedia('(max-width: 819px)');
  const beiRahmen = f => { let an = false; return () => { if (!an) { an = true; requestAnimationFrame(() => { an = false; f(); }); } }; };

  /* ---------- Nähte: schweißen sich zu, wenn die Kante ins Bild kommt, und bleiben dann zu ---------- */
  const naehte = $$('[data-naht]').map(e => ({ e, weg: 0, uhr: 0 }));
  const naehen = () => { for (const n of naehte) { if (n.weg >= 1) continue; const r = n.e.getBoundingClientRect(), t = ruhig.matches ? 1 : klemme((innerHeight * .98 - r.top - r.height / 2) / (innerHeight * .62)); if (t > n.weg) { n.weg = t; n.e.style.setProperty('--weg', t.toFixed(4)); n.e.style.setProperty('--an', t < 1 ? 1 : 0); clearTimeout(n.uhr); n.uhr = setTimeout(() => n.e.style.setProperty('--an', 0), 160); } } };
  addEventListener('scroll', beiRahmen(naehen), { passive: true }); naehen();

  /* ---------- Vier Stangen, die sich beim Scrollen zum Wort drehen ---------- */
  (() => {
    const teil = $('[data-toll]'), c = $('[data-toll-bild]'), g = c.getContext('2d'), N = 36, bilder = []; let ist = 0, soll = 0, zuletzt = -1, laeuft = false;
    const lade = i => bilder[i] || (bilder[i] = Object.assign(new Image(), { src: `img/toll/${String(i).padStart(2, '0')}.webp`, onload() { this.da = true; zuletzt = -1; dreh(); } }));
    const hole = () => { const reihe = [0, N - 1]; for (const s of [8, 4, 2, 1]) for (let i = 0; i < N; i += s) if (!reihe.includes(i)) reihe.push(i); if (ruhig.matches) return lade(N - 1); let k = 0; const mehr = () => { for (let j = 0; j < 4 && k < reihe.length; j++) lade(reihe[k++]); if (k < reihe.length) setTimeout(mehr, 60); }; mehr(); };
    const male = () => { const z = Math.round(ist * (N - 1)); let b = -1; for (let d = 0; d < N; d++) { if (bilder[z - d]?.da) { b = z - d; break; } if (bilder[z + d]?.da) { b = z + d; break; } } if (b < 0 || b === zuletzt) return; zuletzt = b; g.clearRect(0, 0, c.width, c.height); g.drawImage(bilder[b], 0, 0, c.width, c.height); };
    const schritt = () => { ist += (soll - ist) * .16; if (Math.abs(soll - ist) < .002) ist = soll; male(); if (ist !== soll) requestAnimationFrame(schritt); else laeuft = false; };
    const dreh = () => { if (!laeuft) { laeuft = true; requestAnimationFrame(schritt); } };
    const miss = () => { if (ruhig.matches) { soll = ist = 1; teil.classList.add('vorn'); return dreh(); } const r = teil.getBoundingClientRect(), p = klemme(-r.top / (r.height - innerHeight)); soll = klemme(p / .74); teil.classList.toggle('vorn', p > .66); dreh(); };
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); hole(); } }, { rootMargin: '120% 0px' }).observe(teil);
    addEventListener('scroll', miss, { passive: true }); addEventListener('resize', miss); miss();
  })();

  /* ---------- Kran: Lasten sind Pendel. Fährt die Bahn an oder bremst sie, schwingen sie ---------- */
  (() => {
    const teil = $('[data-kran]'), fenster = $('[data-kran-fenster]'), bahn = $('[data-kran-bahn]'), lasten = $$('[data-last]').map(e => ({ e, p: $('.last__pendel', e), w: 0, v: 0, griff: null })); let lang = 0, ist = 0, tempo = 0, zeit = 0, laeuft = false, nah = false;
    const wischen = () => schmal.matches || ruhig.matches;
    const miss = () => { if (wischen()) { teil.style.setProperty('--lang', '0px'); bahn.style.transform = ''; lang = 0; } else { lang = Math.max(0, bahn.offsetWidth - innerWidth); teil.style.setProperty('--lang', lang + 'px'); } los(); };
    const ort = () => wischen() ? fenster.scrollLeft : klemme(-teil.getBoundingClientRect().top, 0, lang);
    function schritt(t) {
      const dt = klemme((t - zeit) / 1000, .001, .034); zeit = t; const soll = ort(), vor = ist; ist = wischen() ? soll : ist + (soll - ist) * (1 - Math.exp(-dt * 13)); if (Math.abs(soll - ist) < .15) ist = soll;
      if (!wischen()) bahn.style.transform = `translate3d(${(-ist).toFixed(2)}px,0,0)`; const v = (ist - vor) / dt, a = klemme((v - tempo) / dt, -26000, 26000); tempo = v; let unruhe = 0;
      for (const l of lasten) {
        if (l.griff !== null) { const z = klemme(l.griff, -.42, .42); l.v = klemme((z - l.w) / dt, -4, 4) * .5; l.w += (z - l.w) * (1 - Math.exp(-dt * 18)); }
        else { l.v += (-7.6 * Math.sin(l.w) - .85 * l.v + (ruhig.matches ? 0 : a / 5200)) * dt; l.w = klemme(l.w + l.v * dt, -.42, .42); }
        l.p.style.transform = `rotate(${(-l.w * 57.3).toFixed(3)}deg)`; unruhe += Math.abs(l.w) + Math.abs(l.v) * .4 + (l.griff !== null ? 1 : 0);
      }
      if (nah && (ist !== soll || unruhe > .004 || Math.abs(tempo) > 1)) requestAnimationFrame(schritt); else laeuft = false;
    }
    const los = () => { if (!laeuft && nah) { laeuft = true; zeit = performance.now(); requestAnimationFrame(schritt); } };
    for (const l of lasten) {
      let start = 0, w0 = 0; const winkel = e => { const r = l.e.getBoundingClientRect(); return -Math.atan2(e.clientX - (r.left + r.width / 2), Math.max(140, e.clientY - r.top - 176)); };
      l.p.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') return; e.preventDefault(); l.p.setPointerCapture(e.pointerId); start = winkel(e); w0 = l.w; l.griff = l.w; los(); });
      l.p.addEventListener('pointermove', e => { if (l.griff !== null) { l.griff = w0 + (winkel(e) - start); los(); } });
      for (const n of ['pointerup', 'pointercancel']) l.p.addEventListener(n, () => { l.griff = null; los(); });
      l.p.addEventListener('click', e => { if (matchMedia('(hover: none)').matches) { const r = l.e.getBoundingClientRect(); l.v += e.clientX < r.left + r.width / 2 ? -1.1 : 1.1; los(); } });
    }
    new IntersectionObserver(([e]) => { nah = e.isIntersecting; los(); }, { rootMargin: '30% 0px' }).observe(teil);
    addEventListener('scroll', los, { passive: true }); fenster.addEventListener('scroll', los, { passive: true }); addEventListener('resize', miss); schmal.addEventListener('change', miss); addEventListener('load', miss); miss();
  })();

  /* ---------- Geländer-Planer: rechnen, anzeigen, übernehmen ---------- */
  (() => {
    const teil = $('[data-planer]'), f = $('[data-planer-form]'), aus = n => $(`[data-aus-${n}]`), euro = n => n.toLocaleString('de-DE'), meter = n => n.toFixed(2).replace('.', ',') + ' m'; let ansicht = null;
    const FUELLUNG = {
      stab: { preis: 390, name: 'Stäbe', text: 'Senkrecht, höchstens 12 cm auseinander. Da passt kein Kinderkopf durch.' }, flach: { preis: 360, name: 'Flachstahl', text: 'Fünf Bänder quer. Sieht ruhig aus, lädt aber zum Klettern ein.' },
      seil: { preis: 430, name: 'Seile', text: 'Kaum zu sehen. Mit kleinen Kindern im Haus lieber Stäbe, an Seilen klettert es sich zu gut.' }, loch: { preis: 460, name: 'Lochblech', text: 'Hält Blicke, Bälle und kleine Hunde auf.' }, glas: { preis: 690, name: 'Glas', text: 'Freie Sicht. Putzen musst du selbst.' }
    };
    const lies = () => { const d = new FormData(f); return { l: +d.get('l'), h: +d.get('t'), f: d.get('f'), o: d.get('o') }; };
    function rechne() {
      const z = lies(), hm = z.h / 100, pfosten = Math.ceil(z.l / 1.3 - .001) + 1, stab = Math.ceil(z.l / .125) - 1, art = FUELLUNG[z.f], lack = z.o !== 'verzinkt';
      const kg = Math.round(pfosten * (3.3 * hm + 1.3) + z.l * 4.6 + { stab: stab * .89 * (hm - .16), flach: z.l * 5 * 1.57, seil: z.l * 1.1, loch: z.l * hm * 7.2, glas: z.l * (hm - .16) * 27 }[z.f]);
      const mitte = (480 + z.l * (art.preis + (lack ? 48 : 0))) * (z.h > 90 ? 1.08 : 1), von = Math.round(mitte * .9 / 50) * 50, bis = Math.round(mitte * 1.1 / 50) * 50, wochen = 4 + (lack ? 1 : 0) + (z.f === 'glas' ? 1 : 0);
      aus('l').textContent = meter(z.l); aus('t').textContent = z.h > 90 ? 'Dann müssen es 110 cm sein. Da lassen wir auch nicht mit uns reden.' : '90 cm Höhe reichen, so steht es in der Bauordnung.'; aus('f').textContent = art.text; aus('o').textContent = z.o;
      aus('p').textContent = `${euro(von)} bis ${euro(bis)} €`; const extra = { stab: `, ${stab} Stäbe`, flach: ', 5 Bänder', seil: ', 6 Seile', loch: `, ${pfosten - 1} Bleche`, glas: `, ${pfosten - 1} Scheiben` }[z.f];
      aus('d').textContent = `${pfosten} Pfosten${extra}, ${euro(kg)} Kilo. Dauert etwa ${['vier', 'fünf', 'sechs'][wochen - 4]} Wochen.`; $('[data-mass-l]').textContent = meter(z.l); $('[data-mass-h]').textContent = z.h + ' cm';
      ansicht?.stelle(z); return { ...z, von, bis, art: art.name };
    }
    f.addEventListener('input', rechne); f.addEventListener('submit', e => e.preventDefault()); rechne();
    $('[data-uebernehmen]').addEventListener('click', () => { const z = rechne(); $('[data-was]').value = `Geländer, ${meter(z.l)} lang, ${z.h} cm hoch, Füllung ${z.art}, ${z.o}. Laut Planer ${euro(z.von)} bis ${euro(z.bis)} €.`; });
    new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); import('./planer.min.js').then(m => { ansicht = m.baue($('[data-planer-bild]'), lies(), ruhig.matches); if (ansicht) teil.classList.add('da'); else teil.classList.add('ohne-3d'); }).catch(() => teil.classList.add('ohne-3d')); }, { rootMargin: '90% 0px' }).observe(teil);
  })();

  /* ---------- Öffnungszeiten in Hamburg ---------- */
  const [tag, stunde, minute] = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date()).filter(p => p.type !== 'literal').map(p => p.value), uhr = +stunde % 24 + minute / 60, zu = { Mon: 16, Tue: 16, Wed: 16, Thu: 16, Fri: 13 }[tag];
  $('[data-offen]').textContent = zu && uhr >= 7 && uhr < zu ? `Gerade offen, bis ${zu} Uhr. Laut klopfen.` : 'Gerade ist zu. Schraube passt auf.';
})();
