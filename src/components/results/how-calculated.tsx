import Link from "next/link";
import { catalog } from "@/lib/engine/catalog";
import { CACHE_HIT_RATE } from "@/lib/engine/engine";
import { formatChecked } from "../footer";

const pctOf = (n: number) => `${Math.round(n * 100)}%`;

export function HowCalculated({ inferred, inputs }: { inferred: number; inputs: number }) {
  const bars = catalog.minScore;
  const good = (["chat", "classification", "summarisation", "rag", "code", "agentic"] as const)
    .map((t) => `${t === "rag" ? "RAG" : t} ${bars[t].good}`).join(", ");
  const easy = (["chat", "classification", "summarisation", "code", "rag", "agentic"] as const)
    .map((t) => `${t === "rag" ? "RAG" : t} ${pctOf(catalog.easyShare[t])}`).join(", ");
  const providers = new Set(Object.values(catalog.models).map((m) => m.provider)).size;
  const items: Array<[string, React.ReactNode, boolean?]> = [
    ["Prices", `USD list prices from each provider's official pricing page (${providers} providers), checked by hand. Last checked ${formatChecked(catalog.checked)}.`],
    ["Today's cost", "Assumes no caching and no batch, unless you ticked them on a line."],
    ["Lever order", "Model change or routing (one per line, whichever saves more), then caching, then batch. Committed capacity is shown apart."],
    ["Quality", `Frontier: ${bars.chat.frontier}+ (${bars.code.frontier} for code and agentic). Good enough: ${good}. Unscored models are never recommended.`],
    ["Caching", `A fixed ${pctOf(CACHE_HIT_RATE)} hit rate on the repeated prefix, at the chosen model's cached-input price. The other ${pctOf(1 - CACHE_HIT_RATE)} pays the cache-write price where one is charged.`],
    ["Routing", `The easy share goes to the cheapest scored model, by task: ${easy}. Never used on frontier lines.`],
    ["Batch", "The share you said can wait 24 hours, at each provider's batch price."],
    ["Inferred inputs", inferred > 0 ? <>{inferred} of {inputs} inputs were guessed. <Link href="/review" className="underline">Check them</Link> and the totals update.</> : "Every input was stated or confirmed by you.", inferred > 0],
  ];
  return (
    <section aria-labelledby="h-how" className="flex flex-col gap-3.5">
      <h2 id="h-how" className="text-lg font-semibold">How we calculated this</h2>
      <dl className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line text-sm sm:grid-cols-2">
        {items.map(([t, d, warn]) => (
          <div key={t} className="bg-panel px-[18px] py-4"><dt className="font-medium">{t}</dt><dd className={`mt-1 ${warn ? "text-warn" : "text-muted"}`}>{d}</dd></div>
        ))}
      </dl>
    </section>
  );
}
