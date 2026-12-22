/* Bestellablauf: Hier stehen alle Einstellungen an einer Stelle.
   Solange bei formEndpoint PLATZHALTER steht, öffnet das Formular auf der echten Seite das Mailprogramm.
   Auf dem eigenen Rechner wird dann nichts verschickt. Anleitung: assets/README.md. */
window.BESTELLUNG = {
  // 1. Formspree (formspree.io): Formular anlegen, Endpoint hier eintragen.
  //    Darüber laufen Anfrage, nachgereichte Dateien und Widerrufe. Datei-Uploads brauchen bei Formspree einen bezahlten Plan.
  formEndpoint: "https://formspree.io/f/PLATZHALTER",

  // 2. Stripe: Payment Link über 499 € anlegen, URL hier eintragen.
  //    In Stripe als Weiterleitung nach der Zahlung eintragen:
  //    https://kramar-studio.de/bezahlen.html?bezahlt=1
  stripePaymentLink: "https://buy.stripe.com/14A6oJd4s7pZ3xpb5UfIs00",

  // 3. Umsatzsteuer: true = Kleinunternehmer nach § 19 UStG (keine USt auf der Rechnung).
  //    false = 499 € sind Endpreis inklusive 19 % USt; der Hinweis passt sich automatisch an.
  kleinunternehmer: true,

  // 4. true = nur zum Herzeigen: Es wird nichts verschickt und nichts bezahlt.
  vorschau: false,

  preis: "499 €",
  lieferzeit: "7 Tagen",
  antwortzeit: "24 Stunden"
};
