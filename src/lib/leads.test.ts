import { afterAll, describe, expect, it, vi } from "vitest";
import { sql } from "./db";
import { LeadError, leadSchema, saveLead, submitLead, type Deps } from "./leads";

const valid = { email: "Dana@Example.com ", intent: "call", company: "Acme", spendBand: "$5k–$20k", savings: 2400.6, models: ["gpt-6.2-sol"] };

function deps(over: Partial<Deps> = {}) {
  const saved: unknown[] = [];
  const d: Deps = { allowHit: async () => true, saveLead: async (l) => void saved.push(l), emailReport: async () => true, ...over };
  return { ...d, saved };
}
const failsWith = async (d: Deps, raw: unknown, status: number) => {
  const error = await submitLead(raw, "203.0.113.7", d).then(() => null, (e: unknown) => e);
  expect(error).toBeInstanceOf(LeadError);
  expect((error as LeadError).status).toBe(status);
};

describe("lead form validation", () => {
  it("normalises the email and drops empty optional fields", () => {
    const l = leadSchema.parse({ ...valid, company: "  ", role: "" });
    expect(l.email).toBe("dana@example.com");
    expect(l.company).toBeUndefined();
    expect(l.role).toBeUndefined();
  });
  it("rejects a bad email, an unknown intent or spend band, and over-long fields", () => {
    for (const bad of [{ email: "not-an-email" }, { email: "a".repeat(250) + "@x.io" }, { intent: "buy" }, { spendBand: "lots" }, { company: "x".repeat(101) }, { savings: -1 }, { models: Array(21).fill("m") }]) {
      expect(leadSchema.safeParse({ ...valid, ...bad }).success, JSON.stringify(bad).slice(0, 40)).toBe(false);
    }
  });
});

describe("lead submission", () => {
  it("stores a valid lead", async () => {
    const d = deps();
    await submitLead(valid, "203.0.113.7", d);
    expect(d.saved).toHaveLength(1);
  });
  it("refuses invalid input without touching the database or the rate limiter", async () => {
    const allow = vi.fn<Deps["allowHit"]>(async () => true);
    const d = deps({ allowHit: allow });
    await failsWith(d, { ...valid, email: "nope" }, 400);
    await failsWith(d, null, 400);
    expect(allow).not.toHaveBeenCalled();
    expect(d.saved).toHaveLength(0);
  });
  it("says nothing and stores nothing when the hidden field is filled in", async () => {
    const d = deps();
    await submitLead({ ...valid, website: "http://spam.example" }, "203.0.113.7", d);
    expect(d.saved).toHaveLength(0);
  });
  it("stops a visitor who is over the per-IP limit", async () => {
    const d = deps({ allowHit: async () => false });
    await failsWith(d, valid, 429);
    expect(d.saved).toHaveLength(0);
  });
  it("refuses, and promises nothing, when the database is down", async () => {
    await failsWith(deps({ allowHit: async () => { throw new Error("down"); } }), valid, 503);
    await failsWith(deps({ saveLead: async () => { throw new Error("down"); } }), valid, 503);
  });
});

const live = describe.skipIf(!process.env.DATABASE_URL);
const email = `test-${Date.now()}@leads.invalid`;

live("leads against the database", () => {
  afterAll(async () => {
    await sql()`DELETE FROM leads WHERE email = ${email}`;
  });

  it("keeps one row per email and intent, and a repeat keeps details already given", async () => {
    const base = leadSchema.parse({ email, intent: "alerts", company: "Acme", savings: 100.4, models: ["a", "b"] });
    await saveLead(base);
    await saveLead(leadSchema.parse({ email, intent: "alerts", savings: 250, models: ["c"] }));
    await saveLead(leadSchema.parse({ email, intent: "call" }));
    const rows = await sql()`SELECT intent, company, monthly_savings_usd, models FROM leads WHERE email = ${email} ORDER BY intent`;
    expect(rows).toHaveLength(2);
    expect(rows[0]).toMatchObject({ intent: "alerts", company: "Acme", monthly_savings_usd: 250, models: ["c"] });
    expect(rows[1].intent).toBe("call");
  });
});
