/* Alle Einstellungen an einer Stelle. Nach Änderungen einfach neu hochladen. */
window.SITE = {
  // Hierhin gehen Anfragen und Widerrufe.
  email: "filipkramar77@gmail.com",

  // Optional: Formspree-Adresse (z. B. "https://formspree.io/f/abcdwxyz").
  // Leer = Formulare öffnen das E-Mail-Programm mit fertig ausgefüllter Nachricht.
  // Mit Adresse = Formulare senden direkt im Hintergrund (Datenschutz-Abschnitt dann ergänzen, siehe README).
  formEndpoint: "",

  // Stripe Payment Link über 499 €. In Stripe als Weiterleitung nach Zahlung eintragen:
  // https://kramar-studio.de/bezahlen.html?bezahlt=1
  stripePaymentLink: "https://buy.stripe.com/14A6oJd4s7pZ3xpb5UfIs00",

  // true = Kleinunternehmer nach § 19 UStG (keine Umsatzsteuer ausgewiesen)
  kleinunternehmer: true,

  preis: "499 €",
  lieferzeit: "7 Tagen",
  antwortzeit: "24 Stunden"
};
