# Entwurf: Bauunternehmung Müller & Winger GmbH (bmw-gmbh.de)

Relaunch-Entwurf für die Bauunternehmung Müller & Winger GmbH, Reilingen. Der Kunde hat zugestimmt.
Die Seite ist rein statisch (HTML, CSS und JS ohne Framework und ohne externe Dienste) und läuft auf jedem Webspace.

## Ansehen

```bash
cd bmw-gmbh && python3 -m http.server 8080
# → http://127.0.0.1:8080
```

Animationen testweise aus: `http://127.0.0.1:8080/?motion=off`

## Seiten

| Datei | Inhalt |
|---|---|
| `index.html` | Start: Hero, Über uns, 4 Leistungen, Bauplan-Animation, Einblicke, Kontakt-Band |
| `leistungen.html` | Wohnungsbau, Industrie- & Gewerbebau, Öffentliche Einrichtungen, Umbau & Sanierung |
| `projekte.html` | Galerie mit 12 Baustellenfotos und Großansicht (Pfeiltasten, Wischen, Esc) |
| `ueber-uns.html` | Firma, Werte, Geschäftsführung |
| `kontakt.html` | Telefon, E-Mail, Fax, Adresse, Bürozeiten, Link „Route planen“ |
| `impressum.html`, `datenschutz.html`, `agb.html`, `404.html` | Rechtliches |

Es gibt bewusst **kein Kontaktformular** und keine Online-Anfrage. Kontakt läuft über Telefon und E-Mail, auf dem Handy über eine feste Leiste unten mit „Anrufen“ und „E-Mail“.

## Ändern

Die HTML-Dateien werden aus `tools/bmw-gmbh/` erzeugt. Header, Footer, Kontakt-Band, Logo und Icons gelten so für alle Seiten gleich.

1. Text in `tools/bmw-gmbh/pages/<seite>.html` ändern. Header und Footer stehen in `tools/bmw-gmbh/build.py`.
2. Im Repo-Stamm `python3 tools/bmw-gmbh/build.py` ausführen.

Das Stylesheet `assets/css/style.css` und `assets/js/main.js` werden direkt bearbeitet.

## Offene Punkte (vom Kunden zu klären)

Alle Platzhalter sind auf der Seite gelb markiert. Prüfen mit `grep -n "Platzhalter" bmw-gmbh/*.html`.

- **Datenschutz:** Hosting-Anbieter, AV-Vertrag und Speicherdauer der Logfiles eintragen.
- **Impressum:** Handwerkskammer und Berufsbezeichnung sowie den Hinweis zur Verbraucherstreitbeilegung (§ 36 VSBG) klären.
- **Impressum, geändert gegenüber der alten Seite:**
  - Gesetzesangaben aktualisiert: § 5 DDG statt TMG, § 18 Abs. 2 MStV statt § 55 RStV.
  - Tippfehler „Chrstian“ korrigiert.
  - Die Nummer DE237493599 stand auf der alten Seite als „Steuer-ID-Nummer“. Dem Format nach ist sie eine USt-IdNr. und steht jetzt so da. Bitte bestätigen lassen.
  - Den veralteten Disclaimer zum LG-Hamburg-Urteil von 1998 habe ich entfernt.
- **AGB:** Der Text kommt vom Kunden bzw. seinem Anwalt.
- **Bildunterschriften** beschreiben nur, was auf den Fotos zu sehen ist. Projektnamen und Orte kann der Kunde ergänzen. Die Fotos stammen von der bisherigen Website.
- Die Werte-Sätze auf „Über uns“ („Wir halten, was wir zusagen.“ usw.) sind Umschreibungen der drei Werte von der alten Seite. Bitte vom Kunden absegnen lassen.

## Vor dem Livegang

1. In allen Seiten `<meta name="robots" content="noindex, nofollow">` entfernen. Das geht am einfachsten in `tools/bmw-gmbh/build.py`, danach neu bauen.
2. `robots.txt` durch die auskommentierte Live-Version ersetzen.
3. Platzhalter oben erledigen.
4. Die Domain `https://www.bmw-gmbh.de/` ist für canonical, Sitemap, OG-Bild und Schema schon eingetragen.

## Technik

- Schrift: Archivo (Variable Font, lokal in `assets/fonts/`, OFL-Lizenz). Es gibt keine Verbindung zu Google Fonts.
- Bilder: WebP in 640, 1100 und 1600 px (Hero bis 2400 px), per `srcset` und Lazy Loading.
- Logo: Nachbau des Original-Logos als SVG (`favicon.svg`, `assets/img/logo.svg`, im HTML als `#logo-cube`).
- Animationen ohne Bibliothek:
  - Hero baut sich beim Laden auf.
  - Bilder „wachsen“ von unten ins Bild.
  - Der Bauplan zeichnet sich von der Gründung bis zum Dach.
  - Ist „Bewegung reduzieren“ eingestellt oder JavaScript aus, ist sofort alles sichtbar.
- Keine Cookies und kein Tracking, deshalb ist kein Cookie-Banner nötig.
