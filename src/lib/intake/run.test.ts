import { describe, expect, it, vi } from "vitest";
import { IntakeError, runIntake, worstCaseUsd, type Deps } from "./run";

const good = { lines: [{ model: "gpt-6.2-sol", requests: 40_000, input_tokens: 3_000, output_tokens: 300, task: "chat", quality: "good", repeat_share: 0.7, delay_share: 0, inferred: [] }] };
const ok = (body: unknown, usage = { promptTokenCount: 900, candidatesTokenCount: 150 }) =>
  new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: typeof body === "string" ? body : JSON.stringify(body) }] } }], usageMetadata: usage }), { status: 200 });

function deps(over: Partial<Deps> = {}): Deps & { refunds: number[] } {
  const refunds: number[] = [];
  return {
    env: { AI_INTAKE_ENABLED: "true", LLM_API_KEY: "test-key", LLM_MODEL: "gemini-3.5-flash-lite", LLM_DAILY_CAP_USD: "5" },
    allowHit: async () => true,
    reserveSpend: async () => true,
    refundSpend: async (n) => void refunds.push(n),
    fetch: async () => ok(good),
    refunds,
    ...over,
  };
}
const description = "a support bot on GPT-6.2 Sol, 40k chats a month";
const failsWith = async (d: Deps, status: number, text?: RegExp) => {
  const error = await runIntake(description, "1.2.3.4", d).then(() => null, (e) => e);
  expect(error).toBeInstanceOf(IntakeError);
  expect(error.status).toBe(status);
  if (text) expect(error.message).toMatch(text);
};

describe("intake falls back instead of failing", () => {
  it("returns checked lines and refunds the unused part of the reservation", async () => {
    const d = deps();
    const lines = await runIntake(description, "1.2.3.4", d);
    expect(lines).toHaveLength(1);
    expect(d.refunds).toHaveLength(1);
    expect(d.refunds[0]).toBeGreaterThan(0);
  });
  it("is off unless switched on, and needs a key", async () => {
    await failsWith(deps({ env: { LLM_API_KEY: "k" } }), 503, /turned off/);
    await failsWith(deps({ env: { AI_INTAKE_ENABLED: "true" } }), 503, /not configured/);
  });
  it("rejects an over-long description before touching the database or the API", async () => {
    const d = deps({ allowHit: vi.fn(), fetch: vi.fn() });
    const error = await runIntake("x".repeat(2_001), "ip", d).catch((e) => e);
    expect(error.status).toBe(413);
    expect(d.allowHit).not.toHaveBeenCalled();
    expect(d.fetch).not.toHaveBeenCalled();
  });
  it("stops a visitor over the per-IP limit without calling the API", async () => {
    const d = deps({ allowHit: async () => false, fetch: vi.fn() });
    await failsWith(d, 429, /several times/);
    expect(d.fetch).not.toHaveBeenCalled();
  });
  it("stops at the daily spend cap without calling the API", async () => {
    const d = deps({ reserveSpend: async () => false, fetch: vi.fn() });
    await failsWith(d, 503, /daily limit/);
    expect(d.fetch).not.toHaveBeenCalled();
  });
  it("fails closed when the database is down", async () => {
    const d = deps({ allowHit: async () => { throw new Error("connection refused"); }, fetch: vi.fn() });
    await failsWith(d, 503, /unavailable/);
    expect(d.fetch).not.toHaveBeenCalled();
  });
  it("falls back on a provider error and gives the reservation back", async () => {
    const d = deps({ fetch: async () => new Response("quota", { status: 429 }) });
    await failsWith(d, 502);
    expect(d.refunds).toHaveLength(1);
  });
  it("falls back on a timeout and keeps the reservation, since it may still be billed", async () => {
    const d = deps({ fetch: async () => { throw new DOMException("timed out", "TimeoutError"); } });
    await failsWith(d, 504, /timed out/);
    expect(d.refunds).toHaveLength(0);
  });
  it("falls back when the model returns invalid data", async () => {
    await failsWith(deps({ fetch: async () => ok("not json at all") }), 502, /not usable/);
    await failsWith(deps({ fetch: async () => ok({ lines: [{ model: "made-up" }] }) }), 502, /not usable/);
  });
  it("tells the visitor when their text describes no workload", async () => {
    await failsWith(deps({ fetch: async () => ok({ lines: [] }) }), 422, /couldn’t find an LLM workload/);
  });
  it("never lets an env var raise the cap above the hard limit", async () => {
    const reserve = vi.fn<Deps["reserveSpend"]>(async () => true);
    await runIntake(description, "ip", deps({ env: { AI_INTAKE_ENABLED: "true", LLM_API_KEY: "k", LLM_DAILY_CAP_USD: "500" }, reserveSpend: reserve }));
    expect(reserve.mock.calls[0][1]).toBe(5_000_000);
  });
  it("treats a cap of 0 as no spend, and an unset or unreadable one as the hard limit", async () => {
    const capFor = async (value: string | undefined) => {
      const reserve = vi.fn<Deps["reserveSpend"]>(async () => true);
      await runIntake(description, "ip", deps({ env: { AI_INTAKE_ENABLED: "true", LLM_API_KEY: "k", LLM_DAILY_CAP_USD: value }, reserveSpend: reserve }));
      return reserve.mock.calls[0][1];
    };
    expect(await capFor("0")).toBe(0);
    expect(await capFor("1.5")).toBe(1_500_000);
    for (const value of [undefined, "", " ", "five"]) expect(await capFor(value), String(value)).toBe(5_000_000);
  });
});

describe("cost bound", () => {
  it("reserves at least one input token per byte, so other scripts cannot slip past the cap", async () => {
    const reserve = vi.fn<Deps["reserveSpend"]>(async () => true);
    const send = vi.fn<typeof fetch>(async () => ok(good));
    await runIntake("聊天机器人".repeat(400), "ip", deps({ reserveSpend: reserve, fetch: send }));
    const bytes = new TextEncoder().encode(String(send.mock.calls[0][1]?.body)).length;
    expect(bytes).toBeGreaterThan(6_000);
    expect(reserve.mock.calls[0][0]).toBeGreaterThanOrEqual(Math.round(bytes * 0.3 + 2_048 * 2.5));
  });
  it("prices the worst case of one call well under a cent", () => {
    expect(worstCaseUsd(2_500, 0.3, 2.5)).toBeLessThan(0.01);
  });
});
