import type { BudgetReport } from "../lib/budget";

interface Props {
  report: BudgetReport;
}

export function BudgetHud({ report }: Props) {
  const usage =
    report.remainingLicenseBudget != null
      ? 1 - report.remainingLicenseBudget / (report.licenseEurPerMonth + report.remainingLicenseBudget)
      : null;
  return (
    <div className="flex items-center gap-5 text-sm">
      <div>
        <div className="text-[10px] uppercase tracking-wider text-slate-500">
          Software €/Monat
        </div>
        <div className="font-mono text-base text-slate-100">
          {Math.round(report.licenseEurPerMonth)}
          {usage != null && (
            <span className="ml-1 text-[10px] text-slate-500">
              · {Math.round(usage * 100)}% Budget
            </span>
          )}
        </div>
        {report.ineffectiveLicenseEurPerMonth > 0 && (
          <div className="font-mono text-[10px] text-rust-400">
            davon ungenutzt: {Math.round(report.ineffectiveLicenseEurPerMonth)} €
          </div>
        )}
      </div>
      <div className="h-8 w-px bg-slate-700" />
      <div>
        <div className="text-[10px] uppercase tracking-wider text-slate-500">
          Impl-Tage
        </div>
        <div className="font-mono text-base text-slate-100">
          {Math.round(report.implementationDaysCommitted)}
          <span className="ml-1 text-[10px] text-beam-400">
            + {Math.round(report.implementationDaysPlanned)} geplant
          </span>
        </div>
      </div>
      {report.plannedLicenseEurPerMonth > 0 && (
        <>
          <div className="h-8 w-px bg-slate-700" />
          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-500">
              Geplant €/Monat
            </div>
            <div className="font-mono text-base text-beam-400">
              + {Math.round(report.plannedLicenseEurPerMonth)}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
