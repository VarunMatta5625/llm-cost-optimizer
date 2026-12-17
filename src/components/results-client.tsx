"use client";

import Link from "next/link";
import { useMemo } from "react";
import { catalog } from "@/lib/engine/catalog";
import { analyse } from "@/lib/engine/engine";
import type { Line } from "@/lib/engine/line";
import { lineName, validateDraft } from "@/lib/workload";
import { useDrafts } from "@/lib/workload-store";

const usd = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

/** Plain results for now: the designed Results screen replaces this. */
export function ResultsClient() {
  const drafts = useDrafts();
  const report = useMemo(() => {
    if (!drafts || drafts.length === 0) return null;
    const checks = drafts.map((d) => validateDraft(d, catalog));
    if (checks.some((c) => c.line === null)) return null;
    return analyse(checks.map((c) => c.line as Line), catalog);
  }, [drafts]);

  if (drafts === null) return <div className="min-h-[60vh]" aria-busy="true" />;
  if (!report) {
    return (
      <main className="mx-auto flex max-w-[880px] flex-col gap-3 px-4 py-16 sm:px-6">
        <h1 className="text-2xl font-semibold">Nothing to calculate yet</h1>
        <p className="text-muted">
          Add at least one complete workload line first.{" "}
          <Link href="/review" className="underline">Go to Review</Link>
        </p>
      </main>
    );
  }

  const pct = report.current > 0 ? Math.round((report.savings / report.current) * 100) : 0;
  return (
    <main className="mx-auto flex max-w-[960px] flex-col gap-6 px-4 py-12 sm:px-6">
      <h1 className="text-[28px] font-semibold leading-tight">
        {report.savings > 0
          ? `You could save about ${usd(report.savings)} a month (${pct}%) and still meet your quality bar on every line.`
          : "Your setup is already close to the cheapest that meets your quality bar."}
      </h1>
      <p className="text-muted">
        Today {usd(report.current)} a month, optimised {usd(report.optimised)}.
      </p>
      <ul className="flex flex-col gap-3">
        {report.lines.map((r, i) => (
          <li key={i} className="rounded-xl border border-line bg-panel p-4">
            <div className="font-medium">{lineName(drafts[i], i)}</div>
            <div className="text-sm text-muted">{r.reason}</div>
            <div className="mt-1 font-mono text-sm">
              {usd(r.current)} → {usd(r.plan.cost.final)} · saves {usd(r.savings)}
            </div>
          </li>
        ))}
      </ul>
      <p className="text-sm text-faint">This is a plain preview. The full results screen is next.</p>
    </main>
  );
}
