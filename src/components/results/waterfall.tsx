import type { Report } from "@/lib/engine/engine";
import { axisLabel, niceMax, selection, textSummary, usd, waterfallBars } from "@/lib/results-model";

const H = 260;

export function Waterfall({ report }: { report: Report }) {
  const sel = selection(report, null);
  const bars = waterfallBars(sel);
  const max = niceMax(sel.current);
  const y = (v: number) => `${(v / max) * 100}%`;
  const ticks = Array.from({ length: 6 }, (_, i) => (i * max) / 5);

  return (
    <section aria-labelledby="h-wf" className="flex flex-col gap-4">
      <div>
        <h2 id="h-wf" className="text-lg font-semibold">Where the savings come from</h2>
        <p className="mt-1 text-sm text-muted">Each lever applies to what the one before left, so nothing is counted twice.</p>
      </div>
      <figure data-bam="panel" className="m-0 rounded-2xl border border-line bg-panel p-4 sm:p-6" aria-describedby="wf-sum">
        {/* Phone: the same numbers as rows, so nothing scrolls sideways. */}
        <ul aria-hidden="true" className="flex flex-col gap-3.5 md:hidden">
          {bars.filter((b) => b.kind !== "gap").map((b) => {
            const pctOf = (v: number) => `${(v / sel.current) * 100}%`;
            const dash = b.kind === "dash";
            const zero = b.kind === "step" && b.high - b.low < 1e-9;
            return (
              <li key={b.label} className={dash ? "mt-1.5 flex flex-col gap-1.5 rounded-xl border-[1.5px] border-dashed border-line p-3" : "flex flex-col gap-1.5"}>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-sm">{b.label} <span className="text-xs text-faint">{b.note}</span></span>
                  <span className={`font-mono text-sm ${b.kind === "step" && !zero ? "text-good" : zero ? "text-faint" : ""}`}>{b.kind === "total" ? usd(b.amount) : usd(-b.amount)}</span>
                </div>
                <div className="relative h-3 rounded-[3px] bg-panel-2">
                  <div
                    data-bar-x
                    className={`absolute inset-y-0 rounded-[3px] ${b.kind === "total" ? "bg-[var(--total)]" : dash ? "border-[1.5px] border-dashed border-muted" : zero ? "bg-muted" : "bg-good"}`}
                    style={{ left: pctOf(b.low), width: `max(3px, ${pctOf(b.high - b.low)})`, transformOrigin: "left" }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
        <div className="hidden gap-2.5 md:flex md:overflow-x-auto">
          <div aria-hidden="true" className="relative mt-6 w-12 flex-none" style={{ height: H }}>
            {ticks.map((t) => (
              <span key={t} className="absolute right-2 translate-y-1/2 font-mono text-xs text-faint" style={{ bottom: y(t) }}>{axisLabel(t)}</span>
            ))}
          </div>
          <div className="flex min-w-[520px] flex-1 flex-col gap-2.5">
            <div aria-hidden="true" className="relative mt-6" style={{ height: H }}>
              {ticks.map((t) => <span key={t} className="absolute inset-x-0 border-t border-line" style={{ bottom: y(t) }} />)}
              <div className="absolute inset-0 grid gap-3.5" style={{ gridTemplateColumns: `repeat(${bars.length}, minmax(0, 1fr))` }}>
                {bars.map((b, i) => {
                  if (b.kind === "gap") return <div key={i} />;
                  const zero = b.kind === "step" && b.high - b.low < 1e-9;
                  const fill =
                    b.kind === "total" ? "bg-[var(--total)]"
                    : b.kind === "dash" ? "border-[1.5px] border-dashed border-muted bg-[repeating-linear-gradient(135deg,transparent_0_5px,var(--line)_5px_7px)]"
                    : zero ? "bg-muted" : "bg-good";
                  return (
                    <div key={b.label} className="relative">
                      <div data-bar className={`absolute inset-x-[12%] rounded ${fill}`} style={{ bottom: y(b.low), height: zero ? 2 : y(b.high - b.low), minHeight: 2, transformOrigin: "bottom" }} />
                      {b.level !== null && <span className="absolute left-[88%] w-[calc(24%+14px)] border-t border-dashed border-faint" style={{ bottom: y(b.level) }} />}
                      <span data-bar-label className="absolute -inset-x-1.5 text-center font-mono text-xs" style={{ bottom: `calc(${y(b.high)} + 6px)` }}>
                        {b.kind === "total" ? usd(b.amount) : usd(-b.amount)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
            <div aria-hidden="true" className="grid gap-3.5" style={{ gridTemplateColumns: `repeat(${bars.length}, minmax(0, 1fr))` }}>
              {bars.map((b, i) => (
                <div key={i} className="flex flex-col gap-0.5 text-center">
                  <span className="text-[13px]">{b.label}</span>
                  <span className="text-[11px] leading-[1.3] text-faint">{b.note}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </figure>
      <p id="wf-sum" className="text-[13px] text-muted">{textSummary(sel)}</p>
    </section>
  );
}
