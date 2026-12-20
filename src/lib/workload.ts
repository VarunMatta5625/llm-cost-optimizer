import { z } from "zod";
import { QUALITIES, TASKS, type Catalog, type Quality, type Task } from "./engine/catalog";
import { lineSchema, type Line } from "./engine/line";
import type { IntakeLine } from "./intake/parse";

/** Fields the visitor can type into. Values are kept as text until they are validated. */
export const FIELD_KEYS = [
  "model",
  "requests",
  "inputTokens",
  "outputTokens",
  "repeatPct",
  "waitPct",
] as const;
export type FieldKey = (typeof FIELD_KEYS)[number];
/** Fields that can carry an "inferred" mark: the typed ones, plus task and quality bar. */
export type InferrableKey = FieldKey | "task" | "quality";

export const draftSchema = z.object({
  id: z.string(),
  name: z.string().max(80),
  model: z.string().max(120),
  requests: z.string().max(20),
  inputTokens: z.string().max(20),
  outputTokens: z.string().max(20),
  repeatPct: z.string().max(10),
  waitPct: z.string().max(10),
  task: z.enum(TASKS),
  quality: z.enum(QUALITIES),
  usesCaching: z.boolean(),
  usesBatch: z.boolean(),
  inferred: z.array(z.enum([...FIELD_KEYS, "task", "quality"])),
  confirmed: z.boolean(),
});
export type Draft = z.infer<typeof draftSchema>;

export const draftsSchema = z.array(draftSchema).max(20);
export const MAX_LINES = 20;

export function newDraft(): Draft {
  return {
    id: crypto.randomUUID(),
    name: "",
    model: "",
    requests: "",
    inputTokens: "",
    outputTokens: "",
    repeatPct: "0",
    waitPct: "0",
    task: "chat",
    quality: "good",
    usesCaching: false,
    usesBatch: false,
    inferred: [],
    confirmed: false,
  };
}

// --------------------------------------------------------------------------- models

export const modelLabel = (catalog: Catalog, id: string): string =>
  `${catalog.models[id].name} · ${catalog.models[id].provider}`;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9.]+/g, " ").trim();

/** Match typed text to a model id by id, name, or "name · provider". */
export function resolveModel(text: string, catalog: Catalog): string | null {
  const wanted = norm(text);
  if (!wanted) return null;
  for (const m of Object.values(catalog.models)) {
    if ([m.id, m.name, `${m.name} ${m.provider}`].some((c) => norm(c) === wanted)) return m.id;
  }
  return null;
}

function editDistance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return row[b.length];
}

