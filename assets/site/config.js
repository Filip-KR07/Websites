/* Alle Einstellungen der Website an einer Stelle.
   Nach einer Änderung einfach speichern und hochladen – Texte auf allen Seiten passen sich an. */
window.SITE = {
  // Formspree (formspree.io): Formular anlegen und den Endpoint hier eintragen, z. B. "https://formspree.io/f/abcdwxyz".
  // Solange hier PLATZHALTER steht, öffnet das Anfrageformular das Mail-Programm mit allen Angaben (Anfrage per Mail).
  formEndpoint: "https://formspree.io/f/PLATZHALTER",

  // Stripe Payment Link über 499 €. Als Weiterleitung nach der Zahlung in Stripe eintragen:
  // https://kramar-studio.de/bezahlen.html?bezahlt=1
  stripePaymentLink: "https://buy.stripe.com/14A6oJd4s7pZ3xpb5UfIs00",

  // E-Mail-Adresse, an die Anfragen gehen (auch für den Mail-Fallback)
  email: "filipkramar77@gmail.com",

  // Echte Domain. Auf allen anderen Adressen (localhost, Vorschau) läuft das Formular im Vorschau-Modus und verschickt nichts.
  domain: "kramar-studio.de",

  // true = Kleinunternehmer nach § 19 UStG (keine USt). false = 499 € sind Endpreis inkl. 19 % USt.
  kleinunternehmer: true,

  preis: "499 €",
  lieferzeit: "7 Tagen",
  antwortzeit: "24 Stunden"
};
