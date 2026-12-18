import type { Catalog, Model, Quality, Task } from "./catalog";
import type { Line } from "./line";

// Modelling assumptions, shown to the user with every report.
export const CACHE_HIT_RATE = 0.9;
/** About one request every five minutes keeps a prompt cache warm. */
export const MIN_REQUESTS_FOR_CACHE = 8_640;
export const COMMITTED_DISCOUNT = 0.2;
export const HIGH_SAVINGS = 1_000;
export const LOW_SAVINGS = 50;

/** Monthly cost after each lever, applied in this order. */
export interface Cost {
  listPrice: number;
  cached: number;
  /** After caching, then batch. */
  final: number;
}

const ZERO: Cost = { listPrice: 0, cached: 0, final: 0 };
const addCost = (a: Cost, b: Cost): Cost => ({
  listPrice: a.listPrice + b.listPrice,
  cached: a.cached + b.cached,
  final: a.final + b.final,
});

/** Which levers to price in. Today's bill has only the ones the user already uses. */
export interface Apply {
  cache: boolean;
  batch: boolean;
}
const ALL: Apply = { cache: true, batch: true };

export function monthlyCost(
  model: Model,
  line: Line,
  requests: number,
  apply: Apply = ALL,
): Cost {
  let priceIn = model.input;
  let priceOut = model.output;
  let cache = model.cache;
  const long = model.longContext;
  if (long && line.inputTokens > long.aboveInputTokens) {
    priceIn = long.input;
    priceOut = long.output;
    cache = long.cache;
  }

  const plain = (line.inputTokens * priceIn + line.outputTokens * priceOut) / 1e6;

  let cached = plain;
  const prefix = line.inputTokens * line.repeatShare;
  if (apply.cache && cache && prefix >= model.cacheMinTokens && requests >= MIN_REQUESTS_FOR_CACHE) {
    const prefixPrice = CACHE_HIT_RATE * cache.read + (1 - CACHE_HIT_RATE) * cache.write;
    cached = Math.min(plain, plain - (prefix * (priceIn - prefixPrice)) / 1e6);
  }

  let batched = cached;
  if (apply.batch && model.batch) {
    batched = model.batch.stacksWithCache
      ? cached * model.batch.multiplier
      : Math.min(cached, plain * model.batch.multiplier);
  }

  const final = (1 - line.delayShare) * cached + line.delayShare * batched;
  return { listPrice: plain * requests, cached: cached * requests, final: final * requests };
}

export type PlanKind = "keep" | "downgrade" | "routing";

export interface Plan {
  kind: PlanKind;
  /** Model id and share of requests. */
  parts: ReadonlyArray<readonly [string, number]>;
  cost: Cost;
}

function buildPlan(
  kind: PlanKind,
  parts: Plan["parts"],
  line: Line,
  catalog: Catalog,
): Plan {
  let cost = ZERO;
  for (const [id, share] of parts) {
    cost = addCost(cost, monthlyCost(catalog.models[id], line, line.requests * share));
  }
  return { kind, parts, cost };
}

/** An unscored model meets no bar, so it is never recommended, routed to or listed. */
export function meets(model: Model, task: Task, quality: Quality, catalog: Catalog): boolean {
  return model.score !== null && model.score >= catalog.minScore[task][quality];
}

/** Whole-line options that meet the quality requirement, cheapest first. */
export function options(line: Line, catalog: Catalog): Plan[] {
  return Object.values(catalog.models)
    .filter((m) => meets(m, line.task, line.quality, catalog))
    .map((m) =>
      buildPlan(m.id === line.model ? "keep" : "downgrade", [[m.id, 1]], line, catalog),
    )
    .sort(comparePlans);
}

/** Easy requests go to a small model; the rest stay on the current one. */
export function routingPlan(line: Line, catalog: Catalog): Plan | null {
  if (line.quality === "frontier") return null;
  const easy = catalog.easyShare[line.task];
  const small = Object.values(catalog.models).filter(
    (m) => m.id !== line.model && meets(m, line.task, "cheapest", catalog),
  );
  if (small.length === 0) return null;
  const cost = (m: Model) => monthlyCost(m, line, line.requests * easy).final;
  const cheapest = small.reduce((best, m) => (cost(m) < cost(best) ? m : best));
  return buildPlan(
    "routing",
    [
      [line.model, 1 - easy],
      [cheapest.id, easy],
    ],
    line,
    catalog,
  );
}

/** Lower final cost first; on a tie the current model ("keep") wins. */
function comparePlans(a: Plan, b: Plan): number {
  return a.cost.final - b.cost.final || Number(a.kind !== "keep") - Number(b.kind !== "keep");
}

export interface Levers {
  downgrade: number;
  routing: number;
  caching: number;
  batch: number;
}

export interface LineResult {
  line: Line;
  /** Today's bill: the current model at list price, plus any levers already in use. */
  current: number;
  plan: Plan;
  top: Plan[];
  levers: Levers;
  reason: string;
  savings: number;
  /** Saving from the option that was not picked, so the screen can say what it left out. */
  alternatives: {
    routing: { savings: number; plan: Plan } | null;
    switching: { savings: number; plan: Plan } | null;
  };
}

