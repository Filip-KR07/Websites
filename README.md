# kramar-studio.de

Website von Filip Kramar: Websites für Selbstständige und kleine Betriebe, 499 € Festpreis.

Reines HTML, CSS und JavaScript ohne Build-Schritt. Keine Cookies, kein Tracking. Schriften, Fotos, Videos und Skripte
liegen im Repo, beim Aufruf wird nichts von fremden Servern geladen.

Online unter https://kramar-studio.de. Was noch fehlt, steht in [CONTENT-CHECKLIST.md](CONTENT-CHECKLIST.md).

## Ansehen

```bash
python3 -m http.server 8080
```

Dann `http://127.0.0.1:8080` öffnen. Auf dem eigenen Rechner wird aus den Formularen nichts verschickt.

## Was wo liegt

| Datei oder Ordner | Inhalt |
|---|---|
| `index.html` | Startseite: Auftakt in sechs Stilen, Beispiele, Stil-Baukasten, Preis, Ablauf, Über mich, Fragen, Angebotsformular |
| `bezahlen.html` | Seite zum Bestellen und Bezahlen, der Link kommt mit deiner Angebots-Mail |
| `widerrufen.html` | „Vertrag widerrufen“ (§ 356a BGB) |
| `agb.html`, `impressum.html`, `datenschutz.html` | Rechtstexte |
| `bestellen.html` | alte Adresse, leitet auf das Formular der Startseite weiter |
| `assets/site/css/` | `basis.css` (alle Seiten), `start.css` (Startseite), `baukasten.css`, `demo.css` (Leiste über den Beispielen) |
| `assets/site/js/` | `start.js` (Animationen der Startseite), `baukasten.js`, `blatt.js` (Inhaltsverzeichnis der Rechtsseiten), `demo.js` |
| `assets/site/img/`, `video/`, `fonts/` | Bilder, Vorschau-Videos, Schriften |
| `assets/bestellung/config.js` | Einstellungen: Formular, Bezahl-Link, Preis, Lieferzeit |
| `assets/bestellung/bestellung.js` | Logik der Formulare |
| `beispiele/` | die acht Beispiel-Websites |
| `entwurf/` | Entwurf zum Zeigen: zwei Designs mit Schalter, siehe unten |

## Häufige Änderungen

**Lieferzeit, Antwortzeit, Steuerhinweis:** in `assets/bestellung/config.js`. Die Werte werden auf allen Seiten eingesetzt.

**Preis:** ebenfalls in `config.js`. Zusätzlich in `index.html` und `bezahlen.html` nach `499` suchen (Auftakt, Kassenzettel,
Beschreibung für Google) und bei Stripe einen neuen Bezahl-Link anlegen. Der Preis steht außerdem im Vorschaubild
`assets/site/img/teilen.jpg`.

**Texte:** direkt in der jeweiligen HTML-Datei. Der Text im Auftakt der Startseite steht sechsmal da, einmal je Stil.

**Leistungsumfang:** steht auf dem Kassenzettel in `index.html` und `bezahlen.html` und in den AGB. Alle drei Stellen müssen
dasselbe sagen.

**Rechtstexte:** Bei Änderungen am Datenschutz oben auf der Seite das Datum mitändern.

## Formular, Bezahlung, Angebot verschicken

Einrichtung und Ablauf stehen in [assets/README.md](assets/README.md).

## Beispiele

| Ordner | Betrieb | Idee |
|---|---|---|
| `beispiele/macchia/` | Italiener, Frankfurt | aufs Tischtuch kleckern, Teller leer essen, beim Scrollen wird es Abend; Tisch im Gastraum aussuchen |
| `beispiele/eisenblau/` | Metallbau, Hamburg | mit dem Brenner selbst schweißen; Projekte hängen am Kran; Geländer planen mit Preis |
| `beispiele/ponyhof/` | Friseur, Köln | Haare vor der Überschrift abschneiden; die ganze Seite umfärben; Preis nach Haarlänge |
| `beispiele/stehauf/` | Physiotherapie, Berlin | Drückfigur aus Holz: Knopf drücken, alles sackt zusammen; Rezept ausfüllen und Zuzahlung sehen |
| `beispiele/hellwach/` | Elektrikerin, Hamburg | an der Schnur ziehen, das Licht geht an; Leistungen im Sicherungskasten |
| `beispiele/minus-zwoelf/` | Eisdiele, Berlin | Kugeln stapeln, der Preis rechnet mit |
| `beispiele/punze/` | Goldschmiede, Köln | Ring in 3D selbst entwerfen |
| `beispiele/optik-fernweh/` | Optiker, München | unscharfe Sehtafel, scharf durch die Brille; kleiner Ringtest |

