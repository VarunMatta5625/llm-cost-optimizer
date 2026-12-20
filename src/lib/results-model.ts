import type { Catalog } from "./engine/catalog";
import {
  COMMITTED_DISCOUNT,
  HIGH_SAVINGS,
  LOW_SAVINGS,
  meets,
  tierLabel,
  type Levers,
  type LineResult,
  type Report,
  type TierLabel,
} from "./engine/engine";

/**
 * Which call to action the Results page shows. Over $1,000 a month the saving is big enough to
 * offer a call; otherwise the honest offer is an email when prices drop. Under $50 the page also
 * says plainly that there is little to gain ("quiet").
 */
export type CtaBand = "call" | "alerts" | "quiet";

export function ctaBand(monthlySavings: number): CtaBand {
  return monthlySavings > HIGH_SAVINGS ? "call" : monthlySavings < LOW_SAVINGS ? "quiet" : "alerts";
}

/** Whole dollars, or cents under $10 so small figures do not round to nothing. */
export function usd(n: number): string {
  const sign = n < 0 ? "−" : "";
  const abs = Math.abs(n);
  return abs > 0 && abs < 10
    ? `${sign}$${abs.toFixed(2)}`
    : `${sign}$${Math.round(abs).toLocaleString("en-US")}`;
}

export const pct = (value: number, of: number): string =>
  `${of > 0 ? ((Math.abs(value) / of) * 100).toFixed(1) : "0.0"}%`;

// --------------------------------------------------------------------------- selection

export interface Selection {
  current: number;
  levers: Levers;
  saving: number;
  optimised: number;
  committed: number;
}

/** The whole report (index null) or one line, in the shape the waterfall needs. */
export function selection(report: Report, index: number | null): Selection {
  const source =
    index === null
      ? { current: report.current, levers: report.levers }
      : { current: report.lines[index].current, levers: report.lines[index].levers };
  const saving = Object.values(source.levers).reduce((a, b) => a + b, 0);
  const optimised = source.current - saving;
  return { ...source, saving, optimised, committed: optimised * COMMITTED_DISCOUNT };
}

export type BarKind = "total" | "step" | "dash";

export interface WaterfallBar {
  label: string;
  note: string;
  kind: BarKind;
  /** Value shown above the bar, as a positive amount. */
  amount: number;
  /** Bar spans from `low` to `high`, in dollars. */
  low: number;
  high: number;
  /** Where the connector to the next bar sits, in dollars. */
  level: number | null;
}

/** A lever that saves under half a cent is shown nowhere: it adds nothing to read. */
const saves = (amount: number): boolean => amount >= 0.005;

/** The levers that actually saved something, in the order they are applied. */
export function activeLevers(l: Levers): Array<{ label: string; amount: number }> {
  return [
    { label: "Model change", amount: l.downgrade },
    { label: "Routing", amount: l.routing },
    { label: "Caching", amount: l.caching },
    { label: "Batch", amount: l.batch },
  ].filter((x) => saves(x.amount));
}

export function waterfallBars(sel: Selection): WaterfallBar[] {
  const { current: cur, optimised } = sel;
  const steps = activeLevers(sel.levers);
  let running = cur;
  const bars: WaterfallBar[] = [
    { label: "Today", note: "current spend", kind: "total", amount: cur, low: 0, high: cur, level: steps.length > 0 ? cur : null },
  ];
  steps.forEach((step, i) => {
    const high = running;
    running -= step.amount;
    bars.push({ label: step.label, note: "", kind: "step", amount: step.amount, low: running, high, level: i < steps.length - 1 ? running : null });
  });
  bars.push({ label: "Optimised", note: "end total", kind: "total", amount: optimised, low: 0, high: optimised, level: null });
  if (saves(sel.committed)) {
    bars.push({ label: "Committed", note: "assumption, not in totals", kind: "dash", amount: sel.committed, low: optimised - sel.committed, high: optimised, level: null });
  }
  return bars;
}

/** A round axis maximum at or above `value`: 1, 2, 5 or 10 times a power of ten. */
export function niceMax(value: number): number {
  if (value <= 0) return 1;
  const p = 10 ** Math.floor(Math.log10(value));
  const f = value / p;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p;
}

export function axisLabel(v: number): string {
  return v >= 1000 ? `$${+(v / 1000).toFixed(1)}k` : v >= 1 ? `$${+v.toFixed(1)}` : `$${+v.toFixed(2)}`;
}

/** The one sentence under the waterfall. It doubles as the chart's text alternative. */
export function textSummary(sel: Selection): string {
  const steps = activeLevers(sel.levers);
  const saved = steps.length > 0 ? `Savings: ${steps.map((x) => `${x.label.toLowerCase()} ${usd(x.amount)}`).join(", ")}, leaving ${usd(sel.optimised)}.` : "No lever saves anything on this workload.";
  const committed = saves(sel.committed) ? ` The dashed bar is Meterline's flat ${COMMITTED_DISCOUNT * 100}% committed-capacity discount, an assumption kept out of the totals: it would save a further ${usd(sel.committed)}. Real terms depend on volume and contract length.` : "";
  return `Today ${usd(sel.current)} a month. ${saved}${committed}`;
}