/** Cost of a plan with only some levers priced in. */
function planCost(plan: Plan, line: Line, catalog: Catalog, apply: Apply): number {
  return plan.parts.reduce(
    (total, [id, share]) =>
      total + monthlyCost(catalog.models[id], line, line.requests * share, apply).final,
    0,
  );
}

export function analyseLine(line: Line, catalog: Catalog): LineResult {
  const held: Apply = { cache: line.usesCaching, batch: line.usesBatch };
  const keep = buildPlan("keep", [[line.model, 1]], line, catalog);
  // Today's bill: the current model with only the levers already in use.
  const current = planCost(keep, line, catalog, held);
  const eligible = options(line, catalog);
  const routed = routingPlan(line, catalog);
  const switchPlan = eligible.find((p) => p.kind === "downgrade") ?? null;
  // Downgrade and routing both change the model, so exactly one plan wins. `keep` never costs
  // more than today once every lever is in, so neither does the winner.
  const candidates = [keep, ...eligible, ...(routed ? [routed] : [])];
  const plan = candidates.reduce((best, p) => (comparePlans(p, best) < 0 ? p : best));

  // Chain from today's bill: change model, then add caching, then add batch.
  // A new model can cost more until its own caching or batch discount applies. The model change is
  // then credited with nothing and the lever that makes it cheaper gets the saving.
  const afterModel = Math.min(current, planCost(plan, line, catalog, held));
  const afterCaching = Math.min(afterModel, planCost(plan, line, catalog, { cache: true, batch: line.usesBatch }));
  const levers: Levers = {
    downgrade: plan.kind === "downgrade" ? current - afterModel : 0,
    routing: plan.kind === "routing" ? current - afterModel : 0,
    caching: afterModel - afterCaching,
    batch: afterCaching - plan.cost.final,
  };

  return {
    line,
    current,
    plan,
    top: eligible.slice(0, 3),
    levers,
    reason: explain(line, plan, catalog),
    savings: current - plan.cost.final,
    alternatives: {
      routing: routed ? { savings: current - routed.cost.final, plan: routed } : null,
      switching: switchPlan ? { savings: current - switchPlan.cost.final, plan: switchPlan } : null,
    },
  };
}

export function explain(line: Line, plan: Plan, catalog: Catalog): string {
  const needed = catalog.minScore[line.task][line.quality];
  const current = catalog.models[line.model];
  if (plan.kind === "keep" && current.score === null) {
    return `Stay on ${current.name}: it has no benchmark score, so no cheaper model can be shown to match it.`;
  }
  if (plan.kind === "keep" && !meets(current, line.task, line.quality, catalog)) {
    return `Stay on ${current.name}: it is below the ${line.quality} bar for ${line.task}, but every model that meets the bar costs more.`;
  }
  if (plan.kind === "keep") {
    return `Stay on ${current.name}: no model that meets the ${line.quality} bar for ${line.task} is cheaper after discounts.`;
  }
  if (plan.kind === "routing") {
    const [smallId, share] = plan.parts[1];
    return `Send the ${Math.round(share * 100)}% of ${line.task} requests assumed to be easy to ${catalog.models[smallId].name} and keep the rest on ${current.name}.`;
  }
  const model = catalog.models[plan.parts[0][0]];
  const score = model.score === null ? "unscored" : `scores ${model.score}`;
  return `${model.name} ${score} on the Intelligence Index (bar for ${line.quality} ${line.task}: ${needed}) and costs less after discounts.`;
}

export type TierLabel = "frontier" | "good" | "cheapest" | "unscored";

/** The highest bar a score clears for one task, so a label never claims more than the engine would. */
export function tierLabel(score: number | null, bars: Record<Quality, number>): TierLabel {
  if (score === null) return "unscored";
  return score >= bars.frontier ? "frontier" : score >= bars.good ? "good" : "cheapest";
}

export interface Report {
  lines: LineResult[];
  current: number;
  optimised: number;
  savings: number;
  /** Last lever: a flat discount on what is left to pay. Shown as an assumption, not in totals. */
  committedExtra: number;
  levers: Levers;
}

export function analyse(lines: Line[], catalog: Catalog): Report {
  const results = lines.map((l) => analyseLine(l, catalog));
  const sum = (f: (r: LineResult) => number) => results.reduce((t, r) => t + f(r), 0);
  const current = sum((r) => r.current);
  const optimised = sum((r) => r.plan.cost.final);
  return {
    lines: results,
    current,
    optimised,
    savings: current - optimised,
    committedExtra: optimised * COMMITTED_DISCOUNT,
    levers: {
      downgrade: sum((r) => r.levers.downgrade),
      routing: sum((r) => r.levers.routing),
      caching: sum((r) => r.levers.caching),
      batch: sum((r) => r.levers.batch),
    },
  };
}
