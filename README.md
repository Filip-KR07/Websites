# kramar-studio.de

Website von Filip Kramar: Websites für kleine Unternehmen zum Festpreis von 499 €.
Statische Seite ohne Build-Schritt und ohne Frameworks – HTML, CSS und etwas
Vanilla-JavaScript. Schriften und Bilder liegen lokal, es gibt keine Cookies und kein Tracking.

## Lokal starten

```bash
python3 -m http.server 8080
# → http://127.0.0.1:8080
```

Auf `localhost` läuft das Formular im Vorschau-Modus (es wird nichts verschickt).
Den Vorschau-Modus kann man auch online mit `?demo` erzwingen.

## Design

Weiß mit Kobaltblau (`#1F37F2`), Überschriften in Space Grotesk, Text in Inter.
Bewusst ruhig: keine Leucht- oder Schimmer-Effekte. Das Laufband unter dem Hero ist
eine reine CSS-Animation – gerade, mit gleichbleibendem Tempo, auch beim Scrollen.
Mit „Bewegung reduzieren“ im System stehen alle Animationen still.

## Einstellungen

Alles, was sich ändern kann, steht in `assets/site/config.js`:

| Schlüssel | Bedeutung |
|---|---|
| `formEndpoint` | Formspree-Adresse für Anfragen. Solange `PLATZHALTER` drinsteht, öffnet das Formular stattdessen das Mailprogramm mit fertig ausgefüllter Mail. |
| `stripePaymentLink` | Stripe-Zahlungslink für `bezahlen.html` |
| `email`, `domain` | Kontaktadresse und Domain (auf anderen Hosts läuft das Formular im Vorschau-Modus) |
| `preis`, `lieferzeit`, `antwortzeit` | Texte, die überall auf der Seite eingesetzt werden (`antwortzeit` = Zeit bis Gratis-Entwurf und Angebot, auch im Hero, im Laufband und in der Handy-Leiste) |
| `kleinunternehmer` | Steuerhinweis nach § 19 UStG ein/aus |

## Struktur

```
index.html                 Startseite: Hero, Leistungen, Stil-Studio, Demos, Ablauf, Preis,
                           Über mich, FAQ, Anfrage-Formular (4 Schritte)
impressum.html             Impressum
datenschutz.html           Datenschutzerklärung
agb.html                   AGB mit Widerrufsbelehrung und Muster-Widerrufsformular
widerrufen.html            Vertrag online widerrufen
bezahlen.html              Angebot annehmen und über Stripe bezahlen (?kunde=…&nr=…&email=…)
assets/site/site.css       komplettes Design (Farben, Schriften, alle Abschnitte, Unterseiten)
assets/site/site.js        Animationen, Stil-Studio, Demo-Galerie, Formulare
assets/site/config.js      Einstellungen (siehe oben)
assets/site/fonts/         Space Grotesk + Inter (Seite), Geist (Stil-Vorlage) – woff2
assets/site/hero/          Startseiten der Demos für das Browserfenster im Hero
assets/site/demos/         Screenshots der Demo-Websites (Desktop + Handy)
assets/site/og.png         Vorschaubild für geteilte Links (1200×630)
beispiele/stil/            Vorlage für das Stil-Studio: 4 Branchen × 5 Stile × 7 Farben
beispiele/physio-elbufer/  Live-Demo (fiktiver Betrieb)
beispiele/klinge-barbershop/  Live-Demo (fiktiver Betrieb)
beispiele/lichtwerk-elektro/  Live-Demo (fiktiver Betrieb)
```

Alle Beispiel-Betriebe sind ausgedacht und als Demo gekennzeichnet. Die Fotos im
Stil-Studio stammen von Unsplash (siehe Impressum → Bildnachweise).

Ältere Dateien (`style.css`, `main.js`, `ueber-mich.html`, `projekte*`, `bestellen.html`,
`bmw-gmbh/`, `tools/`) gehören zur vorherigen Version bzw. zum Kundenentwurf und werden von
der neuen Startseite nicht verwendet.

## Stil-Studio

Die Startseite lädt `beispiele/stil/index.html?embed=1` in einen iframe und schickt die
Auswahl per `postMessage` (`{type: 'stil', b, s, c}`). Die Vorlage berechnet aus der
gewählten Farbe automatisch lesbare Text- und Button-Farben. Ohne `embed` zeigt die Vorlage
unten eine Umschaltleiste und „Diesen Stil anfragen“ springt mit der Auswahl zurück ins
Anfrage-Formular (`index.html?b=…&s=…&c=…#anfrage`).

## Deploy

Jeder statische Host funktioniert (GitHub Pages, Netlify, Vercel, FTP-Webspace).
Für Vercel setzt `vercel.json` saubere URLs, Cache-Header und Security-Header.
Wichtig: `X-Frame-Options` muss `SAMEORIGIN` bleiben, sonst bleibt die Vorschau im
Stil-Studio leer.
