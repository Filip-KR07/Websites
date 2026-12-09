/* Bestellablauf: Hier stehen alle Einstellungen an einer Stelle.
   Solange PLATZHALTER in einem Zugang steht, läuft der Ablauf im Demo-Modus
   (nichts wird verschickt, keine echte Zahlung). Anleitung: assets/README.md, Abschnitt "Bestellablauf". */
window.BESTELLUNG = {
  // 1. Formspree (formspree.io): Formular anlegen, Endpoint hier eintragen.
  //    Darüber laufen Anfrage, nachgereichte Dateien und Widerrufe. Datei-Uploads brauchen bei Formspree einen bezahlten Plan.
  formEndpoint: "https://formspree.io/f/PLATZHALTER",

  // 2. Stripe: Payment Link über 499 € anlegen, URL hier eintragen.
  //    In Stripe als Weiterleitung nach der Zahlung eintragen:
  //    https://filip-kr07.github.io/Websites/bezahlen.html?bezahlt=1
  stripePaymentLink: "https://buy.stripe.com/14A6oJd4s7pZ3xpb5UfIs00",

  // 3. Umsatzsteuer: true = Kleinunternehmer nach § 19 UStG (keine USt auf der Rechnung).
  //    false = 499 € sind Endpreis inklusive 19 % USt; der Hinweis passt sich automatisch an.
  kleinunternehmer: true,

  preis: "499 €",
  lieferzeit: "7 Tagen",
  antwortzeit: "24 Stunden"
};
