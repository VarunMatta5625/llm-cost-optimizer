import { z } from "zod";
import pricingJson from "../../../data/pricing.json";
import tiersJson from "../../../data/tiers.json";

export const TASKS = ["chat", "classification", "summarisation", "code", "rag", "agentic"] as const;
export const QUALITIES = ["frontier", "good", "cheapest"] as const;
export type Task = (typeof TASKS)[number];
export type Quality = (typeof QUALITIES)[number];

const cachePrice = z.object({ read: z.number(), write: z.number() });

const pricingSchema = z.object({
  checked: z.string(),
  providers: z.array(
    z.object({
      name: z.string(),
      pricing_url: z.string(),
      cache_min_tokens: z.number().nullable(),
      batch: z
        .object({ multiplier: z.number(), stacks_with_cache: z.boolean(), source: z.string() })
        .passthrough()
        .nullable(),
      models: z.array(
        z.object({
          id: z.string(),
          name: z.string(),
          tier: z.string(),
          input: z.number(),
          output: z.number(),
          cache: cachePrice.nullable(),
          long_context: z
            .object({
              above_input_tokens: z.number(),
              input: z.number(),
              output: z.number(),
              cache: cachePrice.nullable(),
            })
            .nullish(),
        }),
      ),
    }),
  ),
});

const byTask = <T extends z.ZodType>(value: T) => z.record(z.enum(TASKS), value);

const tiersSchema = z.object({
  checked: z.string(),
  scores: z.record(z.string(), z.number().nullable()),
  min_score: byTask(z.record(z.enum(QUALITIES), z.number())),
  easy_share: byTask(z.number().min(0).max(1)),
});

export interface Model {
  id: string;
  name: string;
  provider: string;
  tier: string;
  input: number;
  output: number;
  cache: { read: number; write: number } | null;
  longContext: {
    aboveInputTokens: number;
    input: number;
    output: number;
    cache: { read: number; write: number } | null;
  } | null;
  cacheMinTokens: number;
  batch: { multiplier: number; stacksWithCache: boolean } | null;
  /** Artificial Analysis Intelligence Index; null when no score is published. */
  score: number | null;
}

export interface Catalog {
  models: Record<string, Model>;
  minScore: Record<Task, Record<Quality, number>>;
  easyShare: Record<Task, number>;
  checked: string;
  /** Each provider's official pricing page, for the sources panel. */
  sources: Array<{ provider: string; url: string }>;
}

const DEFAULT_CACHE_MIN_TOKENS = 1_024;

export function buildCatalog(pricingRaw: unknown, tiersRaw: unknown): Catalog {
  const pricing = pricingSchema.parse(pricingRaw);
  const tiers = tiersSchema.parse(tiersRaw);
  const models: Record<string, Model> = {};
  for (const provider of pricing.providers) {
    for (const m of provider.models) {
      if (!(m.id in tiers.scores)) throw new Error(`no benchmark entry for ${m.id}`);
      models[m.id] = {
        id: m.id,
        name: m.name,
        provider: provider.name,
        tier: m.tier,
        input: m.input,
        output: m.output,
        cache: m.cache,
        longContext: m.long_context
          ? {
              aboveInputTokens: m.long_context.above_input_tokens,
              input: m.long_context.input,
              output: m.long_context.output,
              cache: m.long_context.cache,
            }
          : null,
        cacheMinTokens: provider.cache_min_tokens ?? DEFAULT_CACHE_MIN_TOKENS,
        batch: provider.batch
          ? {
              multiplier: provider.batch.multiplier,
              stacksWithCache: provider.batch.stacks_with_cache,
            }
          : null,
        score: tiers.scores[m.id] ?? null,
      };
    }
  }
  return {
    models,
    minScore: tiers.min_score as Catalog["minScore"],
    easyShare: tiers.easy_share as Catalog["easyShare"],
    checked: pricing.checked,
    sources: pricing.providers.map((p) => ({ provider: p.name, url: p.pricing_url })),
  };
}

export const catalog: Catalog = buildCatalog(pricingJson, tiersJson);
