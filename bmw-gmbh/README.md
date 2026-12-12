# Entwurf: Bauunternehmung Müller & Winger GmbH (bmw-gmbh.de)

Relaunch-Entwurf für die Bauunternehmung Müller & Winger GmbH, Reilingen. Der Kunde hat zugestimmt.
Die Seite ist rein statisch (HTML, CSS und JS ohne Framework und ohne externe Dienste) und läuft auf jedem Webspace.

## Ansehen

```bash
cd bmw-gmbh && python3 -m http.server 8080
# → http://127.0.0.1:8080
```

Animationen testweise aus: `http://127.0.0.1:8080/?motion=off`

**Kundenvorschau online:** https://kramar-studio.de/bmw-gmbh/

- Wird bei jedem Push auf `claude/trusting-turing-gqxiqh` vom Workflow `.github/workflows/pages.yml` mitveröffentlicht.
- `tools/bmw-gmbh/entwurf.py` setzt dabei oben die Leiste „Entwurf – Vorschau der neuen Website“ und richtet die Link-Vorschau auf diese Adresse aus.
- Die Seiten tragen `noindex`, Google zeigt sie also nicht an. Der Ordner hier im Repo bleibt ohne Leiste und ist bereit für den Livegang.

## Seiten

| Datei | Inhalt |
|---|---|
| `index.html` | Start: Hero, Über uns, 4 Leistungen, Bauplan-Animation, Einblicke, Kontakt-Band |
| `leistungen.html` | Wohnungsbau, Industrie- & Gewerbebau, Öffentliche Einrichtungen, Umbau & Sanierung |
| `projekte.html` | Galerie mit 12 Baustellenfotos und Großansicht (Pfeiltasten, Wischen, Esc) |
| `ueber-uns.html` | Firma, Werte, Geschäftsführung, Partner |
| `kontakt.html` | Telefon, E-Mail, Fax, Adresse, Bürozeiten, Link „Route planen“, Kontaktformular, Google-Karte (lädt erst nach Klick) |
| `impressum.html`, `datenschutz.html`, `agb.html`, `404.html` | Rechtliches |

Es gibt keine Online-Anfrage und keine Angebotsbuchung. Kontakt läuft über Telefon, E-Mail und ein einfaches Kontaktformular (Name, E-Mail, Telefon optional, Nachricht), auf dem Handy zusätzlich über eine feste Leiste unten mit „Anrufen“ und „E-Mail“.

- **Kontaktformular:** Es versendet über [Formspree](https://formspree.io). Solange in `tools/bmw-gmbh/pages/kontakt.html` noch `FORMSPREE-ID` steht, schickt das Formular nichts ab. Es zeigt dann einen Hinweis mit einem fertig ausgefüllten E-Mail-Link an `info@bmw-gmbh.de`. Ein Honeypot-Feld hält einfache Spam-Bots ab.
- **Karte:** Google Maps wird erst nach einem Klick auf „Karte laden“ eingebunden (Zwei-Klick-Lösung). Vorher gibt es keine Verbindung zu Google, deshalb braucht die Seite weiterhin kein Cookie-Banner.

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
- **Kontaktformular:** Ein Formspree-Konto anlegen, möglichst auf die Adresse des Kunden. Die Ziel-Adresse `info@bmw-gmbh.de` bestätigt der Kunde einmal per Mail. Danach `FORMSPREE-ID` in `tools/bmw-gmbh/pages/kontakt.html` durch die echte ID ersetzen und neu bauen. In der Datenschutzerklärung (Abschnitt 7) die Anschrift von Formspree und die Grundlage der Datenübermittlung in die USA nachtragen.
- **Partner (Über uns, ganz unten):** Auf der alten Seite standen keine Partnernamen, nur „100% Partner – Ob Lieferanten, Zulieferer, Architekten, Statiker...“ und „Diese Seite wird gerade aktualisiert“. Der Kunde liefert die Namen je Gruppe. Gewünschte Links zu Partner-Websites werden als `<li><a href="…">Name</a></li>` in `tools/bmw-gmbh/pages/ueber-uns.html` eingetragen. Leere Gruppen löschen. Der Satz „Gutes Bauen ist Teamarbeit.“ ist neu formuliert und muss vom Kunden abgesegnet werden.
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
- Keine Cookies und kein Tracking, deshalb ist kein Cookie-Banner nötig. Google Maps setzt erst Cookies, wenn jemand die Karte selbst lädt. Dieser Klick gilt als Einwilligung und ist in der Datenschutzerklärung beschrieben.
