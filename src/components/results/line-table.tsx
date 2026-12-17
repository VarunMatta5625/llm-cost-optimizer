import { catalog } from "@/lib/engine/catalog";
import { COMMITTED_DISCOUNT, type Report } from "@/lib/engine/engine";
import { alternativeNote, pointChange, recommendedName, usd } from "@/lib/results-model";
import { InferredBadge } from "../line-editor";

const QUALITY_LABEL = { frontier: "frontier", good: "good enough", cheapest: "cheapest" } as const;
const mono = "font-mono";

export function LineTable({
  report, names, qualityInferred,
}: { report: Report; names: string[]; qualityInferred: boolean[] }) {
  return (
    <section aria-labelledby="h-break" className="flex flex-col gap-3.5">
      <h2 id="h-break" className="text-lg font-semibold">Per-line breakdown</h2>
      <div className="overflow-x-auto rounded-2xl border border-line bg-panel">
        <table className="w-full min-w-[960px] border-separate border-spacing-0 text-sm">
          <thead>
            <tr className="text-left text-xs font-medium uppercase tracking-wide text-muted">
              <th scope="col" className="w-[15%] p-3.5">Line</th>
              <th scope="col" className="w-[15%] p-3.5">Today</th>
              <th scope="col" className="w-[17%] p-3.5">Recommended</th>
              <th scope="col" className="w-[10%] p-3.5 text-right">Saving / mo</th>
              <th scope="col" className="w-[43%] p-3.5">Why, and the option not picked</th>
            </tr>
          </thead>
          <tbody>
            {report.lines.map((r, i) => {
              const delta = pointChange(r, catalog);
              const needed = catalog.minScore[r.line.task][r.line.quality];
              const note = alternativeNote(r, catalog);
              return (
                <tr key={i} className="align-top">
                  <th scope="row" className="border-t border-line p-3.5 text-left font-medium">{names[i]}</th>
                  <td className="border-t border-line p-3.5">
                    <div>{catalog.models[r.line.model].name}</div>
                    <div className={`${mono} text-muted`}>{usd(r.current)}</div>
                  </td>
                  <td className="border-t border-line p-3.5">
                    <div>{recommendedName(r, catalog)}</div>
                    <div className={`${mono} text-muted`}>{usd(r.plan.cost.final)}</div>
                    <div className="text-xs text-faint">{delta === null ? "No model change" : `${delta < 0 ? "−" : "+"}${Math.abs(delta)} points`}</div>
                  </td>
                  <td className={`border-t border-line p-3.5 text-right ${mono} text-good`}>{usd(r.savings)}</td>
                  <td className="border-t border-line p-3.5">
                    <div className="flex flex-col gap-1.5 text-muted">
                      <span>
                        <span className="text-fg">Quality bar: {QUALITY_LABEL[r.line.quality]}</span>{" "}
                        {qualityInferred[i] && <InferredBadge />}, {needed} for {r.line.task}. {r.reason}
                      </span>
                      {note && <span className="text-[13px] text-faint">{note}</span>}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="font-semibold">
              <th scope="row" className="border-t border-line p-3.5 text-left">Total</th>
              <td className={`border-t border-line p-3.5 ${mono}`}>{usd(report.current)}</td>
              <td className={`border-t border-line p-3.5 ${mono}`}>{usd(report.optimised)}</td>
              <td className={`border-t border-line p-3.5 text-right ${mono} text-good`}>{usd(report.savings)}</td>
              <td className="border-t border-line p-3.5" />
            </tr>
          </tfoot>
        </table>
      </div>
      <div className="flex items-start gap-3 rounded-[14px] border-[1.5px] border-dashed border-line px-4 py-3.5">
        <span className="flex-none rounded-[5px] bg-panel-2 px-[7px] py-px text-[11px] font-semibold tracking-wider text-muted">ASSUMPTION, NOT IN TOTALS</span>
        <span className="text-sm">
          Meterline&apos;s flat {COMMITTED_DISCOUNT * 100}% off would save a further{" "}
          <b className={mono}>{usd(report.committedExtra)}/month</b>{" "}
          <span className="text-muted">on your optimised {usd(report.optimised)}. Real terms depend on volume and contract length.</span>
        </span>
      </div>
    </section>
  );
}
