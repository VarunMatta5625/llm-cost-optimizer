import type { Catalog } from "./engine/catalog";
import type { Report } from "./engine/engine";
import { QUIET_COPY, quietReason, usd, type QuietReason } from "./results-model";

/** The words a shared report is introduced with: page title, preview text and image. */
export function shareSummary(report: Report, catalog: Catalog): { headline: string; detail: string; quiet: QuietReason | null } {
  const quiet = quietReason(report, catalog);
  if (quiet) {
    return {
      quiet,
      headline: `${QUIET_COPY[quiet].title}: LLM API costs checked`,
      detail: `${usd(report.current)} a month today. ${QUIET_COPY[quiet].theirs}`,
    };
  }
  const pct = report.current > 0 ? Math.round((report.savings / report.current) * 100) : 0;
  return {
    quiet,
    headline: `Save ${usd(report.savings)} a month on LLM APIs`,
    detail: `${usd(report.current)} today, ${usd(report.optimised)} optimised: ${pct}% less, ${usd(report.savings * 12)} a year.`,
  };
}