Die Betriebe sind ausgedacht. Oben auf jeder Seite steht das auch, und Suchmaschinen nehmen sie nicht auf (`noindex`).
Lass beides so, solange dort kein echter Kunde steht.

Auf der Startseite laufen die ersten vier groß durch, die anderen vier stehen darunter in der kleinen Reihe.

**Beispiel gegen eine echte Kundenseite tauschen:** erst die Erlaubnis des Kunden holen. Dann in `index.html` beim passenden
`<article class="karte …">` (in der kleinen Reihe `<li class="karte-…">`) Text und Links ändern und vier Dateien ersetzen: das Video quer (1280 × 800) und hoch (640 × 984)
in `assets/site/video/` und die beiden Standbilder `bsp-….webp` in `assets/site/img/`.

**Ring der Goldschmiede:** `beispiele/punze/ring.min.js` ist aus `quelle/ring.js` gebaut. Nur wenn du dort etwas änderst, musst
du neu bauen, in einem leeren Ordner außerhalb des Repos:

```bash
npm install three@0.188.0 esbuild
```

```bash
cp <repo>/beispiele/punze/quelle/ring.js . && npx esbuild ring.js --bundle --minify --format=esm --target=es2020 --legal-comments=inline --outfile=<repo>/beispiele/punze/ring.min.js --allow-overwrite
```

**Geländer-Planer und Drückfigur:** `beispiele/eisenblau/planer.min.js` und `beispiele/stehauf/figur.min.js` werden genauso gebaut,
aus `quelle/planer.js` und `quelle/figur.js`.

**Namen auf den Karten:** `assets/site/fonts/schild-….woff2` enthalten nur die Buchstaben des jeweiligen Namens. Für einen anderen
Namen brauchst du eine andere Schriftdatei.

## Entwurf mit Schalter

https://kramar-studio.de/entwurf/ zeigt die Website in zwei Designs. Oben schaltet man zwischen „Modern“ und „Kreativ“ um. Die Seite ist
nur über den Link erreichbar und steht nicht bei Google.

- **Modern** ist das schlichte Design und steht komplett in `entwurf/index.html`. Das Formular dort verschickt noch nichts.
- **Kreativ** ist die echte Startseite in einem Rahmen (`index.html?demo`). Änderungen an der Startseite sieht man dort sofort. Ihr
  Formular verschickt im Entwurf nichts, solange in `config.js` keine Formspree-Adresse steht.

Wieder entfernen: den Ordner `entwurf/` löschen und die Zeile `cp -R entwurf` aus `tools/website-zusammenstellen.sh` nehmen.

## Stil-Baukasten

Alles steht am Anfang von `assets/site/js/baukasten.js`: unter `BRANCHEN` die Texte je Branche, unter `STILE` die Farben je Stil.
Die Fotos liegen in `assets/site/img/foto/` und heißen wie die Branche (`cafe-1.webp`, `cafe-2.webp`).

## Veröffentlichen

`.github/workflows/pages.yml` stellt die Website und den Kundenentwurf unter `/bmw-gmbh/` zusammen und lädt beides zu GitHub Pages
hoch. Das läuft bei jeder Änderung auf dem Haupt-Branch `claude/trusting-turing-gqxiqh` oder von Hand über **Actions → Run workflow**.

Was von der Website öffentlich ist, steht in `tools/website-zusammenstellen.sh`. Kommt eine neue Seite dazu, trägst du sie dort ein.
So kannst du dir das Ergebnis vorher ansehen:

```sh
sh tools/website-zusammenstellen.sh _site
python3 -m http.server --directory _site
```

Wieder offline nehmen: im Workflow den Schritt „Website zusammenstellen“ durch „Startseite vorerst leer“ aus Commit `9fd2aa8` ersetzen.

`404.html` erscheint bei falschen Adressen. Die Seite kann unter jeder Adresse auftauchen, deshalb beginnen dort alle Pfade mit `/`.

Die Domain `kramar-studio.de` steht in den Kopfdaten der HTML-Dateien, in `sitemap.xml`, `robots.txt` und `CNAME`.

## Ältere Dateien

`ueber-mich.html`, `projekte.html`, `projekte/`, `style.css`, `main.js`, `assets/fx/`, `assets/vendor/`, `assets/img/`,
`assets/og/` und `assets/projekte*` gehören zur früheren Website. Die neue Seite benutzt sie nicht und verlinkt nicht dorthin.
Dasselbe gilt für die alte Slideshow und das alte Ablauf-Video in `assets/bestellung/`.

`bmw-gmbh/` und `tools/bmw-gmbh/` sind ein eigener Kundenentwurf und haben mit dieser Website nichts zu tun.

## Rechte an Bildern und Schriften

Fotos und Renderings: [BILDNACHWEIS.md](BILDNACHWEIS.md). Schriften: `assets/site/fonts/OFL.txt`.
