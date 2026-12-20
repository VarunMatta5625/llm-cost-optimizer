import { catalog } from "@/lib/engine/catalog";
import { CACHE_HIT_RATE } from "@/lib/engine/engine";
import { REPO_URL } from "@/lib/site";

const pctOf = (n: number) => `${Math.round(n * 100)}%`;
const TASKS = ["chat", "classification", "summarisation", "rag", "code", "agentic"] as const;
const name = (t: string) => (t === "rag" ? "RAG" : t);

export function HowCalculated() {
  const bars = catalog.minScore;
  const items: Array<[string, string]> = [
    ["Order, and why", "Model change or routing first, because caching a model you are about to replace is not a real saving. Then caching, then batch, which on some providers does not stack with the cache discount, so it counts only what it adds. Committed capacity comes last, on whatever is left to pay. If a new model is cheaper only because caching or batch works on it, the saving is shown under that lever."],
    ["Prices and today's cost", "USD list prices from each provider's official pricing page. Today's cost assumes no caching and no batch unless you ticked them on a line."],
    ["Quality", `Frontier: ${bars.chat.frontier}+ (${bars.code.frontier} for code and agentic). Good enough: ${TASKS.map((t) => `${name(t)} ${bars[t].good}`).join(", ")}. Unscored models are never recommended.`],
    ["Caching", `A fixed ${pctOf(CACHE_HIT_RATE)} hit rate on the repeated prefix, at the chosen model's cached-input price. The other ${pctOf(1 - CACHE_HIT_RATE)} pays the cache-write price where one is charged.`],
    ["Routing", `The easy share goes to the cheapest model that clears the lowest bar for the task: ${TASKS.map((t) => `${name(t)} ${pctOf(catalog.easyShare[t])}`).join(", ")}. Never used on frontier lines. These shares are our assumptions: short, structured jobs are given more, and code and multi-step work less, because mistakes there cost more.`],
    ["Batch", "The share you said can wait 24 hours, at each provider's batch price."],
  ];
  const [order, ...rest] = items;
  return (
    <section aria-labelledby="h-how" className="flex flex-col gap-3">
      <h2 id="h-how" className="text-lg font-semibold">How we calculated this</h2>
      <div className="max-w-[820px] text-sm">
        <h3 className="font-medium">{order[0]}</h3>
        <p className="mt-0.5 text-muted">{order[1]}</p>
      </div>
      <details className="rounded-xl border border-line bg-panel">
        <summary className="flex min-h-12 items-center justify-between gap-4 px-4 text-sm font-medium">
          The assumptions behind each lever
          <svg className="chev flex-none" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--muted)" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
        </summary>
        <dl className="grid gap-x-8 gap-y-4 px-4 pb-4 text-sm md:grid-cols-2">
          {rest.map(([t, d]) => (
            <div key={t}><dt className="font-medium">{t}</dt><dd className="mt-0.5 text-muted">{d}</dd></div>
          ))}
        </dl>
      </details>
      <details className="rounded-xl border border-line bg-panel">
        <summary className="flex min-h-12 items-center justify-between gap-4 px-4 text-sm font-medium">
          Sources
          <svg className="chev flex-none" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--muted)" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
        </summary>
        <div className="flex flex-col gap-3 px-4 pb-4 text-sm text-muted">
          <ul className="grid gap-x-6 sm:grid-cols-2">
            {catalog.sources.map((s) => (
              <li key={s.provider}>
                <a className="inline-flex min-h-9 items-center underline" href={s.url} target="_blank" rel="noopener noreferrer">{s.provider} pricing</a>
              </li>
            ))}
          </ul>
          <p>
            Quality scores are the Artificial Analysis Intelligence Index v5.0.2, a snapshot from 16 Dec; the site has since moved to v5.1, so some scores differ by a few points.
          </p>
          <p>
            Every price with its date is in <a className="underline" href={`${REPO_URL}/blob/main/PRICING_SOURCES.md`} target="_blank" rel="noopener noreferrer">PRICING_SOURCES.md</a>, and
            every quality placement with its benchmark link is in <a className="underline" href={`${REPO_URL}/blob/main/MODEL_TIERS.md`} target="_blank" rel="noopener noreferrer">MODEL_TIERS.md</a>.
          </p>
        </div>
      </details>
    </section>
  );
}
