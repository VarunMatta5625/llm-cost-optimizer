import { z } from "zod";
import { QUALITIES, TASKS, type Catalog } from "../engine/catalog";
import { lineSchema, type Line } from "../engine/line";
import type { InferrableKey } from "../workload";

/** The model's answer is untrusted: it must match this shape exactly, or the visitor gets the form. */
const rawLineSchema = z.object({
  model: z.string(),
  requests: z.number(),
  input_tokens: z.number(),
  output_tokens: z.number(),
  task: z.enum(TASKS),
  quality: z.enum(QUALITIES),
  repeat_share: z.number(),
  delay_share: z.number(),
  inferred: z.array(z.string()),
});
const answerSchema = z.object({ lines: z.array(rawLineSchema).max(10) });

/** The model the visitor never mentioned. The Review screen asks for it instead of guessing. */
export const NO_MODEL = "none";

/** Words that show the visitor named a model or at least a provider or family. */
const MODEL_WORDS = /\b(gpt|openai|claude|anthropic|gemini|google|llama|mistral|deepseek|qwen|glm|grok|kimi|haiku|sonnet|opus|groq)/;

export interface IntakeLine {
  /** `model` is null when the description said nothing about which model is used. */
  line: Omit<Line, "model"> & { model: string | null };
  /** Values the visitor did not state outright. They are marked "inferred" on the Review screen. */
  inferred: InferrableKey[];
}

/** Thrown for any answer that is not usable. The message is safe to show the visitor. */
export class InvalidAnswer extends Error {}
/** The model found no LLM workload in the text. The visitor can fix this, so it has its own message. */
export class NoWorkload extends InvalidAnswer {}

const SCALE: Record<string, number> = { k: 1e3, thousand: 1e3, m: 1e6, million: 1e6, "": 1 };
const NUMBER = String.raw`(\d+(?:\.\d+)?)\s*(k|m|thousand|million)?(?![\w%])`;
const PER_MONTH = String.raw`[^.\d]{0,30}?(?:(?:a|per|each) month|monthly|/\s?month)`;
// "1000 tokens in" or "2000 input tokens" is a size, not a number of requests.
const NOT_TOKENS = String.raw`(?![^.\d]{0,12}?\btokens?\b)`;
/** Words that show the visitor named the task themselves. */
const TASK_WORDS: Record<Line["task"], RegExp> = {
  chat: /chat/,
  classification: /classif|extract/,
  summarisation: /summar/,
  code: /\bcod(e|ing)\b/,
  rag: /\brag\b|retrieval/,
  agentic: /agent/,
};
// "nightly job" says when it runs, not that the count is per night.
const PER_DAY = /\b(?:a|per|each|every) (?:day|night)\b|\bdaily\b/;

const near = (a: number, b: number) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a));
const has = (set: Set<number>, v: number) => [...set].some((x) => near(x, v));

function numbersIn(text: string, followedBy = ""): Set<number> {
  const found = new Set<number>();
  for (const m of text.matchAll(new RegExp(NUMBER + followedBy, "g"))) found.add(parseFloat(m[1]) * SCALE[m[2] ?? ""]);
  return found;
}

const clean = (description: string) => description.toLowerCase().replaceAll(",", "");

/** Which values literally appear in the description. Everything else counts as inferred. */
function statedFields(description: string, line: Line, catalog: Catalog): Set<InferrableKey> {
  const text = clean(description);
  const numbers = numbersIn(text);
  const percents = new Set([...text.matchAll(/(\d+(?:\.\d+)?)\s*%/g)].map((m) => parseFloat(m[1]) / 100));
  const stated = new Set<InferrableKey>();

  if (has(numbersIn(text, PER_MONTH), line.requests) || (PER_DAY.test(text) && has(numbers, line.requests / 30))) stated.add("requests");
  if (has(numbers, line.inputTokens)) stated.add("inputTokens");
  if (has(numbers, line.outputTokens)) stated.add("outputTokens");
  if (has(percents, line.repeatShare)) stated.add("repeatPct");
  if (has(percents, line.delayShare)) stated.add("waitPct");
  if (text.includes(catalog.models[line.model].name.split(" (")[0].toLowerCase())) stated.add("model");
  else if (MODEL_WORDS.test(text)) stated.add("model");
  if (/frontier|good enough|cheapest/.test(text)) stated.add("quality");
  if (TASK_WORDS[line.task].test(text)) stated.add("task");
  return stated;
}

/** A count is monthly unless the visitor says per day or per night. Models sometimes multiply anyway. */
function undoFalseDaily(description: string, line: Line): Line {
  const text = clean(description);
  // A count the visitor wrote out is theirs, whatever else in the text happens to divide into it.
  if (has(numbersIn(text), line.requests)) return line;
  const counts = numbersIn(text, PER_DAY.test(text) ? PER_MONTH : NOT_TOKENS);
  return has(counts, line.requests / 30) ? { ...line, requests: Math.floor(line.requests / 30) } : line;
}

const FIELD_OF: Record<string, InferrableKey> = {
  model: "model",
  requests: "requests",
  input_tokens: "inputTokens",
  output_tokens: "outputTokens",
  repeat_share: "repeatPct",
  delay_share: "waitPct",
  quality: "quality",
  task: "task",
};

/** Turn the model's raw text into checked lines, or throw `InvalidAnswer`. */
export function parseIntake(payload: string, catalog: Catalog, description: string): IntakeLine[] {
  let data: unknown;
  try {
    data = JSON.parse(payload);
  } catch {
    throw new InvalidAnswer("the model did not return JSON");
  }
  const answer = answerSchema.safeParse(data);
  if (!answer.success) throw new InvalidAnswer("the answer did not match the expected shape");

  if (answer.data.lines.length === 0) throw new NoWorkload("no workload found");

  return answer.data.lines.map((raw) => {
    if (raw.model !== NO_MODEL && !(raw.model in catalog.models)) throw new InvalidAnswer("a value was out of range or an unknown model");
    const checked = lineSchema.safeParse({
      // A stand-in so the other fields can be checked; it never reaches the visitor when the model is "none".
      model: raw.model === NO_MODEL ? Object.keys(catalog.models)[0] : raw.model,
      requests: raw.requests,
      inputTokens: raw.input_tokens,
      outputTokens: raw.output_tokens,
      task: raw.task,
      quality: raw.quality,
      repeatShare: raw.repeat_share,
      delayShare: raw.delay_share,
    });
    if (!checked.success) throw new InvalidAnswer("a value was out of range or an unknown model");

    let line = undoFalseDaily(description, checked.data);
    const stated = statedFields(description, line, catalog);
    // No model or provider in the text means no model: never fill it in for the visitor.
    const unnamed = raw.model === NO_MODEL || !stated.has("model");
    // "Good enough" is our default, not something the model may pick for the visitor.
    if (!stated.has("quality")) line = { ...line, quality: "good" };

    const modelSaid = raw.inferred.map((f) => FIELD_OF[f]).filter(Boolean);
    const unverified = Object.values(FIELD_OF).filter((k) => !stated.has(k));
    const inferred = [...new Set([...modelSaid, ...unverified])].filter((k) => !(unnamed && k === "model"));
    return { line: { ...line, model: unnamed ? null : line.model }, inferred };
  });
}
