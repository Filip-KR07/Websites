# Assets – was wohin

Alle Bild-Slots tragen im HTML ein `data-slot`-Attribut. Datei ablegen, dann das `src` (und `width`/`height`) im HTML anpassen.
Empfohlen: WebP oder JPG, sRGB, ≤ 300 KB pro Bild. Für Retina die doppelte Anzeigebreite exportieren.

| `data-slot` | Zielordner / Dateiname | Seitenverhältnis | Mindestgröße | Aktuelles `src` |
|---|---|---|---|---|
| `portrait-01` | `img/portrait/portrait-01.webp` | 3:4 | 1200×1600 px | `assets/img/placeholders/portrait-01.svg` |
| `venture-01` … `venture-04` | `img/projects/projekt-01.webp` … | 4:5 | 1200×1500 px, Motiv mittig (Parallax beschneidet ca. 20 %) | `assets/img/placeholders/venture-0X.svg` |
| `gallery-01`, `gallery-06` | `img/gallery/g01.webp`, `g06.webp` | 4:3 | 1600×1200 px | `assets/img/placeholders/gallery-0X.svg` |
| `gallery-02`, `gallery-05` | `img/gallery/g02.webp`, `g05.webp` | 3:4 | 1200×1600 px | `assets/img/placeholders/gallery-0X.svg` |
| `gallery-03` | `img/gallery/g03.webp` | 1:1 | 1200×1200 px | `assets/img/placeholders/gallery-03.svg` |
| `gallery-04` | `img/gallery/g04.webp` | 3:2 | 2400×1600 px, Mittelbild, wird bildschirmfüllend – Motiv mittig | `assets/img/placeholders/gallery-04.svg` |
| `hero-art` | optional: echtes Statuen-Foto, freigestellt (PNG/WebP mit Transparenz) | ca. 3:4 | 1200×1520 px | `assets/img/art/bust-marble.svg` |

Weitere Slots (rein dekorativ, können bleiben): `art/laurel.svg`, `art/capital.svg`, `art/fragment-0X.svg`, `art/bust-halftone.svg`.

## Statuen-Fotos (yunicorn-Stil)

Wenn du statt der gezeichneten Büste echte Marmor-Statuen willst: Quellen mit freier Lizenz stehen in `img/statues/README.md`.
Freigestellte PNGs mit transparentem Hintergrund funktionieren im Hero am besten (`data-slot="hero-art"`).

## Social-Vorschaubild

`img/og-image.png` (1200×630, Text: „Webdesign · für Unternehmen & Selbstständige“, „Websites, gebaut, um sich zu rechnen.“) wird aus `og/og-template.html` gerendert. Nach Änderungen neu exportieren (siehe README im Root).

## Bestellablauf

Seiten: `bestellen.html` (Anfrage mit Dateien), `bezahlen.html` (Angebot + Stripe, danach Dateien nachreichen),
`widerrufen.html` (Widerrufsfunktion, Pflicht seit 19.06.2026), `agb.html` (AGB, Widerrufsbelehrung, Muster-Formular).
Alle Einstellungen stehen in `assets/bestellung/config.js`.

1. **Formspree**: Auf formspree.io ein Formular anlegen, als Empfänger deine Mail-Adresse. Den Endpoint
   (`https://formspree.io/f/xxxxxxx`) in `formEndpoint` eintragen. Datei-Uploads gibt es bei Formspree nur im bezahlten Plan.
   Ohne Upload-Plan kommen Text und Angaben trotzdem an.
2. **Stripe**: Payment Link über 499 € anlegen (Produkt „Website-Paket“). Unter „Nach der Zahlung“ die Weiterleitung auf
   `https://filip-kr07.github.io/Websites/bezahlen.html?bezahlt=1` setzen. Link in `stripePaymentLink` eintragen.
3. **Steuer**: `kleinunternehmer: true` (Hinweis nach § 19 UStG) oder `false` (499 € inklusive 19 % USt).
4. **Angebot verschicken**: Link in der Mail an den Kunden:
   `https://filip-kr07.github.io/Websites/bezahlen.html?kunde=Salon%20Muster&nr=2026-001&email=kunde@example.com`
5. **Widerruf**: Kommt eine Mail mit Betreff „WIDERRUF“, sofort mit einer Eingangsbestätigung antworten (Inhalt und Zeitpunkt).

Solange Platzhalter drinstehen: lokal bzw. mit `?demo` läuft eine Vorschau, auf der echten Seite gehen Anfragen per
Mail-Programm raus und der Bezahlknopf sagt, dass die Zahlung noch nicht freigeschaltet ist.
