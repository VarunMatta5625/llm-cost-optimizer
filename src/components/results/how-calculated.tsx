import { catalog } from "@/lib/engine/catalog";
import { CACHE_HIT_RATE } from "@/lib/engine/engine";

const pctOf = (n: number) => `${Math.round(n * 100)}%`;
const TASKS = ["chat", "classification", "summarisation", "rag", "code", "agentic"] as const;
const name = (t: string) => (t === "rag" ? "RAG" : t);

export function HowCalculated() {
  const bars = catalog.minScore;
  const items: Array<[string, string]> = [
    ["Prices and today's cost", "USD list prices from each provider's official pricing page, checked by hand. Today's cost assumes no caching and no batch unless you ticked them on a line."],
    ["Quality", `Frontier: ${bars.chat.frontier}+ (${bars.code.frontier} for code and agentic). Good enough: ${TASKS.map((t) => `${name(t)} ${bars[t].good}`).join(", ")}. Unscored models are never recommended.`],
    ["Caching", `A fixed ${pctOf(CACHE_HIT_RATE)} hit rate on the repeated prefix, at the chosen model's cached-input price. The other ${pctOf(1 - CACHE_HIT_RATE)} pays the cache-write price where one is charged.`],
    ["Routing", `The easy share goes to the cheapest scored model, by task: ${TASKS.map((t) => `${name(t)} ${pctOf(catalog.easyShare[t])}`).join(", ")}. Never used on frontier lines.`],
    ["Batch", "The share you said can wait 24 hours, at each provider's batch price."],
  ];
  return (
    <section aria-labelledby="h-how" className="flex flex-col gap-3">
      <h2 id="h-how" className="text-lg font-semibold">How we calculated this</h2>
      <dl className="grid gap-x-8 gap-y-4 text-sm md:grid-cols-2">
        {items.map(([t, d]) => (
          <div key={t}><dt className="font-medium">{t}</dt><dd className="mt-0.5 text-muted">{d}</dd></div>
        ))}
      </dl>
    </section>
  );
}
