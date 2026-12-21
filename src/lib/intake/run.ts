import { allowHit, ipKey, refundSpend, reserveSpend, toMicros } from "../abuse";
import { catalog } from "../engine/catalog";
import {
  HARD_DAILY_CAP_USD,
  INTAKE_PER_IP_LIMIT,
  INTAKE_TIMEOUT_MS,
  INTAKE_WINDOW_SECONDS,
  MAX_INTAKE_CHARS,
  MAX_INTAKE_OUTPUT_TOKENS,
} from "../limits";
import { InvalidAnswer, NoWorkload, parseIntake, type IntakeLine } from "./parse";
import { buildPrompt, responseSchema } from "./prompt";

/** Every way intake can fail. The message is safe to show, and the visitor always has the form. */
export class IntakeError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

export interface Deps {
  env: Record<string, string | undefined>;
  allowHit: typeof allowHit;
  reserveSpend: typeof reserveSpend;
  refundSpend: typeof refundSpend;
  fetch: typeof fetch;
}

const real: Deps = { env: process.env, allowHit, reserveSpend, refundSpend, fetch: (...a) => fetch(...a) };

/**
 * Worst case for one call: a token is never smaller than a byte, so the request's size in bytes
 * bounds the input tokens in any language, and the output is at most the full budget.
 */
export function worstCaseUsd(requestBytes: number, inPerM: number, outPerM: number): number {
  return (requestBytes * inPerM + MAX_INTAKE_OUTPUT_TOKENS * outPerM) / 1e6;
}

export async function runIntake(description: string, ip: string, deps: Deps = real): Promise<IntakeLine[]> {
  const { env } = deps;
  if (env.AI_INTAKE_ENABLED !== "true") throw new IntakeError("AI intake is turned off.", 503);
  const key = env.LLM_API_KEY;
  const model = catalog.models[env.LLM_MODEL || "gemini-3.5-flash-lite"];
  if (!key || !model || model.provider !== "Google (Gemini)") throw new IntakeError("AI intake is not configured.", 503);
  if (description.length > MAX_INTAKE_CHARS) throw new IntakeError(`Please keep the description under ${MAX_INTAKE_CHARS} characters.`, 413);

  // The env var may lower the cap, never raise it above the hard limit.
  // Only an unset or unreadable value falls back to the hard limit: "0" means spend nothing.
  const configured = Number(env.LLM_DAILY_CAP_USD?.trim() || Number.NaN);
  const capUsd = configured >= 0 ? Math.min(configured, HARD_DAILY_CAP_USD) : HARD_DAILY_CAP_USD;
  const request = JSON.stringify({
    contents: [{ parts: [{ text: buildPrompt(catalog, description) }] }],
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: responseSchema(catalog),
      maxOutputTokens: MAX_INTAKE_OUTPUT_TOKENS,
    },
  });
  // Rounded up, so the reservation is never below the worst case.
  const worst = Math.ceil(worstCaseUsd(new TextEncoder().encode(request).length, model.input, model.output) * 1_000_000);

  // Guards fail closed: if the database is unreachable we do not call the paid API.
  try {
    if (!(await deps.allowHit(ipKey("intake", ip), INTAKE_PER_IP_LIMIT, INTAKE_WINDOW_SECONDS))) {
      throw new IntakeError("You have used the AI intake several times in the last hour. Please use the form, or try again later.", 429);
    }
    if (!(await deps.reserveSpend(worst, toMicros(capUsd)))) {
      throw new IntakeError("AI intake has reached its daily limit. Please use the form; it gives the same result.", 503);
    }
  } catch (error) {
    if (error instanceof IntakeError) throw error;
    throw new IntakeError("AI intake is unavailable right now. Please use the form.", 503);
  }

  let payload: string;
  try {
    const response = await deps.fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model.id}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      signal: AbortSignal.timeout(INTAKE_TIMEOUT_MS),
      body: request,
    });
    if (!response.ok) {
      // The provider rejected it, so nothing was billed: give the reservation back.
      await deps.refundSpend(worst).catch(() => undefined);
      throw new IntakeError("The AI service is unavailable. Please use the form.", 502);
    }
    const body = (await response.json()) as {
      candidates?: { content?: { parts?: { text?: unknown }[] } }[];
      usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number; thoughtsTokenCount?: number };
    };
    const text = body.candidates?.[0]?.content?.parts?.[0]?.text;
    const used = body.usageMetadata;
    if (used?.promptTokenCount !== undefined) {
      const out = (used.candidatesTokenCount ?? 0) + (used.thoughtsTokenCount ?? 0);
      const actual = toMicros((used.promptTokenCount * model.input + out * model.output) / 1e6);
      await deps.refundSpend(Math.max(worst - actual, 0)).catch(() => undefined);
    }
    if (typeof text !== "string") throw new InvalidAnswer("no text in the answer");
    payload = text;
  } catch (error) {
    if (error instanceof IntakeError) throw error;
    // A timeout may still have been billed, so its reservation stays.
    if (error instanceof InvalidAnswer) throw new IntakeError("The AI answer was not usable. Please use the form.", 502);
    throw new IntakeError("The AI service timed out or failed. Please use the form.", 504);
  }

  try {
    return parseIntake(payload, catalog, description);
  } catch (error) {
    if (error instanceof NoWorkload) throw new IntakeError("We couldn’t find an LLM workload in that text. Say which model you use and roughly how much, or use the form.", 422);
    if (error instanceof InvalidAnswer) throw new IntakeError("The AI answer was not usable. Please use the form.", 502);
    throw error;
  }
}
