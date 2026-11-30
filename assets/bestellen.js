/* ==========================================================================
   Bestellen + Bezahlen — Einstellungen und Logik
   Alles, was du anpassen musst, steht im Block EINSTELLUNGEN.
   ========================================================================== */
var BESTELLUNG = {
  /* ---------- EINSTELLUNGEN ---------- */
  // An diese Adresse gehen die Anfragen. Versand über formsubmit.co (kostenlos, ohne Konto).
  // Beim allerersten Absenden schickt FormSubmit dir eine Bestätigungs-Mail: einmal auf
  // "Activate" klicken, danach kommen alle Anfragen direkt an.
  email: 'filipkramar77@gmail.com',
  preis: '500 €',

  // Zahlungswege auf bezahlen.html. Leer lassen = Option wird nicht angezeigt.
  // Stripe: dashboard.stripe.com → Zahlungslinks → neuer Link über 500 € → Adresse hier einfügen.
  stripeLink: '',
  // PayPal: paypal.me-Name, z. B. 'filipkramar' (ohne https://paypal.me/)
  paypalMe: '',
  // Überweisung
  kontoinhaber: '',
  iban: '',
  bic: ''
  /* ---------- ENDE EINSTELLUNGEN ---------- */
};

(function () {
  'use strict';

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  document.querySelectorAll('[data-year]').forEach(function (e) { e.textContent = new Date().getFullYear(); });

  /* ---------- Auftragsnummer ---------- */
  function auftragsnummer() {
    var d = new Date();
    var p = function (n) { return String(n).padStart(2, '0'); };
    var zeichen = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var r = '';
    var zufall = new Uint32Array(4);
    (window.crypto || window.msCrypto).getRandomValues(zufall);
    for (var i = 0; i < 4; i++) r += zeichen[zufall[i] % zeichen.length];
    return 'FK-' + String(d.getFullYear()).slice(2) + p(d.getMonth() + 1) + p(d.getDate()) + '-' + r;
  }

  /* =======================================================================
     BESTELLEN
     ======================================================================= */
  var form = $('[data-order-form]');
  if (form) {
    var status = $('[data-order-status]', form);
    var submit = $('[data-order-submit]', form);
    var done = $('[data-order-done]');

    // Fortschrittsanzeige: wie viele Pflichtfelder sind ausgefüllt
    var bar = $('[data-order-progress]');
    function fortschritt() {
      if (!bar) return;
      var pflicht = $all('[required]', form);
      var ok = pflicht.filter(function (el) {
        return el.type === 'checkbox' ? el.checked : el.validity.valid && el.value.trim() !== '';
      }).length;
      bar.style.setProperty('--p', (ok / pflicht.length).toFixed(3));
    }
    form.addEventListener('input', fortschritt);
    form.addEventListener('change', fortschritt);
    fortschritt();

    function feldwert(name) {
      var els = $all('[name="' + name + '"]', form);
      if (!els.length) return '';
      if (els[0].type === 'checkbox' || els[0].type === 'radio') {
        return els.filter(function (e) { return e.checked; }).map(function (e) { return e.value; }).join(', ');
      }
      return els[0].value.trim();
    }

    var FELDER = [
      ['firma', 'Unternehmen'], ['branche', 'Branche'], ['ort', 'Ort'], ['website_alt', 'Bisherige Website'],
      ['ziel', 'Ziel der Website'], ['inhalte', 'Inhalte'], ['stil', 'Stil'], ['farben', 'Farben / Wünsche'],
      ['vorbilder', 'Vorbilder'], ['logo', 'Logo vorhanden'], ['fotos', 'Fotos vorhanden'],
      ['texte', 'Texte'], ['domain', 'Domain'], ['name', 'Ansprechpartner'], ['email', 'E-Mail'],
      ['telefon', 'Telefon'], ['nachricht', 'Sonstiges']
    ];

    function zusammenfassung(nr) {
      var zeilen = ['Auftragsnummer: ' + nr, 'Preis: ' + BESTELLUNG.preis + ' (Zahlung nach Abnahme)', ''];
      FELDER.forEach(function (f) {
        var v = feldwert(f[0]);
        if (v) zeilen.push(f[1] + ': ' + v);
      });
      return zeilen.join('\n');
    }

    function zeigeFertig(nr, perMail) {
      form.hidden = true;
      $('[data-order-nr]', done).textContent = nr;
      $('[data-order-mailhint]', done).hidden = !perMail;
      done.hidden = false;
      var h = $('h2', done);
      h.setAttribute('tabindex', '-1');
      h.focus();
      done.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      status.textContent = '';
      status.classList.remove('is-error');

      if (!form.checkValidity()) {
        var erstes = $(':invalid', form);
        form.reportValidity();
        if (erstes) erstes.focus();
        status.textContent = 'Bitte fülle die markierten Pflichtfelder aus.';
        status.classList.add('is-error');
        return;
      }
      // Bot-Falle
      if ($('[name="_honey"]', form).value) return;

      var nr = auftragsnummer();
      var daten = {
        _subject: 'Neue Website-Bestellung ' + nr + ' – ' + feldwert('firma'),
        _template: 'table',
        _captcha: 'false',
        _replyto: feldwert('email'),
        _autoresponse: 'Danke für deine Bestellung! Deine Auftragsnummer: ' + nr + '. ' +
          'Ich melde mich in Kürze per E-Mail mit den nächsten Schritten. ' +
          'Bezahlt wird erst am Ende, wenn deine Website fertig ist und du sie abgenommen hast. – Filip Kramar',
        Auftragsnummer: nr,
        Preis: BESTELLUNG.preis + ' (Zahlung nach Abnahme)'
      };
      FELDER.forEach(function (f) { daten[f[1]] = feldwert(f[0]) || '–'; });
      daten.email = feldwert('email');

      submit.disabled = true;
      submit.classList.add('is-busy');
      status.textContent = 'Wird gesendet …';

      fetch('https://formsubmit.co/ajax/' + encodeURIComponent(BESTELLUNG.email), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(daten)
      })
        .then(function (res) { return res.json().then(function (j) { return { ok: res.ok, j: j }; }); })
        .then(function (r) {
          if (!r.ok || String(r.j.success) !== 'true') throw new Error(r.j.message || 'Versand fehlgeschlagen');
          zeigeFertig(nr, false);
        })
        .catch(function () {
          // Rückfall: E-Mail-Programm mit fertig ausgefüllter Nachricht öffnen
          var betreff = 'Website-Bestellung ' + nr + ' – ' + feldwert('firma');
          window.location.href = 'mailto:' + BESTELLUNG.email + '?subject=' + encodeURIComponent(betreff) +
            '&body=' + encodeURIComponent(zusammenfassung(nr));
          zeigeFertig(nr, true);
        })
        .then(function () {
          submit.disabled = false;
          submit.classList.remove('is-busy');
        });
    });
  }

  /* =======================================================================
     BEZAHLEN
     ======================================================================= */
  var pay = $('[data-pay]');
  if (pay) {
    var params = new URLSearchParams(window.location.search);
    var sauber = function (s) { return (s || '').toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 40); };
    var feldNr = $('[data-pay-nr]');
    var stripe = $('[data-pay-stripe]');
    var standardTexte = $all('[data-pay-nr-text]').map(function (e) { return e.textContent; });

    function setzeNr(nr) {
      $all('[data-pay-nr-text]').forEach(function (e, i) { e.textContent = nr || standardTexte[i]; });
      if (BESTELLUNG.stripeLink) {
        $('a', stripe).href = BESTELLUNG.stripeLink + (nr ? (BESTELLUNG.stripeLink.indexOf('?') > -1 ? '&' : '?') +
          'client_reference_id=' + encodeURIComponent(nr) : '');
      }
    }
    var start = sauber(params.get('nr'));
    if (feldNr) {
      feldNr.value = start;
      feldNr.addEventListener('input', function () { setzeNr(sauber(feldNr.value)); });
    }
    $all('[data-pay-preis]').forEach(function (e) { e.textContent = BESTELLUNG.preis; });

    var anzahl = 0;
    if (BESTELLUNG.stripeLink) { stripe.hidden = false; anzahl++; }
    setzeNr(start);
    var paypal = $('[data-pay-paypal]');
    if (BESTELLUNG.paypalMe) {
      $('a', paypal).href = 'https://paypal.me/' + encodeURIComponent(BESTELLUNG.paypalMe) + '/' + parseInt(BESTELLUNG.preis, 10) + 'EUR';
      paypal.hidden = false; anzahl++;
    }
    var bank = $('[data-pay-bank]');
    if (BESTELLUNG.iban) {
      $('[data-bank-inhaber]').textContent = BESTELLUNG.kontoinhaber;
      $('[data-bank-iban]').textContent = BESTELLUNG.iban;
      $('[data-bank-bic]').textContent = BESTELLUNG.bic || '–';
      bank.hidden = false; anzahl++;
    }
    if (!anzahl) $('[data-pay-empty]').hidden = false;

    $all('[data-copy]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var ziel = $(btn.getAttribute('data-copy'));
        var text = ziel ? ziel.textContent.replace(/\s/g, '') : '';
        if (!text || !navigator.clipboard) return;
        navigator.clipboard.writeText(text).then(function () {
          var alt = btn.textContent;
          btn.textContent = 'Kopiert ✓';
          setTimeout(function () { btn.textContent = alt; }, 1600);
        });
      });
    });
  }
})();
