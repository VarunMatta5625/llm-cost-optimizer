"use client";

import Link from "next/link";
import { useMemo, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { catalog } from "@/lib/engine/catalog";
import { analyse } from "@/lib/engine/engine";
import type { Line } from "@/lib/engine/line";
import { barStatus, QUIET_COPY, quietReason, usd } from "@/lib/results-model";
import { prefersReducedMotion } from "@/lib/motion";
import { lineName, validateDraft } from "@/lib/workload";
import { useDrafts } from "@/lib/workload-store";
import { Footer, formatChecked } from "./footer";
import { HowCalculated } from "./results/how-calculated";
import { ResultsCta } from "./results/cta";
import { HeadlineStats } from "./results/headline-stats";
import { LineCard } from "./results/line-card";
import { ShareBar } from "./results/share-bar";
import { useReportLink } from "./results/use-report";
import { Waterfall } from "./results/waterfall";

/** Inputs a visitor can have guessed per line: the six typed fields, task and quality. */
const INPUTS_PER_LINE = 8;

gsap.registerPlugin(useGSAP);

export function ResultsClient() {
  const drafts = useDrafts();
  const calc = useMemo(() => {
    if (!drafts || drafts.length === 0) return null;
    const checks = drafts.map((d) => validateDraft(d, catalog));
    if (checks.some((c) => c.line === null)) return null;
    return analyse(checks.map((c) => c.line as Line), catalog);
  }, [drafts]);

  const lines = useMemo(() => calc?.lines.map((r) => r.line) ?? [], [calc]);
  const createLink = useReportLink(lines);

  const page = useRef<HTMLElement>(null);
  const ready = drafts !== null && calc !== null;

  // The entrance: headline pops, the savings figure counts up, bars grow, cards rise.
  // Final values are already in the page, so skipping this (reduced motion) loses nothing.
  useGSAP(
    () => {
      if (!ready || prefersReducedMotion()) return;
      const count = page.current?.querySelector<HTMLElement>("[data-count]");
      const target = Number(count?.dataset.count ?? 0);
      const figure = { v: 0 };
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from("[data-bam=top]", { autoAlpha: 0, duration: 0.3 })
        .from("[data-bam=headline]", { autoAlpha: 0, y: 28, scale: 0.94, transformOrigin: "0 50%", duration: 0.6, ease: "back.out(1.8)" }, 0.05)
        .to(figure, { v: target, duration: 1.1, ease: "power2.out", onUpdate: () => { if (count) count.textContent = `$${Math.round(figure.v).toLocaleString("en-US")}`; }, onComplete: () => { if (count) count.textContent = `$${target.toLocaleString("en-US")}`; } }, 0.1)
        .from("[data-bam=panel]", { autoAlpha: 0, y: 24, duration: 0.45 }, 0.25)
        .from("[data-bar]", { scaleY: 0, duration: 0.75, ease: "power4.out", stagger: 0.09 }, 0.4)
        .from("[data-bar-x]", { scaleX: 0, duration: 0.75, ease: "power4.out", stagger: 0.09 }, 0.4)
        .from("[data-bar-label]", { autoAlpha: 0, y: 8, duration: 0.3, stagger: 0.09 }, 0.75)
        .from("[data-card]", { autoAlpha: 0, y: 36, duration: 0.55, stagger: 0.1 }, 0.8)
        .from("[data-bam=cta]", { autoAlpha: 0, y: 24, duration: 0.5 }, ">-0.2");
    },
    { scope: page, dependencies: [ready] },
  );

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

  const report = calc;
  const inferred = drafts.reduce((n, d) => n + (d.confirmed ? 0 : d.inferred.length), 0);
  const pct = report.current > 0 ? Math.round((report.savings / report.current) * 100) : 0;
  const quiet = quietReason(report, catalog);
  const claim = {
    all: ", and still meet your quality bar on every line.",
    routed: ", keeping your quality bar for all but the easy requests routed to a smaller model.",
    no: ".",
  }[barStatus(report, catalog)];

  return (
    <main ref={page} className="mx-auto flex max-w-[1120px] flex-col gap-10 px-4 pb-20 pt-6 sm:px-6 md:pt-10">
      <section aria-labelledby="h-top" className="flex flex-col gap-3">
        <p data-bam="top" className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted">
          <span>Prices checked {formatChecked(catalog.checked)}</span>
          {inferred > 0 && <Link href="/review" className="text-warn">{inferred} of {drafts.length * INPUTS_PER_LINE} inputs inferred. Check them</Link>}
        </p>
        <h1 id="h-top" data-bam="headline" className="max-w-[820px] text-[26px] font-semibold leading-tight tracking-[-0.015em] sm:text-[32px]">
          {!quiet ? (
            <>You could save about <span aria-hidden="true" className="inline-grid tabular-nums"><span className="invisible [grid-area:1/1]">{usd(report.savings)}</span><span data-count={Math.round(report.savings)} className="text-right [grid-area:1/1]">{usd(report.savings)}</span></span><span className="sr-only">{usd(report.savings)}</span> a month, {usd(report.savings * 12)} a year <span className="text-good">({pct}%)</span>{claim}</>
          ) : (
            QUIET_COPY[quiet].yours
          )}
        </h1>
        <HeadlineStats current={report.current} optimised={report.optimised} />
        <ShareBar savings={report.savings} quiet={quiet} createLink={createLink} />
      </section>

      <Waterfall report={report} />

      <section aria-labelledby="h-lines" className="flex flex-col gap-3">
        <h2 id="h-lines" className="text-lg font-semibold">Line by line</h2>
        {report.lines.map((r, i) => (
          <LineCard key={drafts[i].id} r={r} name={lineName(drafts[i], i)} qualityInferred={!drafts[i].confirmed && drafts[i].inferred.includes("quality")} />
        ))}
      </section>

      <ResultsCta quiet={quiet} savings={report.savings} committedExtra={report.committedExtra} models={report.lines.map((r) => r.line.model)} createLink={createLink} />

      <HowCalculated />
      <Footer />
    </main>
  );
}
