# Formular, Bezahlung und Angebot

Alle Einstellungen stehen in `bestellung/config.js`.

## Einmal einrichten

1. **Formspree:** auf [formspree.io](https://formspree.io) ein Formular anlegen, Empfänger ist deine Mail-Adresse. Die Adresse des
   Formulars (`https://formspree.io/f/xxxxxxx`) bei `formEndpoint` eintragen. Darüber laufen Anfragen, nachgereichte Dateien und
   Widerrufe. [Dateien annehmen](https://help.formspree.io/articles/building-your-form/file-uploads) kann Formspree nur in den
   bezahlten Tarifen. Ohne Tarif am besten einmal auf der Bestellseite testen, ob Dateien noch durchgehen.
2. **Stripe:** Der Bezahl-Link steht schon drin. In Stripe beim Link unter „Nach der Zahlung“ die Weiterleitung auf
   `https://kramar-studio.de/bezahlen.html?bezahlt=1` setzen, sonst sieht der Kunde die Seite zum Dateien-Schicken nicht.
3. **Steuer:** `kleinunternehmer: true` zeigt den Hinweis nach § 19 UStG. Mit `false` steht dort „inklusive 19 % USt“, die 499 €
   bleiben dann der Endpreis.
4. **Eingangsbestätigung beim Widerruf:** Wer widerruft, muss sofort eine Bestätigung mit Inhalt, Datum und Uhrzeit per Mail bekommen
   (§ 356a Abs. 4 BGB). Entweder in Formspree eine automatische Antwort einrichten (bezahlter Tarif) oder jeden Widerruf direkt von Hand bestätigen.

Solange bei `formEndpoint` noch `PLATZHALTER` steht, öffnet das Formular auf der echten Seite das Mailprogramm mit dem fertigen Text.
Auf dem eigenen Rechner oder mit `?demo` in der Adresse wird nichts verschickt.

## So läuft ein Auftrag

1. Jemand füllt auf der Startseite das Formular aus. Hat die Person oben in der Vorschau eine Farbe ausgesucht, steht sie
   mit in der Anfrage.
2. Du antwortest innerhalb von 24 Stunden mit dem Angebot. In die Mail kommt der Link zum Bestellen, mit Name, Nummer und Mail-Adresse
   des Kunden (Leerzeichen als `%20`):

   ```
   https://kramar-studio.de/bezahlen.html?kunde=Salon%20Muster&nr=2026-001&email=kunde@example.com
   ```

3. Der Kunde setzt zwei Häkchen, klickt auf „Zahlungspflichtig bestellen“ und zahlt bei Stripe. Die Angebotsnummer steht danach in Stripe
   bei der Zahlung.
4. Nach der Zahlung landet der Kunde wieder auf `bezahlen.html` und kann dort Dateien schicken.
5. Du lieferst per Google Drive. Danach laufen 14 Tage für die Korrekturrunde.

## Ordner

| Ordner | Inhalt |
|---|---|
| `site/` | alles für die neue Website: `css`, `js`, `img`, `video`, `fonts` |
| `bestellung/` | `config.js` und `bestellung.js`; `slides/`, `ablauf.mp4`, `bestellung.css` und `slideshow.js` gehören zur alten Bestellseite |
| `img/`, `fx/`, `vendor/`, `fonts/`, `og/`, `projekte*` | frühere Website, von der neuen nicht benutzt |
