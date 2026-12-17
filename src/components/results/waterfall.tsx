"use client";

import { useState } from "react";
import { catalog } from "@/lib/engine/catalog";
import type { Report } from "@/lib/engine/engine";
import {
  axisLabel, changeText, mainLever, niceMax, pct, selection, textSummary, usd, waterfallBars,
} from "@/lib/results-model";
import { SegTabs } from "../seg-tabs";

const H = 280;
const Stat = ({ label, value, sub, tone }: { label: string; value: string; sub: string; tone?: string }) => (
  <div className="bg-panel px-[18px] py-4">
    <div className="text-[13px] text-muted">{label}</div>
    <div className={`font-mono text-[22px] font-semibold ${tone ?? ""}`}>{value}</div>
    <div className="text-xs text-faint">{sub}</div>
  </div>
);

export function Waterfall({
  report, names, inferred, inputs,
}: { report: Report; names: string[]; inferred: number; inputs: number }) {
  const [unit, setUnit] = useState<"usd" | "pct">("usd");
  const [which, setWhich] = useState(-1); // -1 = all lines
  const index = which < 0 ? null : which;
  const sel = selection(report, index);
  const bars = waterfallBars(sel, index === null ? "all" : "line");
  const money = (n: number) => (unit === "usd" ? usd(n) : `${n < 0 ? "−" : ""}${pct(n, sel.current)}`);
  const max = unit === "usd" ? niceMax(sel.current) : sel.current;
  const y = (v: number) => `${(v / max) * 100}%`;
  const ticks = Array.from({ length: 6 }, (_, i) => ({
    at: (i * max) / 5,
    label: unit === "usd" ? axisLabel((i * max) / 5) : `${i * 20}%`,
  }));
  const changed = report.lines.filter((r) => r.plan.kind !== "keep").length;
  const caching = report.lines.filter((r) => r.plan.kind === "keep" && r.savings > 0).length;
  const name = index === null ? "All lines" : names[index];
  const share = (v: number) => (sel.saving > 0 ? `${(v / sel.saving) * 100}%` : "0%");
  const items =
    index === null
      ? report.lines.map((r, i) => ({
          name: names[i], change: changeText(r, catalog),
          lever: mainLever(r.levers) ? `Mostly ${mainLever(r.levers)}` : "No change", value: r.savings,
        }))
      : [["Model change", sel.levers.downgrade], ["Routing", sel.levers.routing], ["Caching", sel.levers.caching], ["Batch", sel.levers.batch]].map(
          ([n, v]) => ({ name: n as string, change: v ? "" : "Not used on this line", lever: "", value: v as number }),
        );
  let running = sel.current;
  const rows = [
    { step: "Today", change: "", total: money(sel.current) },
    ...(
      [["Model change", sel.levers.downgrade], ["Routing", sel.levers.routing], ["Caching", sel.levers.caching], ["Batch", sel.levers.batch]] as const
    ).map(([step, v]) => ({ step, change: money(-v), total: money((running -= v)) })),
    { step: "Committed capacity (assumption, not in totals)", change: money(-sel.committed), total: money(sel.optimised - sel.committed) },
  ];

  return (
    <section aria-labelledby="h-wf" className="flex flex-col gap-[22px] rounded-[20px] border border-line bg-panel p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-[520px]">
          <h2 id="h-wf" className="text-xl font-semibold">Where the savings come from</h2>
          <p className="mt-1 text-sm text-muted">Levers applied in order, each on what the one before left, so nothing is counted twice.</p>
        </div>
        <div className="flex max-w-full flex-wrap items-center gap-2">
          <SegTabs label="Units" value={unit} onChange={setUnit} options={[{ id: "usd", label: "$ per month" }, { id: "pct", label: "% of today" }]} />
          <SegTabs label="Workload line" value={which} onChange={setWhich} options={[{ id: -1, label: "All lines" }, ...names.map((n, i) => ({ id: i, label: n }))]} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[14px] border border-line bg-line lg:grid-cols-5">
        <div className="col-span-2 bg-panel px-[18px] py-4">
          <div className="text-[13px] text-muted">Annual savings</div>
          <div className="font-mono text-[32px] font-semibold leading-[1.15] tracking-[-0.02em] text-good sm:text-[40px]">{usd(sel.saving * 12)}</div>
          <div className="font-mono text-[13px] text-faint">{usd(sel.saving)} a month · {usd(sel.current)} → {usd(sel.optimised)}</div>
        </div>
        <Stat label="Percent saved" value={`${sel.current > 0 ? Math.round((sel.saving / sel.current) * 100) : 0}%`} sub="of today's spend" />
        <Stat label="Lines changed" value={index === null ? `${changed + caching} of ${report.lines.length}` : report.lines[index].savings > 0 ? "1 of 1" : "0 of 1"} sub={index === null ? `${changed} switched, ${caching} caching only` : changeText(report.lines[index], catalog).split(";")[0]} />
        <Stat label="Inputs inferred" value={inferred > 0 ? `${inferred} of ${inputs}` : "None"} sub={inferred > 0 ? "guessed, not stated" : "all stated or confirmed"} tone={inferred > 0 ? "text-warn" : ""} />
      </div>

      <figure className="m-0 overflow-x-auto" aria-describedby="wf-sum">
        <div className="flex min-w-[640px] gap-2.5">
          <div aria-hidden="true" className="relative mt-6 w-14 flex-none" style={{ height: H }}>
            {ticks.map((t) => (
              <span key={t.at} className="absolute right-2 translate-y-1/2 font-mono text-xs text-faint" style={{ bottom: y(t.at) }}>{t.label}</span>
            ))}
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-2.5">
            <div aria-hidden="true" className="relative mt-6" style={{ height: H }}>
              {ticks.map((t) => <span key={t.at} className="absolute inset-x-0 border-t border-line" style={{ bottom: y(t.at) }} />)}
              <div className="absolute inset-0 grid grid-cols-8 gap-3.5">
                {bars.map((b, i) => {
                  if (b.kind === "gap") return <div key={i} />;
                  const zero = b.kind === "step" && b.high - b.low < 1e-9;
                  const fill =
                    b.kind === "total" ? "bg-[var(--total)]"
                    : b.kind === "dash" ? "border-[1.5px] border-dashed border-muted bg-[repeating-linear-gradient(135deg,transparent_0_5px,var(--line)_5px_7px)]"
                    : zero ? "bg-muted" : "bg-good";
                  return (
                    <div key={b.label} className="relative">
                      <div className={`absolute inset-x-[12%] rounded ${fill}`} style={{ bottom: y(b.low), height: zero ? 2 : y(b.high - b.low), minHeight: 2 }} />
                      {b.level !== null && i < 5 && <span className="absolute left-[88%] w-[calc(24%+14px)] border-t border-dashed border-faint" style={{ bottom: y(b.level) }} />}
                      <span className="absolute -inset-x-1.5 text-center font-mono text-xs" style={{ bottom: `calc(${y(b.high)} + 6px)` }}>
                        {b.kind === "step" ? money(-b.amount) : b.kind === "dash" ? money(-b.amount) : money(b.amount)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
            <div aria-hidden="true" className="grid grid-cols-8 gap-3.5">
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
      <p id="wf-sum" className="text-[13px] text-muted">{textSummary(sel, name)}</p>

      <div className="flex flex-col border-t border-line">
        {items.map((it) => (
          <div key={it.name} className="flex flex-col gap-1.5 border-b border-line py-3">
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <span className="min-w-[180px] font-medium">{it.name}</span>
              <span className="flex-1 text-sm text-muted">{it.change}</span>
              <span className="text-[13px] text-faint">{it.lever}</span>
              <span className="min-w-24 text-right font-mono text-good">{money(it.value)}</span>
            </div>
            <div aria-hidden="true" className="h-[3px] rounded-sm bg-panel-2"><div className="h-[3px] rounded-sm bg-good" style={{ width: share(it.value) }} /></div>
          </div>
        ))}
      </div>

      <details>
        <summary className="text-sm text-muted">Show the chart as a table</summary>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[480px] text-sm">
            <thead><tr className="text-left text-xs uppercase tracking-wide text-muted"><th scope="col" className="p-3">Step</th><th scope="col" className="p-3 text-right">Change</th><th scope="col" className="p-3 text-right">Running total</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.step} className="border-t border-line"><th scope="row" className="p-3 text-left font-medium">{r.step}</th><td className="p-3 text-right font-mono">{r.change}</td><td className="p-3 text-right font-mono">{r.total}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}
