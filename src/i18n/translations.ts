// src/i18n/translations.ts
export type Lang = "en" | "de";

/** Define an explicit shape so TS checks KEYS, not literal values. */
type Categories = {
  moving_packing: string;
  driver: string;
  elderly_care: string;
  helping_pregnant: string;
  coach: string;
  clean_household: string;
  babysitter: string;
  pet_keeper: string;
  kitchen_helper: string;
  pick_packet: string;
  buy_medication: string;
};

export type Dictionary = {
  appName: string;
  language: string;
  selectLanguage: string;
  english: string;
  german: string;

  // Auth / nav
  login: string;
  signup: string;
  alreadyHaveAccount: string;
  myRequests: string;
  myOffers: string;
  willingToAssist: string;
  seekingAssistance: string;
  logout: string;
  chooseService: string;
  offerService: string;
  yourRequest: string;
  helperDetails: string;

  // Forms
  name: string;
  whatServiceOffering: string;
  whatAssistanceAsking: string;
  address: string;
  phoneNumber: string;
  idUploadPlaceholder: string;
  whenOffering: string;
  desiredDateTime: string;
  pickDateTime: string;
  submit: string;
  postOffer: string;
  notThreatAck: string;
  confirm: string;
  cancel: string;
  change: string;
  remove: string;
  selectDate: string;
  selectTime: string;

  // Account
  account: string;
  profile: string;
  fullName: string;
  email: string;
  saveChanges: string;
  changesSaved: string;
  sendPasswordReset: string;
  passwordResetEmailSent: string;
  dangerZone: string;
  deleteAccount: string;
  deleteAccountDesc: string;
  confirmDelete: string;
  ok: string;

  // Shared
  categories: Categories;
};

export const en: Dictionary = {
  appName: "InstaAssist",
  language: "Language",
  selectLanguage: "Select language",
  english: "English",
  german: "Deutsch",

  // Auth / nav
  login: "Log In",
  signup: "Sign Up",
  alreadyHaveAccount: "ALREADY HAVE AN ACCOUNT?",
  myRequests: "My Requests",
  myOffers: "My Offers",
  willingToAssist: "Willing to Assist",
  seekingAssistance: "Seeking Assistance",
  logout: "Log Out",
  chooseService: "Choose a Service",
  offerService: "Offer a Service",
  yourRequest: "Your Request",
  helperDetails: "Helper Details",

  // Forms
  name: "Name",
  whatServiceOffering: "What kind of service are you offering?",
  whatAssistanceAsking: "What kind of assistance are you asking for?",
  address: "Address",
  phoneNumber: "Phone Number",
  idUploadPlaceholder: "ID upload placeholder — we’ll add a file picker later.",
  whenOffering: "When are you offering the service?",
  desiredDateTime: "Desired Date and Time",
  pickDateTime: "Pick date & time",
  submit: "Submit",
  postOffer: "Post the Offer",
  notThreatAck: "Do you acknowledge that you are not a threat to the user?",
  confirm: "Confirm",
  cancel: "Cancel",
  change: "Change",
  remove: "Remove",
  selectDate: "Select Date",
  selectTime: "Select Time",

  // Account
  account: "Account",
  profile: "Profile",
  fullName: "Full Name",
  email: "Email",
  saveChanges: "Save changes",
  changesSaved: "Changes saved",
  sendPasswordReset: "Send password reset email",
  passwordResetEmailSent: "Password reset email sent",
  dangerZone: "Danger Zone",
  deleteAccount: "Delete account",
  deleteAccountDesc: "This will permanently remove your account and all data.",
  confirmDelete: "Yes, delete",
  ok: "OK",

  // Categories
  categories: {
    moving_packing: "Moving out / Packing",
    driver: "Driver",
    elderly_care: "Helpinghand for Elderly",
    helping_pregnant: "Helpinghand for Pregnant",
    coach: "Coach",
    clean_household: "Clean Household",
    babysitter: "Babysitter",
    pet_keeper: "Pet Keeper",
    kitchen_helper: "Kitchen Helper",
    pick_packet: "Pick my Packet",
    buy_medication: "Buy my Medication",
  },
};

export const de: Dictionary = {
  appName: "InstaAssist",
  language: "Sprache",
  selectLanguage: "Sprache wählen",
  english: "Englisch",
  german: "Deutsch",

  // Auth / nav
  login: "Anmelden",
  signup: "Registrieren",
  alreadyHaveAccount: "BEREITS EIN KONTO?",
  myRequests: "Meine Anfragen",
  myOffers: "Meine Angebote",
  willingToAssist: "Bereit zu helfen",
  seekingAssistance: "Ich suche Hilfe",
  logout: "Abmelden",
  chooseService: "Dienst auswählen",
  offerService: "Dienst anbieten",
  yourRequest: "Deine Anfrage",
  helperDetails: "Helfer-Details",

  // Forms
  name: "Name",
  whatServiceOffering: "Welche Dienstleistung bietest du an?",
  whatAssistanceAsking: "Welche Hilfe benötigst du?",
  address: "Adresse",
  phoneNumber: "Telefonnummer",
  idUploadPlaceholder:
    "Platzhalter für Ausweis-Upload — Dateiupload fügen wir später hinzu.",
  whenOffering: "Wann bietest du den Dienst an?",
  desiredDateTime: "Gewünschtes Datum und Uhrzeit",
  pickDateTime: "Datum & Uhrzeit wählen",
  submit: "Absenden",
  postOffer: "Angebot veröffentlichen",
  notThreatAck:
    "Bestätigst du, dass du keine Gefahr für den Nutzer darstellst?",
  confirm: "Bestätigen",
  cancel: "Abbrechen",
  change: "Ändern",
  remove: "Entfernen",
  selectDate: "Datum wählen",
  selectTime: "Uhrzeit wählen",

  // Account
  account: "Konto",
  profile: "Profil",
  fullName: "Vollständiger Name",
  email: "E-Mail",
  saveChanges: "Änderungen speichern",
  changesSaved: "Änderungen gespeichert",
  sendPasswordReset: "E-Mail zum Zurücksetzen senden",
  passwordResetEmailSent: "E-Mail zum Zurücksetzen wurde gesendet",
  dangerZone: "Gefahrenbereich",
  deleteAccount: "Konto löschen",
  deleteAccountDesc: "Dies löscht dein Konto und alle Daten dauerhaft.",
  confirmDelete: "Ja, löschen",
  ok: "OK",

  // Categories
  categories: {
    moving_packing: "Umzug / Packen",
    driver: "Fahrer",
    elderly_care: "Hilfe für Senioren",
    helping_pregnant: "Hilfe für Schwangere",
    coach: "Coach",
    clean_household: "Haushalt reinigen",
    babysitter: "Babysitter",
    pet_keeper: "Tierbetreuung",
    kitchen_helper: "Küchenhilfe",
    pick_packet: "Paket abholen",
    buy_medication: "Medikamente kaufen",
  },
};

export const dictionaries = { en, de } as const;

/** Permissive so `.dot` paths work (e.g. "categories.clean_household"). */
export type Key = string;
