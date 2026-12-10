# Neue Website: Filip Kramar – Websites für Metall- und Stahlbau

Statische Website ohne Build-Schritt und ohne Frameworks. Einfach den Inhalt dieses Ordners hochladen.

## Die 10 Seiten

| Blatt | Datei | Inhalt |
|---|---|---|
| 1 | `index.html` | Startseite: Hero mit Werkzeichnung, Stückliste, Beispiel, Ablauf, Arbeiten, Fragen |
| 2 | `leistungen.html` | Paket und Preis, fünf Abschnitte, Technik, was nicht enthalten ist, Vergleich, Zeitplan, Fragen |
| 3 | `beispiel.html` | Beispiel-Website „Lindholm Stahl- & Metallbau“ (fiktiver Betrieb) |
| 4 | `handwerk.html` | Gewerke, Zielgruppen, Checkliste für Handwerker-Websites |
| 5 | `ueber-mich.html` | Über mich, Grundsätze, Kontakt |
| 6 | `anfrage.html` | Angebot anfordern (Name, E-Mail, Unternehmen, Gewerk, Wünsche) per E-Mail |
| 7 | `impressum.html` | Impressum |
| 8 | `datenschutz.html` | Datenschutzerklärung |
| 9 | `agb.html` | AGB, Widerrufsbelehrung, Muster-Widerrufsformular |
| 10 | `widerrufen.html` | Vertrag widerrufen (Widerrufsbutton nach § 356a BGB, zweistufig) |

Dazu: `bezahlen.html` (Link aus der Angebots-E-Mail, Stripe), `bestellen.html` (leitet auf die Anfrage weiter), `404.html`.

## Einstellungen

Alles Wichtige steht in `assets/js/config.js`: E-Mail-Adresse, Preis, Lieferzeit, Antwortzeit, Stripe-Link, Kleinunternehmer ja/nein.

**Angebots-Link für Kunden** (in die Angebots-E-Mail einfügen):

```
https://kramar-studio.de/bezahlen.html?kunde=Muster%20Stahlbau&nr=2026-014&email=kunde@example.com
```

In Stripe als Weiterleitung nach der Zahlung eintragen: `https://kramar-studio.de/bezahlen.html?bezahlt=1`

## Formulare: per E-Mail oder direkt

Standard: „Angebot anfordern“ und „Vertrag widerrufen“ öffnen das E-Mail-Programm des Besuchers mit fertig ausgefüllter Nachricht an deine Adresse. Nichts muss eingerichtet werden.

Besser für Kunden, die kein Mail-Programm am Rechner haben: Formspree (formspree.io) anlegen und die Adresse bei `formEndpoint` eintragen. Dann wird direkt im Hintergrund gesendet. In dem Fall in `datenschutz.html` Abschnitt 7 ergänzen, z. B.:

> Die Angaben aus den Formularen werden über den Formulardienst Formspree, Inc. (USA) übermittelt und mir per E-Mail zugestellt. Grundlage der Übermittlung in die USA sind die Standardvertragsklauseln der EU-Kommission.

## Dein Foto auf „Über mich“

Foto (Hochformat 4:5, mind. 1000 × 1250 px, als `.webp` oder `.jpg`) nach `assets/img/` legen und in `ueber-mich.html` in der `<figure class="plate">` direkt nach `<i></i><i></i><i></i><i></i>` einfügen:

```html
<img src="assets/img/filip.webp" alt="Filip Kramar" width="1000" height="1250">
```

## Beispiel-Website

`beispiel.html` zeigt einen ausgedachten Betrieb. Die Bilder in `assets/img/beispiel/` sind eigene 3D-Renderings (keine fremden Fotos, keine Lizenzfragen). Mit `?shot=1` an der Adresse verschwindet der Hinweisbalken oben, z. B. für Screenshots.

## Technik

- Schrift Archivo (variabel) liegt selbst gehostet in `assets/fonts/`, kein Google Fonts, keine Cookies, kein Tracking.
- Animationen ohne Bibliotheken in `assets/js/site.js`: Funkenflug, Werkzeichnung im Hero, Schweißnaht im Ablauf, Zählwerke, Seitenübergänge (View Transitions), Laufband, magnetische Knöpfe.
- Bei „Bewegung reduzieren“ im Betriebssystem oder mit `?motion=off` läuft keine Animation, alles ist sofort sichtbar.
- Kopf- und Fußzeile stehen in jeder HTML-Datei. Wer einen Menüpunkt ändert, ändert ihn in allen Dateien.

## Lokal ansehen

```bash
cd neu && python3 -m http.server 8080
```

Dann http://127.0.0.1:8080 öffnen.
