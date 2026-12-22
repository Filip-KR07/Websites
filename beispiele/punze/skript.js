/* Punze: Auswahl, Preis und Entstehung steuern den 3D-Ring aus ring.min.js */
import { starte } from './ring.min.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches, breit = matchMedia('(min-width: 900px)');
const lein = $('[data-ring]'), wahl = $('[data-wahl]'), w = { metall: 'gelbgold', flaeche: 'poliert', stein: 'brillant', breite: 3, gravur: '' };
let ring = null, zeit = 0;

/* ---------- Preis ---------- */
const GRUND = { gelbgold: 640, rosegold: 640, weissgold: 720, silber: 160 }, JE_MM = { gelbgold: 175, rosegold: 175, weissgold: 190, silber: 22 }, STEINE = { brillant: 975, saphir: 620, smaragd: 840, '': 0 }, FLAECHE = { poliert: 0, matt: 30, gehaemmert: 90 };
let altPreis = 0;
function preis() {
  const p = GRUND[w.metall] + JE_MM[w.metall] * w.breite + STEINE[w.stein] + FLAECHE[w.flaeche] + (w.gravur.trim() ? 45 : 0), neu = Math.round(p / 10) * 10, von = altPreis || neu, t0 = performance.now(), e = $('[data-preis]'); altPreis = neu;
  const f = t => { const q = ruhig ? 1 : Math.min(1, (t - t0) / 380); e.textContent = (Math.round((von + (neu - von) * (1 - (1 - q) ** 3)) / 10) * 10).toLocaleString('de-DE') + ' €'; if (q < 1 && altPreis === neu) requestAnimationFrame(f); }; f(t0);
}
function lies(feld) {
  w.metall = $('[name=metall]:checked').value; w.flaeche = $('[name=flaeche]:checked').value; w.stein = $('[name=stein]:checked').value; w.breite = +$('#breite').value; w.gravur = $('#gravur').value;
  $('[data-breite]').textContent = String(w.breite).replace('.', ',') + ' mm'; $('[data-feingehalt]').textContent = 'Das ist der Stempel innen im Ring. ' + (w.metall === 'silber' ? '925 heißt: 92,5 Prozent davon sind reines Silber.' : '585 heißt: 58,5 Prozent davon sind reines Gold.');
  preis(); if (!ring) return; ring.setze(w); const p = { gravur: 'innen', stein: w.stein ? 'stein' : 'fertig', breite: 'breit' }[feld] || 'fertig'; ring.pose(p); clearTimeout(zeit); if (p !== 'fertig') zeit = setTimeout(() => ring.pose('fertig'), feld === 'gravur' ? 9000 : 2600);
}
wahl.addEventListener('input', e => lies(e.target.id === 'breite' ? 'breite' : e.target.id === 'gravur' ? 'gravur' : e.target.name));
$('#gravur').addEventListener('focus', () => { if (ring) { clearTimeout(zeit); ring.pose('innen'); } }); $('#gravur').addEventListener('blur', () => { if (ring) { clearTimeout(zeit); zeit = setTimeout(() => ring.pose('fertig'), 1600); } });
$('[data-termin]').addEventListener('click', () => $('#werkstatt').scrollIntoView({ behavior: ruhig ? 'auto' : 'smooth' }));

/* ---------- Ring starten. Ohne WebGL bleibt ein Foto stehen. ---------- */
// In flachen Fenstern rutscht der Ring etwas tiefer, damit der Stein die Navigation nicht berührt
function lage() { if (ring) breit.matches ? ring.versatz(.18, Math.min(.06, Math.max(0, 120 / innerHeight - .146))) : ring.versatz(0, .035); }
addEventListener('resize', lage);
Promise.all([document.fonts.load('400 40px Imbue'), document.fonts.load('600 40px Hanken')]).catch(() => {}).then(() => {
  try { ring = starte(lein, ruhig); window.ring = ring; ring.setze(w); lage(); lein.classList.add('da'); if (!ruhig) ring.dreh(3.2); lies(); } catch (e) { const i = new Image(); i.src = 'img/solitaer.webp'; i.alt = 'Goldring mit Brillant'; i.className = 'ersatz'; lein.replaceWith(i); $('[data-tipp]').remove(); }
});
breit.addEventListener('change', lage); lein.addEventListener('pointerdown', () => $('[data-tipp]').classList.add('weg'), { once: true }); addEventListener('scroll', () => $('[data-tipp]').classList.add('weg'), { once: true, passive: true });

/* ---------- Entstehung beim Scrollen ---------- */
const stufen = $$('[data-stufe]'); let jetzt = 'fertig', geplant = false;
function stufe() { geplant = false; const m = innerHeight * (breit.matches ? .55 : .72); let s = 'fertig'; for (const l of stufen) if (l.getBoundingClientRect().top + (breit.matches ? innerHeight * .28 : 0) < m) s = l.dataset.stufe; if (s !== jetzt) { jetzt = s; $('.ring').dataset.stufe = s; if (ring) ring.setze({ stufe: s }); } }
addEventListener('scroll', () => { if (!geplant) { geplant = true; requestAnimationFrame(stufe); } }, { passive: true }); stufe();

/* ---------- Fertige Ringe: die Reihe ist auf dem Handy seitlich scrollbar, dann auch per Tastatur ---------- */
const reihe = $('[data-reihe]'), reiheTab = () => { if (breit.matches && innerWidth >= 1000) reihe.removeAttribute('tabindex'); else reihe.tabIndex = 0; }; reiheTab(); addEventListener('resize', reiheTab);

/* ---------- Termine: die nächsten vier Tage, an denen offen ist ---------- */
const heute = new Date(), tage = []; for (let i = 1; tage.length < 4; i++) { const d = new Date(heute); d.setDate(d.getDate() + i); const t = d.getDay(); if (t >= 3 && !(d.getMonth() === 11 && d.getDate() > 23) && !(d.getMonth() === 0 && d.getDate() < 3)) tage.push(d); if (i > 30) break; }
$('[data-tage]').innerHTML = tage.map((d, i) => `<label><input type="radio" name="tag" value="${d.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })}"${i ? '' : ' checked'}><span>${d.toLocaleDateString('de-DE', { weekday: 'short' }).replace('.', '')}<b>${d.getDate()}.${d.getMonth() + 1}.</b></span></label>`).join('');
$('[data-zeiten]').innerHTML = ['11', '13', '15', '17'].map((z, i) => `<label><input type="radio" name="zeit" value="${z}"${i === 1 ? ' checked' : ''}><span><b>${z}</b>Uhr</span></label>`).join('');
const N = { gelbgold: 'Gelbgold', rosegold: 'Roségold', weissgold: 'Weißgold', silber: 'Silber' }, S = { brillant: 'mit Brillant', saphir: 'mit Saphir', smaragd: 'mit Smaragd', '': 'ohne Stein' };
function zusammen() { $('[data-zusammen]').textContent = `${$('[name=tag]:checked').value}, ${$('[name=zeit]:checked').value} Uhr. Wir legen dir schon mal einen Ring aus ${N[w.metall]} ${S[w.stein]} raus.`; }
$('.termin').addEventListener('input', zusammen); wahl.addEventListener('input', zusammen); zusammen(); lies();
