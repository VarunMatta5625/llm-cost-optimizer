import { LOW_SAVINGS, type Report } from "./engine/engine";
import { usd } from "./results-model";

/** The words a shared report is introduced with: page title, preview text and image. */
export function shareSummary(report: Report): { headline: string; detail: string; worthIt: boolean } {
  const worthIt = report.savings >= LOW_SAVINGS;
  const pct = report.current > 0 ? Math.round((report.savings / report.current) * 100) : 0;
  return worthIt
    ? {
        worthIt,
        headline: `Save ${usd(report.savings)} a month on LLM APIs`,
        detail: `${usd(report.current)} today, ${usd(report.optimised)} optimised: ${pct}% less, ${usd(report.savings * 12)} a year.`,
      }
    : {
        worthIt,
        headline: "This LLM setup is already efficient",
        detail: `${usd(report.current)} a month, close to the cheapest setup that meets its quality bar.`,
      };
}
