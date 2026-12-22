/* Stil-Baukasten: Name, Branche, Stil, Farbe, Ecken, Schrift, Bewegung -> sofort eine Vorschau.
   Jeder der sechs Stile hat einen eigenen Seitenaufbau. Nichts wird übertragen, erst die Anfrage nimmt die Auswahl mit. */
(function () {
  'use strict';
  var wurzel = document.querySelector('[data-baukasten]'); if (!wurzel) return;
  var ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || wurzel).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || wurzel).querySelectorAll(s)); };
  var HIN = 'cubic-bezier(0.77, 0, 0.175, 1)';

  /* k, Bezeichnung, Beispielname, Überschrift, Unterzeile, Knopf, Zeiten, vier Leistungen, Text über den Betrieb */
  var BRANCHEN = [
    ['handwerk', 'Handwerk', 'Malerei Petersen', 'Frische Farbe für alte Wände', 'Wir streichen, tapezieren und spachteln. Nach zwei Tagen ist dein Wohnzimmer wieder bewohnbar.', 'Termin anfragen', 'Mo bis Fr, 7 bis 16 Uhr', [['Innenräume', 'auch wenn du drin wohnst'], ['Tapezieren', 'Raufaser bis Mustertapete'], ['Fassaden', 'das Gerüst bringen wir mit'], ['Türen und Fenster', 'schleifen und lackieren']], 'Zwei Leute, ein Bus voller Farbe', 'Wir kommen zu zweit, decken alles ab und räumen am Ende wieder auf. Sogar den Staub hinter der Heizung.'],
    ['restaurant', 'Restaurant', 'Gasthaus Ahrens', 'Heute gibt es Rinderbacke', 'Eine kleine Karte, die jede Woche wechselt. Reservieren kannst du bis 17 Uhr.', 'Tisch reservieren', 'Di bis So, ab 11:30 Uhr', [['Mittagstisch', 'zwei Gerichte, Di bis Fr'], ['Abendkarte', 'acht Gerichte, jede Woche neu'], ['Feiern', 'im Saal, bis 40 Personen'], ['Zum Mitnehmen', 'ab 11:30 Uhr']], 'Gekocht wird, was da ist', 'Das Gemüse kommt vom Hof nebenan. Wenn etwas aus ist, dann ist es aus, und morgen gibt es etwas anderes.'],
    ['cafe', 'Café und Bäckerei', 'Café Lindgren', 'Um neun riecht die Straße nach Zimt', 'Wir backen ab vier Uhr früh. Setz dich dazu oder nimm dir was mit.', 'Torte bestellen', 'Di bis So, 8 bis 17 Uhr', [['Frühstück', 'bis 14 Uhr'], ['Kuchen', 'jeden Tag drei Sorten'], ['Brot', 'solange der Vorrat reicht'], ['Torten', 'auf Bestellung, zwei Tage vorher']], 'Komm, solange was da ist', 'Auf unser Blech passen 48 Schnecken. Meistens sind sie gegen elf weg.'],
    ['friseur', 'Friseur und Kosmetik', 'Salon Marlene', 'Gute Haare, auch am Montag', 'Schneiden, färben, pflegen. Deinen Termin buchst du online, das dauert zwei Minuten.', 'Termin buchen', 'Mo bis Sa, 9 bis 18 Uhr', [['Schneiden', 'ab 38 €'], ['Färben', 'ab 64 €'], ['Pflege', 'ab 22 €'], ['Make-up', 'für Hochzeiten']], 'Erst reden, dann schneiden', 'Wir nehmen uns zehn Minuten Zeit, bevor die Schere zum Einsatz kommt.'],
    ['praxis', 'Praxis und Therapie', 'Praxis Weidner', 'Zeit für deinen Rücken', 'Physiotherapie und Massage. Neue Patienten nehmen wir gern auf, mit und ohne Rezept.', 'Termin anfragen', 'Mo bis Fr, 8 bis 19 Uhr', [['Krankengymnastik', 'auf Rezept'], ['Manuelle Therapie', 'auf Rezept'], ['Massage', '30 oder 60 Minuten'], ['Hausbesuche', 'im Umkreis von 10 km']], 'Dein erster Termin', 'Bring bequeme Kleidung mit. Wir schauen zusammen, wo es klemmt, und machen einen Plan.'],
    ['kanzlei', 'Kanzlei und Beratung', 'Kanzlei Brandt', 'Ihr Vertrag, einmal in Ruhe gelesen', 'Arbeitsrecht, Mietrecht und Verträge. Im Erstgespräch klären wir, ob sich der Weg lohnt.', 'Erstgespräch anfragen', 'Mo bis Do, 9 bis 17 Uhr', [['Arbeitsrecht', 'Kündigung, Abfindung, Zeugnis'], ['Mietrecht', 'für Mieter und Vermieter'], ['Verträge', 'prüfen und entwerfen'], ['Erbrecht', 'Testament und Nachlass']], 'So läuft das Erstgespräch', '30 Minuten, am Telefon oder vor Ort. Danach wissen Sie, was es kostet und wie lange es dauert.'],
    ['fitness', 'Fitness und Kurse', 'Studio Auftrieb', 'Erst schwitzen, dann Kaffee', 'Kurse mit höchstens zehn Leuten. In der ersten Stunde schaust du einfach mal rein.', 'Probestunde buchen', 'Mo bis So, 6 bis 22 Uhr', [['Krafttraining', 'in kleinen Gruppen'], ['Yoga', 'morgens und abends'], ['Rückenkurs', 'dienstags um 18 Uhr'], ['Einzeltraining', 'nach Absprache']], 'Du musst vorher nicht fit sein', 'Dafür kommst du ja. Wir zeigen dir jede Übung, bis sie sitzt.'],
    ['laden', 'Laden und Boutique', 'Fräulein Hansen', 'Die neuen Kleider hängen schon', 'Mode von kleinen Labels, Größe 34 bis 48. Anprobieren geht auch nach Ladenschluss.', 'Anprobe ausmachen', 'Di bis Sa, 10 bis 18 Uhr', [['Kleider', 'von kurz bis bodenlang'], ['Strick', 'Wolle und Baumwolle'], ['Taschen', 'aus Leder und Leinen'], ['Gutscheine', 'auch zum Ausdrucken']], 'Anprobe nach Feierabend', 'Schreib uns, dann lassen wir das Licht für dich an und stellen etwas zu trinken hin.'],
    ['unterkunft', 'Ferienwohnung und Hotel', 'Haus Kiefer', 'Abends brennt hier schon Licht', 'Ein Haus mit Garten für bis zu sechs Personen. Der Schlüssel liegt im Kasten neben der Tür.', 'Zeitraum anfragen', 'Anreise ab 15 Uhr', [['Drei Schlafzimmer', 'für sechs Personen'], ['Wohnküche', 'mit großem Tisch'], ['Garten', 'mit Grill und Hängematte'], ['Fahrräder', 'stehen im Schuppen']], 'Was du mitbringen musst', 'Hausschuhe und Hunger. Bettwäsche, Handtücher und Feuerholz sind da.'],
    ['werkstatt', 'Werkstatt und Kfz', 'Kfz Yilmaz', 'Dein Auto klappert? Komm vorbei', 'Wir reparieren alle Marken. Vorher sagen wir dir, was es kostet.', 'Termin machen', 'Mo bis Fr, 8 bis 17 Uhr', [['Inspektion', 'nach Herstellervorgabe'], ['Bremsen', 'prüfen und erneuern'], ['Reifen', 'wechseln und einlagern'], ['HU und AU', 'dienstags und donnerstags']], 'Erst schauen, dann schrauben', 'Wir rufen dich an, bevor wir etwas tauschen. Das alte Teil kannst du dir ansehen.'],
    ['tiere', 'Rund ums Tier', 'Hundesalon Bruno', 'Bruno riecht wieder gut', 'Waschen, schneiden, Krallen. Auch für Hunde, die beim Föhn unters Sofa kriechen.', 'Termin für den Hund', 'Di bis Sa, 9 bis 17 Uhr', [['Komplettpflege', 'ab 45 €'], ['Welpen', 'erster Besuch zum Eingewöhnen'], ['Krallen', 'geht ohne Termin'], ['Abholservice', 'im Umkreis von 5 km']], 'Wir haben Zeit', 'Wenn dein Hund eine Pause braucht, machen wir eine. Du kannst dabeibleiben oder Kaffee holen gehen.'],
    ['foto', 'Foto und Kreativ', 'Studio Ida Voss', 'Bilder, auf denen du dich magst', 'Porträts, Hochzeiten und Produkte. Vor der Kamera musst du nichts können.', 'Termin anfragen', 'Mo bis Fr, nach Absprache', [['Porträt', 'eine Stunde im Studio'], ['Hochzeit', 'halber oder ganzer Tag'], ['Produkte', 'für Shop und Katalog'], ['Bewerbung', 'drei Bilder zur Auswahl']], 'Die ersten zehn Bilder', 'sind meistens zum Warmwerden. Danach vergisst du, dass da eine Kamera steht.'],
    ['anderes', 'Etwas anderes', 'Dein Betrieb', 'Hier steht dein wichtigster Satz', 'Und hier kommt in zwei Sätzen, was du machst, für wen und wo man dich findet.', 'Schreib mir', 'Deine Öffnungszeiten', [['Leistung eins', 'kurz erklärt'], ['Leistung zwei', 'kurz erklärt'], ['Leistung drei', 'kurz erklärt'], ['Leistung vier', 'kurz erklärt']], 'Etwas über dich', 'Wer bist du, und wie bist du dazu gekommen? Drei Sätze reichen völlig.']
  ].map(function (b) { return { k: b[0], n: b[1], name: b[2], h: b[3], s: b[4], cta: b[5], zeit: b[6], l: b[7], ut: b[8], u: b[9] }; });

  /* Farben je Stil: Name, Hauptfarbe, Grundton, dunkle Schriftfarbe, Zweitfarbe */
  var STILE = {
    klar: { n: 'Klar', r: 0, dunkel: false, f: [['Signalgelb', '#ffd900', '#ffd900', '#0c0c0d', '#0c0c0d'], ['Kobalt', '#1f3bff', '#1f3bff', '#0a0c1c', '#ffd900'], ['Ziegel', '#ee3f1d', '#ee3f1d', '#180806', '#ffc9b8'], ['Tanne', '#0b6b46', '#0b6b46', '#06160f', '#c8f169'], ['Schwarz', '#111113', '#8a8a92', '#111113', '#dcdce0']] },
    edel: { n: 'Edel', r: 0, dunkel: true, f: [['Flaschengrün', '#dcc08a', '#0d3a2d', '#0d2a21', '#dcc08a'], ['Bordeaux', '#e6b790', '#55111f', '#360a13', '#e6b790'], ['Nachtblau', '#c4d0ec', '#14204a', '#0d1430', '#c4d0ec'], ['Tabak', '#e2c39b', '#4a2f1c', '#2a190d', '#e2c39b'], ['Anthrazit', '#cfc6b8', '#2a2c31', '#17181b', '#cfc6b8']] },
    laut: { n: 'Laut', r: 0, dunkel: false, f: [['Tomate', '#ff4314', '#ff4314', '#3a0424', '#ffd3ee'], ['Himbeere', '#ff2f7e', '#ff2f7e', '#2c0b3e', '#ffe14a'], ['Limette', '#c6f51e', '#c6f51e', '#12231a', '#ff7ad9'], ['Violett', '#6a2bff', '#6a2bff', '#160640', '#c9ff4d'], ['Wasser', '#19c8ff', '#19c8ff', '#07204a', '#ffec52']] },
    warm: { n: 'Warm', r: 28, dunkel: false, f: [['Aprikose', '#e8773a', '#f9c48f', '#4c1430', '#ffe3c4'], ['Salbei', '#5d7a4a', '#c5d3a8', '#23301a', '#eef3dc'], ['Himbeersahne', '#c23a5b', '#f7bfc3', '#4a0f24', '#ffe9e6'], ['Honig', '#c98a00', '#ffd873', '#432a05', '#fff2cc'], ['Meerluft', '#2f7f8c', '#b5dcd9', '#0f3238', '#e8f6f3']] },
    technisch: { n: 'Technisch', r: 0, dunkel: true, f: [['Blaupause', '#ffe34d', '#1137d8', '#0a1a66', '#9db4ff'], ['Warnorange', '#ff7a1a', '#33363b', '#1b1d20', '#c9ced6'], ['Phosphor', '#5dff9b', '#0c2b20', '#07190f', '#a6e8c4'], ['Magenta', '#ff5ad0', '#2a1458', '#170a35', '#c7b3ff'], ['Stahl', '#d6f34a', '#3e4d5c', '#1a222a', '#bccad6']] },
    verspielt: { n: 'Verspielt', r: 36, dunkel: false, f: [['Flieder', '#5a21c9', '#cdb9ff', '#37107a', '#ffe45c'], ['Kaugummi', '#e0218a', '#ffc1e0', '#5c0a3a', '#7af0d2'], ['Himmel', '#0b63e0', '#b5dcff', '#07306e', '#ffd84d'], ['Pistazie', '#17804a', '#c9f0b4', '#0c3d24', '#ff9fc4'], ['Mandarine', '#d94a00', '#ffcf9e', '#5b1f00', '#8fd6ff']] }
  };
  var ORDNUNG = ['klar', 'edel', 'laut', 'warm', 'technisch', 'verspielt'];

  /* ---------- Farben ausrechnen ---------- */
  function rgb(h) { h = h.replace('#', ''); return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
  function mix(a, b, t) { var x = rgb(a), y = rgb(b); return '#' + x.map(function (v, i) { return Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0'); }).join(''); }
  function lum(h) { return rgb(h).map(function (c) { c /= 255; return c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); }).reduce(function (s, c, i) { return s + c * [.2126, .7152, .0722][i]; }, 0); }
  function kontrast(a, b) { var x = lum(a) + .05, y = lum(b) + .05; return x > y ? x / y : y / x; }
  function auf(grund, tief) { return kontrast(grund, '#ffffff') > kontrast(grund, tief) ? '#ffffff' : tief; }
  /* Eine Farbe so lange abdunkeln oder aufhellen, bis man sie auf dem Grund lesen kann */
  function lesbar(farbe, grund, ziel) { var weg = lum(grund) > .3 ? '#000000' : '#ffffff', f = farbe; for (var i = 1; i < 20 && kontrast(f, grund) < ziel; i++) f = mix(farbe, weg, i / 20); return f; }
  function farben(z) {
    var p = z.eigen ? ['Eigene Farbe', z.eigen, mix(z.eigen, '#ffffff', z.stil === 'edel' || z.stil === 'technisch' ? 0 : .35), mix(z.eigen, '#0a0a0c', .82), mix(z.eigen, '#ffffff', .8)] : STILE[z.stil].f[z.palette];
    var ac = p[1], g = p[2], tief = p[3], z2 = p[4], d = z.dunkel, f;
    if (z.eigen && (z.stil === 'edel' || z.stil === 'technisch')) { g = mix(z.eigen, '#08080a', .62); ac = mix(z.eigen, '#ffffff', .6); }
    switch (z.stil) {
      case 'klar': f = d ? [mix(tief, '#0b0b0d', .4), '#f7f7f5', ac, mix(g, '#101013', .86)] : ['#ffffff', tief, ac, mix(g, '#ffffff', .9)]; if (d && kontrast(ac, f[0]) < 3) f[2] = mix(ac, '#ffffff', .45); break;
      case 'edel': f = d ? [g, mix(ac, '#fffaf0', .72), ac, mix(g, '#000000', .28)] : [mix(ac, '#fffdf8', .8), tief, mix(g, tief, .3), mix(ac, '#fffaf2', .58)]; break;
      case 'laut': f = d ? [tief, ac, z2, mix(tief, '#000000', .35)] : [ac, tief, z2, mix(ac, '#000000', .1)]; break;
      case 'warm': f = d ? [mix(tief, '#0c0604', .45), mix(g, '#ffffff', .72), g, mix(tief, '#0c0604', .1)] : [mix(g, '#fffaf3', .62), tief, ac, g]; break;
      case 'technisch': f = d ? [g, '#ffffff', ac, mix(g, '#000000', .24)] : [mix(g, '#ffffff', .92), tief, g, mix(g, '#ffffff', .8)]; break;
      default: f = d ? [mix(tief, '#0a0418', .4), mix(g, '#ffffff', .55), g, mix(tief, ac, .3)] : [g, tief, ac, mix(g, '#ffffff', .55)];
    }
    return { name: p[0], bg: f[0], fg: f[1], ac: f[2], b2: f[3], an: auf(f[2], tief), z: z2, zn: auf(z2, tief), at: lesbar(f[2], f[0], 4.5), b2t: lesbar(f[1], f[3], 4.5) };
  }

  /* ---------- Die sechs Seiten ---------- */
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function bild(b, n, extra) { return '<img src="assets/site/img/foto/' + b.k + '-' + n + '.webp" alt="" width="1200" height="840" decoding="async"' + (extra || '') + '>'; }
  var name = '<span data-v="name"></span>', ort = 'Musterstraße 12<br>12345 Musterstadt';
  function links(a, b) { return '<span data-zu="leistungen">Leistungen</span><span data-zu="ueber">Über uns</span>' + (b ? '' : '<span data-zu="kontakt">Kontakt</span>'); }
  function form(n) { return '<img class="form" src="assets/site/img/form-' + n + '.webp" alt="">'; }

  var SEITEN = {
    klar: function (b) { return '<div class="nav"><b data-zu="start">' + name + '</b><i>' + links() + '</i><em class="k" data-zu="kontakt">' + b.cta + '</em></div>' +
      '<section class="held" data-ab="start"><h1 class="auf">' + b.h + '</h1><div class="txt auf"><p>' + b.s + '</p><em class="k" data-zu="kontakt">' + b.cta + '</em></div><figure class="auf">' + bild(b, 1, ' fetchpriority="high"') + '</figure><u></u></section>' +
      '<section class="liste" data-ab="leistungen"><h2>Leistungen</h2><ul>' + b.l.map(function (l) { return '<li><b>' + l[0] + '</b><span>' + l[1] + '</span></li>'; }).join('') + '</ul></section>' +
      '<section class="ueber" data-ab="ueber"><figure>' + bild(b, 2) + '</figure><div><h2>' + b.ut + '</h2><p>' + b.u + '</p></div></section>' +
      '<section class="fertig" data-ab="kontakt"><h2>' + b.cta + '</h2><p>' + b.zeit + '</p><p>' + ort + '</p><em class="k">Mail schreiben</em></section>'; },
    edel: function (b) { return '<section class="held" data-ab="start"><figure>' + bild(b, 1, ' fetchpriority="high"') + '</figure><div class="nav"><i><span data-zu="leistungen">Leistungen</span><span data-zu="ueber">Über uns</span></i><b data-zu="start">' + name + '</b><i><span data-zu="kontakt">Kontakt</span><span data-zu="kontakt">' + b.cta + '</span></i></div><div class="mitte"><h1 class="auf">' + b.h + '</h1><p class="auf">' + b.s + '</p><em class="k auf" data-zu="kontakt">' + b.cta + '</em></div></section>' +
      '<section class="liste" data-ab="leistungen"><ul>' + b.l.map(function (l) { return '<li><b>' + l[0] + '</b><span>' + l[1] + '</span></li>'; }).join('') + '</ul></section>' +
      '<section class="ueber" data-ab="ueber"><div><h2>' + b.ut + '</h2><p>' + b.u + '</p></div><figure>' + bild(b, 2) + '</figure></section>' +
      '<section class="fertig" data-ab="kontakt"><h2>' + name + '</h2><p>' + b.zeit + '</p><p>' + ort + '</p><em class="k">' + b.cta + '</em></section>'; },
    laut: function (b) { var w = b.l.map(function (l) { return '<span>' + l[0] + '</span>'; }).join('<s>✱</s>') + '<s>✱</s>'; return '<div class="nav"><b data-zu="start">' + name + '</b><i>' + links() + '</i></div>' +
      '<section class="held" data-ab="start"><h1 class="auf">' + b.h + '</h1><figure class="auf">' + bild(b, 1, ' fetchpriority="high"') + '</figure><div class="txt auf"><p>' + b.s + '</p><em class="k" data-zu="kontakt">' + b.cta + '</em></div></section>' +
      '<div class="band"><div>' + w + w + '</div></div>' +
      '<section class="liste" data-ab="leistungen"><ul>' + b.l.map(function (l) { return '<li><b>' + l[0] + '</b><span>' + l[1] + '</span></li>'; }).join('') + '</ul></section>' +
      '<section class="ueber" data-ab="ueber"><figure>' + bild(b, 2) + '</figure><div><h2>' + b.ut + '</h2><p>' + b.u + '</p></div></section>' +
      '<section class="fertig" data-ab="kontakt"><em class="k">' + b.cta + '</em><p>' + b.zeit + '</p><p>' + ort + '</p></section>'; },
    warm: function (b) { return '<section class="held" data-ab="start"><div class="nav"><b data-zu="start">' + name + '</b><i>' + links() + '</i></div><div class="txt"><h1 class="auf">' + b.h + '</h1><p class="auf">' + b.s + '</p><em class="k auf" data-zu="kontakt">' + b.cta + '</em></div><figure class="auf">' + bild(b, 1, ' fetchpriority="high"') + '</figure><i class="laub"></i></section>' +
      '<section class="liste" data-ab="leistungen"><h2>Das gibt es bei uns</h2><ul>' + b.l.map(function (l) { return '<li><b>' + l[0] + '</b><span>' + l[1] + '</span></li>'; }).join('') + '</ul></section>' +
      '<section class="ueber" data-ab="ueber"><figure>' + bild(b, 2) + '</figure><div><h2>' + b.ut + '</h2><p>' + b.u + '</p></div></section>' +
      '<section class="fertig" data-ab="kontakt"><div><h2>Schau vorbei</h2><p>' + b.zeit + '</p><p>' + ort + '</p></div><em class="k">' + b.cta + '</em></section>'; },
    technisch: function (b) { return '<div class="nav"><b data-zu="start">' + name + '</b><i>' + links() + '</i><em class="k" data-zu="kontakt">' + b.cta + '</em></div>' +
      '<section class="held" data-ab="start"><div class="txt"><h1 class="auf">' + b.h + '<u></u></h1><p class="auf">' + b.s + '</p></div><figure class="auf">' + bild(b, 1, ' fetchpriority="high"') + '<q></q><q></q><q></q><q></q></figure><dl class="auf"><dt>Geöffnet</dt><dd>' + b.zeit + '</dd><dt>Adresse</dt><dd>Musterstraße 12</dd><dt>Antwort</dt><dd>am selben Tag</dd></dl></section>' +
      '<section class="liste" data-ab="leistungen"><h2>Leistungen</h2><ul>' + b.l.map(function (l) { return '<li><b>' + l[0] + '</b><span>' + l[1] + '</span><em>anfragen</em></li>'; }).join('') + '</ul></section>' +
      '<section class="ueber" data-ab="ueber"><div><h2>' + b.ut + '</h2><p>' + b.u + '</p></div><figure>' + bild(b, 2) + '<q></q><q></q><q></q><q></q></figure></section>' +
      '<section class="fertig" data-ab="kontakt"><h2>' + b.cta + '</h2><p>' + b.zeit + '</p><p>' + ort + '</p><em class="k">Mail schreiben</em></section>'; },
    verspielt: function (b) { return '<div class="nav"><b data-zu="start">' + name + '</b><i>' + links(0, 1) + '</i><em class="k" data-zu="kontakt">' + b.cta + '</em></div>' +
      '<section class="held" data-ab="start"><h1 class="auf">' + b.h + '</h1><p class="auf">' + b.s + '</p><figure class="auf">' + bild(b, 1, ' fetchpriority="high"') + '</figure>' + form('stern') + form('ring') + form('welle') + form('herz') + '</section>' +
      '<section class="liste" data-ab="leistungen"><ul>' + b.l.map(function (l) { return '<li><b>' + l[0] + '</b><span>' + l[1] + '</span></li>'; }).join('') + '</ul></section>' +
      '<section class="ueber" data-ab="ueber"><figure>' + bild(b, 2) + '</figure><div><h2>' + b.ut + '</h2><p>' + b.u + '</p></div>' + form('blume') + '</section>' +
      '<section class="fertig" data-ab="kontakt"><em class="k">' + b.cta + '</em><p>' + b.zeit + '</p><p>' + ort + '</p></section>'; }
  };

  /* ---------- Bedienung ---------- */
  var schmal = matchMedia('(max-width: 1019px)');
  var z = { name: '', branche: 2, stil: 'warm', palette: 0, eigen: '', dunkel: false, ecken: 28, schrift: 0, bewegung: 1, geraet: 'computer' };
  try { var alt = JSON.parse(sessionStorage.getItem('baukasten') || 'null'); if (alt && STILE[alt.stil]) for (var k in z) if (k in alt) z[k] = alt[k]; } catch (e) {}

  wurzel.innerHTML =
    '<div class="bau__schau"><div class="bau__leiste"><span class="bau__url" data-url></span><div class="um" role="group" aria-label="Gerät"><button type="button" data-geraet="computer">Computer</button><button type="button" data-geraet="handy">Handy</button></div></div>' +
    '<div class="bau__platz"><div class="rahmen" role="img" data-rahmen></div></div></div>' +
    '<form class="bau__regler" onsubmit="return false">' +
      '<div class="feld"><label for="b-name">Wie heißt dein Betrieb?</label><input id="b-name" type="text" maxlength="34" autocomplete="organization"></div>' +
      '<div class="feld"><label for="b-branche">Was machst du?</label><div class="aus"><select id="b-branche">' + BRANCHEN.map(function (b, i) { return '<option value="' + i + '">' + b.n + '</option>'; }).join('') + '</select></div></div>' +
      '<fieldset class="feld"><legend class="feld__name">Stil</legend><div class="stilkacheln">' + ORDNUNG.map(function (s) { return '<label><input type="radio" name="b-stil" value="' + s + '"><span data-stil="' + s + '">' + STILE[s].n + '</span></label>'; }).join('') + '</div></fieldset>' +
      '<fieldset class="feld"><legend class="feld__name">Farbe <small data-farbname></small></legend><div class="farben" data-farben></div></fieldset>' +
      '<div class="regler"><label for="b-ecken">Ecken</label><span>eckig</span><input id="b-ecken" type="range" min="0" max="40" step="1"><span>rund</span></div>' +
      '<div class="regler"><label for="b-schrift">Schrift</label><span>kleiner</span><input id="b-schrift" type="range" min="-2" max="2" step="1"><span>größer</span></div>' +
      '<div class="regler"><label for="b-bewegung">Bewegung</label><span>ruhig</span><input id="b-bewegung" type="range" min="0" max="2" step="1"><span>lebendig</span></div>' +
      '<div class="um um--hell" role="group" aria-label="Helligkeit"><button type="button" data-dunkel="0">Hell</button><button type="button" data-dunkel="1">Dunkel</button></div>' +
      '<div class="bau__los"><button class="knopf" type="button" data-nimm data-t="Diesen Stil anfragen">Diesen Stil anfragen</button><button class="knopf knopf--linie" type="button" data-wuerfel data-t="Überrasch mich">Überrasch mich</button></div>' +
      '<p class="bau__klein">Texte und Fotos sind Beispiele. Auf deiner Seite steht natürlich, was zu dir gehört.</p><p class="nur-vorleser" role="status" data-ansage></p>' +
    '</form>';

  var rahmen = $('[data-rahmen]'), platz = $('.bau__platz'), vorn = null, gestartet = false;
  var SCHRIFT = [.84, .92, 1, 1.09, 1.18];

  function setzeText(v) { $$('[data-v=name]', v).forEach(function (e) { e.textContent = z.name.trim() || BRANCHEN[z.branche].name; }); }
  function setzeWerte(v) {
    var f = farben(z), s = v.style;
    ['bg', 'fg', 'ac', 'b2', 'an', 'z', 'zn', 'at', 'b2t'].forEach(function (n) { s.setProperty('--' + n, f[n]); });
    s.setProperty('--r', z.ecken + 'px'); s.setProperty('--s', SCHRIFT[z.schrift + 2]); v.dataset.m = z.bewegung;
  }
  function url() { var n = (z.name.trim() || BRANCHEN[z.branche].name).toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); return 'www.' + (n || 'dein-name') + '.de'; }
  function beschreibung() {
    var f = farben(z), t = [STILE[z.stil].n, (z.eigen ? 'eigene Farbe ' + z.eigen : f.name)];
    t.push(z.ecken < 5 ? 'eckig' : z.ecken < 20 ? 'leicht runde Ecken' : 'runde Ecken');
    if (z.schrift) t.push(z.schrift < 0 ? 'kleinere Schrift' : 'größere Schrift');
    t.push(['ruhig', 'etwas Bewegung', 'viel Bewegung'][z.bewegung], z.dunkel ? 'dunkel' : 'hell');
    return t.join(', ') + (BRANCHEN[z.branche].k === 'anderes' ? '' : ' (Vorlage: ' + BRANCHEN[z.branche].n + ')');
  }

  /* Maßstab: Die Seite wird in echter Breite gebaut (1180 oder 390) und passend verkleinert */
  function mass(blatt) {
    var b = rahmen.clientWidth, h = rahmen.clientHeight, w = z.geraet === 'handy' ? 390 : schmal.matches && z.geraet === 'computer' && b < 560 ? 980 : 1180, m = b / w;
    var roll = blatt.querySelector('.blatt__roll'); roll.style.width = w + 'px'; roll.style.height = h / m + 'px'; roll.style.transform = 'scale(' + m + ')';
  }
  /* Lange Wörter und lange Betriebsnamen: Was nicht in seine Spalte passt, wird kleiner gesetzt */
  function passe(blatt) {
    var roll = blatt.querySelector('.blatt__roll'), m = roll.getBoundingClientRect().width / roll.offsetWidth || 1, g = document.createRange();
    $$('h1, h2, .nav b, .k, li b, li span', blatt).forEach(function (el) {
      el.style.fontSize = '';
      var p = el.parentElement, c = getComputedStyle(p), pr = p.getBoundingClientRect(), rechts = pr.right - parseFloat(c.paddingRight) * m, platz = rechts - pr.left - parseFloat(c.paddingLeft) * m;
      g.selectNodeContents(el); var t = g.getBoundingClientRect(), innen = getComputedStyle(el), rand = (parseFloat(innen.paddingLeft) + parseFloat(innen.paddingRight)) * m, eigen = el.getBoundingClientRect().width - rand;
      if (!t.width) return;
      var f = Math.min(1, (platz - rand) / t.width, t.right > rechts + 1 ? (rechts - t.left) / t.width : 1, innen.display !== 'inline' && t.width > eigen + 1 ? eigen / t.width : 1);
      if (f < .995 && f > .2) el.style.fontSize = (parseFloat(innen.fontSize) * f * .985).toFixed(2) + 'px';
    });
  }
  function neuesBlatt() {
    var b = BRANCHEN[z.branche], d = document.createElement('div');
    d.className = 'blatt-v'; d.innerHTML = '<div class="blatt__gegen"><div class="blatt__roll"><div class="v v-' + z.stil + '">' + SEITEN[z.stil](b) + '</div></div></div><i class="blatt__kante"></i>';
    var v = d.querySelector('.v'); setzeWerte(v); setzeText(v); return d;
  }
  function stelle(el, x) { el.style.transform = 'translate3d(' + x + '%,0,0)'; el.firstChild.style.transform = 'translate3d(' + -x + '%,0,0)'; }
  function abschnitt(roll) { var a = $$('[data-ab]', roll), i = 0; a.forEach(function (s, j) { if (s.offsetTop - 120 <= roll.scrollTop) i = j; }); return i; }

  function wechsel(sofort) {
    var alt = vorn, neu = neuesBlatt(), i = alt ? abschnitt(alt.querySelector('.blatt__roll')) : 0;
    $$('.blatt-v', rahmen).forEach(function (b) { if (b !== alt) b.remove(); });
    if (alt) { alt.getAnimations().forEach(function (a) { a.finish(); }); stelle(alt, 0); alt.classList.add('alt'); }
    rahmen.appendChild(neu); mass(neu); vorn = neu; passe(neu);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (vorn === neu) passe(neu); });
    var roll = neu.querySelector('.blatt__roll'); if (i) roll.scrollTop = $$('[data-ab]', roll)[i].offsetTop;
    beschrifte();
    if (!alt || sofort || ruhig) { stelle(neu, 0); if (alt) alt.remove(); return; }
    stelle(neu, 100);
    var o = { duration: 720, easing: HIN, fill: 'both' };
    var bilder = $$('img[fetchpriority]', neu).map(function (m) { return m.decode ? m.decode().catch(function () {}) : null; });
    Promise.race([Promise.all(bilder), new Promise(function (r) { setTimeout(r, 420); })]).then(function () {
      if (vorn !== neu) return;
      var a = neu.animate([{ transform: 'translate3d(100%,0,0)' }, { transform: 'translate3d(0,0,0)' }], o);
      neu.firstChild.animate([{ transform: 'translate3d(-100%,0,0)' }, { transform: 'translate3d(0,0,0)' }], o);
      neu.classList.add('kommt');
      a.finished.then(function () { stelle(neu, 0); neu.classList.remove('kommt'); if (alt) alt.remove(); }, function () {});
    });
  }

  function beschrifte() {
    $('[data-url]').textContent = url();
    rahmen.setAttribute('aria-label', 'Vorschau: ' + (z.name.trim() || BRANCHEN[z.branche].name) + ', Stil ' + beschreibung());
    $('[data-farbname]').textContent = farben(z).name;
    $$('button[data-geraet]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.geraet === z.geraet)); });
    $$('[data-dunkel]').forEach(function (b) { b.setAttribute('aria-pressed', String((b.dataset.dunkel === '1') === z.dunkel)); });
    $$('[name=b-stil]').forEach(function (r) { r.checked = r.value === z.stil; });
    $('#b-branche').value = z.branche; $('#b-ecken').value = z.ecken; $('#b-schrift').value = z.schrift; $('#b-bewegung').value = z.bewegung;
    $('#b-name').placeholder = BRANCHEN[z.branche].name;
    try { sessionStorage.setItem('baukasten', JSON.stringify(z)); } catch (e) {}
  }
  function maleFarben() {
    $('[data-farben]').innerHTML = STILE[z.stil].f.map(function (p, i) {
      return '<label title="' + p[0] + '"><input type="radio" name="b-farbe" value="' + i + '"' + (!z.eigen && i === z.palette ? ' checked' : '') + ' aria-label="' + p[0] + '"><span><b style="background:' + (z.stil === 'edel' || z.stil === 'technisch' || z.stil === 'verspielt' || z.stil === 'warm' ? p[2] : p[1]) + '"></b><b style="background:' + (z.stil === 'edel' || z.stil === 'technisch' ? p[1] : p[3]) + '"></b></span></label>';
    }).join('') + '<label class="eigene" title="Eigene Farbe"><input type="color" value="' + (z.eigen || '#00a37a') + '" aria-label="Eigene Farbe aussuchen"><span' + (z.eigen ? ' class="an" style="background:' + z.eigen + '"' : '') + '></span></label>';
  }
  function setzeStil(s) { z.stil = s; z.palette = 0; z.eigen = ''; z.dunkel = STILE[s].dunkel; z.ecken = STILE[s].r; maleFarben(); }

  wurzel.addEventListener('input', function (e) {
    var t = e.target, v = vorn && vorn.querySelector('.v'); if (!v) return;
    if (t.id === 'b-name') { z.name = t.value; setzeText(v); passe(vorn); beschrifte(); }
    else if (t.id === 'b-ecken') { z.ecken = +t.value; setzeWerte(v); beschrifte(); }
    else if (t.id === 'b-schrift') { z.schrift = +t.value; setzeWerte(v); passe(vorn); beschrifte(); }
    else if (t.id === 'b-bewegung') { z.bewegung = +t.value; setzeWerte(v); v.classList.remove('nochmal'); void v.offsetWidth; v.classList.add('nochmal'); vorn.querySelector('.blatt__roll').scrollTo({ top: 0 }); beschrifte(); }
    else if (t.type === 'color') { z.eigen = t.value; setzeWerte(v); $$('[name=b-farbe]').forEach(function (r) { r.checked = false; }); var s = t.nextElementSibling; s.className = 'an'; s.style.background = t.value; beschrifte(); }
  });
  wurzel.addEventListener('change', function (e) {
    var t = e.target;
    if (t.id === 'b-branche') { z.branche = +t.value; wechsel(); }
    else if (t.name === 'b-stil') { setzeStil(t.value); wechsel(); }
    else if (t.name === 'b-farbe') { z.palette = +t.value; z.eigen = ''; var o = $('.eigene span'); o.className = ''; o.style.background = ''; wechsel(); }
    if (t.name || t.id === 'b-branche') $('[data-ansage]').textContent = 'Vorschau geändert: ' + beschreibung();
  });
  wurzel.addEventListener('click', function (e) {
    var t = e.target.closest('button, [data-zu]'); if (!t) return;
    if (t.dataset.zu) { var r = vorn.querySelector('.blatt__roll'), s = r.querySelector('[data-ab="' + t.dataset.zu + '"]'); r.scrollTo({ top: t.dataset.zu === 'start' ? 0 : s.offsetTop, behavior: ruhig ? 'auto' : 'smooth' }); }
    else if (t.dataset.geraet && t.dataset.geraet !== z.geraet) { z.geraet = t.dataset.geraet; platz.dataset.geraet = z.geraet; wechsel(true); }
    else if (t.dataset.dunkel && (t.dataset.dunkel === '1') !== z.dunkel) { z.dunkel = t.dataset.dunkel === '1'; wechsel(); }
    else if ('wuerfel' in t.dataset) {
      var rest = ORDNUNG.filter(function (s) { return s !== z.stil; }), zu = function (n) { return Math.floor(Math.random() * n); };
      setzeStil(rest[zu(rest.length)]); z.palette = zu(5); z.dunkel = Math.random() < .3 ? !z.dunkel : z.dunkel; z.ecken = [0, 0, 8, 18, 28, 40][zu(6)]; z.bewegung = 1 + zu(2); maleFarben(); wechsel();
      $('[data-ansage]').textContent = 'Vorschau geändert: ' + beschreibung();
    } else if ('nimm' in t.dataset) {
      var f = farben(z);
      window.dispatchEvent(new CustomEvent('stil-uebernehmen', { detail: { text: beschreibung(), farben: [f.bg, f.ac, f.fg], unternehmen: z.name.trim() } }));
      document.getElementById('anfrage').scrollIntoView({ behavior: ruhig ? 'auto' : 'smooth' });
    }
  });
  window.addEventListener('stilwahl', function (e) { if (e.detail !== z.stil) { setzeStil(e.detail); if (gestartet) wechsel(true); beschrifte(); } });

  /* Im Rahmen scrollt man erst, wenn man sich ihm zuwendet. So bleibt niemand beim Vorbeiscrollen darin hängen. */
  var letzterScroll = 0;
  addEventListener('scroll', function () { letzterScroll = Date.now(); rahmen.classList.remove('rollt'); }, { passive: true });
  rahmen.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse' && Date.now() - letzterScroll > 260) rahmen.classList.add('rollt'); });
  rahmen.addEventListener('pointerleave', function () { rahmen.classList.remove('rollt'); });
  rahmen.addEventListener('click', function () { rahmen.classList.add('rollt'); });

  platz.dataset.geraet = z.geraet;
  new ResizeObserver(function () { $$('.blatt-v', rahmen).forEach(mass); }).observe(rahmen);
  $('#b-name').value = z.name; maleFarben(); beschrifte();
  new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { o.disconnect(); gestartet = true; wechsel(true); } }, { rootMargin: '900px 0px' }).observe(wurzel);
})();
