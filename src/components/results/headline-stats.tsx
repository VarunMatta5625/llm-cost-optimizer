import { usd } from "@/lib/results-model";

/** The three numbers people screenshot: today's bill, the optimised bill and the yearly saving. */
export function HeadlineStats({ current, optimised }: { current: number; optimised: number }) {
  const stats = [
    ["Today, a month", usd(current), ""],
    ["Optimised, a month", usd(optimised), ""],
    ["Saved a year", usd((current - optimised) * 12), "text-good"],
  ];
  return (
    <dl data-bam="panel" className="grid gap-3 sm:grid-cols-3">
      {stats.map(([label, value, tone]) => (
        <div key={label} className="rounded-2xl border border-line bg-panel px-4 py-3.5 sm:px-5">
          <dt className="text-[13px] text-muted">{label}</dt>
          <dd className={`font-mono text-[28px] leading-tight sm:text-[34px] ${tone}`}>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
