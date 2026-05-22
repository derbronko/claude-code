import type { CustomerProfile, NodeProfileEntry } from "../schema";
import { NODES } from "./catalog";

const entry = (
  nodeId: string,
  override: Partial<NodeProfileEntry>,
): [string, NodeProfileEntry] => {
  const base: NodeProfileEntry = {
    nodeId,
    status: {
      available: true,
      planned: false,
      present: false,
      effective: false,
    },
    level: 0,
    presentConfidence: "verified",
  };
  return [nodeId, { ...base, ...override, nodeId, status: { ...base.status, ...override.status } }];
};

const entries: Record<string, NodeProfileEntry> = Object.fromEntries([
  // Defaults zuerst: jeder Katalog-Node = "verfügbar".
  ...NODES.map((n) => entry(n.id, {})),

  // Overrides: konkrete Status aus dem Vinyl-Profil (Object.fromEntries:
  // späterer Eintrag gewinnt, also überschreiben diese die Defaults).

  // ── Wirksam & ausgebaut ─────────────────────────────────────────────
  entry("jtl-wawi", {
    status: { available: true, planned: false, present: true, effective: true },
    level: 3,
    notes: "Stammdaten sauber, mehrere Lager, EDI für 2 Top-Lieferanten.",
  }),
  entry("jtl-connector", {
    status: { available: true, planned: false, present: true, effective: true },
    level: 2,
  }),
  entry("jtl-wms", {
    status: { available: true, planned: false, present: true, effective: true },
    level: 2,
    notes: "Pick-by-Scan etabliert.",
  }),
  entry("jtl-shop", {
    status: { available: true, planned: false, present: true, effective: true },
    level: 2,
  }),
  entry("shop-b2b-features", {
    status: { available: true, planned: false, present: true, effective: true },
    level: 2,
    notes: "B2B-Login, Kundengruppenpreise live.",
  }),
  entry("shop-design", {
    status: { available: true, planned: false, present: true, effective: true },
    level: 2,
  }),
  entry("dsgvo-consent", {
    status: { available: true, planned: false, present: true, effective: true },
    level: 2,
  }),
  entry("int-product-sync", {
    status: { available: true, planned: false, present: true, effective: true },
    level: 2,
    notes: "Stündliche Sync, Bilder + Bestand.",
  }),
  entry("int-lead-to-wawi", {
    status: { available: true, planned: false, present: true, effective: true },
    level: 1,
    notes: "Webform-Leads landen automatisch in JTL als Kontakt.",
  }),
  entry("ga4", {
    status: { available: true, planned: false, present: true, effective: true },
    level: 1,
    notes: "Basis-Tracking, kein E-Commerce-Setup.",
    presentConfidence: "verified",
  }),

  // ── Vorhanden aber NICHT wirksam (ungenutztes Potenzial) ───────────
  entry("klaviyo", {
    status: { available: true, planned: false, present: true, effective: false },
    level: 1,
    notes:
      "Klaviyo-Account angelegt, aber keine produktiven Sends. Klassisches 'haben ohne nutzen'.",
  }),
  entry("klaviyo-forms", {
    status: { available: true, planned: false, present: true, effective: false },
    level: 1,
    notes: "Newsletter-Popup eingebaut, aber nie A/B-getestet.",
  }),
  entry("int-klaviyo-shop", {
    status: { available: true, planned: false, present: true, effective: false },
    level: 1,
    notes: "Tracking-Snippet sitzt, Events kommen, aber niemand wertet aus.",
  }),
  entry("klaviyo-flows", {
    status: { available: true, planned: false, present: true, effective: false },
    level: 0,
    notes: "Modul verfügbar, kein einziger Flow eingerichtet.",
  }),
  entry("jtl-eazyauction", {
    status: { available: true, planned: false, present: true, effective: false },
    level: 1,
    notes: "Lizenz aktiv, eBay-Verbindung steht, aber nicht aktiv beworben.",
  }),

  // ── Geplant ─────────────────────────────────────────────────────────
  entry("klaviyo-segmentation", {
    status: { available: true, planned: true, present: false, effective: false },
    plannedMeta: { targetDate: "2026-07-01", confidence: "assumed", note: "Q3" },
  }),
  entry("cap-welcome-flow", {
    status: { available: true, planned: true, present: false, effective: false },
    plannedMeta: { targetDate: "2026-07-01", confidence: "assumed" },
  }),
  entry("cap-abandoned-cart", {
    status: { available: true, planned: true, present: false, effective: false },
    plannedMeta: { targetDate: "2026-08-01", confidence: "assumed" },
  }),
  entry("int-klaviyo-jtl", {
    status: { available: true, planned: true, present: false, effective: false },
    plannedMeta: { targetDate: "2026-09-15", confidence: "estimated", note: "Q3/Q4" },
  }),
  entry("trusted-shops", {
    status: { available: true, planned: true, present: false, effective: false },
    plannedMeta: { targetDate: "2026-10-01", confidence: "estimated" },
  }),
  entry("ts-reviews", {
    status: { available: true, planned: true, present: false, effective: false },
    plannedMeta: { targetDate: "2026-10-15", confidence: "estimated" },
  }),
  entry("klaviyo-predictive", {
    status: { available: true, planned: true, present: false, effective: false },
    plannedMeta: { targetDate: "2027-01-01", confidence: "estimated", note: "Erst nach Sync stabil." },
  }),
  entry("cap-reorder-reminder", {
    status: { available: true, planned: true, present: false, effective: false },
    plannedMeta: { targetDate: "2027-02-01", confidence: "estimated", note: "Das Gold-Stück für B2B-Retention." },
  }),
  entry("int-ga4-shop", {
    status: { available: true, planned: true, present: false, effective: false },
    plannedMeta: { targetDate: "2026-06-15", confidence: "assumed" },
  }),
]);

export const VINYL_PROFILE: CustomerProfile = {
  id: "profile-vinyl",
  customer: "Bohl & Söhne Vinyl",
  industry: "Großhandel Bodenbeläge B2B",
  description:
    "Großhandel für Vinyl-, Designboden- und Klick-Parkett. Stark wiederkehrende B2B-Kundschaft (Verlegebetriebe, Architekten). Online sichtbar, aber Marketing-Automatisierung erst angerissen.",
  baselineSnapshot: {
    label: "Ist-Stand Q2/2026",
    capturedAt: "2026-05-01",
  },
  entries,
  budgetEurPerMonth: 600,
  implementationDayBudget: 90,
  notes:
    "Großes ungenutztes Potenzial bei Klaviyo. Wiederbestell-Reminder ist der größte einzelne Umsatz-Hebel laut Analyse.",
};
