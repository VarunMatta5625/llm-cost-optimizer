"use client";

import { useState } from "react";
import { catalog } from "@/lib/engine/catalog";
import type { Report } from "@/lib/engine/engine";
import { topOptions, usd } from "@/lib/results-model";
import { SegTabs } from "../seg-tabs";

export function TopOptions({ report, names }: { report: Report; names: string[] }) {
  const [i, setI] = useState(0);
  const options = topOptions(report.lines[i], catalog);
  return (
    <section aria-labelledby="h-alt" className="flex flex-col gap-3.5">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 id="h-alt" className="text-lg font-semibold">Top 3 options per line</h2>
        <span className="text-[13px] text-muted">Cost after caching and batch. Tiers: frontier 50+, strong 25–49, basic under 25.</span>
      </div>
      <div className="self-start max-w-full"><SegTabs label="Workload line" value={i} onChange={setI} options={names.map((n, k) => ({ id: k, label: n }))} /></div>
      <div className="overflow-x-auto rounded-2xl border border-line bg-panel">
        <table className="w-full min-w-[800px] border-separate border-spacing-0 text-sm">
          <thead><tr className="text-left text-xs font-medium uppercase tracking-wide text-muted">
            <th scope="col" className="w-[26%] p-3.5">Model</th><th scope="col" className="w-[18%] p-3.5">Per 1M tokens in / out</th><th scope="col" className="w-[12%] p-3.5">Quality tier</th><th scope="col" className="w-[12%] p-3.5 text-right">Cost / mo</th><th scope="col" className="w-[32%] p-3.5">Trade-off</th>
          </tr></thead>
          <tbody>
            {options.map((o) => (
              <tr key={o.name} className="align-top">
                <th scope="row" className="border-t border-line p-3.5 text-left font-medium"><div className="flex flex-col gap-0.5"><span>{o.name}</span><span className="text-xs font-normal text-faint">{o.provider}</span></div></th>
                <td className="border-t border-line p-3.5 font-mono text-[13px]">{o.price}</td>
                <td className="border-t border-line p-3.5"><span className="rounded-md border border-line px-2 py-0.5 text-xs font-medium capitalize">{o.tier}</span></td>
                <td className="border-t border-line p-3.5 text-right font-mono">{usd(o.cost)}</td>
                <td className="border-t border-line p-3.5 text-muted"><div className="flex flex-wrap items-center gap-2">{o.picked && <span className="rounded-[5px] bg-pri px-[7px] py-px text-[11px] font-semibold text-pri-fg">PICKED</span>}<span>{o.tradeOff}</span></div></td>
              </tr>
            ))}
            {options.length === 0 && <tr><td colSpan={5} className="p-4 text-muted">No scored model meets this line&apos;s quality bar.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
}
