#!/usr/bin/env python3
"""Erzeugt die statischen HTML-Seiten für den Müller & Winger Entwurf (Ordner bmw-gmbh/).

Seiteninhalte: pages/*.html (erste Zeile = JSON-Metadaten als Kommentar).
Header, Footer, Kontakt-Band, Logo und Icons stehen hier im Skript.
Aufruf aus dem Repo-Stamm:  python3 tools/bmw-gmbh/build.py
Benötigt Pillow (pip install pillow) zum Auslesen der Bildgrößen."""
import json, os, re, sys
from PIL import Image

SRC = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.normpath(os.path.join(SRC, '..', '..', 'bmw-gmbh'))
IMG = os.path.join(OUT, 'assets', 'img')
DOMAIN = 'https://www.bmw-gmbh.de/'

TEL = 'tel:+496205104470'
PHONE = '06205&nbsp;/ 10&nbsp;44&nbsp;70'
FAX = '06205&nbsp;/ 10&nbsp;42&nbsp;30'
MAIL = 'info@bmw-gmbh.de'
FIRM = 'Bauunternehmung Müller &amp; Winger GmbH'

NAV = [('start', 'index.html', 'Start'), ('leistungen', 'leistungen.html', 'Leistungen'),
       ('projekte', 'projekte.html', 'Projekte'), ('ueber', 'ueber-uns.html', 'Über uns'),
       ('kontakt', 'kontakt.html', 'Kontakt')]

ICONS = {
  'phone': '<path d="M5.2 3.5h3.3l1.7 4.3-2.2 1.4a11.5 11.5 0 0 0 6.8 6.8l1.4-2.2 4.3 1.7v3.3a1.6 1.6 0 0 1-1.7 1.6A16.9 16.9 0 0 1 3.6 5.2a1.6 1.6 0 0 1 1.6-1.7z"/>',
  'mail': '<rect x="3" y="5" width="18" height="14" rx="1"/><path d="M3.6 6.2 12 12.8l8.4-6.6"/>',
  'arrow': '<path d="M4 12h15M13.5 6.5 19 12l-5.5 5.5"/>',
  'pin': '<path d="M12 21s-6.8-5.9-6.8-11.2a6.8 6.8 0 0 1 13.6 0C18.8 15.1 12 21 12 21z"/><circle cx="12" cy="9.8" r="2.4"/>',
  'clock': '<circle cx="12" cy="12" r="8.6"/><path d="M12 7.2V12l3.2 2"/>',
  'fax': '<path d="M7 8.5V3.5h10v5"/><rect x="3" y="8.5" width="18" height="8.5" rx="1"/><path d="M7 14h10v6.5H7z"/>',
  'close': '<path d="M6 6l12 12M18 6 6 18"/>',
  'prev': '<path d="M15 5l-7 7 7 7"/>',
  'next': '<path d="M9 5l7 7-7 7"/>',
  'replay': '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v4h4"/>',
  'route': '<path d="M3.5 10.8 20.5 3.5l-7.3 17-2.1-8z"/>',
  'external': '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  'truck': '<path d="M3 16.5V6.5h10.5v10"/><path d="M13.5 9.5h4l3.5 3.8v3.2h-1.6"/><path d="M9 16.5h6.1M3 16.5h1.6"/><circle cx="6.8" cy="17" r="2"/><circle cx="17.2" cy="17" r="2"/>',
  'box': '<path d="M12 3 20 7.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/>',
  'square': '<path d="M4 20V4.5L19.5 20z"/><path d="M8 16v-4.4l4.4 4.4z"/>',
  'beam': '<path d="M3 10h18v3H3z"/><path d="M6 13v6M18 13v6M4 19h4M16 19h4"/><path d="M12 3v4.5M10.3 5.8 12 7.5l1.7-1.7"/>',
}

# Logo-Würfel (isometrisch) – Nachbau des Original-Logos als Vektor
CUBE = '''<symbol id="logo-cube" viewBox="0 0 100 112">
  <path d="M3 86 50 64l47 22-47 22z" fill="url(#cg-base)"/>
  <path d="M3 86v3.2l47 22 47-22V86l-47 22z" fill="#c3c7ca"/>
  <path d="M8 24 50 44v48L8 72z" fill="url(#cg-left)"/>
  <path d="M50 44 92 24v48L50 92z" fill="url(#cg-right)"/>
  <path d="M50 4 92 24 50 44 8 24z" fill="#0e4f9f"/>
  <path d="M8 24 50 44 92 24M50 44v48" fill="none" stroke="#fff" stroke-width="1.6"/>
  <path transform="matrix(.42 .2 0 .48 8 24)" d="M14 14h19l17 34 17-34h19v72H70V40L56 70H44L30 40v46H14z" fill="#231f20" stroke="#fff" stroke-width="3" paint-order="stroke" stroke-linejoin="miter"/>
  <path transform="matrix(.42 -.2 0 .48 50 44)" d="M10 14h17l8 44 10-32h10l10 32 8-44h17L76 86H59l-9-31-9 31H24z" fill="#231f20" stroke="#fff" stroke-width="3" paint-order="stroke" stroke-linejoin="miter"/>
</symbol>'''

