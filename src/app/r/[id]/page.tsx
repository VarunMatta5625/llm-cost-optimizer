import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Footer, formatChecked } from "@/components/footer";
import { Header } from "@/components/header";
import { HeadlineStats } from "@/components/results/headline-stats";
import { HowCalculated } from "@/components/results/how-calculated";
import { LineCard } from "@/components/results/line-card";
import { SavingsChart } from "@/components/results/savings-chart";
import { catalog } from "@/lib/engine/catalog";
import { analyse } from "@/lib/engine/engine";
import { barStatus, QUIET_COPY } from "@/lib/results-model";
import { shareSummary } from "@/lib/share";
import { TASK_LABEL } from "@/lib/workload";
import { loadReport } from "./load";

export async function generateMetadata({ params }: PageProps<"/r/[id]">): Promise<Metadata> {
  const report = await loadReport((await params).id);
  if (!report) return { title: "Report not found | Meterline", robots: { index: false } };
  const { headline, detail } = shareSummary(analyse(report.lines, catalog), catalog);
  return {
    title: `${headline} | Meterline`,
    description: detail,
    // Anyone with the link can read it, but it should not turn up in search.
    robots: { index: false },
    openGraph: { title: headline, description: detail, type: "website", siteName: "Meterline LLM Cost Optimizer" },
    twitter: { card: "summary_large_image", title: headline, description: detail },
  };
}

function EstimateYours({ lead }: { lead: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-pri bg-panel p-4 sm:p-5">
      <p className="text-sm text-muted">{lead}</p>
      <Link href="/" className="inline-flex min-h-11 items-center rounded-xl bg-pri px-5 font-medium text-pri-fg no-underline">
        Estimate your own, free
      </Link>
    </div>
  );
}

async function SharedReport({ id }: { id: string }) {
  const saved = await loadReport(id);
  if (!saved) notFound();
  const report = analyse(saved.lines, catalog);
  const { quiet } = shareSummary(report, catalog);
  const claim = {
    all: " and still meet its quality bar.",
    routed: ", sending only easy requests below its quality bar.",
    no: ".",
  }[barStatus(report, catalog)];

  return (
    <main className="mx-auto flex max-w-[1120px] flex-col gap-10 px-4 pb-20 pt-6 sm:px-6 md:pt-10">
      <section aria-labelledby="h-top" className="flex flex-col gap-3">
        <p className="text-[13px] text-muted">
          A shared estimate · priced with list prices checked {formatChecked(catalog.checked)}
          {saved.pricingChecked !== catalog.checked && ` (made with prices from ${formatChecked(saved.pricingChecked)}, so figures may differ)`}
        </p>
        <h1 id="h-top" className="max-w-[820px] text-[26px] font-semibold leading-tight tracking-[-0.015em] sm:text-[32px]">
          {quiet ? QUIET_COPY[quiet].theirs : `This team could cut its LLM bill${claim}`}
        </h1>
        <HeadlineStats current={report.current} optimised={report.optimised} />
      </section>

      <EstimateYours lead="What would your stack save? Two minutes, no sign-up." />

      <SavingsChart report={report} />

      <section aria-labelledby="h-lines" className="flex flex-col gap-3">
        <h2 id="h-lines" className="text-lg font-semibold">Line by line</h2>
        {report.lines.map((r, i) => (
          <LineCard key={i} r={r} name={`Line ${i + 1} · ${TASK_LABEL[r.line.task]}`} qualityInferred={false} />
        ))}
      </section>

      <HowCalculated />
      <EstimateYours lead="Run the same numbers on your own workload." />
      <Footer />
    </main>
  );
}

export default function SharedReportPage({ params }: PageProps<"/r/[id]">) {
  return (
    <>
      <Header label="Shared report" />
      <Suspense fallback={<main className="min-h-[60vh]" aria-busy="true" />}>
        {params.then(({ id }) => (
          <SharedReport id={id} />
        ))}
      </Suspense>
    </>
  );
}
