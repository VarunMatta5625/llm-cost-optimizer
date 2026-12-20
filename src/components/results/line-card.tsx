import { catalog } from "@/lib/engine/catalog";
import type { LineResult } from "@/lib/engine/engine";
import { alternativeNote, pointChange, pointsText, recommendedName, topOptions, usd, volumeText, whyText } from "@/lib/results-model";
import { InferredBadge } from "../line-editor";
import { Scatter } from "./scatter";

/** One workload line: what changes, why, and (folded away) how the options compare. */
export function LineCard({ r, name, qualityInferred }: { r: LineResult; name: string; qualityInferred: boolean }) {
  const delta = pointChange(r, catalog);
  const why = whyText(r, catalog);
  const note = alternativeNote(r, catalog);
  const options = topOptions(r, catalog);

  return (
    <article data-card className="flex flex-col gap-3 rounded-2xl border border-line bg-panel p-4 sm:p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-base font-semibold">{name}</h3>
        <span className="font-mono text-[15px] text-good">{r.savings > 0 ? `saves ${usd(r.savings)}` : "no saving"}</span>
      </div>

      <p className="-mt-2 text-xs text-faint">{volumeText(r.line)}</p>

      <div className="grid gap-2 sm:grid-cols-2">
        <div className="rounded-[10px] bg-panel-2 p-3">
          <div className="text-xs text-muted">Today</div>
          <div className="text-sm">{catalog.models[r.line.model].name}</div>
          <div className="font-mono text-sm text-muted">{usd(r.current)} a month</div>
        </div>
        <div className="rounded-[10px] bg-panel-2 p-3">
          <div className="text-xs text-muted">Recommended</div>
          <div className="text-sm">{recommendedName(r, catalog)}</div>
          <div className="font-mono text-sm text-muted">
            {usd(r.plan.cost.final)} a month
            {delta !== null && delta !== 0 && <span className="ml-2 font-sans text-xs text-faint">{pointsText(delta)}</span>}
          </div>
        </div>
      </div>

      <p className="text-sm text-muted">
        <span className="text-fg">Bar: {why.bar}</span> {qualityInferred && <InferredBadge />} {why.rest}
      </p>
      {note && <p className="text-[13px] text-faint">{note}</p>}

      {options.length > 0 && (
        <details className="border-t border-line pt-1">
          <summary className="flex min-h-11 items-center justify-between text-sm text-muted">
            Compare the top options
            <svg className="chev flex-none" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--muted)" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
          </summary>
          <ul className="mt-1 flex flex-col">
            {options.map((o) => (
              <li key={o.name} className="flex flex-col gap-1 border-t border-line py-3 first:border-t-0">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-medium">{o.name}</div>
                    <div className="text-xs text-faint">{o.provider} · ${o.price} per 1M in/out</div>
                  </div>
                  <span className="flex-none font-mono text-[15px]">{usd(o.cost)}<span className="text-xs text-faint">/mo</span></span>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
                  {o.picked && <span className="rounded-[5px] bg-pri px-[7px] py-px text-[11px] font-semibold text-pri-fg">PICKED</span>}
                  <span className="rounded-md border border-line px-2 py-0.5 text-xs font-medium capitalize text-fg">{o.tier}</span>
                  <span>{o.tradeOff}</span>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-1 text-xs text-faint">Quality is one general benchmark, not a test on your task. Test before switching. Models without a score are never recommended.</p>
          <details className="mt-2">
            <summary className="flex min-h-11 items-center justify-between text-sm text-muted">
              Show cost against quality
              <svg className="chev flex-none" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--muted)" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
            </summary>
            <Scatter r={r} />
          </details>
        </details>
      )}
    </article>
  );
}
