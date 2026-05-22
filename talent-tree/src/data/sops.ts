import type { SOP } from "../schema";

export const SOPS: SOP[] = [
  {
    id: "sop-product-sync",
    code: "SOP-PROD-001",
    name: "Produktdaten-Pflege JTL → Webshop",
    summary:
      "Stammdaten zentral in JTL Wawi pflegen und konsistent in den Webshop synchronisieren.",
    labels: ["Produktdaten", "Sync", "Foundation"],
    estimatedHours: 12,
    requirements: [
      { label: "JTL-Connector lizenziert & verbunden" },
      { label: "Kategorie-Struktur im Shop entspricht JTL" },
      { label: "Verantwortliche/r benannt (Data Owner)" },
    ],
    prerequisites: ["sop-data-owner"],
    deliverables: [
      { label: "Synchronisationszyklus dokumentiert (Cron/Intervall)" },
      { label: "Mapping-Tabelle Attribut → Shop-Feld" },
      { label: "Eskalations-Runbook bei Sync-Fehlern" },
    ],
    steps: [
      "Mapping-Tabelle in Wawi-Attribute pflegen",
      "Connector-Job konfigurieren (Intervall, Mengen)",
      "Testlauf mit 5 Produkten",
      "Monitoring-Hook (Sync-Log → Alerting)",
      "Rollout & Übergabe an Data Owner",
    ],
    checklist: [
      { id: "ck1", label: "Connector-Verbindung getestet", done: false },
      { id: "ck2", label: "Mapping-Tabelle gepflegt", done: false },
      { id: "ck3", label: "5-Produkt-Testlauf erfolgreich", done: false },
      { id: "ck4", label: "Monitoring aktiv", done: false },
      { id: "ck5", label: "Runbook abgelegt", done: false },
    ],
  },
  {
    id: "sop-data-owner",
    code: "SOP-ORG-001",
    name: "Data Owner benennen",
    summary:
      "Verantwortliche Person für Stammdaten-Qualität definieren, mit Rechten und SLA.",
    labels: ["Organisation", "Governance"],
    estimatedHours: 2,
    requirements: [{ label: "Stakeholder-Zustimmung Geschäftsleitung" }],
    deliverables: [
      { label: "Rollen-Steckbrief (Aufgaben, Rechte, KPIs)" },
      { label: "Eskalationspfad" },
    ],
    steps: [
      "Stakeholder-Workshop (30 Min)",
      "Rollensteckbrief entwerfen",
      "Freigabe Geschäftsleitung",
      "Ankündigung intern",
    ],
    checklist: [
      { id: "do1", label: "Person benannt", done: false },
      { id: "do2", label: "Rechte gesetzt", done: false },
      { id: "do3", label: "Team informiert", done: false },
    ],
  },
  {
    id: "sop-welcome-flow",
    code: "SOP-MKT-001",
    name: "Klaviyo Welcome-Flow",
    summary:
      "Automatisierte Begrüßungs-Sequenz für Newsletter-Anmelder mit Brand-Story und erstem Anreiz.",
    labels: ["Klaviyo", "Flow", "Onboarding"],
    estimatedHours: 8,
    requirements: [
      { label: "Klaviyo-Account aktiv" },
      { label: "Newsletter-Form auf der Webseite" },
      { label: "Brand-Story & visuelles Konzept" },
    ],
    prerequisites: ["sop-klaviyo-onboarding"],
    deliverables: [
      { label: "3-stufige Flow (T+0, T+3, T+7)" },
      { label: "Performance-Dashboard (OR, CTR, RPR)" },
    ],
    steps: [
      "Form-Trigger anlegen",
      "Mail 1: Begrüßung + Story",
      "Mail 2: Beweis (Cases, Zertifikate)",
      "Mail 3: Erster Anreiz (Sample, Beratung)",
      "A/B Test Betreffzeilen",
      "Live-Schaltung & Monitoring",
    ],
    checklist: [
      { id: "wf1", label: "Form-Trigger live", done: false },
      { id: "wf2", label: "Mail 1 final", done: false },
      { id: "wf3", label: "Mail 2 final", done: false },
      { id: "wf4", label: "Mail 3 final", done: false },
      { id: "wf5", label: "A/B Test gestartet", done: false },
    ],
  },
  {
    id: "sop-klaviyo-onboarding",
    code: "SOP-MKT-000",
    name: "Klaviyo-Setup",
    summary:
      "Grundeinrichtung Klaviyo-Account, Domain-Verifikation, Tracking-Snippet, Form.",
    labels: ["Klaviyo", "Setup"],
    estimatedHours: 4,
    requirements: [
      { label: "DNS-Zugang für Domain-Authentication" },
      { label: "Webshop-Code-Zugang" },
    ],
    deliverables: [
      { label: "DKIM/SPF/DMARC eingerichtet" },
      { label: "Tracking-Snippet auf allen Shop-Seiten" },
      { label: "Initiale Newsletter-Form (Embedded oder Popup)" },
    ],
    steps: [
      "Account erstellen, Brand-Settings",
      "Domain-Auth (DKIM, SPF) konfigurieren",
      "Tracking-Snippet einbauen",
      "Form anlegen, DSGVO-Double-Opt-In aktivieren",
      "Test-Sendung an internes Team",
    ],
    checklist: [
      { id: "k1", label: "Domain authentifiziert", done: false },
      { id: "k2", label: "Tracking live", done: false },
      { id: "k3", label: "Form publiziert", done: false },
      { id: "k4", label: "Test-Sendung erfolgreich", done: false },
    ],
  },
  {
    id: "sop-abandoned-cart",
    code: "SOP-MKT-002",
    name: "Verlassener-Warenkorb-Flow",
    summary:
      "Recovery-Sequenz für nicht abgeschlossene Käufe, mit Reminder, Hilfe und letztem Anreiz.",
    labels: ["Klaviyo", "Flow", "Conversion"],
    estimatedHours: 6,
    requirements: [
      { label: "Klaviyo-Onsite-Tracking aktiv" },
      { label: "Produkt-Feed im Mail-Template nutzbar" },
    ],
    prerequisites: ["sop-klaviyo-onboarding"],
    deliverables: [
      { label: "3-stufige Flow (T+1h, T+24h, T+72h)" },
      { label: "Lift-Messung gegen Control-Gruppe" },
    ],
    steps: [
      "Trigger: Started Checkout (kein Placed Order)",
      "Mail 1: Reminder mit Cart-Inhalt",
      "Mail 2: Hilfe & Beratungsangebot",
      "Mail 3: Letzter Anreiz (zeitlich begrenzt)",
      "Suppression-Logik (kein Versand an Käufer)",
    ],
    checklist: [
      { id: "ab1", label: "Trigger sauber", done: false },
      { id: "ab2", label: "Produkt-Block dynamisch", done: false },
      { id: "ab3", label: "Suppression aktiv", done: false },
      { id: "ab4", label: "Control-Gruppe gesetzt", done: false },
    ],
  },
  {
    id: "sop-reorder-reminder",
    code: "SOP-B2B-001",
    name: "Wiederbestell-Reminder B2B",
    summary:
      "Erkennt Wiederbestell-Zyklen pro Kunde/Produkt und versendet kontextuelle Erinnerungen.",
    labels: ["B2B", "Klaviyo", "Predictive", "Retention"],
    estimatedHours: 14,
    requirements: [
      { label: "Bestellhistorie aus JTL in Klaviyo synchronisiert" },
      { label: "Kunden-Segmente nach Bestellfrequenz" },
      { label: "Produkt-Verbrauchszyklus geschätzt" },
    ],
    prerequisites: ["sop-klaviyo-jtl-sync", "sop-segmentation-b2b"],
    deliverables: [
      { label: "Predictive-Trigger pro Kunde × Produkt" },
      { label: "Quick-Order-Link im Mail (vorausgefüllter Warenkorb)" },
      { label: "Opt-Out-Logik" },
    ],
    steps: [
      "Bestellhistorie-Mapping prüfen",
      "Zyklus-Logik definieren (heuristisch oder Predictive)",
      "Mail-Template mit Quick-Order-Link",
      "Test mit 5 Pilot-Kunden",
      "Monitoring (Re-Order-Rate vs. Baseline)",
    ],
    checklist: [
      { id: "rr1", label: "Bestellhistorie in Klaviyo", done: false },
      { id: "rr2", label: "Zyklus-Logik dokumentiert", done: false },
      { id: "rr3", label: "Quick-Order-Link funktioniert", done: false },
      { id: "rr4", label: "Pilot abgeschlossen", done: false },
      { id: "rr5", label: "Reporting live", done: false },
    ],
  },
  {
    id: "sop-klaviyo-jtl-sync",
    code: "SOP-INT-001",
    name: "Klaviyo ↔ JTL Datensync",
    summary:
      "Kunden- und Bestelldaten aus JTL nach Klaviyo replizieren – Basis für Segmentierung & Trigger.",
    labels: ["Integration", "Sync"],
    estimatedHours: 16,
    requirements: [
      { label: "JTL-Connector oder Middleware (z.B. Make)" },
      { label: "DSGVO-Mapping geprüft" },
    ],
    deliverables: [
      { label: "Sync-Jobs (Kunden, Bestellungen, Produkte)" },
      { label: "Field-Mapping JTL → Klaviyo Properties" },
      { label: "Fehler-Alerting" },
    ],
    steps: [
      "Mapping definieren",
      "Initial-Sync (Bulk)",
      "Inkrementeller Sync (Webhook/Cron)",
      "DSGVO-Check (Opt-In State)",
      "Monitoring",
    ],
    checklist: [
      { id: "kj1", label: "Mapping fertig", done: false },
      { id: "kj2", label: "Initial-Sync abgeschlossen", done: false },
      { id: "kj3", label: "Inkrementell läuft", done: false },
      { id: "kj4", label: "DSGVO ok", done: false },
    ],
  },
  {
    id: "sop-segmentation-b2b",
    code: "SOP-MKT-003",
    name: "B2B-Segmentierung",
    summary:
      "Kunden in B2B-Kontext nach Branche, Volumen, Frequenz und Lebenszyklus segmentieren.",
    labels: ["Klaviyo", "Segmentierung", "B2B"],
    estimatedHours: 6,
    requirements: [
      { label: "Kunden-Daten in Klaviyo vorhanden" },
      { label: "Definierte Segmentierungs-Kriterien" },
    ],
    deliverables: [
      { label: "Segmente: New-B2B, Active-B2B, At-Risk, Dormant" },
      { label: "Versorgung mit Properties" },
    ],
    steps: [
      "Workshop: Welche Segmente brauchen wir?",
      "Klaviyo-Segments anlegen",
      "Properties pflegen / berechnen",
      "Validierung gegen JTL-Daten",
    ],
    checklist: [
      { id: "sg1", label: "Segmente definiert", done: false },
      { id: "sg2", label: "Properties live", done: false },
      { id: "sg3", label: "Validiert", done: false },
    ],
  },
  {
    id: "sop-b2b-login",
    code: "SOP-SHOP-001",
    name: "B2B-Login & Kundengruppen-Preise",
    summary:
      "Geschützter Shop-Bereich mit individuellen Preisen, Staffeln und Sortiment pro Kundengruppe.",
    labels: ["Shop", "B2B", "Sales"],
    estimatedHours: 20,
    requirements: [
      { label: "Kundengruppen in JTL Wawi gepflegt" },
      { label: "Shop-Template B2B-fähig" },
    ],
    deliverables: [
      { label: "Login-Strecke (Registrierung, Freischaltung)" },
      { label: "Preis-Anzeige Brutto/Netto-Toggle" },
      { label: "Kundengruppen-spezifische Inhalte" },
    ],
    steps: [
      "Registrierungs-Form mit Pflichtfeldern (USt-ID)",
      "Freischaltungs-Prozess (manuell vs. automatisch)",
      "Preisanzeige-Logik",
      "Test mit Pilot-Kunden",
    ],
    checklist: [
      { id: "bl1", label: "Registrierung live", done: false },
      { id: "bl2", label: "Freischaltung definiert", done: false },
      { id: "bl3", label: "Preisanzeige korrekt", done: false },
      { id: "bl4", label: "Pilot ok", done: false },
    ],
  },
  {
    id: "sop-quick-order",
    code: "SOP-SHOP-002",
    name: "Quick-Order-Formular B2B",
    summary:
      "Schnelles Bestellformular für Bestandskunden: SKU-Eingabe, Bulk-Upload, Wiederholungs-Carts.",
    labels: ["Shop", "B2B", "Conversion"],
    estimatedHours: 12,
    requirements: [{ label: "B2B-Login aktiv" }, { label: "SKU-Logik im Shop" }],
    prerequisites: ["sop-b2b-login"],
    deliverables: [
      { label: "SKU-Search mit Autocomplete" },
      { label: "CSV-Upload" },
      { label: "Bestellhistorie wiederverwenden" },
    ],
    steps: [
      "UI-Mockup",
      "SKU-Autocomplete-Endpoint",
      "Cart-Upload-Logik",
      "Re-Order-Funktion aus Historie",
    ],
    checklist: [
      { id: "qo1", label: "SKU-Search live", done: false },
      { id: "qo2", label: "CSV-Upload getestet", done: false },
      { id: "qo3", label: "Re-Order funktioniert", done: false },
    ],
  },
  {
    id: "sop-ga4-ecommerce",
    code: "SOP-ANL-001",
    name: "GA4 E-Commerce-Tracking",
    summary:
      "GA4 mit kompletten E-Commerce-Events: Impressions, Add-to-Cart, Checkout-Steps, Purchase.",
    labels: ["Analytics", "Tracking"],
    estimatedHours: 8,
    requirements: [
      { label: "GA4-Property eingerichtet" },
      { label: "Consent-Tool aktiv" },
    ],
    deliverables: [
      { label: "DataLayer mit allen E-Com-Events" },
      { label: "Funnel-Reports konfiguriert" },
    ],
    steps: [
      "DataLayer-Spezifikation",
      "Implementierung (GTM oder direkt)",
      "Test mit DebugView",
      "Reports anlegen",
    ],
    checklist: [
      { id: "ga1", label: "DataLayer komplett", done: false },
      { id: "ga2", label: "Debug-View grün", done: false },
      { id: "ga3", label: "Reports verlinkt", done: false },
    ],
  },
  {
    id: "sop-trusted-reviews",
    code: "SOP-SVC-001",
    name: "Trusted Shops Review-Einsammlung",
    summary:
      "Automatisierte Review-Anfrage nach Versand, optional mit Klaviyo-Flow für Erinnerung.",
    labels: ["Service", "Reviews", "Retention"],
    estimatedHours: 5,
    requirements: [
      { label: "Trusted Shops aktiviert" },
      { label: "Versand-Status aus JTL verfügbar" },
    ],
    deliverables: [
      { label: "Trigger nach Versand → Review-Mail" },
      { label: "Erinnerung nach 7 Tagen" },
    ],
    steps: [
      "Trigger konfigurieren",
      "Mail-Template anpassen",
      "Optional: Klaviyo-Reminder",
    ],
    checklist: [
      { id: "tr1", label: "Trigger aktiv", done: false },
      { id: "tr2", label: "Mail-Template ok", done: false },
    ],
  },
];