// --------------------------------------------------------------------------- per line

const LEVER_NAME: Record<keyof Levers, string> = {
  downgrade: "model change",
  routing: "routing",
  caching: "caching",
  batch: "batch",
};

export function mainLever(levers: Levers): string | null {
  const [name, value] = (Object.entries(levers) as [keyof Levers, number][]).sort(
    (a, b) => b[1] - a[1],
  )[0];
  return value > 0 ? LEVER_NAME[name] : null;
}

/**
 * What the page may claim about quality: every recommended model clears its line's bar ("all"), only
 * the routed easy requests go below it ("routed"), or some line already sits below it ("no").
 */
export function barStatus(report: Report, catalog: Catalog): "all" | "routed" | "no" {
  const clears = (r: LineResult, id: string) => meets(catalog.models[id], r.line.task, r.line.quality, catalog);
  if (report.lines.every((r) => r.plan.parts.every(([id]) => clears(r, id)))) return "all";
  return report.lines.every((r) => clears(r, r.plan.parts[0][0])) ? "routed" : "no";
}

/** A saving under this share of today's bill means the setup really is efficient. */
const EFFICIENT_SHARE = 0.1;

/** Why a saving under LOW_SAVINGS is small: nothing to fix, a tiny bill, or a line already below its bar. */
export type QuietReason = "efficient" | "small" | "belowBar";

export function quietReason(report: Report, catalog: Catalog): QuietReason | null {
  if (report.savings >= LOW_SAVINGS) return null;
  if (barStatus(report, catalog) === "no") return "belowBar";
  return report.savings < report.current * EFFICIENT_SHARE ? "efficient" : "small";
}

/** One set of words for each reason, so no screen, image or email claims more than is true. */
export const QUIET_COPY: Record<QuietReason, { yours: string; theirs: string; title: string }> = {
  efficient: {
    yours: "Your setup is already close to the cheapest that meets your quality bar.",
    theirs: "This setup is already close to the cheapest that meets its quality bar.",
    title: "Already efficient",
  },
  small: {
    yours: "Your bill is small, so there is little to save.",
    theirs: "This bill is small, so there is little to save.",
    title: "Little to save",
  },
  belowBar: {
    yours: "There is little to save. For at least one of your lines we can't show a cheaper model that is as good.",
    theirs: "There is little to save. For at least one line we can't show a cheaper model that is as good.",
    title: "Little to save",
  },
};

/** The inputs behind a line, as one readable sentence. */
export function volumeText(line: LineResult["line"]): string {
  const n = (v: number) => v.toLocaleString("en-US");
  return [
    `${n(line.requests)} requests a month`,
    `${n(line.inputTokens)} in / ${n(line.outputTokens)} out tokens each`,
    `${Math.round(line.repeatShare * 100)}% repeated prefix`,
    `${Math.round(line.delayShare * 100)}% can wait`,
  ].join(" · ");
}

/** "A → B", or what changes when the model stays. */
export function changeText(r: LineResult, catalog: Catalog): string {
  const current = catalog.models[r.line.model].name;
  if (r.plan.kind === "downgrade") return `${current} → ${catalog.models[r.plan.parts[0][0]].name}`;
  if (r.plan.kind === "routing") {
    return `${current} → ${catalog.models[r.plan.parts[1][0]].name} for easy requests`;
  }
  const used = [r.levers.caching > 0 && "caching", r.levers.batch > 0 && "batch"].filter(Boolean);
  return used.length ? `${current}, unchanged; ${used.join(" and ")} only` : `${current}, no change`;
}

/** Name of the recommended setup, as shown in the breakdown table. */
export function recommendedName(r: LineResult, catalog: Catalog): string {
  if (r.plan.kind === "routing") {
    return `${catalog.models[r.plan.parts[0][0]].name} + ${catalog.models[r.plan.parts[1][0]].name}`;
  }
  const name = catalog.models[r.plan.parts[0][0]].name;
  if (r.plan.kind !== "keep") return name;
  const used = [r.levers.caching > 0 && "caching", r.levers.batch > 0 && "batch"].filter(Boolean);
  return used.length ? `${name}, with ${used.join(" and ")}` : name;
}

/** Benchmark-point change from today's model to the recommended one, or null if either is unscored. */
export function pointChange(r: LineResult, catalog: Catalog): number | null {
  const from = catalog.models[r.line.model].score;
  const to = catalog.models[r.plan.parts[0][0]].score;
  return from === null || to === null || r.plan.kind === "keep" ? null : to - from;
}

