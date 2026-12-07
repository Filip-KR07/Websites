/* Bestellablauf: Anfrage mit Dateien (bestellen.html), Angebot + Stripe und Nachreichen (bezahlen.html) */
(function () {
  var C = window.BESTELLUNG || {};
  var MAX_FILE = 10 * 1024 * 1024, MAX_TOTAL = 25 * 1024 * 1024;
  var missing = function (v) { return !v || /PLATZHALTER/.test(v); };
  // Vorschau ohne Zugänge nur lokal oder mit ?demo. Auf der echten Seite geht sonst niemand verloren:
  // Anfragen laufen dann per Mail, die Zahlung meldet sich als noch nicht freigeschaltet.
  var demoOk = /^(localhost|127\.0\.0\.1|)$/.test(location.hostname) || /[?&]demo/.test(location.search);
  var isDemo = function (v) { return missing(v) && demoOk; };
  var MAIL = 'filipkramar77@gmail.com';
  function mailFallback(data) {
    var lines = [];
    data.forEach(function (v, k) { if (typeof v === 'string' && v && k.charAt(0) !== '_') lines.push(k + ': ' + v); });
    location.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(data.get('_subject') || 'Website') + '&body=' + encodeURIComponent(lines.join('\n') + '\n\n(Dateien bitte an diese Mail anhängen.)');
  }
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var q = new URLSearchParams(location.search);
  var store = {
    get: function (k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  // Steuerhinweis: Kleinunternehmer (§ 19 UStG) oder Preis inklusive 19 % Umsatzsteuer
  if (!C.steuerhinweis) {
    var brutto = parseFloat(String(C.preis || '499').replace(/[^\d,]/g, '').replace(',', '.'));
    var ust = (brutto - brutto / 1.19).toFixed(2).replace('.', ',');
    C.steuerhinweis = C.kleinunternehmer === false
      ? 'Festpreis inklusive 19 % Umsatzsteuer (' + ust + ' €).'
      : 'Festpreis. Gemäß § 19 UStG wird keine Umsatzsteuer berechnet.';
  }
  $$('[data-cfg]').forEach(function (e) { var k = e.getAttribute('data-cfg'); if (C[k]) e.textContent = C[k]; });

  function setStep(n) {
    $$('[data-steps] li').forEach(function (li, i) {
      li.className = i + 1 < n ? 'done' : (i + 1 === n ? 'now' : '');
      var d = $('.steps__dot', li); if (d) d.textContent = i + 1 < n ? '✓' : String(i + 1);
      if (i + 1 === n) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
  }
  function show(name) {
    $$('[data-state]').forEach(function (s) { s.hidden = s.getAttribute('data-state') !== name; });
    window.scrollTo(0, 0);
  }

  function size(b) { return b < 1048576 ? Math.max(1, Math.round(b / 1024)) + ' KB' : (b / 1048576).toFixed(1).replace('.', ',') + ' MB'; }
  function ext(n) { var m = /\.([a-z0-9]{1,4})$/i.exec(n); return m ? m[1] : 'Datei'; }

  // Datei-Feld: eigene Liste, damit man einzelne Dateien wieder entfernen kann
  function initDrop(root, onError) {
    var input = $('input[type=file]', root), list = $('[data-files]', root), files = [];
    function total() { return files.reduce(function (a, f) { return a + f.size; }, 0); }
    function render() {
      list.innerHTML = '';
      files.forEach(function (f, i) {
        var li = document.createElement('li');
        var thumb;
        if (/^image\//.test(f.type)) { thumb = document.createElement('img'); thumb.src = URL.createObjectURL(f); thumb.alt = ''; }
        else { thumb = document.createElement('span'); thumb.textContent = ext(f.name); }
        thumb.className = 'files__thumb';
        var name = document.createElement('span'); name.className = 'files__name'; name.textContent = f.name;
        var s = document.createElement('small'); s.textContent = size(f.size); name.appendChild(s);
        var rm = document.createElement('button'); rm.type = 'button'; rm.textContent = '×'; rm.setAttribute('aria-label', f.name + ' entfernen');
        rm.addEventListener('click', function () { files.splice(i, 1); render(); });
        li.appendChild(thumb); li.appendChild(name); li.appendChild(rm); list.appendChild(li);
      });
    }
    function add(fl) {
      Array.prototype.forEach.call(fl, function (f) {
        if (f.size > MAX_FILE) return onError(f.name + ' ist größer als 10 MB.');
        if (total() + f.size > MAX_TOTAL) return onError('Zusammen höchstens 25 MB pro Sendung.');
        files.push(f);
      });
      render();
    }
    input.addEventListener('change', function () { add(input.files); input.value = ''; });
    ['dragenter', 'dragover'].forEach(function (t) { root.addEventListener(t, function (e) { e.preventDefault(); root.classList.add('is-over'); }); });
    ['dragleave', 'drop'].forEach(function (t) { root.addEventListener(t, function (e) { e.preventDefault(); root.classList.remove('is-over'); }); });
    root.addEventListener('drop', function (e) { if (e.dataTransfer) add(e.dataTransfer.files); });
    return { files: function () { return files; }, clear: function () { files = []; render(); } };
  }

  function msg(form, sel, text) { var e = $(sel, form); e.textContent = text; e.hidden = !text; }
  function firstInvalid(form) {
    var bad = $$('[required]', form).filter(function (i) { return !i.checkValidity(); })[0];
    if (bad) { bad.focus(); msg(form, '.error', bad.type === 'checkbox' ? 'Bitte setz noch das Häkchen.' : 'Bitte fülle die Pflichtfelder aus.'); }
    return bad;
  }
  function showNote() {
    var n = $('[data-demo]'); if (!n) return;
    if (isDemo(C.formEndpoint)) n.hidden = false;
    else if (missing(C.formEndpoint)) { n.textContent = 'Dein Mail-Programm hat sich mit allen Angaben geöffnet. Bitte schick die Mail dort noch ab und häng deine Dateien an.'; n.hidden = false; }
  }
  function send(data) {
    if (isDemo(C.formEndpoint)) return new Promise(function (r) { setTimeout(r, 600); });
    if (missing(C.formEndpoint)) { mailFallback(data); return Promise.resolve(); }
    return fetch(C.formEndpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw new Error(r.status); });
  }

  // Ablauf-Video: bei "weniger Bewegung" nicht von selbst abspielen, sondern mit Steuerung anbieten
  var clip = $('.clip video');
  if (clip && window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) {
    clip.removeAttribute('autoplay'); clip.pause(); clip.controls = true;
  }

  // ---- bestellen.html ----
  var form = $('#order-form');
  if (form) {
    setStep(1);
    var drop = initDrop($('[data-drop]', form), function (t) { msg(form, '.error', t); });
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      msg(form, '.error', '');
      if (firstInvalid(form)) return;
      var data = new FormData(form);
      data.set('inhalt', data.getAll('inhalt').join(', '));
      data.set('_subject', 'Website-Anfrage: ' + data.get('firma'));
      drop.files().forEach(function (f) { data.append('anhang', f, f.name); });
      var btn = $('button[type=submit]', form), lbl = $('span', btn), was = lbl.textContent; btn.disabled = true; lbl.textContent = 'Wird gesendet …';
      send(data).then(function () {
        store.set('bestellung-email', data.get('email'));
        $('[data-out=name]').textContent = String(data.get('name')).split(' ')[0];
        $('[data-out=email]').textContent = data.get('email');
        showNote();
        setStep(2); show('sent'); $('[data-state=sent]').focus();
      }).catch(function () {
        btn.disabled = false; lbl.textContent = was;
        msg(form, '.error', 'Das hat nicht geklappt. Versuch es bitte nochmal oder schreib an filipkramar77@gmail.com.');
      });
    });
  }

  // ---- bezahlen.html ----
  var pay = $('#pay-form');
  if (pay) {
    $$('[data-q]').forEach(function (e) { var v = q.get(e.getAttribute('data-q')); if (v) e.textContent = v; });
    if (q.get('nr')) store.set('bestellung-nr', q.get('nr'));
    if (q.get('email')) store.set('bestellung-email', q.get('email'));
    var paid = !!q.get('bezahlt');
    $$('[data-head]').forEach(function (e) { e.hidden = e.getAttribute('data-head') !== (paid ? 'paid' : 'offer'); });
    if (paid) { setStep(4); show('paid'); } else setStep(3);

    pay.addEventListener('submit', function (ev) {
      ev.preventDefault();
      msg(pay, '.error', '');
      if (firstInvalid(pay)) return;
      if (isDemo(C.stripePaymentLink)) { location.search = '?bezahlt=1&demo=1'; return; }
      if (missing(C.stripePaymentLink)) { msg(pay, '.error', 'Die Online-Zahlung ist gerade noch nicht freigeschaltet. Schreib mir kurz an ' + MAIL + ', dann schicke ich dir den Zahlungslink.'); return; }
      var url = new URL(C.stripePaymentLink);
      if (q.get('nr')) url.searchParams.set('client_reference_id', q.get('nr').replace(/[^\w-]/g, '_'));
      if (q.get('email')) url.searchParams.set('prefilled_email', q.get('email'));
      location.href = url.toString();
    });

    var up = $('#upload-form');
    $('#u-mail').value = store.get('bestellung-email');
    var udrop = initDrop($('[data-drop]', up), function (t) { msg(up, '.error', t); });
    up.addEventListener('submit', function (ev) {
      ev.preventDefault();
      msg(up, '.error', ''); msg(up, '.okmsg', '');
      if (firstInvalid(up)) return;
      if (!udrop.files().length) { msg(up, '.error', 'Bitte wähl mindestens eine Datei aus.'); return; }
      var data = new FormData(up);
      data.set('_subject', 'Nachgereichte Dateien' + (store.get('bestellung-nr') ? ' zu ' + store.get('bestellung-nr') : ''));
      data.set('bestellung', store.get('bestellung-nr'));
      udrop.files().forEach(function (f) { data.append('anhang', f, f.name); });
      var btn = $('button[type=submit]', up), n = udrop.files().length, lbl = $('span', btn); btn.disabled = true; lbl.textContent = 'Wird gesendet …';
      send(data).then(function () {
        udrop.clear(); $('#u-note').value = '';
        msg(up, '.okmsg', missing(C.formEndpoint) && !demoOk
          ? 'Dein Mail-Programm hat sich geöffnet. Bitte häng die Dateien dort an und schick die Mail ab.'
          : (n === 1 ? '1 Datei' : n + ' Dateien') + ' angekommen. Danke!' + (isDemo(C.formEndpoint) ? ' (Vorschau: nichts verschickt)' : ''));
      }).catch(function () {
        msg(up, '.error', 'Das hat nicht geklappt. Versuch es bitte nochmal oder schick die Dateien an filipkramar77@gmail.com.');
      }).then(function () { btn.disabled = false; lbl.textContent = 'Dateien senden'; });
    });
  }

  // ---- widerrufen.html (Widerrufsfunktion nach § 356a BGB) ----
  var wf = $('#widerruf-form');
  if (wf) {
    $('#w-mail').value = store.get('bestellung-email');
    $('#w-nr').value = store.get('bestellung-nr');
    wf.addEventListener('submit', function (ev) {
      ev.preventDefault();
      msg(wf, '.error', '');
      if (firstInvalid(wf)) return;
      var data = new FormData(wf), zeit = new Date().toLocaleString('de-DE', { dateStyle: 'long', timeStyle: 'short' }) + ' Uhr';
      data.set('_subject', 'WIDERRUF: ' + data.get('name') + (data.get('bestellung') ? ' (' + data.get('bestellung') + ')' : ''));
      data.set('erklaerung', 'Hiermit widerrufe ich den von mir geschlossenen Vertrag über die Erstellung einer Website.');
      data.set('eingegangen', zeit);
      var btn = $('button[type=submit]', wf), lbl = $('span', btn), was = lbl.textContent; btn.disabled = true; lbl.textContent = 'Wird gesendet …';
      send(data).then(function () {
        $('[data-out=zeit]').textContent = zeit;
        $('[data-out=email]').textContent = data.get('email');
        showNote();
        show('sent'); $('[data-state=sent]').focus();
      }).catch(function () {
        btn.disabled = false; lbl.textContent = was;
        msg(wf, '.error', 'Das hat nicht geklappt. Bitte schick deinen Widerruf per Mail an filipkramar77@gmail.com.');
      });
    });
  }
})();
