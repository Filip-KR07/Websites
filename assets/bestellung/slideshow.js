/* Slideshow der Beispielprojekte auf bestellen.html
   Wechselt automatisch, sobald der Fortschrittsbalken voll ist.
   Pausiert bei Maus darüber, Fokus, außerhalb des Bildschirms und per Knopf. */
(function () {
  var show = document.querySelector('[data-show]');
  if (!show) return;
  var slides = [].slice.call(show.querySelectorAll('.slide'));
  var tabs = [].slice.call(show.querySelectorAll('[data-go]'));
  var pauseBtn = show.querySelector('[data-pause]');
  var deck = show.querySelector('.show__deck');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cur = 0, stopped = false, hover = false, focus = false, away = true;

  function sync() {
    show.classList.toggle('is-paused', stopped || hover || focus || away || document.hidden);
    show.classList.toggle('is-stopped', stopped);
    if (pauseBtn) pauseBtn.setAttribute('aria-label', stopped ? 'Slideshow abspielen' : 'Slideshow anhalten');
  }

  function go(i) {
    i = (i + slides.length) % slides.length;
    if (i === cur) return;
    slides.forEach(function (s) { s.classList.remove('is-prev'); });
    var old = slides[cur];
    old.classList.remove('is-on');
    if (!reduce) old.classList.add('is-prev');
    slides[i].classList.add('is-on');
    tabs.forEach(function (t, n) {
      if (n === i) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current');
    });
    cur = i;
  }

  // Alte Folie wegnehmen, sobald die neue ganz aufgeblendet ist
  deck.addEventListener('animationend', function (e) {
    if (e.animationName === 'show-iris' && e.target.classList.contains('is-on')) {
      slides.forEach(function (s) { s.classList.remove('is-prev'); });
    }
  });
  // Fortschrittsbalken voll: nächstes Projekt
  show.addEventListener('animationend', function (e) {
    if (e.animationName === 'show-fill') go(cur + 1);
  });

  tabs.forEach(function (t) {
    t.addEventListener('click', function () { go(+t.getAttribute('data-go')); });
  });
  show.querySelector('[data-prev]').addEventListener('click', function () { go(cur - 1); });
  show.querySelector('[data-next]').addEventListener('click', function () { go(cur + 1); });
  if (pauseBtn) pauseBtn.addEventListener('click', function () { stopped = !stopped; sync(); });

  show.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { go(cur - 1); e.preventDefault(); }
    if (e.key === 'ArrowRight') { go(cur + 1); e.preventDefault(); }
  });

  // Maus darüber: anhalten und Geräte leicht zur Maus neigen
  deck.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { hover = true; sync(); } });
  deck.addEventListener('pointerleave', function () {
    hover = false; sync();
    show.style.removeProperty('--rx'); show.style.removeProperty('--ry');
  });
  if (!reduce) deck.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    var r = deck.getBoundingClientRect();
    var x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    show.style.setProperty('--ry', (x * 9).toFixed(2) + 'deg');
    show.style.setProperty('--rx', (-y * 6).toFixed(2) + 'deg');
  });

  show.addEventListener('focusin', function (e) { if (deck.contains(e.target)) { focus = true; sync(); } });
  show.addEventListener('focusout', function () { focus = false; sync(); });

  // Wischen auf dem Handy
  var sx = null;
  deck.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
  deck.addEventListener('touchend', function (e) {
    if (sx === null) return;
    var dx = e.changedTouches[0].clientX - sx; sx = null;
    if (Math.abs(dx) > 50) go(cur + (dx < 0 ? 1 : -1));
  });

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (en) { away = !en[0].isIntersecting; sync(); }, { threshold: .3 });
    io.observe(deck);
  } else { away = false; }
  document.addEventListener('visibilitychange', sync);
  sync();
})();
