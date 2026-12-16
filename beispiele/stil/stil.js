/* Stil-Vorlage: eine Beispiel-Website, vier Branchen, fünf Stile, sieben Farben.
   Alle Betriebe sind ausgedacht. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var $ = function (s, r) { return (r || doc).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var DATA = {
    cafe: {
      brand: 'Café Kornfeld', initial: 'K', url: 'cafe-kornfeld.de',
      nav0: 'Karte', nav2: 'Galerie', cta: 'Tisch reservieren', ctaShort: 'Reservieren', secondary: 'Zur Karte',
      eyebrow: 'Café & Rösterei · Buchholz i. d. N.',
      title: 'Frisch geröstet. <em>Mit Liebe gebacken.</em>',
      lead: 'Specialty Coffee aus der eigenen Rösterei, Kuchen nach Omas Rezept und ein Frühstück, für das sich das Aufstehen lohnt.',
      chip0: 'Heute bis 18 Uhr geöffnet', chip1: '★ 4,9 · 212 Bewertungen',
      ticker: ['Hausröstung', 'Frühstück bis 14 Uhr', 'Kuchen vom Blech', 'Hafermilch ohne Aufpreis', 'Terrasse'],
      offerLabel: 'Karte', offerTitle: 'Unsere Lieblinge',
      offerIntro: 'Alles frisch, alles hausgemacht – und der Kaffee kommt aus unserer eigenen Röstmaschine.',
      items: [
        ['Flat White', 'Doppelter Espresso, samtige Milch, unsere Hausröstung „Kornfeld No. 1“.', '3,90 €'],
        ['Filterkaffee des Tages', 'Wechselnde Single-Origin-Bohnen, von Hand aufgebrüht.', '3,20 €'],
        ['Zimtschnecke', 'Jeden Morgen frisch aus dem Ofen – solange der Vorrat reicht.', '3,50 €'],
        ['Frühstück Kornfeld', 'Brötchen, Ei, Käse, hausgemachte Marmelade und ein Heißgetränk.', '11,50 €']
      ],
      aboutTitle: 'Klein angefangen, mit großer Leidenschaft.',
      aboutText: 'Was 2016 mit einer kleinen Siebträgermaschine begann, ist heute ein Treffpunkt für ganz Buchholz. Wir rösten jede Woche frisch und backen jeden Morgen selbst.',
      aboutText2: 'Bei uns gibt es keinen Kaffee aus dem Automaten – nur Handarbeit, gute Bohnen und Zeit für ein Gespräch.',
      stats: [['2016', 'gegründet'], ['40', 'Plätze drinnen & draußen'], ['6', 'eigene Röstungen']],
      galTitle: 'Ein Blick zu uns',
      quotes: [
        ['Der beste Flat White der Gegend – und die Zimtschnecken sind ein Traum.', 'Jana M.'],
        ['Unser Sonntagsfrühstück findet nur noch hier statt. Herzlich, gemütlich, lecker.', 'Thomas R.'],
        ['Man merkt bei jedem Detail, wie viel Liebe drinsteckt.', 'Lea K.']
      ],
      contactTitle: 'Komm vorbei', note: 'Für Gruppen ab sechs Personen reservier gern vorher – wir halten dir einen Tisch frei.',
      street: 'Am Kornfeld 12', city2: '21244 Buchholz i. d. N.', phone: '04181 000 000', mail: 'hallo@cafe-kornfeld.de',
      hours: [['Montag – Freitag', '8 – 18 Uhr'], ['Samstag & Sonntag', '9 – 18 Uhr']],
      alt: { hero: 'Latte Art in einer Tasse auf einem Holztisch', about: 'Barista bereitet Kaffee an der Siebträgermaschine zu', g1: 'Frisch gebrühter Kaffee', g2: 'Gemütliche Ecke im Café', g3: 'Kaffeebohnen in der Hand' }
    },
    holz: {
      brand: 'Tischlerei Holmberg', initial: 'H', url: 'tischlerei-holmberg.de',
      nav0: 'Leistungen', nav2: 'Projekte', cta: 'Beratung anfragen', ctaShort: 'Anfragen', secondary: 'Leistungen ansehen',
      eyebrow: 'Tischlerei · Seevetal seit 1971',
      title: 'Möbel, die <em>bleiben.</em>',
      lead: 'Küchen, Einbauschränke und Massivholzmöbel nach Maß – geplant, gebaut und montiert von unserer Familie in dritter Generation.',
      chip0: 'Kostenloses Aufmaß vor Ort', chip1: 'Meisterbetrieb',
      ticker: ['Küchen nach Maß', 'Einbauschränke', 'Massivholz', 'Restaurierung', 'Meisterbetrieb'],
      offerLabel: 'Leistungen', offerTitle: 'Was wir für dich bauen',
      offerIntro: 'Jedes Stück entsteht in unserer Werkstatt in Seevetal – aus Holz, das wir selbst auswählen.',
      items: [
        ['Küchen nach Maß', 'Planung, Bau und Montage – passend auf den Millimeter.', 'ab 8.900 €'],
        ['Einbauschränke', 'Dachschrägen, Nischen, Treppen: Wir nutzen jeden Zentimeter.', 'ab 1.900 €'],
        ['Massivholztische', 'Eiche, Nussbaum oder Esche – mit Baumkante oder klassisch.', 'ab 1.450 €'],
        ['Reparatur & Restaurierung', 'Wir bringen Lieblingsstücke wieder in Form.', 'nach Aufwand']
      ],
      aboutTitle: 'Drei Generationen Handwerk.',
      aboutText: 'Seit 1971 bauen wir in Seevetal Möbel, die Jahrzehnte halten. Heute arbeiten Vater, Tochter und vier Tischler Hand in Hand.',
      aboutText2: 'Wir beraten ehrlich, planen gemeinsam mit dir und liefern pünktlich – versprochen.',
      stats: [['1971', 'gegründet'], ['3', 'Generationen'], ['600+', 'Küchen gebaut']],
      galTitle: 'Aus unserer Werkstatt',
      quotes: [
        ['Unsere Küche ist ein Traum geworden – und auf den Tag pünktlich fertig.', 'Familie B.'],
        ['Der Einbauschrank unter der Dachschräge passt perfekt. Saubere Arbeit!', 'Martin S.'],
        ['Ehrliche Beratung und ein fairer Preis. Gerne wieder.', 'Sabine W.']
      ],
      contactTitle: 'Lass uns sprechen', note: 'Aufmaß und Beratung bei dir zu Hause sind kostenlos und unverbindlich.',
      street: 'Werkstattweg 4', city2: '21218 Seevetal', phone: '04105 000 000', mail: 'info@tischlerei-holmberg.de',
      hours: [['Montag – Freitag', '7 – 16 Uhr'], ['Samstag', 'nach Vereinbarung']],
      alt: { hero: 'Helle Küche aus Holz nach Maß', about: 'Tischler bei der Arbeit in der Werkstatt', g1: 'Holzbearbeitung im Detail', g2: 'Werkstatt mit Werkzeugen', g3: 'Fertiges Möbelstück aus Massivholz' }
    },
    salon: {
      brand: 'Salon Ella', initial: 'E', url: 'salon-ella.de',
      nav0: 'Preise', nav2: 'Galerie', cta: 'Termin buchen', ctaShort: 'Termin', secondary: 'Preise ansehen',
      eyebrow: 'Friseur & Beauty · Winsen (Luhe)',
      title: 'Haare, die zu <em>dir</em> passen.',
      lead: 'Schnitt, Farbe und Pflege mit Zeit für dich – in entspannter Atmosphäre, mit hochwertigen Produkten und ehrlicher Beratung.',
      chip0: 'Auch samstags geöffnet', chip1: '★ 4,8 · 164 Bewertungen',
      ticker: ['Schnitt', 'Balayage', 'Pflege', 'Hochsteckfrisuren', 'Vegane Produkte'],
      offerLabel: 'Preise', offerTitle: 'Leistungen & Preise',
      offerIntro: 'Jeder Termin beginnt mit einer ausführlichen Beratung – ohne Aufpreis.',
      items: [
        ['Damenhaarschnitt', 'Waschen, Schneiden, Föhnen.', 'ab 49 €'],
        ['Herrenhaarschnitt', 'Inklusive Waschen und Styling.', 'ab 29 €'],
        ['Balayage', 'Natürliche Farbverläufe, frei Hand gemalt.', 'ab 129 €'],
        ['Pflege-Ritual', 'Intensivpflege mit entspannender Kopfmassage.', '25 €']
      ],
      aboutTitle: 'Ein Salon zum Wohlfühlen.',
      aboutText: 'Ella hat 2020 ihren eigenen Salon in Winsen eröffnet – mit einer Idee: Ein Friseurbesuch soll sich wie eine kleine Auszeit anfühlen.',
      aboutText2: 'Heute kümmern sich vier Stylistinnen um deine Haare. Mit Kaffee, Zeit und einem offenen Ohr.',
      stats: [['2020', 'eröffnet'], ['4', 'Stylistinnen'], ['100 %', 'vegane Pflege']],
      galTitle: 'Unsere Arbeiten',
      quotes: [
        ['Endlich eine Friseurin, die wirklich zuhört. Meine Balayage ist perfekt!', 'Nina P.'],
        ['Super Atmosphäre und immer pünktlich dran. Klare Empfehlung.', 'Kevin D.'],
        ['Ich gehe jedes Mal entspannter raus, als ich reinkomme.', 'Marie L.']
      ],
      contactTitle: 'Besuch uns', note: 'Montags geschlossen. Termine gibt es auch kurzfristig per Telefon.',
      street: 'Lindenhof 8', city2: '21423 Winsen (Luhe)', phone: '04171 000 000', mail: 'hallo@salon-ella.de',
      hours: [['Dienstag – Freitag', '9 – 19 Uhr'], ['Samstag', '9 – 15 Uhr']],
      alt: { hero: 'Heller, moderner Friseursalon', about: 'Friseurin beim Haareschneiden', g1: 'Frisur im Detail', g2: 'Styling im Salon', g3: 'Werkzeuge einer Friseurin' }
    },
    yoga: {
      brand: 'Atemhaus', initial: 'A', url: 'atemhaus-lueneburg.de',
      nav0: 'Kurse', nav2: 'Galerie', cta: 'Probestunde buchen', ctaShort: 'Probestunde', secondary: 'Kurse ansehen',
      eyebrow: 'Yoga & Meditation · Lüneburg',
      title: 'Ankommen. Durchatmen. <em>Stark werden.</em>',
      lead: 'Ein ruhiger Ort mitten in Lüneburg – für alle, die Bewegung, Kraft und ein bisschen Stille in ihren Alltag holen möchten.',
      chip0: 'Erste Stunde gratis', chip1: '12 Kurse pro Woche',
      ticker: ['Hatha', 'Vinyasa', 'Yin', 'Meditation', 'Rücken-Yoga'],
      offerLabel: 'Kurse', offerTitle: 'Unsere Kurse',
      offerIntro: 'Für Einsteiger und Fortgeschrittene – in kleinen Gruppen mit höchstens zwölf Personen.',
      items: [
        ['Hatha Yoga', 'Ruhig, kräftigend und ideal zum Einstieg.', '60 Min.'],
        ['Vinyasa Flow', 'Fließende Bewegung im Rhythmus des Atems.', '75 Min.'],
        ['Yin & Meditation', 'Tiefe Dehnung und geführte Entspannung.', '75 Min.'],
        ['Rücken-Yoga', 'Sanft für Nacken, Schultern und Rücken.', '60 Min.']
      ],
      aboutTitle: 'Ein Raum zum Durchatmen.',
      aboutText: 'Im Atemhaus unterrichten fünf Lehrerinnen mit ganz unterschiedlichen Schwerpunkten – aber einer gemeinsamen Haltung: Yoga ist für alle da.',
      aboutText2: 'Unser Studio liegt direkt am Wasser. Große Fenster, Holzboden und warmes Licht machen es leicht, den Alltag draußen zu lassen.',
      stats: [['12', 'Kurse pro Woche'], ['5', 'Lehrerinnen'], ['1.', 'Stunde gratis']],
      galTitle: 'Einblicke ins Studio',
      quotes: [
        ['Nach acht Wochen Rücken-Yoga sind meine Verspannungen fast weg.', 'Petra H.'],
        ['Die Atmosphäre ist einzigartig. Hier kann ich wirklich abschalten.', 'Jonas F.'],
        ['Perfekt für Anfänger – niemand muss hier etwas können.', 'Svenja K.']
      ],
      contactTitle: 'Probestunde vereinbaren', note: 'Matten und Decken sind vorhanden – bring einfach dich selbst mit.',
      street: 'Am Wasser 3', city2: '21335 Lüneburg', phone: '04131 000 000', mail: 'namaste@atemhaus-lueneburg.de',
      hours: [['Montag – Freitag', '7 – 21 Uhr'], ['Samstag & Sonntag', '9 – 13 Uhr']],
      alt: { hero: 'Yoga-Übung in einem hellen Studio', about: 'Ruhiger Yoga-Raum mit Matten', g1: 'Yoga-Haltung im Detail', g2: 'Meditation im Studio', g3: 'Yoga-Matte und Zubehör' }
    }
  };

  var STYLE_AC = { modern: '#2D5BFF', elegant: '#8A6A45', kraeftig: '#FF4D1A', natuerlich: '#5E7B4F', dunkel: '#E8B96A' };
  var STYLE_BG = { modern: '#FFFFFF', elegant: '#F6F1EA', kraeftig: '#F2F0EB', natuerlich: '#F1EBDF', dunkel: '#0E0E10' };
  var COLORS = { ozean: '#1F66E5', wald: '#2F6B4F', terrakotta: '#C4573A', beere: '#A3305A', sonne: '#E9A800', graphit: '#3A3D44' };
  var FONTS = {
    modern: ['800 20px Manrope', '400 16px Manrope'],
    elegant: ['500 20px Cormorant', 'italic 500 20px Cormorant', '400 16px Manrope'],
    kraeftig: ['400 20px Anton', '400 16px Manrope'],
    natuerlich: ['600 20px Fraunces', 'italic 600 20px Fraunces', '400 16px Nunito'],
    dunkel: ['300 20px Geist', '400 16px Geist']
  };

  /* ---------- Farben ---------- */
  var rgb = function (h) { h = h.replace('#', ''); return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16); }); };
  var hex = function (c) { return '#' + c.map(function (v) { return ('0' + Math.round(v).toString(16)).slice(-2); }).join(''); };
  var lum = function (c) { c = c.map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  var contrast = function (a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  var mix = function (a, b, t) { return a.map(function (v, i) { return v + (b[i] - v) * t; }); };
  // Farbe so weit aufhellen/abdunkeln, bis sie auf dem Hintergrund gut lesbar ist
  var readable = function (ac, bg, min) {
    var target = lum(bg) > 0.4 ? [0, 0, 0] : [255, 255, 255], c = ac, t = 0;
    while (contrast(c, bg) < min && t < 1) { t += 0.05; c = mix(ac, target, t); }
    return c;
  };

  var state = { b: 'cafe', s: 'modern', c: 'auto' };
  var q = new URLSearchParams(location.search);
  if (DATA[q.get('b')]) state.b = q.get('b');
  if (STYLE_AC[q.get('s')]) state.s = q.get('s');
  if (COLORS[q.get('c')]) state.c = q.get('c');
  var embed = !!q.get('embed');

  function applyColors() {
    var bg = rgb(STYLE_BG[state.s]);
    var ac = rgb(state.c === 'auto' ? STYLE_AC[state.s] : COLORS[state.c]);
    if (state.s === 'dunkel') ac = readable(ac, bg, 4.2);
    // Text auf Akzentflächen: Weiß, wenn gut lesbar; sonst Schwarz, wenn klar besser; sonst Akzent etwas abdunkeln
    var W = [255, 255, 255], K = [17, 17, 17], on = '#FFFFFF';
    if (contrast(ac, W) < 4.5) {
      if (contrast(ac, K) >= 4.5 && contrast(ac, K) > contrast(ac, W) + 1) on = '#111111';
      else { var t = 0, a0 = ac; while (contrast(ac, W) < 4.5 && t < 1) { t += 0.03; ac = mix(a0, [0, 0, 0], t); } }
    }
    // lesbar auf dem Hintergrund und auf zart getönten Flächen (--ac-soft)
    var tx = readable(ac, mix(bg, ac, 0.12), 4.5);
    var s = root.style;
    s.setProperty('--ac', hex(ac));
    s.setProperty('--on-ac', on);
    s.setProperty('--ac-tx', hex(tx));
    s.setProperty('--ac-lt', hex(readable(ac, [50, 58, 46], 4.5))); // auf dunklen Flächen (#111 bis #2F3A2A)
    s.setProperty('--ac-soft', 'rgba(' + ac.map(Math.round).join(',') + ',.12)');
    s.setProperty('--ac-mid', 'rgba(' + ac.map(Math.round).join(',') + ',.35)');
  }

  function el(tag, cls, text) { var e = doc.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  function render() {
    var d = DATA[state.b];
    $$('[data-k]').forEach(function (e) {
      var k = e.getAttribute('data-k'), v = d[k];
      if (v == null) return;
      if (e.hasAttribute('data-html')) e.innerHTML = v; else e.textContent = v;
    });
    $$('[data-img]').forEach(function (img) {
      var k = img.getAttribute('data-img');
      img.src = 'img/' + state.b + '-' + k + '.webp';
      img.alt = (d.alt && d.alt[k]) || '';
    });
    var items = $('[data-items]'); items.textContent = '';
    d.items.forEach(function (it, i) {
      var li = el('li', 'item'), no = el('span', 'item__no', ('0' + (i + 1)).slice(-2)), body = el('div', 'item__body');
      var h = el('h3', 'item__name'), nm = el('span', null, it[0]), dots = el('span', 'item__dots');
      h.appendChild(nm); h.appendChild(dots);
      body.appendChild(h); body.appendChild(el('p', 'item__desc', it[1]));
      li.appendChild(no); li.appendChild(body); li.appendChild(el('span', 'item__price', it[2]));
      items.appendChild(li);
    });
    var st = $('[data-stats]'); st.textContent = '';
    d.stats.forEach(function (s) { var w = el('div', 'stat'); w.appendChild(el('dt', null, s[0])); w.appendChild(el('dd', null, s[1])); st.appendChild(w); });
    var qs = $('[data-quotes]'); qs.textContent = '';
    d.quotes.forEach(function (x) {
      var b = el('blockquote', 'q'); b.appendChild(el('span', 'q__stars', '★★★★★'));
      b.appendChild(el('p', null, x[0])); b.appendChild(el('footer', null, x[1])); qs.appendChild(b);
    });
    var hr = $('[data-hours]'); hr.textContent = '';
    d.hours.forEach(function (h) { var w = el('div'); w.appendChild(el('dt', null, h[0])); w.appendChild(el('dd', null, h[1])); hr.appendChild(w); });
    var tk = $('[data-ticker]'); tk.textContent = '';
    for (var r = 0; r < 4; r++) d.ticker.forEach(function (t) { tk.appendChild(el('span', null, t)); tk.appendChild(el('b', null, '✦')); });
    doc.title = d.brand + ' – Demo-Website · Filip Kramar';
    root.setAttribute('data-branche', state.b);
  }

  function applyStyle() {
    root.setAttribute('data-stil', state.s);
    applyColors();
  }

  function syncSwitch() {
    var f = $('.switch__in'); if (!f) return;
    f.elements.b.value = state.b; f.elements.s.value = state.s; f.elements.c.value = state.c;
    var to = '../../index.html?b=' + state.b + '&s=' + state.s + '&c=' + state.c + '#anfrage';
    $$('a[href*="index.html"][href$="#anfrage"]').forEach(function (a) { a.href = to; });
  }

  /* ---------- Wechsel mit Überblendung, erst wenn Schrift und Bilder da sind ---------- */
  var loading = function (next) {
    var jobs = [];
    if (doc.fonts && doc.fonts.load) (FONTS[next.s] || []).forEach(function (f) { jobs.push(doc.fonts.load(f).catch(function () {})); });
    if (next.b !== state.b) ['hero', 'about'].forEach(function (k) {
      jobs.push(new Promise(function (res) { var i = new Image(); i.onload = i.onerror = res; i.src = 'img/' + next.b + '-' + k + '.webp'; }));
    });
    return Promise.race([Promise.all(jobs), new Promise(function (r) { setTimeout(r, 1200); })]);
  };
  var pending = null, running = false;
  function change(next) {
    pending = next;
    if (running) return;
    running = true;
    var n = pending; pending = null;
    loading(n).then(function () {
      var same = n.b === state.b && n.s === state.s && n.c === state.c;
      var apply = function () { var bChanged = n.b !== state.b; state = n; if (bChanged) render(); applyStyle(); syncSwitch(); };
      if (same) { finish(); return; }
      if (reduce) { apply(); finish(); return; }
      if (doc.startViewTransition) {
        var vt = doc.startViewTransition(apply);
        vt.finished.then(finish, finish);
      } else {
        root.classList.add('is-fading');
        setTimeout(function () { apply(); root.classList.remove('is-fading'); finish(); }, 220);
      }
    });
    function finish() { running = false; if (pending) change(pending); }
  }

  window.addEventListener('message', function (e) {
    if (e.source !== window.parent || !e.data || e.data.type !== 'stil') return;
    var d = e.data, next = {
      b: DATA[d.b] ? d.b : state.b,
      s: STYLE_AC[d.s] ? d.s : state.s,
      c: d.c === 'auto' || COLORS[d.c] ? d.c : state.c
    };
    change(next);
  });

  /* ---------- Start ---------- */
  render(); applyStyle(); syncSwitch();
  var ready = function () { if (embed && window.parent !== window) window.parent.postMessage({ type: 'stil-ready' }, '*'); };
  if (doc.fonts && doc.fonts.load) Promise.all((FONTS[state.s] || []).map(function (f) { return doc.fonts.load(f).catch(function () {}); })).then(ready, ready);
  else ready();

  // Eingebettet im Stil-Studio: „anfragen“-Links übernehmen die Auswahl direkt auf der Startseite
  if (embed && window.parent !== window) {
    doc.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href*="index.html"][href$="#anfrage"]');
      if (!a) return;
      e.preventDefault();
      window.parent.postMessage({ type: 'stil-anfrage' }, '*');
    });
  }

  // Im Vollbild: kleine Leiste zum Umschalten
  var sw = $('[data-switch]');
  if (sw && !embed) {
    sw.hidden = false;
    $('.switch__in').addEventListener('change', function (e) {
      var f = e.currentTarget;
      var next = { b: f.elements.b.value, s: f.elements.s.value, c: f.elements.c.value };
      change(next);
      if (history.replaceState) history.replaceState(null, '', '?b=' + next.b + '&s=' + next.s + '&c=' + next.c);
    });
  }

  // Einblenden beim Scrollen
  var ins = $$('.sec__head, .item, .about__media, .about__text, .gal figure, .q, .contact__card');
  if ('IntersectionObserver' in window && !reduce) {
    ins.forEach(function (x) { x.classList.add('rv'); });
    var ob = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); ob.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
    ins.forEach(function (x) { ob.observe(x); });
  }
  // Positionen in Listen leicht versetzt einblenden
  $$('.items .item, .gal figure, .quotes .q').forEach(function (x) {
    x.style.transitionDelay = (Array.prototype.indexOf.call(x.parentNode.children, x) * 70) + 'ms';
  });

  // Kopfzeile bekommt beim Scrollen einen Hintergrund
  var hd = $('.hd');
  var onS = function () { hd.classList.toggle('is-stuck', window.scrollY > 30); };
  onS(); window.addEventListener('scroll', onS, { passive: true });
})();
