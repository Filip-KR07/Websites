/* Rechtsseiten: Inhaltsverzeichnis am Computer immer offen, aktueller Abschnitt ist markiert */
(function () {
  'use strict';
  var box = document.querySelector('.blatt__inhalt'); if (!box) return;
  var breit = matchMedia('(min-width: 1020px)');
  var links = Array.prototype.slice.call(box.querySelectorAll('a'));
  var ziele = links.map(function (a) { return document.getElementById(a.hash.slice(1)); });
  function stelle() { box.open = breit.matches; }
  stelle(); breit.addEventListener('change', stelle);
  box.addEventListener('click', function (e) { if (e.target.closest('a') && !breit.matches) box.open = false; });

  var wartet = false;
  function markiere() {
    wartet = false; if (!breit.matches) return;
    var i = 0;
    ziele.forEach(function (z, k) { if (z.getBoundingClientRect().top < 170) i = k; });
    if (scrollY > 40 && innerHeight + scrollY >= document.documentElement.scrollHeight - 4) i = links.length - 1;
    links.forEach(function (a, k) { if (k === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  }
  addEventListener('scroll', function () { if (!wartet) { wartet = true; requestAnimationFrame(markiere); } }, { passive: true });
  addEventListener('resize', markiere);
  markiere();
})();
