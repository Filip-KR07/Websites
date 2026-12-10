/* Formulare: Angebot anfordern, Vertrag widerrufen, Angebot bezahlen */
{
  const C = window.SITE || {};
  const MAIL = C.email || '';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} }
  };
  const q = new URLSearchParams(location.search);
  const hasEndpoint = !!(C.formEndpoint && /^https:\/\//.test(C.formEndpoint));

  // Daten als lesbare Mail
  const toText = rows => rows.filter(r => r[1]).map(r => r[0] + ': ' + r[1]).join('\n');
  const mailto = (subject, body) => 'mailto:' + MAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  function send(subject, rows) {
    const body = toText(rows);
    if (hasEndpoint) {
      const fd = new FormData();
      fd.append('_subject', subject);
      rows.forEach(r => fd.append(r[0], r[1] || ''));
      return fetch(C.formEndpoint, { method: 'POST', body: fd, headers: { Accept: 'application/json' } })
        .then(r => { if (!r.ok) throw new Error(String(r.status)); return { mode: 'direct', body }; });
    }
    location.href = mailto(subject, body);
    return Promise.resolve({ mode: 'mail', body });
  }
  function copyBtn(btn, text, okEl) {
    btn.addEventListener('click', () => {
      const done = () => { if (okEl) { okEl.hidden = false; setTimeout(() => { okEl.hidden = true; }, 2600); } };
      if (navigator.clipboard) navigator.clipboard.writeText(text()).then(done).catch(() => fallbackCopy(text(), done));
      else fallbackCopy(text(), done);
    });
  }
  function fallbackCopy(t, cb) { const ta = document.createElement('textarea'); ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); cb(); } catch (e) {} ta.remove(); }
  function invalid(scope) {
    let first = null;
    $$('[required]', scope).forEach(el => {
      let bad;
      if (el.type === 'radio') bad = !$$('input[name="' + el.name + '"]', scope).some(r => r.checked);
      else if (el.type === 'checkbox') bad = !el.checked;
      else bad = !el.value.trim() || (el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(el.value.trim()));
      el.setAttribute('aria-invalid', bad ? 'true' : 'false');
      if (bad && !first) first = el;
    });
    return first;
  }
  function showErr(scope, text) { const e = $('.err', scope); if (e) { e.textContent = text || ''; e.hidden = !text; } }

  /* ================= Angebot anfordern ================= */
  const form = $('#anfrage-form');
  if (form) {
    const steps = $$('.fstep', form), bar = $$('.stepper li');
    const KEY = 'kramar-anfrage';
    let cur = 0;
    // Entwurf wiederherstellen
    const draft = store.get(KEY) || {};
    Object.keys(draft).forEach(name => {
      const v = draft[name];
      $$('[name="' + name + '"]', form).forEach(el => {
        if (el.type === 'checkbox' || el.type === 'radio') el.checked = Array.isArray(v) ? v.includes(el.value) : v === el.value;
        else el.value = v;
      });
    });
    const pre = q.get('branche');
    if (pre) $$('input[name="branche"]', form).forEach(r => { r.checked = r.value === pre; });
    const save = () => {
      const o = {};
      $$('input, textarea, select', form).forEach(el => {
        if (!el.name || el.name === 'datenschutz' || el.name === '_gotcha') return;
        if (el.type === 'checkbox') { o[el.name] = o[el.name] || []; if (el.checked) o[el.name].push(el.value); }
        else if (el.type === 'radio') { if (el.checked) o[el.name] = el.value; }
        else o[el.name] = el.value;
      });
      store.set(KEY, o);
    };
    form.addEventListener('input', save); form.addEventListener('change', save);

    const val = name => {
      const els = $$('[name="' + name + '"]', form);
      if (!els.length) return '';
      if (els[0].type === 'checkbox') return els.filter(e => e.checked).map(e => e.value).join(', ');
      if (els[0].type === 'radio') { const c = els.find(e => e.checked); return c ? c.value : ''; }
      return els[0].value.trim();
    };
    const rows = () => [
      ['Name', val('name')], ['Unternehmen', val('firma')], ['E-Mail', val('email')], ['Telefon', val('telefon')], ['Ort', val('ort')],
      ['Branche', val('branche')], ['Leistungen des Betriebs', val('angebot')], ['Gewünschte Abschnitte', val('abschnitte')],
      ['Vorhanden', val('vorhanden')], ['Bisherige Website', val('website')], ['Wünsche und Vorbilder', val('wunsch')]
    ];
    const go = (n, focus = true) => {
      steps.forEach((s, i) => { s.hidden = i !== n; });
      bar.forEach((b, i) => { b.className = i < n ? 'is-done' : (i === n ? 'is-now' : ''); if (i === n) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      steps[n].classList.remove('anim-in'); void steps[n].offsetWidth; steps[n].classList.add('anim-in');
      if (n === steps.length - 1) {
        const tb = $('[data-summary]', form); tb.innerHTML = '';
        rows().filter(r => r[1]).forEach(r => { const tr = document.createElement('tr'); const th = document.createElement('th'); th.textContent = r[0]; const td = document.createElement('td'); td.textContent = r[1]; tr.append(th, td); tb.appendChild(tr); });
      }
      cur = n;
      if (!focus) return;
      const top = form.getBoundingClientRect().top + window.scrollY - 110;
      if (window.scrollY > top) window.scrollTo({ top, behavior: 'smooth' });
      const l = $('legend', steps[n]); if (l) { l.tabIndex = -1; l.focus({ preventScroll: true }); }
    };
    $$('[data-next]', form).forEach(b => b.addEventListener('click', () => {
      showErr(steps[cur], '');
      const bad = invalid(steps[cur]);
      if (bad) { showErr(steps[cur], bad.type === 'email' ? 'Bitte prüfen Sie die E-Mail-Adresse.' : 'Bitte füllen Sie die markierten Felder aus.'); bad.focus(); return; }
      go(cur + 1);
    }));
    $$('[data-prev]', form).forEach(b => b.addEventListener('click', () => go(cur - 1)));
    $$('[data-edit]', form).forEach(b => b.addEventListener('click', () => go(Number(b.dataset.edit))));
    go(0, false);

    form.addEventListener('submit', e => {
      e.preventDefault();
      if (cur !== steps.length - 1) { $('[data-next]', steps[cur]).click(); return; }
      showErr(steps[cur], '');
      if ($('[name=_gotcha]', form).value) return;
      const bad = invalid(steps[cur]);
      if (bad) { showErr(steps[cur], 'Bitte bestätigen Sie den Hinweis zum Datenschutz.'); bad.focus(); return; }
      const btn = $('button[type=submit]', form), lbl = $('span', btn), was = lbl.textContent;
      btn.disabled = true; lbl.textContent = hasEndpoint ? 'Wird gesendet …' : 'E-Mail wird geöffnet …';
      const subject = 'Angebotsanfrage Website: ' + val('firma');
      const r = rows();
      send(subject, r).then(res => {
        store.del(KEY);
        const done = $('#anfrage-done');
        $('[data-out=name]', done).textContent = val('name').split(' ')[0] || 'vielen Dank';
        $('[data-out=email]', done).textContent = val('email');
        $('[data-mode=mail]', done).hidden = res.mode !== 'mail';
        $('[data-mode=direct]', done).hidden = res.mode !== 'direct';
        const pre = $('.mailbox', done); if (pre) pre.textContent = 'An: ' + MAIL + '\nBetreff: ' + subject + '\n\n' + res.body;
        const again = $('[data-mailto]', done); if (again) again.href = mailto(subject, res.body);
        const cp = $('[data-copy]', done); if (cp) copyBtn(cp, () => 'Betreff: ' + subject + '\n\n' + res.body, $('.ok-msg', done));
        form.hidden = true; $('.stepper').hidden = true; done.hidden = false;
        window.scrollTo({ top: 0, behavior: 'smooth' });
        const h = $('h2', done); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
        if (window.Sparks) { const b = done.getBoundingClientRect(); window.Sparks.emit(b.left + 80, 140, 40, { speed: 460, life: 1 }); }
      }).catch(() => {
        btn.disabled = false; lbl.textContent = was;
        showErr(steps[cur], 'Das hat leider nicht geklappt. Bitte versuchen Sie es noch einmal oder schreiben Sie direkt an ' + MAIL + '.');
      });
    });
  }

  /* ================= Vertrag widerrufen (§ 356a BGB) ================= */
  const wf = $('#widerruf-form');
  if (wf) {
    const a = $('[data-stage=a]', wf), b = $('[data-stage=b]', wf), done = $('#widerruf-done');
    const last = store.get('kramar-bestellung') || {};
    if (last.email) $('#w-mail').value = last.email;
    if (last.nr) $('#w-nr').value = last.nr;
    $('[data-confirm]', wf).addEventListener('click', () => {
      showErr(a, '');
      const bad = invalid(a);
      if (bad) { showErr(a, bad.type === 'email' ? 'Bitte prüfen Sie die E-Mail-Adresse.' : 'Bitte geben Sie Ihren Namen und Ihre E-Mail-Adresse an.'); bad.focus(); return; }
      $('[data-out=wname]', b).textContent = $('#w-name').value.trim();
      $('[data-out=wmail]', b).textContent = $('#w-mail').value.trim();
      const nr = $('#w-nr').value.trim(); $('[data-out=wnr]', b).textContent = nr || 'nicht angegeben';
      a.hidden = true; b.hidden = false; b.classList.add('anim-in');
      const h = $('h2', b); if (h) { h.tabIndex = -1; h.focus(); }
    });
    $('[data-back]', wf).addEventListener('click', () => { b.hidden = true; a.hidden = false; $('#w-name').focus(); });
    wf.addEventListener('submit', e => {
      e.preventDefault();
      if (b.hidden) { $('[data-confirm]', wf).click(); return; }
      if ($('[name=_gotcha]', wf).value) return;
      const zeit = new Date().toLocaleString('de-DE', { dateStyle: 'long', timeStyle: 'short' }) + ' Uhr';
      const name = $('#w-name').value.trim(), mail = $('#w-mail').value.trim(), nr = $('#w-nr').value.trim(), dat = $('#w-datum').value.trim();
      const rows = [['Erklärung', 'Hiermit widerrufe ich den von mir geschlossenen Vertrag über die Erstellung einer Website.'], ['Name', name], ['E-Mail', mail], ['Angebots- oder Bestellnummer', nr], ['Bestellt am', dat], ['Abgesendet am', zeit]];
      const btn = $('button[type=submit]', wf), lbl = $('span', btn), was = lbl.textContent; btn.disabled = true; lbl.textContent = hasEndpoint ? 'Wird gesendet …' : 'E-Mail wird geöffnet …';
      send('WIDERRUF: ' + name + (nr ? ' (' + nr + ')' : ''), rows).then(res => {
        $('[data-out=zeit]', done).textContent = zeit;
        $('[data-out=email]', done).textContent = mail;
        $('[data-mode=mail]', done).hidden = res.mode !== 'mail';
        $('[data-mode=direct]', done).hidden = res.mode !== 'direct';
        const again = $('[data-mailto]', done); if (again) again.href = mailto('WIDERRUF: ' + name, res.body);
        wf.hidden = true; done.hidden = false; const h = $('h2', done); if (h) { h.tabIndex = -1; h.focus(); }
      }).catch(() => {
        btn.disabled = false; lbl.textContent = was;
        showErr(b, 'Das hat leider nicht geklappt. Bitte senden Sie Ihren Widerruf per E-Mail an ' + MAIL + '.');
      });
    });
  }

  /* ================= Angebot annehmen und bezahlen ================= */
  const pay = $('#pay-form');
  if (pay) {
    $$('[data-q]').forEach(el => { const v = q.get(el.dataset.q); if (v) el.textContent = v; });
    if (q.get('nr') || q.get('email')) store.set('kramar-bestellung', { nr: q.get('nr') || '', email: q.get('email') || '' });
    const paid = !!q.get('bezahlt');
    $('#pay-offer').hidden = paid; $('#pay-done').hidden = !paid;
    pay.addEventListener('submit', e => {
      e.preventDefault();
      showErr(pay, '');
      const bad = invalid(pay);
      if (bad) { showErr(pay, 'Bitte bestätigen Sie beide Punkte.'); bad.focus(); return; }
      if (!C.stripePaymentLink) { showErr(pay, 'Die Online-Zahlung ist gerade nicht verfügbar. Bitte schreiben Sie an ' + MAIL + '.'); return; }
      const url = new URL(C.stripePaymentLink);
      if (q.get('nr')) url.searchParams.set('client_reference_id', q.get('nr').replace(/[^\w-]/g, '_'));
      if (q.get('email')) url.searchParams.set('prefilled_email', q.get('email'));
      location.href = url.toString();
    });
  }
}
