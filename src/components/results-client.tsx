"use client";

import Link from "next/link";
import { useMemo } from "react";
import { catalog } from "@/lib/engine/catalog";
import { LOW_SAVINGS } from "@/lib/engine/engine";
import type { Line } from "@/lib/engine/line";
import { analyseTimed, usd } from "@/lib/results-model";
import { lineName, validateDraft } from "@/lib/workload";
import { useDrafts } from "@/lib/workload-store";
import { Footer, formatChecked } from "./footer";
import { HowCalculated } from "./results/how-calculated";
import { LineCard } from "./results/line-card";
import { Waterfall } from "./results/waterfall";

/** Inputs a visitor can have guessed per line: the six typed fields, task and quality. */
const INPUTS_PER_LINE = 8;

export function ResultsClient() {
  const drafts = useDrafts();
  const calc = useMemo(() => {
    if (!drafts || drafts.length === 0) return null;
    const checks = drafts.map((d) => validateDraft(d, catalog));
    if (checks.some((c) => c.line === null)) return null;
    return analyseTimed(checks.map((c) => c.line as Line), catalog);
  }, [drafts]);

  if (drafts === null) return <div className="min-h-[60vh]" aria-busy="true" />;
  if (!calc) {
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

  const { report, ms } = calc;
  const inferred = drafts.reduce((n, d) => n + (d.confirmed ? 0 : d.inferred.length), 0);
  const pct = report.current > 0 ? Math.round((report.savings / report.current) * 100) : 0;
  const worthIt = report.savings >= LOW_SAVINGS;

  return (
    <main className="mx-auto flex max-w-[1120px] flex-col gap-10 px-4 pb-20 pt-6 sm:px-6 md:pt-10">
      <section aria-labelledby="h-top" className="flex flex-col gap-3">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted">
          <span><span aria-hidden="true" className="text-good">✓</span> Calculated by code in {ms < 10 ? ms.toFixed(1) : Math.round(ms)} ms</span>
          <span>Prices checked {formatChecked(catalog.checked)}</span>
          {inferred > 0 && <Link href="/review" className="text-warn">{inferred} of {drafts.length * INPUTS_PER_LINE} inputs inferred. Check them</Link>}
        </p>
        <h1 id="h-top" className="max-w-[820px] text-[26px] font-semibold leading-tight tracking-[-0.015em] sm:text-[32px]">
          {worthIt ? (
            <>You could save about {usd(report.savings)} a month <span className="text-good">({pct}%)</span> and still meet your quality bar on every line.</>
          ) : (
            "Your setup is already close to the cheapest that meets your quality bar."
          )}
        </h1>
      </section>

      <Waterfall report={report} />

      <section aria-labelledby="h-lines" className="flex flex-col gap-3">
        <h2 id="h-lines" className="text-lg font-semibold">Line by line</h2>
        {report.lines.map((r, i) => (
          <LineCard key={drafts[i].id} r={r} name={lineName(drafts[i], i)} qualityInferred={!drafts[i].confirmed && drafts[i].inferred.includes("quality")} />
        ))}
      </section>

      <HowCalculated />
      <Footer />
    </main>
  );
}
