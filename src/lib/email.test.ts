import { describe, expect, it, vi } from "vitest";
import { emailReport, type EmailDeps } from "./email";

const id = "A".repeat(22);
const line = { model: "gpt-6.2-sol", requests: 4_000_000, inputTokens: 3_000, outputTokens: 300, task: "chat", quality: "good", repeatShare: 0.7, delayShare: 0, usesCaching: false, usesBatch: false } as const;

function deps(over: Partial<EmailDeps> = {}) {
  const fetch = vi.fn<typeof globalThis.fetch>(async () => new Response("{}", { status: 200 }));
  return {
    env: { RESEND_API_KEY: "key", EMAIL_FROM: "Tokenwise <reports@example.com>" },
    allowHit: async () => true,
    getReport: async () => ({ lines: [line], pricingChecked: "2026-12-16" }),
    fetch,
    sent: fetch,
    ...over,
  };
}

describe("report email", () => {
  it("sends the link and the engine's figure, with an idempotency key", async () => {
    const d = deps();
    expect(await emailReport(id, "dana@example.com", d)).toBe(true);
    const init = d.sent.mock.calls[0][1]!;
    const body = JSON.parse(String(init.body));
    expect(body.to).toEqual(["dana@example.com"]);
    expect(body.text).toContain(`/r/${id}`);
    expect(body.text).toMatch(/save about \$[\d,]+ a month/);
    expect((init.headers as Record<string, string>)["Idempotency-Key"]).toContain(id);
  });
  it("does nothing when email is not configured", async () => {
    const d = deps({ env: {} });
    expect(await emailReport(id, "dana@example.com", d)).toBe(false);
    expect(d.sent).not.toHaveBeenCalled();
  });
  it("does not send past the per-address or daily limit, or for a missing report", async () => {
    for (const over of [{ allowHit: async () => false }, { allowHit: async (k: string) => k !== "mail:all" }, { getReport: async () => null }]) {
      const d = deps(over);
      expect(await emailReport(id, "dana@example.com", d)).toBe(false);
      expect(d.sent).not.toHaveBeenCalled();
    }
  });
  it("reports failure instead of throwing when the provider or database fails", async () => {
    expect(await emailReport(id, "a@b.co", deps({ fetch: async () => new Response("no", { status: 403 }) }))).toBe(false);
    expect(await emailReport(id, "a@b.co", deps({ fetch: async () => { throw new Error("timeout"); } }))).toBe(false);
    expect(await emailReport(id, "a@b.co", deps({ getReport: async () => { throw new Error("down"); } }))).toBe(false);
  });
});
