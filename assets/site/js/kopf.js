/* Auf jeder Seite: Menü auf dem Handy, sanftes Rollen zu Sprungzielen, dunkle Kopfleiste über schwarzen Flächen, Inhaltsverzeichnis */
(function () {
  'use strict';
  var menue = document.getElementById('menue'), auf = document.querySelector('[data-menue]');
  if (menue && auf && menue.showModal) {
    auf.addEventListener('click', function () { menue.showModal(); });
    menue.addEventListener('click', function (e) { if (e.target.closest('a, button')) menue.close(); });
    matchMedia('(min-width: 680px)').addEventListener('change', function (e) { if (e.matches) menue.close(); });
  } else if (auf) auf.hidden = true;

  /* Erst nach dem Laden, sonst rollt die Seite bei Links wie index.html#preis einmal komplett durch */
  addEventListener('load', function () { setTimeout(function () { document.documentElement.classList.add('bereit'); }, 300); });

  var leiste = document.querySelector('.leiste'), dunkel = document.querySelector('[data-dunkel]'), wartet = false;
  if (leiste && dunkel) {
    var pruefe = function () { wartet = false; var r = dunkel.getBoundingClientRect(); leiste.classList.toggle('leiste--dunkel', r.top <= 28 && r.bottom > 28); };
    var plane = function () { if (!wartet) { wartet = true; requestAnimationFrame(pruefe); } };
    addEventListener('scroll', plane, { passive: true }); addEventListener('resize', plane); pruefe();
  }

  /* Rechtstexte: Am Computer steht das Inhaltsverzeichnis immer offen da */
  var inhalt = document.querySelector('.inhalt');
  if (inhalt) {
    var breit = matchMedia('(min-width: 900px)'), stelle = function () { inhalt.open = breit.matches; inhalt.querySelector('summary').tabIndex = breit.matches ? -1 : 0; };
    stelle(); breit.addEventListener('change', stelle);
    inhalt.addEventListener('click', function (e) { if (e.target.closest('a') && !breit.matches) inhalt.open = false; });
  }
})();
