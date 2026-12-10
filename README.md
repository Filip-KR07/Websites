# kramar-studio.de

Website von Filip Kramar: Websites für 499 € Festpreis. Statisch, ohne Build-Schritt, ohne Frameworks.

## Lokal starten

```bash
python3 -m http.server 8080
# → http://127.0.0.1:8080
```

Lokal und auf jeder anderen Adresse als `kramar-studio.de` läuft das Formular im Vorschau-Modus (es wird nichts verschickt).

## Was wo liegt

```
index.html          Startseite: Hero, Leistungen, Beispiel, Ablauf, Preis, Über mich, Anfrage, FAQ
impressum.html      Impressum
datenschutz.html    Datenschutzerklärung
agb.html            AGB, Widerrufsbelehrung, Muster-Widerrufsformular
widerrufen.html     Widerrufsfunktion („Vertrag widerrufen“, § 356a BGB)
bezahlen.html       Angebot ansehen und über Stripe bezahlen (Link aus der Angebots-Mail)
assets/site/        site.css, site.js, config.js, Schriften, Beispiel-Screenshots, og.png
beispiele/          Live-Demos (Physio, Barbershop, Elektro & Solar), je eine Seite mit eigenen Schriften
```

## Einstellungen

Alles Wichtige steht in `assets/site/config.js`: Preis, Lieferzeit, Antwortzeit, E-Mail, Stripe-Link,
Kleinunternehmer ja/nein und der Formspree-Endpoint.

**Anfragen per Mail:** Solange `formEndpoint` den Text `PLATZHALTER` enthält, öffnet „Angebot anfordern“ das
Mail-Programm des Besuchers mit allen Angaben. Damit Anfragen ohne Mail-Programm direkt in deinem Postfach landen:
kostenlos bei formspree.io ein Formular anlegen und den Endpoint (z. B. `https://formspree.io/f/abcdwxyz`) eintragen.

**Angebot verschicken:** In der Angebots-Mail auf
`https://kramar-studio.de/bezahlen.html?kunde=Salon%20Muster&nr=2026-001&email=kunde@example.com` verlinken.

## Deploy (Vercel)

```bash
npx vercel --prod --yes
```

`vercel.json` setzt saubere URLs (`/impressum` statt `/impressum.html`), Cache-Header für `assets/` und Security-Header.
Alternativ funktioniert jeder statische Host (GitHub Pages, Netlify, klassisches Webhosting per FTP).

## Technik-Hinweise

- Ohne JavaScript oder bei aktivierter Systemeinstellung „Bewegung reduzieren“ ist die Seite komplett sichtbar und nutzbar; die Animationen sind reine Verbesserung.
- Neue Elemente bekommen den Einblend-Effekt mit dem Attribut `data-in`.
- Die persönliche Seite (`ueber-mich.html`), Case Studies (`projekte/`) und `style.css`/`main.js` gehören zur alten Version und werden nicht veröffentlicht.