/** Up to `n` model names closest to what was typed. */
export function suggestModels(text: string, catalog: Catalog, n = 3): string[] {
  const wanted = norm(text);
  return Object.values(catalog.models)
    .map((m) => ({ id: m.id, d: editDistance(wanted, norm(m.name)) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, n)
    .map((x) => catalog.models[x.id].name);
}

// --------------------------------------------------------------------------- validation

export type FieldErrors = Partial<Record<FieldKey, string>>;

/** A whole number written with optional thousands separators, or null. */
function wholeNumber(text: string): number | null {
  const t = text.replace(/[,\s_]/g, "");
  return /^\d+$/.test(t) ? Number(t) : null;
}

function percent(text: string): number | null {
  const t = text.trim().replace(/%$/, "");
  return /^\d+(\.\d+)?$/.test(t) ? Number(t) : null;
}

export function validateDraft(
  d: Draft,
  catalog: Catalog,
): { line: Line | null; errors: FieldErrors } {
  const errors: FieldErrors = {};

  const modelId = resolveModel(d.model, catalog);
  if (!d.model.trim()) errors.model = "Required";
  else if (!modelId) errors.model = "We don’t know this model. Did you mean:";

  const count = (key: "requests" | "inputTokens" | "outputTokens", min: number, max: number) => {
    const text = d[key];
    if (!text.trim()) {
      errors[key] = "Required";
      return 0;
    }
    const n = wholeNumber(text);
    if (n === null) errors[key] = "Enter a whole number, for example 1,500";
    else if (n < min) errors[key] = min === 0 ? "Must be 0 or more" : `Must be at least ${min}`;
    else if (n > max) errors[key] = `Must be at most ${max.toLocaleString("en-US")}`;
    return n ?? 0;
  };
  const requests = count("requests", 1, lineSchema.shape.requests.maxValue ?? 1e10);
  const inputTokens = count("inputTokens", 1, 2_000_000);
  const outputTokens = count("outputTokens", 0, 1_000_000);

  const share = (key: "repeatPct" | "waitPct") => {
    const text = d[key];
    if (!text.trim()) {
      errors[key] = "Required";
      return 0;
    }
    const p = percent(text);
    if (p === null || p < 0 || p > 100) errors[key] = "Must be between 0 and 100%";
    return (p ?? 0) / 100;
  };
  const repeatShare = share("repeatPct");
  const delayShare = share("waitPct");

  if (Object.keys(errors).length > 0 || !modelId) return { line: null, errors };

  const parsed = lineSchema.safeParse({
    model: modelId,
    requests,
    inputTokens,
    outputTokens,
    task: d.task,
    quality: d.quality,
    repeatShare,
    delayShare,
    usesCaching: d.usesCaching,
    usesBatch: d.usesBatch,
  });
  return parsed.success
    ? { line: parsed.data, errors }
    : { line: null, errors: { requests: "Check this value" } };
}

// --------------------------------------------------------------------------- display

export const TASK_LABEL: Record<Task, string> = {
  chat: "Chat",
  classification: "Classification",
  summarisation: "Summarisation",
  code: "Code",
  rag: "RAG",
  agentic: "Agentic",
};

export const QUALITY_OPTIONS: ReadonlyArray<{ id: Quality; label: string; sub: string }> = [
  { id: "frontier", label: "Must stay frontier", sub: "Score 50+ (55 for code, agentic)" },
  { id: "good", label: "Good enough", sub: "Clears a score bar set per task" },
  { id: "cheapest", label: "Cheapest", sub: "Lowest price above a low score bar" },
];

export function compact(n: number): string {
  if (n >= 1e6) return `${+(n / 1e6).toFixed(1)}M`;
  if (n >= 1e4) return `${Math.round(n / 1e3)}K`;
  return n.toLocaleString("en-US");
}

/** One-line summary of a draft, as shown on a collapsed line. */
export function draftMeta(d: Draft, catalog: Catalog): string {
  const id = resolveModel(d.model, catalog);
  const req = wholeNumber(d.requests);
  const inp = wholeNumber(d.inputTokens);
  const out = wholeNumber(d.outputTokens);
  return [
    id ? catalog.models[id].name : d.model || "No model yet",
    req === null ? "requests not set" : `${compact(req)} req/mo`,
    inp === null || out === null
      ? "tokens not set"
      : `${inp.toLocaleString("en-US")} in / ${out.toLocaleString("en-US")} out`,
  ].join(" · ");
}

export const lineName = (d: Draft, i: number): string => d.name.trim() || `Workload line ${i + 1}`;

/** Turn checked intake output into editable drafts, with the guessed values marked. */
export function draftsFromIntake(lines: IntakeLine[], catalog: Catalog): Draft[] {
  return lines.map(({ line, inferred }) => ({
    ...newDraft(),
    model: line.model ? modelLabel(catalog, line.model) : "",
    requests: String(line.requests),
    inputTokens: String(line.inputTokens),
    outputTokens: String(line.outputTokens),
    repeatPct: String(Math.round(line.repeatShare * 100)),
    waitPct: String(Math.round(line.delayShare * 100)),
    task: line.task,
    quality: line.quality,
    inferred,
  }));
}
