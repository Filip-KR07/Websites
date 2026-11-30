/* Bestellablauf: hier die drei Zugänge eintragen. Solange PLATZHALTER drinsteht,
   läuft der Ablauf im Demo-Modus (nichts wird verschickt, keine echte Zahlung). */
window.BESTELLUNG = {
  // Formular-Empfang: kostenloses Formspree-Formular anlegen (formspree.io), Endpoint hier eintragen.
  // Alternative: Web3Forms (https://api.web3forms.com/submit) mit access_key.
  formEndpoint: "https://formspree.io/f/PLATZHALTER",
  // Zahlung: in Stripe einen Payment Link über 499 € anlegen, URL hier eintragen.
  // Als Erfolgs-URL im Payment Link eintragen: https://filipkramar.de/bezahlen.html?bezahlt=1
  stripePaymentLink: "https://buy.stripe.com/PLATZHALTER",
  preis: "499 €",
  lieferzeit: "7 Tagen",
  antwortzeit: "24 Stunden"
};
