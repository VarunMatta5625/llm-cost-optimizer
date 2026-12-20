"use client";

import Link from "next/link";
import { useLayoutEffect, useMemo, useRef } from "react";
import { catalog } from "@/lib/engine/catalog";
import { analyse } from "@/lib/engine/engine";
import type { Line } from "@/lib/engine/line";
import { barStatus, ctaBand, QUIET_COPY, quietReason, usd } from "@/lib/results-model";
import { EASE, easeOutQuad, prefersReducedMotion, tween } from "@/lib/motion";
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
  // Each animation uses fill: "backwards", so it holds its start state through its delay and leaves no style behind.
  useLayoutEffect(() => {
    const root = page.current;
    if (!ready || !root || prefersReducedMotion()) return;
    const stops: Array<() => void> = [];
    const rise = (selector: string, from: Keyframe, o: { at: number; duration: number; ease: string; stagger?: number }) => {
      root.querySelectorAll<HTMLElement>(selector).forEach((el, i) => {
        const animation = el.animate([from, {}], { duration: o.duration * 1000, delay: (o.at + i * (o.stagger ?? 0)) * 1000, easing: o.ease, fill: "backwards" });
        stops.push(() => animation.cancel());
      });
    };

    const count = root.querySelector<HTMLElement>("[data-count]");
    const target = Number(count?.dataset.count ?? 0);
    if (count) {
      stops.push(
        tween({
          duration: 1100,
          delay: 100,
          ease: easeOutQuad,
          onUpdate: (p) => { count.textContent = `$${Math.round(target * p).toLocaleString("en-US")}`; },
        }),
      );
    }

    const cards = root.querySelectorAll("[data-card]").length;
    rise("[data-bam=top]", { opacity: 0 }, { at: 0, duration: 0.3, ease: EASE.out3 });
    rise("[data-bam=headline]", { opacity: 0, transform: "translateY(28px) scale(0.94)", transformOrigin: "0 50%" }, { at: 0.05, duration: 0.6, ease: EASE.back });
    rise("[data-bam=panel]", { opacity: 0, transform: "translateY(24px)" }, { at: 0.25, duration: 0.45, ease: EASE.out3 });
    rise("[data-bar]", { transform: "scaleY(0)" }, { at: 0.4, duration: 0.75, ease: EASE.out4, stagger: 0.09 });
    rise("[data-bar-x]", { transform: "scaleX(0)" }, { at: 0.4, duration: 0.75, ease: EASE.out4, stagger: 0.09 });
    rise("[data-bar-label]", { opacity: 0, transform: "translateY(8px)" }, { at: 0.75, duration: 0.3, ease: EASE.out3, stagger: 0.09 });
    rise("[data-card]", { opacity: 0, transform: "translateY(36px)" }, { at: 0.8, duration: 0.55, ease: EASE.out3, stagger: 0.1 });
    rise("[data-bam=cta]", { opacity: 0, transform: "translateY(24px)" }, { at: 0.8 + Math.max(cards - 1, 0) * 0.1 + 0.55 - 0.2, duration: 0.5, ease: EASE.out3 });

    return () => stops.forEach((stop) => stop());
  }, [ready]);

  if (drafts === null) return <div className="min-h-[60vh]" aria-busy="true" />;
  if (!calc) {
    return (
      <main className="mx-auto flex max-w-[880px] flex-col gap-3 px-4 py-16 sm:px-6">
        <h1 className="text-2xl font-semibold">Nothing to calculate yet</h1>
        <p className="text-muted">
          Add at least one complete workload line first.{" "}
          <Link href="/" className="underline">Describe your workload</Link>
        </p>
      </main>
    );
  }

  const report = calc;
  const inferred = drafts.reduce((n, d) => n + (d.confirmed ? 0 : d.inferred.length), 0);
  const pct = report.current > 0 ? Math.round((report.savings / report.current) * 100) : 0;
  const quiet = quietReason(report, catalog);
  // Quality defaults to "good enough" when the visitor never said, so the claim has to say so.
  const assumedBar = drafts.some((d) => !d.confirmed && d.inferred.includes("quality"));
  const claim = {
    all: assumedBar ? ", if the “good enough” quality bar we assumed is right for you." : ", and still meet your quality bar on every line.",
    routed: assumedBar
      ? ", if the quality bar we assumed is right for you, apart from easy requests routed to a smaller model."
      : ", keeping your quality bar for all but the easy requests routed to a smaller model.",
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
            <>You could save about <span aria-hidden="true" className="inline-grid tabular-nums"><span className="invisible [grid-area:1/1]">{usd(report.savings)}</span><span data-count={Math.round(report.savings)} className="text-right [grid-area:1/1]">{usd(report.savings)}</span></span><span className="sr-only">{usd(report.savings)}</span> a month <span className="text-good">({pct}%)</span>{claim}</>
          ) : (
            QUIET_COPY[quiet].yours
          )}
        </h1>
        <HeadlineStats current={report.current} optimised={report.optimised} />
        <ShareBar savings={report.savings} quiet={quiet} createLink={createLink} />
        {ctaBand(report.savings) === "call" && (
          <a href="#h-cta" className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-2xl border border-pri bg-panel px-4 py-3 text-sm no-underline sm:px-5">
            <span>
              <b className="font-semibold">A saving this size is worth checking against a real invoice.</b>{" "}
              <span className="text-muted">Meterline can help you put it in place.</span>
            </span>
            <span className="font-medium underline">Talk to Meterline ↓</span>
          </a>
        )}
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
