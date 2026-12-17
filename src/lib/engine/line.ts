import { z } from "zod";
import { QUALITIES, TASKS, type Catalog } from "./catalog";

/** One workload line. This schema is the trust boundary for form input, saved state and LLM output. */
export const lineSchema = z.object({
  model: z.string(),
  requests: z.number().int().min(1).max(1e10),
  inputTokens: z.number().int().min(1).max(2_000_000),
  outputTokens: z.number().int().min(0).max(1_000_000),
  task: z.enum(TASKS),
  quality: z.enum(QUALITIES),
  repeatShare: z.number().min(0).max(1),
  delayShare: z.number().min(0).max(1),
  /** Today's bill already includes prompt caching. */
  usesCaching: z.boolean().default(false),
  /** Today's bill already includes the batch discount on the delayable share. */
  usesBatch: z.boolean().default(false),
});

export type Line = z.output<typeof lineSchema>;

export function parseLine(raw: unknown, catalog: Catalog): Line {
  const line = lineSchema.parse(raw);
  if (!(line.model in catalog.models)) throw new Error(`unknown model: ${line.model}`);
  return line;
}
