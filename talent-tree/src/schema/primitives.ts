export type NodeKind = "system" | "module" | "integration" | "capability";

export type EdgeKind = "prerequisite" | "recommendation" | "synergy" | "conflict";

export type Bereich =
  | "foundation"
  | "data-sync"
  | "marketing"
  | "sales"
  | "service-retention"
  | "automation-intelligence";

export const BereichMeta: Record<
  Bereich,
  { label: string; description: string; color: string }
> = {
  foundation: {
    label: "Foundation",
    description: "Wawi, Shop, Stammdaten – das Fundament jeder Kommerz-Operation.",
    color: "#94a3b8",
  },
  "data-sync": {
    label: "Daten & Sync",
    description: "Integrationen, Tracking, Data Layer – das Nervensystem.",
    color: "#60a5fa",
  },
  marketing: {
    label: "Marketing & Reichweite",
    description: "E-Mail, SMS, Ads, SEO – Sichtbarkeit & Outbound.",
    color: "#fbbf24",
  },
  sales: {
    label: "Sales & Conversion",
    description: "B2B-Features, Kundengruppen, Angebote – Umsatz-Hebel.",
    color: "#fb7185",
  },
  "service-retention": {
    label: "Service & Retention",
    description: "Support, Self-Service, Loyalty – Kunden halten.",
    color: "#2dd4bf",
  },
  "automation-intelligence": {
    label: "Automation & Intelligenz",
    description: "Workflows, KI, Recommendations – Skalierung.",
    color: "#a78bfa",
  },
};

export type JourneyPhase =
  | "awareness"
  | "acquisition"
  | "conversion"
  | "retention"
  | "service";

export const JourneyMeta: Record<
  JourneyPhase,
  { label: string; description: string; color: string }
> = {
  awareness: {
    label: "Awareness",
    description: "Erstkontakt: Reichweite, Markenbekanntheit, Discovery.",
    color: "#a78bfa",
  },
  acquisition: {
    label: "Acquisition",
    description: "Vom Interessenten zum Lead/Kunden.",
    color: "#60a5fa",
  },
  conversion: {
    label: "Conversion",
    description: "Erstkauf, Aktivierung, Onboarding.",
    color: "#fbbf24",
  },
  retention: {
    label: "Retention",
    description: "Wiederkauf, Loyalität, Frequenz erhöhen.",
    color: "#34d399",
  },
  service: {
    label: "Service",
    description: "Support, Returns, Care – Beziehung pflegen.",
    color: "#2dd4bf",
  },
};

export type ConfidenceLevel = "verified" | "assumed" | "estimated";

export type EffectDimensionKey = "time" | "revenue" | "risk" | "ux" | "data";

export const EffectDimensionMeta: Record<
  EffectDimensionKey,
  { label: string; short: string; description: string; color: string }
> = {
  time: {
    label: "Zeitersparnis",
    short: "Zeit",
    description: "Operativer Zeitgewinn pro Woche.",
    color: "#34d399",
  },
  revenue: {
    label: "Umsatz-Hebel",
    short: "Umsatz",
    description: "Conversion · AOV · Frequenz.",
    color: "#fbbf24",
  },
  risk: {
    label: "Risiko-Reduktion",
    short: "Risiko",
    description: "Fehler · Compliance · Ausfallsicherheit.",
    color: "#f87171",
  },
  ux: {
    label: "Kunden-/UX-Qualität",
    short: "UX",
    description: "Erlebnis, Friction, Selbstbedienbarkeit.",
    color: "#60a5fa",
  },
  data: {
    label: "Datenqualität",
    short: "Daten",
    description: "Konsistenz, Steuerbarkeit, Auswertbarkeit.",
    color: "#a78bfa",
  },
};

export type Rating = number;