/** "18 benchmark points lower", so a bare number never has to be decoded. */
export function pointsText(delta: number): string {
  return `${Math.abs(delta)} benchmark points ${delta < 0 ? "lower" : "higher"}`;
}

/** What the option that was not picked would have done, or why it was not used. */
export function alternativeNote(r: LineResult, catalog: Catalog): string | null {
  const current = catalog.models[r.line.model].name;
  const { routing, switching } = r.alternatives;
  if (r.plan.kind === "downgrade" && routing && routing.savings > 0) {
    const [smallId, share] = routing.plan.parts[1];
    return `Routing instead would save ${usd(routing.savings)}: ${Math.round(share * 100)}% of ${r.line.task} requests to ${catalog.models[smallId].name}, the rest on ${current}.`;
  }
  if (r.plan.kind === "routing" && switching && switching.savings > 0) {
    return `Switching the whole line to ${catalog.models[switching.plan.parts[0][0]].name} would save ${usd(switching.savings)}.`;
  }
  if (r.plan.kind === "keep") {
    const never = r.line.quality === "frontier" ? "Routing is never used on frontier lines. " : "";
    if (switching && switching.savings < 0) {
      return `${never}The next option, ${catalog.models[switching.plan.parts[0][0]].name}, would cost ${usd(-switching.savings)} more a month.`;
    }
    return never.trim() || null;
  }
  return null;
}

// --------------------------------------------------------------------------- scatter

export interface ScatterPoint {
  name: string;
  role: "Today" | "Recommended" | "Other option";
  cost: number;
  score: number;
}

export function scatterPoints(r: LineResult, catalog: Catalog): ScatterPoint[] {
  const points: ScatterPoint[] = [];
  const today = catalog.models[r.line.model];
  if (today.score !== null) {
    points.push({ name: today.name, role: "Today", cost: r.current, score: today.score });
  }
  const main = catalog.models[r.plan.parts[0][0]];
  if (main.score !== null) {
    points.push({ name: recommendedName(r, catalog), role: "Recommended", cost: r.plan.cost.final, score: main.score });
  }
  const used = new Set(r.plan.parts.map(([id]) => id).concat(r.line.model));
  for (const plan of r.top) {
    const m = catalog.models[plan.parts[0][0]];
    if (used.has(m.id) || m.score === null || points.length >= 4) continue;
    points.push({ name: m.name, role: "Other option", cost: plan.cost.final, score: m.score });
  }
  return points;
}

// --------------------------------------------------------------------------- top options

export interface TopOption {
  name: string;
  provider: string;
  price: string;
  tier: TierLabel;
  cost: number;
  tradeOff: string;
  picked: boolean;
}

export function topOptions(r: LineResult, catalog: Catalog): TopOption[] {
  const today = catalog.models[r.line.model];
  const pickedId = r.plan.kind === "routing" ? null : r.plan.parts[0][0];
  return r.top.map((plan) => {
    const m = catalog.models[plan.parts[0][0]];
    const isToday = m.id === today.id;
    const delta = today.score !== null && m.score !== null ? m.score - today.score : null;
    const move = isToday
      ? "No model change"
      : `${m.provider === today.provider ? "Stay on" : "Move to"} ${m.provider}`;
    const points = delta === null || isToday || delta === 0 ? "" : `; ${pointsText(delta)}`;
    const levers = isToday ? "; caching and batch only" : "";
    return {
      name: isToday ? `${m.name} (today)` : m.name,
      provider: m.provider,
      price: `${m.input.toFixed(2)} / $${m.output.toFixed(2)}`,
      tier: tierLabel(m.score, catalog.minScore[r.line.task]),
      cost: plan.cost.final,
      tradeOff: `${move}${points}${levers}`,
      picked: m.id === pickedId,
    };
  });
}

const QUALITY_LABEL = { frontier: "frontier", good: "good enough", cheapest: "cheapest" } as const;

/** Short reason for a line: the bar it had to clear, and why this setup wins. */
export function whyText(r: LineResult, catalog: Catalog): { bar: string; rest: string } {
  const needed = catalog.minScore[r.line.task][r.line.quality];
  const bar = `${QUALITY_LABEL[r.line.quality]}, ${needed} for ${r.line.task}`;
  const current = catalog.models[r.line.model];
  if (r.plan.kind === "downgrade") {
    const m = catalog.models[r.plan.parts[0][0]];
    return { bar, rest: `${m.name} scores ${m.score}, the cheapest model that clears it.` };
  }
  if (r.plan.kind === "routing") {
    const small = catalog.models[r.plan.parts[1][0]];
    return { bar, rest: `Easy requests go to ${small.name} (scores ${small.score}); the rest stay on ${current.name}.` };
  }
  if (current.score === null) return { bar, rest: "It has no benchmark score, so no cheaper model can be shown to match it." };
  if (current.score < needed) return { bar, rest: `${current.name} is below the bar, but every model that clears it costs more.` };
  return { bar, rest: `${current.name} is already the cheapest model that clears it.` };
}
