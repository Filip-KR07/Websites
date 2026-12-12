#!/usr/bin/env python3
"""Macht aus einer Kopie von bmw-gmbh/ die Kundenvorschau.

Aufruf (im GitHub-Pages-Workflow):
    python3 tools/bmw-gmbh/entwurf.py _site/bmw-gmbh https://kramar-studio.de/bmw-gmbh

- setzt oben auf jeder Seite die Leiste „Entwurf – Vorschau der neuen Website“
- richtet og:image/og:url auf die Vorschau-Adresse aus (Link-Vorschau in Messengern)

Der Ordner bmw-gmbh/ im Repo bleibt unverändert und livegang-fertig.
"""
import glob
import os
import re
import sys

DIR = sys.argv[1]
BASE = (sys.argv[2] if len(sys.argv) > 2 else 'https://kramar-studio.de/bmw-gmbh').rstrip('/')
LIVE = 'https://www.bmw-gmbh.de'

BAR = '<div class="draft-bar">Entwurf – Vorschau der neuen Website, noch nicht veröffentlicht</div>'
CSS = ('\n.draft-bar{background:#1a1e22;color:#fff;font-size:.9rem;line-height:1.4;'
       'text-align:center;padding:9px 16px}.menu-open .draft-bar{display:none}\n')

for path in glob.glob(os.path.join(DIR, '*.html')):
    s = open(path, encoding='utf-8').read()
    m = re.search(r'<a class="skip[^>]*>.*?</a>', s)
    if not m:
        sys.exit(f'Skip-Link nicht gefunden: {path}')
    s = s[:m.end()] + '\n' + BAR + s[m.end():]
    s = s.replace(f'content="{LIVE}/assets/img/og-image.jpg"', f'content="{BASE}/assets/img/og-image.jpg"')
    s = re.sub(r'<meta property="og:url" content="' + re.escape(LIVE) + r'/([^"]*)">',
               lambda mm: f'<meta property="og:url" content="{BASE}/{mm.group(1)}">', s)
    open(path, 'w', encoding='utf-8').write(s)

with open(os.path.join(DIR, 'assets', 'css', 'style.css'), 'a', encoding='utf-8') as f:
    f.write(CSS)

print(f'Entwurfsfassung vorbereitet: {DIR} ({BASE})')
