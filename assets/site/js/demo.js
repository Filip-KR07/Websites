/* Auf den Beispiel-Websites: Knöpfe wie "Anrufen" oder "Termin anfragen" lösen nichts aus, sondern sagen, was in echt passieren würde. */
(function () {
  'use strict';
  var box, uhr;
  window.demoHinweis = function (text) {
    if (!box) { box = document.createElement('div'); box.className = 'demo-hinweis weg'; box.setAttribute('role', 'status'); document.body.appendChild(box); void box.offsetWidth; }
    box.textContent = text + ' '; var a = document.createElement('a'); a.href = '../../index.html#anfrage'; a.textContent = 'So eine Seite anfragen'; box.appendChild(a);
    requestAnimationFrame(function () { box.classList.remove('weg'); }); clearTimeout(uhr); uhr = setTimeout(function () { box.classList.add('weg'); }, 7000);
  };
  document.addEventListener('click', function (e) { var t = e.target.closest('[data-demo]'); if (!t) return; e.preventDefault(); window.demoHinweis(t.dataset.demo); });
  document.addEventListener('submit', function (e) { var f = e.target.closest('form[data-demo-form]'); if (!f) return; e.preventDefault(); window.demoHinweis(f.dataset.demoForm); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box) box.classList.add('weg'); });
})();
