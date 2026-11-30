/* Bestellablauf: Formular absenden (bestellen.html) und Weiterleitung zu Stripe (bezahlen.html) */
(function () {
  var C = window.BESTELLUNG || {};
  var isDemo = function (v) { return !v || /PLATZHALTER/.test(v); };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var q = new URLSearchParams(location.search);

  $$('[data-year]').forEach(function (e) { e.textContent = new Date().getFullYear(); });
  $$('[data-cfg]').forEach(function (e) { var k = e.getAttribute('data-cfg'); if (C[k]) e.textContent = C[k]; });

  function showError(form, msg) { var e = $('.form__error', form); e.textContent = msg; e.hidden = false; }
  function firstInvalid(form) {
    var bad = $$('[required]', form).filter(function (i) { return !i.checkValidity(); })[0];
    if (bad) { bad.focus(); showError(form, bad.type === 'checkbox' ? 'Bitte bestätige noch das Häkchen.' : 'Bitte fülle die markierten Felder aus.'); }
    return bad;
  }

  // ---- bestellen.html ----
  var form = $('#order-form');
  if (form) form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    $('.form__error', form).hidden = true;
    if (firstInvalid(form)) return;
    var data = new FormData(form);
    data.set('ziel', data.getAll('ziel').join(', '));
    data.set('inhalt', data.getAll('inhalt').join(', '));
    data.set('_subject', 'Website-Bestellung: ' + (data.get('firma') || ''));
    var btn = $('button[type=submit]', form); btn.disabled = true;

    var done = function () {
      $('[data-out=name]').textContent = (data.get('name') || 'du').split(' ')[0];
      $('[data-out=email]').textContent = data.get('email');
      form.hidden = true;
      $('.steps li:nth-child(1)').className = 'is-done';
      $('.steps li:nth-child(2)').className = 'is-now';
      var d = $('#order-done'); d.hidden = false;
      if (isDemo(C.formEndpoint)) $('[data-demo]').hidden = false;
      d.focus(); d.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    if (isDemo(C.formEndpoint)) { setTimeout(done, 500); return; }
    fetch(C.formEndpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw new Error(r.status); done(); })
      .catch(function () { btn.disabled = false; showError(form, 'Das hat nicht geklappt. Bitte versuch es nochmal oder schreib an filipkramar77@gmail.com.'); });
  });

  // ---- bezahlen.html ----
  var pay = $('#pay-form');
  if (pay) {
    if (q.get('bezahlt')) { $('[data-state=offer]').hidden = true; $('[data-state=paid]').hidden = false; }
    $$('[data-q]').forEach(function (e) { var v = q.get(e.getAttribute('data-q')); if (v) e.textContent = v; });
    pay.addEventListener('submit', function (ev) {
      ev.preventDefault();
      $('.form__error', pay).hidden = true;
      if (firstInvalid(pay)) return;
      if (isDemo(C.stripePaymentLink)) { location.search = '?bezahlt=1'; return; }
      var url = new URL(C.stripePaymentLink);
      if (q.get('nr')) url.searchParams.set('client_reference_id', q.get('nr').replace(/[^\w-]/g, '_'));
      if (q.get('email')) url.searchParams.set('prefilled_email', q.get('email'));
      location.href = url.toString();
    });
  }
})();
