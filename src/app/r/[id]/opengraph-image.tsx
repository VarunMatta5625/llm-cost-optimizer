import { notFound } from "next/navigation";
import { ImageResponse } from "next/og";
import { catalog } from "@/lib/engine/catalog";
import { analyse } from "@/lib/engine/engine";
import { OG_SIZE, OgCard } from "@/lib/og-card";
import { QUIET_COPY, usd } from "@/lib/results-model";
import { shareSummary } from "@/lib/share";
import { loadReport } from "./load";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Estimated monthly savings on LLM API costs";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const saved = await loadReport((await params).id);
  if (!saved) notFound();
  const report = analyse(saved.lines, catalog);
  const { quiet } = shareSummary(report, catalog);
  const names = [...new Set(saved.lines.map((l) => catalog.models[l.model].name))];
  const models = `Today on ${names.slice(0, 3).join(", ")}${names.length > 3 ? ` +${names.length - 3} more` : ""}`;

  return new ImageResponse(
    !quiet ? (
      <OgCard
        kicker="Estimated saving on LLM APIs"
        figure={`${usd(report.savings)}/month`}
        detail={`${usd(report.current)} today, ${usd(report.optimised)} optimised · ${usd(report.savings * 12)} a year`}
        footnote={models}
        compare={{ current: report.current, optimised: report.optimised }}
      />
    ) : (
      <OgCard kicker="LLM API costs checked" figure={QUIET_COPY[quiet].title} detail={`${usd(report.current)} a month`} footnote={models} />
    ),
    size,
  );
}