SPRITE = ('<svg class="sprite" aria-hidden="true" focusable="false" style="position:absolute;width:0;height:0;overflow:hidden">'
          '<defs>'
          '<linearGradient id="cg-left" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9ebec"/><stop offset="1" stop-color="#b9bdc0"/></linearGradient>'
          '<linearGradient id="cg-right" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d3d6d8"/><stop offset="1" stop-color="#9ea3a7"/></linearGradient>'
          '<linearGradient id="cg-base" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d6d9db"/><stop offset="1" stop-color="#eef0f1"/></linearGradient>'
          '</defs>' + CUBE +
          ''.join(f'<symbol id="i-{k}" viewBox="0 0 24 24">{v}</symbol>' for k, v in ICONS.items()) +
          '</svg>')


def icon(name, cls='ic'):
    return f'<svg class="{cls}" aria-hidden="true" focusable="false"><use href="#i-{name}"/></svg>'


def brand(label=True):
    return ('<a class="brand" href="index.html" aria-label="Bauunternehmung Müller &amp; Winger – zur Startseite">'
            '<svg class="brand-mark" viewBox="0 0 100 112" aria-hidden="true" focusable="false"><use href="#logo-cube"/></svg>'
            '<span class="brand-text" aria-hidden="true"><span class="brand-top">BAUUNTERNEHMUNG</span>'
            '<span class="brand-name">MÜLLER<span class="plus">+</span>WINGER</span></span></a>')


_dims = {}
def widths(name):
    ws = []
    for f in os.listdir(IMG):
        m = re.fullmatch(re.escape(name) + r'-(\d+)\.webp', f)
        if m:
            ws.append(int(m.group(1)))
    if not ws:
        raise SystemExit(f'Bild fehlt: {name}')
    ws.sort()
    if name not in _dims:
        with Image.open(os.path.join(IMG, f'{name}-{ws[-1]}.webp')) as im:
            _dims[name] = im.size
    return ws


def img(name, alt, sizes='100vw', eager=False, default=1100):
    ws = widths(name)
    w, h = _dims[name]
    src = f'assets/img/{name}-{min(ws, key=lambda x: abs(x - default))}.webp'
    srcset = ', '.join(f'assets/img/{name}-{x}.webp {x}w' for x in ws)
    load = 'fetchpriority="high"' if eager else 'loading="lazy" decoding="async"'
    return (f'<img src="{src}" srcset="{srcset}" sizes="{sizes}" width="{w}" height="{h}" '
            f'alt="{alt}" {load}>')


def full(name):
    ws = widths(name)
    return f'assets/img/{name}-{ws[-1] if ws[-1] <= 1600 else 1600}.webp'


def expand(html):
    html = re.sub(r'\{\{i:([a-z]+)\}\}', lambda m: icon(m.group(1)), html)
    def _img(m):
        parts = m.group(2).split('|')
        return img(parts[0], parts[1], parts[2] if len(parts) > 2 else '100vw', eager=m.group(1) == 'imgh')
    html = re.sub(r'\{\{(imgh?):([^}]+)\}\}', _img, html)
    html = re.sub(r'\{\{full:([a-z0-9-]+)\}\}', lambda m: full(m.group(1)), html)
    return (html.replace('{{TEL}}', TEL).replace('{{PHONE}}', PHONE).replace('{{FAX}}', FAX)
                .replace('{{MAIL}}', MAIL).replace('{{FIRM}}', FIRM))


def header(active):
    cur = lambda key: ' aria-current="page"' if key == active else ''
    links = ''.join(f'<li><a href="{href}"{cur(key)}>{label}</a></li>' for key, href, label in NAV)
    mlinks = ''.join(f'<li><a class="mm-link" href="{href}"{cur(key)}>{label}{icon("arrow")}</a></li>'
                     for key, href, label in NAV)
    return f'''<header class="site-header" data-header>
  <div class="wrap header-inner">
    {brand()}
    <nav class="nav" aria-label="Hauptnavigation"><ul>{links}</ul></nav>
    <a class="btn btn--primary header-call" href="{TEL}">{icon("phone")}<span>{PHONE}</span></a>
    <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="mobile-menu"><span class="menu-toggle-label">Menü</span><span class="burger" aria-hidden="true"><span></span><span></span></span></button>
  </div>
  <div class="mobile-menu" id="mobile-menu" hidden>
    <nav aria-label="Navigation"><ul>{mlinks}</ul></nav>
    <div class="mm-contact">
      <a class="btn btn--primary" href="{TEL}">{icon("phone")}{PHONE}</a>
      <a class="btn btn--ghost" href="mailto:{MAIL}">{icon("mail")}{MAIL}</a>
      <p class="mm-hours">Telefonisch erreichbar Mo–Fr, 8–17 Uhr</p>
    </div>
  </div>
</header>'''


