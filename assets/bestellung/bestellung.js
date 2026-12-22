/* Anfrage (index.html), Angebot bezahlen und Dateien nachreichen (bezahlen.html), Widerruf (widerrufen.html).
   Einstellungen stehen in config.js, die Anleitung dazu in assets/README.md. */
(function () {
  'use strict';
  var C = window.BESTELLUNG || {};
  var MAIL = 'filipkramar77@gmail.com';
  var MAX_FILE = 10 * 1024 * 1024, MAX_TOTAL = 25 * 1024 * 1024;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var q = new URLSearchParams(location.search);
  var fehlt = function (v) { return !v || /PLATZHALTER/.test(v); };
  /* Solange kein Zugang eingetragen ist: lokal, mit ?demo oder als Vorschau nur so tun als ob, auf der echten Seite per Mail weiter. */
  var demoOk = C.vorschau === true || /^(localhost|127\.0\.0\.1|)$/.test(location.hostname) || q.has('demo');
  var istDemo = function (v) { return C.vorschau === true || (fehlt(v) && demoOk); };
  var perMail = fehlt(C.formEndpoint) && !demoOk;

  function lager(art) {
    return {
      get: function (k) { try { return window[art].getItem(k) || ''; } catch (e) { return ''; } },
      set: function (k, v) { try { window[art].setItem(k, v); } catch (e) {} },
      weg: function (k) { try { window[art].removeItem(k); } catch (e) {} }
    };
  }
  var dauer = lager('localStorage'), kurz = lager('sessionStorage');

  /* Preis, Fristen und Steuerhinweis kommen überall aus config.js */
  if (!C.steuerhinweis) {
    var brutto = parseFloat(String(C.preis || '499').replace(/[^\d,]/g, '').replace(',', '.'));
    var ust = (brutto - brutto / 1.19).toFixed(2).replace('.', ',');
    C.steuerhinweis = C.kleinunternehmer === false
      ? 'Festpreis inklusive 19 % Umsatzsteuer (' + ust + ' €).'
      : 'Festpreis. Gemäß § 19 UStG wird keine Umsatzsteuer berechnet.';
  }
  $$('[data-cfg]').forEach(function (e) { var k = e.getAttribute('data-cfg'); if (C[k]) e.textContent = String(C[k]).replace(/ (?=€)/, '\u00a0'); });

  /* ---------- Bausteine ---------- */
  function groesse(b) { return b < 1048576 ? Math.max(1, Math.round(b / 1024)) + ' KB' : (b / 1048576).toFixed(1).replace('.', ',') + ' MB'; }
  function endung(n) { var m = /\.([a-z0-9]{1,4})$/i.exec(n); return m ? m[1] : 'Datei'; }
  function meldung(form, text, gut) { var e = $(gut ? '.okmsg' : '.error', form); if (e) { e.textContent = text || ''; e.hidden = !text; } }

  function dateifeld(root, onError, onChange) {
    var input = $('input[type=file]', root), liste = $('[data-files]', root.parentNode) || $('[data-files]', root), files = [];
    function summe() { return files.reduce(function (a, f) { return a + f.size; }, 0); }
    function male() {
      liste.innerHTML = '';
      files.forEach(function (f, i) {
        var li = document.createElement('li'), bild;
        if (/^image\/(?!svg)/.test(f.type)) { bild = document.createElement('img'); bild.src = URL.createObjectURL(f); bild.alt = ''; bild.onload = function () { URL.revokeObjectURL(bild.src); }; }
        else { bild = document.createElement('span'); bild.textContent = endung(f.name); }
        bild.className = 'files__thumb';
        var name = document.createElement('span'); name.className = 'files__name'; name.textContent = f.name;
        var s = document.createElement('small'); s.textContent = groesse(f.size); name.appendChild(s);
        var weg = document.createElement('button'); weg.type = 'button'; weg.textContent = '×'; weg.setAttribute('aria-label', f.name + ' entfernen');
        weg.addEventListener('click', function () { files.splice(i, 1); male(); input.focus(); });
        li.appendChild(bild); li.appendChild(name); li.appendChild(weg); liste.appendChild(li);
      });
      if (onChange) onChange(files);
    }
    function dazu(fl) {
      onError('');
      Array.prototype.forEach.call(fl, function (f) {
        if (f.size > MAX_FILE) return onError(f.name + ' ist größer als 10 MB. Schick mir dafür lieber einen Link.');
        if (summe() + f.size > MAX_TOTAL) return onError('Zusammen gehen höchstens 25 MB pro Sendung.');
        files.push(f);
      });
      male();
    }
    input.addEventListener('change', function () { dazu(input.files); input.value = ''; });
    ['dragenter', 'dragover'].forEach(function (t) { root.addEventListener(t, function (e) { e.preventDefault(); root.classList.add('is-over'); }); });
    ['dragleave', 'drop'].forEach(function (t) { root.addEventListener(t, function (e) { e.preventDefault(); root.classList.remove('is-over'); }); });
    root.addEventListener('drop', function (e) { if (e.dataTransfer) dazu(e.dataTransfer.files); });
    return { files: function () { return files; }, leeren: function () { files = []; male(); } };
  }

  /* Fehlertext direkt am Feld */
  function feldfehler(f, text) {
    var box = f.closest('.feld') || f.parentNode, id = (f.id || f.name) + '-fehler', e = document.getElementById(id);
    f.classList.toggle('falsch', !!text);
    if (!text) { if (e) e.remove(); f.removeAttribute('aria-invalid'); f.removeAttribute('aria-describedby'); return; }
    if (!e) { e = document.createElement('p'); e.id = id; e.className = 'feld__fehler'; box.appendChild(e); }
    e.textContent = text; f.setAttribute('aria-invalid', 'true'); f.setAttribute('aria-describedby', id);
  }
  function pruefe(f) {
    var leer = f.type === 'checkbox' ? !f.checked : !f.value.trim();
    var text = f.required && leer ? (f.dataset.fehlt || 'Das Feld fehlt noch.') : (!leer && !f.checkValidity() ? (f.dataset.form || 'Bitte prüf das noch einmal.') : '');
    feldfehler(f, text); return !text;
  }
  function pruefeAlle(form) {
    var felder = $$('input:not([type=file]):not([type=hidden]), textarea', form).filter(function (f) { return f.name !== '_gotcha'; });
    var falsch = felder.filter(function (f) { return !pruefe(f); });
    if (falsch.length) { falsch[0].focus(); return false; }
    return true;
  }
  function wachen(form) {
    form.addEventListener('focusout', function (e) { if (e.target.value && e.target.type === 'email') pruefe(e.target); });
    form.addEventListener('input', function (e) { if (e.target.classList.contains('falsch')) pruefe(e.target); });
    form.addEventListener('change', function (e) { if (e.target.classList.contains('falsch')) pruefe(e.target); });
  }

  function sende(daten) {
    if (istDemo(C.formEndpoint)) return new Promise(function (r) { setTimeout(r, 500); });
    return fetch(C.formEndpoint, { method: 'POST', body: daten, headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw new Error(r.status); });
  }
  function mailto(betreff, text) { return 'mailto:' + MAIL + '?subject=' + encodeURIComponent(betreff) + '&body=' + encodeURIComponent(text); }
  function arbeite(form, an) {
    var b = $('button[type=submit]', form), l = $('span', b) || b;
    if (an) { b.dataset.alt = l.textContent; b.dataset.altT = b.dataset.t; l.textContent = b.dataset.t = 'Wird gesendet …'; b.disabled = true; }
    else { l.textContent = b.dataset.alt; b.dataset.t = b.dataset.altT; b.disabled = false; }
  }
  /* Kasten mit dem Text zum Selberschicken, falls sich kein Mailprogramm öffnet */
  function selbst(wurzel, text) {
    var k = $('[data-selbst]', wurzel); if (!k) return;
    k.hidden = false; $('[data-selbst-text]', k).value = text;
    var b = $('[data-kopieren]', k);
    b.onclick = function () {
      var t = $('[data-selbst-text]', k), ok = function () { b.textContent = b.dataset.t = 'Kopiert'; setTimeout(function () { b.textContent = b.dataset.t = 'Text kopieren'; }, 2200); };
      var alt = function () { t.focus(); t.select(); try { if (document.execCommand('copy')) ok(); } catch (e) {} };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t.value).then(ok, alt); else alt();
    };
  }
  function zeige(name, wurzel) { $$('[data-state]', wurzel).forEach(function (s) { s.hidden = s.getAttribute('data-state') !== name; }); }

  /* ---------- Anfrage ---------- */
  $$('form').forEach(function (f) { f.noValidate = true; }); // Fehler zeigen wir selbst an, direkt am Feld
  var form = $('#order-form');
  if (form) (function () {
    var brief = $('[data-brief]'), stil = null, dateien = [];
    wachen(form);
    var ablage = dateifeld($('[data-drop]', form), function (t) { meldung(form, t); }, function (f) { dateien = f; male('dateien'); });
    var wert = function (n) { return n === 'inhalt' ? $$('[name=inhalt]:checked', form).map(function (i) { return i.value; }).join(', ') : n === 'dateien' ? dateien.map(function (f) { return f.name; }).join(', ') : (form.elements[n] && form.elements[n].value || '').trim(); };
    var zeilen = function (t) { return t.split(/\n+/).map(function (z) { return z.replace(/^[-•*\s]+/, '').trim(); }).filter(Boolean); };

    function male(nur) {
      ['name', 'email', 'unternehmen', 'angebot', 'website', 'inhalt', 'stil', 'dateien'].forEach(function (n) {
        var w = wert(n).replace(/[.\s]+$/, ''); if (n === 'website' && w === 'www') w = '';
        $$('[data-b="' + n + '"]', brief).forEach(function (b) {
          var neu = w || b.dataset.leer || ''; if (b.textContent === neu) return;
          b.textContent = neu; b.classList.toggle('leer', !w);
          if (nur && w) { b.classList.remove('neu'); void b.offsetWidth; b.classList.add('neu'); }
        });
        $$('[data-wenn="' + n + '"]', brief).forEach(function (e) { e.hidden = !w; });
      });
      var l = zeilen(wert('leistungen')), ul = $('[data-liste=leistungen]', brief);
      $('[data-wenn=leistungen]', brief).hidden = !l.length;
      ul.innerHTML = ''; l.slice(0, 12).forEach(function (z) { var li = document.createElement('li'); li.textContent = z; ul.appendChild(li); });
    }
    function brieftext() {
      var t = ['Hallo Filip,', '', 'ich bin ' + wert('name') + ' von ' + wert('unternehmen') + '.', 'Das biete ich an: ' + wert('angebot')];
      var l = zeilen(wert('leistungen'));
      if (l.length) t.push('', 'Meine Leistungen:', l.map(function (z) { return '- ' + z; }).join('\n'));
      if (wert('website') && !/^www\.?$/.test(wert('website'))) t.push('', 'Meine jetzige Website: ' + wert('website'));
      if (wert('inhalt')) t.push('', 'Auf die Seite sollen: ' + wert('inhalt'));
      if (wert('stil')) t.push('', 'Stil: ' + wert('stil'));
      t.push('', 'Schickst du mir ein Angebot?', '', wert('name'), wert('email'));
      return t.join('\n');
    }

    /* Entwurf überlebt den Besuch auf einer Beispielseite; nach dem Schließen des Tabs ist er weg */
    var FELDER = ['name', 'email', 'unternehmen', 'website', 'angebot', 'leistungen'];
    function merke() { var o = { inhalt: $$('[name=inhalt]:checked', form).map(function (i) { return i.value; }) }; FELDER.forEach(function (n) { o[n] = form.elements[n].value; }); kurz.set('anfrage', JSON.stringify(o)); }
    try {
      var alt = JSON.parse(kurz.get('anfrage') || '{}');
      FELDER.forEach(function (n) { if (alt[n]) form.elements[n].value = alt[n]; });
      $$('[name=inhalt]', form).forEach(function (i) { i.checked = (alt.inhalt || []).indexOf(i.value) > -1; });
    } catch (e) {}
    form.addEventListener('input', function (e) { male(e.target.name); merke(); });
    form.addEventListener('change', function (e) { male(e.target.name); merke(); });

    /* Stil aus dem Baukasten */
    function setzeStil(s, still) {
      stil = s; form.elements.stil.value = s ? s.text : '';
      $('[data-stil-da]', form).hidden = !s; $('[data-stil-leer]', form).hidden = !!s;
      $('[data-stil-link]', form).textContent = s ? 'Im Baukasten ändern' : 'Im Baukasten aussuchen';
      if (s) { $('[data-stil-text]', form).textContent = s.text; var f = $('[data-stil-farben]', form); f.innerHTML = ''; (s.farben || []).forEach(function (c) { var b = document.createElement('b'); b.style.background = c; f.appendChild(b); }); kurz.set('stil', JSON.stringify(s)); }
      else kurz.weg('stil');
      male(still ? '' : 'stil');
    }
    window.addEventListener('stil-uebernehmen', function (e) {
      setzeStil(e.detail);
      ['unternehmen'].forEach(function (n) { if (e.detail[n] && !form.elements[n].value) { form.elements[n].value = e.detail[n]; male(n); } });
      merke();
    });
    $('[data-stil-weg]', form).addEventListener('click', function () { setzeStil(null); $('[data-stil-link]', form).focus(); });
    try { var s0 = JSON.parse(kurz.get('stil') || 'null'); if (s0) setzeStil(s0, true); } catch (e) {}
    male();

    form.addEventListener('submit', function (ev) {
      ev.preventDefault(); meldung(form, '');
      if (!pruefeAlle(form)) return;
      var d = new FormData(form), name = wert('name').split(' ')[0], text = brieftext(), betreff = 'Angebot für ' + wert('unternehmen');
      d.set('inhalt', wert('inhalt')); d.set('_subject', betreff); d.set('nachricht', text);
      dateien.forEach(function (f) { d.append('anhang', f, f.name); });
      function fertig() {
        dauer.set('bestellung-email', wert('email'));
        $('[data-out=name]').textContent = name; $('[data-out=email]').textContent = wert('email');
        var box = $('[data-state=sent]');
        if (perMail) {
          $('[data-dank]').textContent = 'Fast geschafft, ' + name + '.';
          $('.gesendet__text').textContent = 'Dein Mailprogramm müsste sich gerade geöffnet haben, die Anfrage steht schon drin. Schick sie dort noch ab, dann habe ich sie.' + (dateien.length ? ' Deine Dateien hängst du bitte an diese Mail an.' : '');
          selbst(box, text);
        } else if (istDemo(C.formEndpoint)) $('[data-demo]').hidden = false;
        zeige('sent', $('#anfrage')); $('.anfrage__vor').hidden = true;
        box.focus({ preventScroll: true }); $('#anfrage').scrollIntoView({ behavior: 'instant', block: 'start' });
      }
      if (perMail) { location.href = mailto(betreff, text); setTimeout(fertig, 400); return; }
      arbeite(form, true);
      sende(d).then(function () {
        var ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches || !brief.offsetWidth;
        if (!ruhig) brief.classList.add('fliegt');
        setTimeout(function () { arbeite(form, false); brief.classList.remove('fliegt'); fertig(); kurz.weg('anfrage'); }, ruhig ? 0 : 620);
      }).catch(function () {
        arbeite(form, false);
        meldung(form, 'Das hat gerade nicht geklappt. Versuch es bitte noch einmal oder schreib mir direkt an ' + MAIL + '.');
      });
    });
    $('[data-zurueck]').addEventListener('click', function () { $('.anfrage__vor').hidden = false; zeige('form', $('#anfrage')); form.elements.name.focus(); });
  })();

  /* ---------- Angebot bezahlen, Dateien nachreichen ---------- */
  var pay = $('#pay-form');
  if (pay) (function () {
    $$('[data-q]').forEach(function (e) { var v = q.get(e.getAttribute('data-q')); if (v) { e.textContent = v; var z = e.closest('[data-q-zeile]'); if (z) z.hidden = false; } });
    if (q.get('nr')) dauer.set('bestellung-nr', q.get('nr'));
    if (q.get('email')) dauer.set('bestellung-email', q.get('email'));
    function kopf(bezahlt) {
      $$('[data-head]').forEach(function (e) { e.hidden = e.getAttribute('data-head') !== (bezahlt ? 'paid' : 'offer'); });
      if (bezahlt) zeige('paid');
    }
    kopf(q.has('bezahlt'));
    wachen(pay);
    pay.addEventListener('submit', function (ev) {
      ev.preventDefault(); meldung(pay, '');
      if (!pruefeAlle(pay)) return;
      if (istDemo(C.stripePaymentLink)) { kopf(true); scrollTo(0, 0); return; }
      if (fehlt(C.stripePaymentLink)) { meldung(pay, 'Die Online-Zahlung ist gerade noch nicht freigeschaltet. Schreib mir kurz an ' + MAIL + ', dann schicke ich dir den Zahlungslink.'); return; }
      var url = new URL(C.stripePaymentLink);
      if (q.get('nr')) url.searchParams.set('client_reference_id', q.get('nr').replace(/[^\w-]/g, '_'));
      if (q.get('email')) url.searchParams.set('prefilled_email', q.get('email'));
      location.href = url.toString();
    });

    var up = $('#upload-form'); wachen(up);
    $('#u-mail').value = dauer.get('bestellung-email');
    var ablage = dateifeld($('[data-drop]', up), function (t) { meldung(up, t); });
    up.addEventListener('submit', function (ev) {
      ev.preventDefault(); meldung(up, ''); meldung(up, '', true);
      if (!pruefeAlle(up)) return;
      var n = ablage.files().length, notiz = $('#u-note').value.trim();
      if (!n && !notiz) { meldung(up, 'Such noch mindestens eine Datei aus oder schreib etwas dazu.'); return; }
      var nr = dauer.get('bestellung-nr'), betreff = 'Dateien für meine Website' + (nr ? ' (' + nr + ')' : '');
      if (perMail) {
        location.href = mailto(betreff, (notiz ? notiz + '\n\n' : '') + $('#u-mail').value);
        meldung(up, 'Dein Mailprogramm müsste sich geöffnet haben. Häng die Dateien dort an und schick die Mail an ' + MAIL + '.', true); return;
      }
      var d = new FormData(up); d.set('_subject', betreff); d.set('bestellung', nr);
      ablage.files().forEach(function (f) { d.append('anhang', f, f.name); });
      arbeite(up, true);
      sende(d).then(function () {
        ablage.leeren(); $('#u-note').value = '';
        meldung(up, (n === 1 ? 'Deine Datei ist' : n ? n + ' Dateien sind' : 'Deine Nachricht ist') + ' angekommen, danke.' + (istDemo(C.formEndpoint) ? ' (Vorschau: Es wurde nichts verschickt.)' : ''), true);
      }).catch(function () { meldung(up, 'Das hat gerade nicht geklappt. Versuch es noch einmal oder schick die Dateien an ' + MAIL + '.'); })
        .then(function () { arbeite(up, false); });
    });
  })();

  /* ---------- Widerruf (§ 356a BGB) ---------- */
  var wf = $('#widerruf-form');
  if (wf) (function () {
    wachen(wf);
    $('#w-mail').value = dauer.get('bestellung-email'); $('#w-nr').value = dauer.get('bestellung-nr');
    var brief = $('[data-brief]');
    function male() {
      ['name', 'email', 'bestellung', 'bestellt_am'].forEach(function (n) {
        var w = wf.elements[n].value.trim();
        $$('[data-b="' + n + '"]', brief).forEach(function (b) { b.textContent = w || b.dataset.leer || ''; b.classList.toggle('leer', !w); });
        $$('[data-wenn="' + n + '"]', brief).forEach(function (e) { e.hidden = !w; });
      });
    }
    if (brief) { wf.addEventListener('input', male); male(); }
    wf.addEventListener('submit', function (ev) {
      ev.preventDefault(); meldung(wf, '');
      if (!pruefeAlle(wf)) return;
      var d = new FormData(wf), zeit = new Date().toLocaleString('de-DE', { dateStyle: 'long', timeStyle: 'short' }) + ' Uhr';
      var v = function (n) { return String(d.get(n) || '').trim(); };
      var satz = 'Hiermit widerrufe ich den von mir geschlossenen Vertrag über die Erstellung einer Website.';
      var betreff = 'WIDERRUF: ' + v('name') + (v('bestellung') ? ' (' + v('bestellung') + ')' : '');
      var text = [satz, '', 'Name: ' + v('name'), 'Angebots- oder Bestellnummer: ' + (v('bestellung') || 'nicht angegeben'), 'Bestellt am: ' + (v('bestellt_am') || 'nicht angegeben'), 'E-Mail für die Eingangsbestätigung: ' + v('email'), 'Abgeschickt am: ' + zeit].join('\n');
      d.set('_subject', betreff); d.set('erklaerung', satz); d.set('eingegangen', zeit); d.set('nachricht', text);
      function fertig() {
        $('[data-out=zeit]').textContent = zeit; $('[data-out=email]').textContent = v('email'); $('[data-out=inhalt]').textContent = text;
        if (perMail) {
          $('[data-dank]').textContent = 'Bitte noch abschicken';
          $('[data-gesendet]').hidden = true; $('[data-permail]').hidden = false; $('[data-out=inhalt]').hidden = true;
          selbst($('[data-state=sent]'), text);
        } else if (istDemo(C.formEndpoint)) $('[data-demo]').hidden = false;
        zeige('sent'); $('[data-state=sent]').focus({ preventScroll: true }); scrollTo(0, 0);
      }
      if (perMail) { location.href = mailto(betreff, text); setTimeout(fertig, 400); return; }
      arbeite(wf, true);
      sende(d).then(function () { arbeite(wf, false); fertig(); }).catch(function () {
        arbeite(wf, false); meldung(wf, 'Das hat gerade nicht geklappt. Schick deinen Widerruf bitte per Mail an ' + MAIL + '. Es zählt der Zeitpunkt, zu dem du ihn abschickst.');
      });
    });
  })();
})();
