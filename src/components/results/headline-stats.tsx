import { usd } from "@/lib/results-model";

/** The three numbers people screenshot: today's bill, the optimised bill and the yearly saving. */
export function HeadlineStats({ current, optimised }: { current: number; optimised: number }) {
  const stats = [
    ["Today, a month", usd(current), ""],
    ["Optimised, a month", usd(optimised), ""],
    ["Saved a year", usd((current - optimised) * 12), "text-good"],
  ];
  return (
    <dl data-bam="panel" className="grid gap-2.5 sm:grid-cols-3 sm:gap-3">
      {stats.map(([label, value, tone]) => (
        <div key={label} className="flex items-baseline justify-between gap-3 rounded-2xl border border-line bg-panel px-4 py-3 sm:block sm:px-5 sm:py-3.5">
          <dt className="text-[13px] text-muted">{label}</dt>
          <dd className={`text-2xl font-medium leading-tight tabular-nums tracking-[-0.01em] sm:text-[34px] ${tone}`}>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
