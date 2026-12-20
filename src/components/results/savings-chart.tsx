import type { Report } from "@/lib/engine/engine";
import { pct, selection, spendRows, textSummary, usd } from "@/lib/results-model";

/** Horizontal bars: today's spend, then what is left after each change. The optimised total sits below. */
export function SavingsChart({ report }: { report: Report }) {
  const sel = selection(report, null);
  const rows = spendRows(sel);
  const width = (v: number) => `${sel.current > 0 ? (v / sel.current) * 100 : 0}%`;

  return (
    <section aria-labelledby="h-wf" className="flex flex-col gap-4">
      <div>
        <h2 id="h-wf" className="text-lg font-semibold">Where the savings come from</h2>
        <p className="mt-1 text-sm text-muted">Each bar is what you would still pay a month. Changes apply in order, so nothing is counted twice.</p>
      </div>
      <figure data-bam="panel" className="m-0 flex flex-col gap-5 rounded-2xl border border-line bg-panel p-4 sm:p-6" aria-describedby="wf-sum">
        <ul aria-hidden="true" className="flex flex-col gap-5">
          {rows.map((r) => (
            <li key={r.label} className="flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-sm">{r.label} <span className="text-xs text-faint">{r.note}</span></span>
                <span data-bar-label className="text-sm tabular-nums">{usd(r.left)}</span>
              </div>
              <div className="h-5 rounded bg-panel-2">
                <div
                  data-bar-x
                  className={`h-full rounded ${r.saved > 0 ? "bg-good" : "bg-[var(--total)]"}`}
                  style={{ width: `max(4px, ${width(r.left)})`, transformOrigin: "left" }}
                />
              </div>
              {r.saved > 0 && <span className="text-xs text-good">Saves {usd(r.saved)} a month ({pct(r.saved, sel.current)})</span>}
            </li>
          ))}
        </ul>

        <div data-bar-label className="flex flex-col gap-3 rounded-xl border border-line bg-bg p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <div>
              <div className="text-[13px] text-muted">Optimised, a month</div>
              <div className="text-[28px] font-medium leading-tight tabular-nums tracking-[-0.01em]">{usd(sel.optimised)}</div>
            </div>
            <div className="text-sm text-good">{sel.saving > 0 ? `You keep ${usd(sel.saving)} a month (${pct(sel.saving, sel.current)})` : "Nothing to save here"}</div>
          </div>
          {sel.committed >= 0.005 && (
            <p className="rounded-lg border-[1.5px] border-dashed border-line px-3 py-2 text-[13px] text-muted">
              Meterline committed capacity, an assumption kept out of these totals: a flat 20% off would take a further <b className="font-medium text-fg">{usd(sel.committed)}</b> a month off.
            </p>
          )}
        </div>
      </figure>
      <p id="wf-sum" className="text-[13px] text-muted">{textSummary(sel)}</p>
    </section>
  );
}