CTA = f'''<section class="cta on-dark" aria-labelledby="cta-title">
  <div class="wrap cta-grid">
    <div data-reveal>
      <p class="eyebrow">Kontakt</p>
      <h2 id="cta-title">Gerne auch Ihr Objekt? Wir freuen uns, Sie persönlich kennenzulernen.</h2>
    </div>
    <div data-reveal style="--d:.12s">
      <a class="cta-phone" href="{TEL}">{PHONE}</a>
      <p class="cta-meta">Mo–Fr, 8–17 Uhr · <a href="mailto:{MAIL}">{MAIL}</a></p>
      <p class="cta-note">Termine bitte vorher vereinbaren – damit wir die Zeit ganz für Sie haben.</p>
      <div class="cta-actions"><a class="btn btn--light" href="kontakt.html">Alle Kontaktdaten {icon("arrow", "ic arrow")}</a></div>
    </div>
  </div>
</section>'''


def footer():
    seiten = ''.join(f'<li><a href="{href}">{label}</a></li>' for _, href, label in NAV)
    return f'''<footer class="site-footer on-dark">
  <div class="wrap">
    <div class="footer-grid">
      <div class="footer-brand">
        {brand()}
        <address>{FIRM}<br>Wilhelmstr. 78<br>68799 Reilingen</address>
      </div>
      <div>
        <p class="footer-title">Kontakt</p>
        <ul class="footer-list">
          <li><a href="{TEL}">Tel. {PHONE}</a></li>
          <li>Fax {FAX}</li>
          <li><a href="mailto:{MAIL}">{MAIL}</a></li>
          <li>Mo–Fr, 8–17 Uhr</li>
        </ul>
      </div>
      <div>
        <p class="footer-title">Seiten</p>
        <ul class="footer-list">{seiten}</ul>
      </div>
      <div>
        <p class="footer-title">Rechtliches</p>
        <ul class="footer-list">
          <li><a href="impressum.html">Impressum</a></li>
          <li><a href="datenschutz.html">Datenschutz</a></li>
          <li><a href="agb.html">AGB</a></li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <span>© <span data-year>2026</span> {FIRM}</span>
      <span>Zuverlässig · Termintreu · Qualitätshandwerk</span>
    </div>
  </div>
</footer>
<div class="callbar">
  <a class="btn btn--primary" href="{TEL}">{icon("phone")}Anrufen</a>
  <a class="btn btn--ghost" href="mailto:{MAIL}">{icon("mail")}E-Mail</a>
</div>'''


HEAD = '''<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{title}</title>
<meta name="description" content="{desc}">
<!-- Entwurf: noindex erst beim Livegang entfernen (auch robots.txt) -->
<meta name="robots" content="noindex, nofollow">
<link rel="canonical" href="{canonical}">
<meta name="theme-color" content="#ffffff">
<meta property="og:type" content="website">
<meta property="og:locale" content="de_DE">
<meta property="og:site_name" content="Bauunternehmung Müller &amp; Winger GmbH">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{canonical}">
<meta property="og:image" content="{domain}assets/img/og-image.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="assets/img/apple-touch-icon.png">
<link rel="manifest" href="site.webmanifest">
<link rel="preload" href="assets/fonts/archivo-variable.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/css/style.css">
<script>(function(d){{var r=d.documentElement;r.classList.add('js');try{{if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&!/[?&]motion=off/.test(location.search)){{r.classList.add('motion');setTimeout(function(){{if(!window.__mwReady)r.classList.remove('motion')}},3000)}}}}catch(e){{}}}})(document)</script>
<script src="assets/js/main.js" defer></script>
{extra}</head>
<body>
'''


def build():
    pages = sorted(f for f in os.listdir(os.path.join(SRC, 'pages')) if f.endswith('.html'))
    sitemap = []
    for f in pages:
        raw = open(os.path.join(SRC, 'pages', f), encoding='utf-8').read()
        m = re.match(r'<!--(\{.*?\})-->\n', raw, re.S)
        meta = json.loads(m.group(1))
        body = expand(raw[m.end():])
        path = '' if f == 'index.html' else f[:-5]
        canonical = DOMAIN + path
        if meta.get('sitemap', True):
            sitemap.append((canonical, meta.get('prio', '0.7')))
        extra = expand(meta.get('extra', ''))
        doc = (HEAD.format(title=meta['title'], desc=meta['desc'], canonical=canonical, domain=DOMAIN, extra=extra)
               + '<a class="skip" href="#main">Zum Inhalt springen</a>\n' + SPRITE + '\n'
               + header(meta.get('nav')) + '\n' + body.strip() + '\n'
               + (CTA + '\n' if meta.get('cta') else '') + footer() + '\n</body>\n</html>\n')
        open(os.path.join(OUT, f), 'w', encoding='utf-8').write(doc)
        print('geschrieben:', f, len(doc) // 1024, 'KB')
    sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for loc, prio in sitemap:
        sm.append(f'  <url><loc>{loc}</loc><priority>{prio}</priority></url>')
    sm.append('</urlset>')
    open(os.path.join(OUT, 'sitemap.xml'), 'w').write('\n'.join(sm) + '\n')


if __name__ == '__main__':
    build()
