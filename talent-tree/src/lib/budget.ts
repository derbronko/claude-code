import type { CatalogNode, CustomerProfile } from "../schema";

export interface BudgetReport {
  licenseEurPerMonth: number;
  plannedLicenseEurPerMonth: number;
  ineffectiveLicenseEurPerMonth: number; // present but not effective – paid but not used
  implementationDaysCommitted: number;
  implementationDaysPlanned: number;
  remainingLicenseBudget: number | null;
  remainingDayBudget: number | null;
}

export function computeBudget(
  profile: CustomerProfile,
  nodes: CatalogNode[],
): BudgetReport {
  let active = 0;
  let planned = 0;
  let ineffective = 0;
  let daysCommitted = 0;
  let daysPlanned = 0;

  for (const node of nodes) {
    const entry = profile.entries[node.id];
    if (!entry) continue;
    const lic = node.cost.licenseEurPerMonth;
    const days = node.cost.implementationDays;
    if (entry.status.present) {
      active += lic;
      daysCommitted += days;
      if (!entry.status.effective) ineffective += lic;
    } else if (entry.status.planned) {
      planned += lic;
      daysPlanned += days;
    }
  }
  return {
    licenseEurPerMonth: active,
    plannedLicenseEurPerMonth: planned,
    ineffectiveLicenseEurPerMonth: ineffective,
    implementationDaysCommitted: daysCommitted,
    implementationDaysPlanned: daysPlanned,
    remainingLicenseBudget:
      profile.budgetEurPerMonth != null
        ? profile.budgetEurPerMonth - active
        : null,
    remainingDayBudget:
      profile.implementationDayBudget != null
        ? profile.implementationDayBudget - daysCommitted - daysPlanned
        : null,
  };
}
