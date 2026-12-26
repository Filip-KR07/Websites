/* Startseite: Vorschau mit deinem Namen, Beispiele, Text, der beim Rollen hell wird */
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)');

  /* Branche: Beispielname, Satz, Knopf, vier Leistungen, woran man sie im Namen erkennt. Die Bezeichnungen stehen in index.html. */
  const BRANCHEN = {
    cafe: ['Café Lindgren', 'Um neun riecht die Straße nach Zimt', 'Torte bestellen', [['Frühstück', 'bis 14 Uhr'], ['Kuchen', 'jeden Tag drei Sorten'], ['Brot', 'solange der Vorrat reicht'], ['Torten', 'auf Bestellung']], /caf[eé]|kaffee|bäcker|baecker|backstube|konditor|torten|rösterei|eisdiele/],
    tiere: ['Hundesalon Bruno', 'Bruno riecht wieder gut', 'Termin für den Hund', [['Komplettpflege', 'ab 45 €'], ['Welpen', 'zum Eingewöhnen'], ['Krallen', 'geht ohne Termin'], ['Abholservice', 'im Umkreis von 5 km']], /hund|katze|tier|pfote|pferd|reit/],
    friseur: ['Salon Marlene', 'Gute Haare, auch am Montag', 'Termin buchen', [['Schneiden', 'ab 38 €'], ['Färben', 'ab 64 €'], ['Pflege', 'ab 22 €'], ['Make-up', 'für Hochzeiten']], /fris|haar|hair|salon|barber|kosmetik|beauty|nagel|nails|wimpern/],
    praxis: ['Praxis Weidner', 'Zeit für deinen Rücken', 'Termin anfragen', [['Krankengymnastik', 'auf Rezept'], ['Manuelle Therapie', 'auf Rezept'], ['Massage', '30 oder 60 Minuten'], ['Hausbesuche', 'im Umkreis von 10 km']], /praxis|physio|therap|massage|osteo|heilprakt|logop|zahn|arzt|ärzt|hebamme/],
    restaurant: ['Gasthaus Ahrens', 'Heute gibt es Rinderbacke', 'Tisch reservieren', [['Mittagstisch', 'zwei Gerichte'], ['Abendkarte', 'jede Woche neu'], ['Feiern', 'bis 40 Personen'], ['Zum Mitnehmen', 'ab 11:30 Uhr']], /restaurant|gasth|pizz|ristorante|trattoria|bistro|imbiss|grill|burger|sushi|wirtsh|taverne|küche$/],
    werkstatt: ['Kfz Yilmaz', 'Dein Auto klappert? Komm vorbei', 'Termin machen', [['Inspektion', 'nach Herstellervorgabe'], ['Bremsen', 'prüfen und erneuern'], ['Reifen', 'wechseln und einlagern'], ['HU und AU', 'dienstags und donnerstags']], /kfz|auto|werkstatt|garage|reifen|motor|zweirad|karosserie/],
    kanzlei: ['Kanzlei Brandt', 'Ihr Vertrag, einmal in Ruhe gelesen', 'Erstgespräch anfragen', [['Arbeitsrecht', 'Kündigung, Abfindung'], ['Mietrecht', 'Mieter und Vermieter'], ['Verträge', 'prüfen und entwerfen'], ['Erbrecht', 'Testament und Nachlass']], /kanzlei|anw[aä]lt|recht|notar|steuer|berat|versicher|finanz|immobil|makler/],
    foto: ['Studio Ida Voss', 'Bilder, auf denen du dich magst', 'Termin anfragen', [['Porträt', 'eine Stunde im Studio'], ['Hochzeit', 'halber oder ganzer Tag'], ['Produkte', 'für Shop und Katalog'], ['Bewerbung', 'drei Bilder zur Auswahl']], /foto|photo|film|video|grafik|design|atelier/],
    fitness: ['Studio Auftrieb', 'Erst schwitzen, dann Kaffee', 'Probestunde buchen', [['Krafttraining', 'in kleinen Gruppen'], ['Yoga', 'morgens und abends'], ['Rückenkurs', 'dienstags um 18 Uhr'], ['Einzeltraining', 'nach Absprache']], /fitness|yoga|pilates|gym|sport|training|tanz|studio/],
    unterkunft: ['Haus Kiefer', 'Abends brennt hier schon Licht', 'Zeitraum anfragen', [['Drei Schlafzimmer', 'für sechs Personen'], ['Wohnküche', 'mit großem Tisch'], ['Garten', 'mit Grill und Hängematte'], ['Fahrräder', 'stehen im Schuppen']], /ferien|hotel|pension|hostel|apartment|gästehaus|chalet|^haus /],
    laden: ['Fräulein Hansen', 'Die neuen Kleider hängen schon', 'Anprobe ausmachen', [['Kleider', 'von kurz bis bodenlang'], ['Strick', 'Wolle und Baumwolle'], ['Taschen', 'aus Leder und Leinen'], ['Gutscheine', 'auch zum Ausdrucken']], /laden|boutique|shop|store|mode|schmuck|möbel|schuh/],
    handwerk: ['Malerei Petersen', 'Frische Farbe für alte Wände', 'Termin anfragen', [['Innenräume', 'auch wenn du drin wohnst'], ['Tapezieren', 'Raufaser bis Mustertapete'], ['Fassaden', 'das Gerüst bringen wir mit'], ['Türen und Fenster', 'schleifen und lackieren']], /maler|elektr|sanit|heizung|dach|tischler|schreiner|zimmer|bau|fliesen|garten|glaser|maurer|metall|boden|parkett|reinigung|handwerk/],
    anderes: ['Dein Betrieb', 'Hier steht dein wichtigster Satz', 'Schreib mir', [['Leistung eins', 'kurz erklärt'], ['Leistung zwei', 'kurz erklärt'], ['Leistung drei', 'kurz erklärt'], ['Leistung vier', 'kurz erklärt']], /blume|florist/]
  };
  const LOOKS = { hell: ['Hell', '#fff'], dunkel: ['Dunkel', '#1f1f22'], blau: ['Blau', '#1a35ee'], gruen: ['Grün', '#0d3a2d'], rose: ['Rosé', '#f3b3c1'] };
  const FOLGE = [['cafe', 'dunkel'], ['handwerk', 'blau'], ['friseur', 'rose'], ['unterkunft', 'gruen'], ['praxis', 'hell']];

  const feld = $('#betrieb'), liste = $('#branche'), buehne = $('.buehne');
  const z = { branche: 'cafe', look: 'dunkel', gewaehlt: false }, soll = { ...z };   // z ist zu sehen, soll wird gerade geladen
  const seiten = () => $$('.s:not(.alt)', buehne), nameJetzt = () => feld.value.trim() || BRANCHEN[z.branche][0];

  /* Der Name wird so groß wie möglich gesetzt, ohne aus seinem Platz zu laufen */
  function passe() {
    for (const s of seiten()) {
      const t = $('strong', s), w = s.clientWidth / 100; if (!w) continue;
      const hoch = parseFloat(getComputedStyle(t).getPropertyValue('--m')) * w;
      for (let k = 1; k > .25; k *= .94) { t.style.setProperty('--k', k.toFixed(3)); if (t.scrollWidth <= t.clientWidth + 1 && t.offsetHeight <= hoch + 1) break; }
    }
  }
  function schreibe(text) { for (const e of $$('.s:not(.alt) [data-t=name]', buehne)) e.textContent = text || '\u200b'; }

  let lauf = 0;
  async function zeige(neu, name) {
    Object.assign(soll, neu); const nr = ++lauf, ziel = { ...soll }, b = BRANCHEN[ziel.branche], quelle = `assets/site/img/foto/${ziel.branche}-1.webp`, bild = new Image();
    bild.src = quelle; await bild.decode().catch(() => {});
    if (nr !== lauf) return false;
    for (const alt of seiten()) {
      const s = ruhig.matches ? alt : alt.cloneNode(true);
      s.dataset.look = ziel.look; $('img', s).src = quelle;
      $('[data-t=satz]', s).textContent = b[1]; $('[data-t=knopf]', s).textContent = b[2];
      const l = $('[data-t=liste]', s); if (l) l.replaceChildren(...b[3].map(([a, c]) => { const li = document.createElement('li'), f = document.createElement('b'); f.textContent = a; li.append(f, c); return li; }));
      if (s !== alt) { alt.classList.add('alt'); alt.before(s); alt.animate({ opacity: [1, 0] }, { duration: 460, easing: 'ease', fill: 'forwards' }).finished.then(() => alt.remove(), () => alt.remove()); }
    }
    Object.assign(z, ziel); schreibe(name || nameJetzt()); passe();
    liste.value = z.branche; $('#l-' + z.look).checked = true;
    return true;
  }

  /* Von selbst: ein Beispiel nach dem anderen, bis jemand selbst etwas auswählt */
  const halt = $('#halt-oben'); let platz = 0, uhr = 0, tippt = 0, laeuft = false, sichtbar = false;
  function warte(ms) { clearTimeout(uhr); uhr = setTimeout(naechstes, ms); }
  async function naechstes() {
    if (!laeuft || !sichtbar || document.hidden) return warte(1200);
    platz = (platz + 1) % FOLGE.length; const [branche, look] = FOLGE[platz], name = BRANCHEN[branche][0];
    if (!await zeige({ branche, look }, name) || !laeuft) return;
    let n = 0; schreibe(''); feld.placeholder = '';
    clearInterval(tippt); tippt = setInterval(() => { n++; schreibe(name.slice(0, n)); feld.placeholder = name.slice(0, n); if (n >= name.length) { clearInterval(tippt); warte(3000); } }, 55);
  }
  function schalte(an) { laeuft = an; halt.setAttribute('aria-pressed', !an); halt.setAttribute('aria-label', an ? 'Automatischen Wechsel anhalten' : 'Automatischen Wechsel abspielen'); clearTimeout(uhr); if (an) warte(900); }
  function selbst() { if (!laeuft) return; schalte(false); clearInterval(tippt); schreibe(nameJetzt()); feld.placeholder = BRANCHEN[z.branche][0]; }
  halt.addEventListener('click', () => { if (laeuft) selbst(); else { feld.value = ''; schalte(true); } });
  new IntersectionObserver(e => { sichtbar = e[0].isIntersecting; }, { threshold: .15 }).observe(buehne);

  /* Was hier steht, ist unten im Formular schon eingetragen. Eigene Eingaben dort bleiben, wie sie sind. */
  const firma = $('#f-firma'), angebot = $('#f-angebot'); let sagt = 0;
  function trage(f, w) {
    const frei = !f.value.trim() || f.value === f.dataset.auto; f.dataset.auto = w;
    if (frei && f.value !== w) { f.value = w; f.dispatchEvent(new Event('input', { bubbles: true })); }
  }
  function zeigeFarbe() {
    const i = $('[data-stil-farbe]'), an = z.gewaehlt; i.hidden = !an; if (an) i.style.setProperty('--p', LOOKS[z.look][1]);
    $('#f-stil').value = an ? LOOKS[z.look][0] : ''; $('[data-stil-text]').textContent = an ? 'Farbe: ' + LOOKS[z.look][0] : 'Farbe noch offen'; $('[data-stil-link]').textContent = an ? 'Ändern' : 'Aussuchen';
  }
  function merke() {
    zeigeFarbe(); try { sessionStorage.setItem('vorschau', JSON.stringify({ name: feld.value.trim(), ...z })); } catch { }
    clearTimeout(sagt); sagt = setTimeout(() => { $('#ansage').textContent = `Vorschau für ${nameJetzt()} in ${LOOKS[z.look][0]}`; }, 700);
  }
  const bezeichnung = b => b === 'anderes' ? '' : $(`option[value=${b}]`, liste).textContent;
  feld.addEventListener('focus', selbst);
  feld.addEventListener('input', () => {
    selbst(); const t = feld.value.trim().toLowerCase(), treffer = t && (Object.keys(BRANCHEN).find(k => BRANCHEN[k][4].test(t)) || /\bdr\./.test(t) && 'praxis');
    trage(firma, feld.value.trim());
    if (treffer) trage(angebot, bezeichnung(treffer));
    if (treffer && treffer !== soll.branche) zeige({ branche: treffer }).then(merke); else { schreibe(nameJetzt()); passe(); merke(); }
  });
  feld.addEventListener('keydown', e => { if (e.key === 'Enter') feld.blur(); });
  liste.addEventListener('change', () => { selbst(); const b = liste.value; zeige({ branche: b }).then(merke); trage(angebot, bezeichnung(b)); feld.placeholder = BRANCHEN[b][0]; });
  // click statt change: So zählt auch die Farbe, die gerade schon von selbst zu sehen ist
  liste.addEventListener('pointerdown', selbst);
  for (const r of $$('[name=look]')) r.addEventListener('click', () => { selbst(); zeige({ look: r.value, gewaehlt: true }).then(merke); });

  /* Wer von einem Beispiel zurückkommt, findet seine Vorschau wieder */
  let alt = null; try { alt = JSON.parse(sessionStorage.getItem('vorschau') || 'null'); } catch { }
  if (alt && BRANCHEN[alt.branche] && LOOKS[alt.look]) {
    feld.value = alt.name || ''; firma.dataset.auto = feld.value; angebot.dataset.auto = bezeichnung(alt.branche); feld.placeholder = BRANCHEN[alt.branche][0];
    schalte(false); zeige({ branche: alt.branche, look: alt.look, gewaehlt: !!alt.gewaehlt }).then(zeigeFarbe);
  } else if (ruhig.matches) schalte(false); else { schalte(true); warte(4200); }
  setTimeout(() => { for (const e of $$('.klappt, .kommt', buehne)) e.classList.remove('klappt', 'kommt'); }, 1500);
  passe(); document.fonts.addEventListener('loadingdone', passe); addEventListener('resize', passe);

  /* Beispiele: am Computer im Laptop, auf dem Handy im Handy. Videos laden erst, wenn man sie sieht. */
  const schmal = matchMedia('(max-width: 719px)'), kacheln = $('#kacheln'), haltV = $('#halt-video'), videos = $$('video', kacheln), gesehen = new Set(); let videosAn = !ruhig.matches;
  function spiele() {
    for (const v of videos) {
      const soll = videosAn && gesehen.has(v) && v.offsetParent;
      if (soll) { if (!v.src) { v.src = v.dataset.quelle; v.muted = true; v.addEventListener('playing', () => v.classList.add('da'), { once: true }); } v.play().catch(() => {}); } else if (v.src) v.pause();
    }
  }
  const vio = new IntersectionObserver(es => { for (const e of es) e.isIntersecting ? gesehen.add(e.target) : gesehen.delete(e.target); spiele(); }, { threshold: .35 });
  for (const v of videos) vio.observe(v);
  function videoKnopf() { haltV.setAttribute('aria-pressed', !videosAn); haltV.setAttribute('aria-label', videosAn ? 'Videos anhalten' : 'Videos abspielen'); }
  haltV.addEventListener('click', () => { videosAn = !videosAn; videoKnopf(); spiele(); }); videoKnopf();
  const [zurueck, vor] = $$('.blaettern [data-weiter]');
  const schritt = r => kacheln.scrollBy({ left: r * ($('.kachel').offsetWidth + 12), behavior: ruhig.matches ? 'auto' : 'smooth' });
  for (const k of [zurueck, vor]) k.addEventListener('click', () => schritt(+k.dataset.weiter));
  kacheln.addEventListener('keydown', e => { if (schmal.matches && /^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); schritt(e.key === 'ArrowRight' ? 1 : -1); } });
  const raender = () => { zurueck.disabled = kacheln.scrollLeft < 8; vor.disabled = kacheln.scrollLeft > kacheln.scrollWidth - kacheln.clientWidth - 8; };
  kacheln.addEventListener('scroll', raender, { passive: true }); addEventListener('resize', raender); raender();

  /* Über mich: jedes Wort einzeln, damit es nacheinander hell werden kann. Feste Leerzeichen halten Wörter zusammen. */
  const satz = $('.ich p'); satz.replaceChildren(...satz.textContent.trim().split(/[ \n\t]+/).flatMap((w, i) => { const s = document.createElement('span'); s.style.setProperty('--i', i); s.textContent = w; return [s, ' ']; }));
}
