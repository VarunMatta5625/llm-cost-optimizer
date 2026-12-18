import { afterAll, describe, expect, it, vi } from "vitest";
import { sql } from "./db";
import { leadSchema, saveLead } from "./leads";
import { catalog } from "./engine/catalog";
import { analyse } from "./engine/engine";
import { REPORT_ID } from "./report-id";
import { createReport, getReport, insertReport, ReportError, type Deps } from "./reports";
import { shareSummary } from "./share";

const line = { model: "gpt-6.2-sol", requests: 40_000, inputTokens: 3_000, outputTokens: 300, task: "chat", quality: "good", repeatShare: 0.7, delayShare: 0 } as const;

function deps(over: Partial<Deps> = {}) {
  const insert = vi.fn<Deps["insertReport"]>(async () => {});
  return { allowHit: async () => true, insertReport: insert, insert, ...over };
}
const statusOf = (p: Promise<unknown>) => p.then(() => 200, (e: unknown) => (e as ReportError).status);

describe("creating a shared report", () => {
  it("returns a long random id, different every time", async () => {
    const a = await createReport({ lines: [line] }, "ip", deps());
    const b = await createReport({ lines: [line] }, "ip", deps());
    expect(a).toMatch(REPORT_ID);
    expect(a).not.toBe(b);
  });
  it("stores only workload numbers: names, email and company are dropped", async () => {
    const d = deps();
    await createReport({ lines: [{ ...line, name: "Acme support bot", company: "Acme" }], email: "dana@example.com" }, "ip", d);
    const stored = JSON.stringify(d.insert.mock.calls[0][1]);
    expect(stored).not.toMatch(/Acme|dana/);
    expect(d.insert.mock.calls[0][1].pricingChecked).toBe(catalog.checked);
  });
  it("rejects no lines, too many, bad values and unknown models", async () => {
    for (const bad of [null, {}, { lines: [] }, { lines: Array(21).fill(line) }, { lines: [{ ...line, requests: -1 }] }, { lines: [{ ...line, model: "made-up" }] }, { lines: [{ ...line, model: "toString" }] }]) {
      expect(await statusOf(createReport(bad, "ip", deps())), JSON.stringify(bad)?.slice(0, 60)).toBe(400);
    }
  });
  it("stops a visitor over the limit and stores nothing", async () => {
    const d = deps({ allowHit: async () => false });
    expect(await statusOf(createReport({ lines: [line] }, "ip", d))).toBe(429);
    expect(d.insert).not.toHaveBeenCalled();
  });
  it("promises no link when the database is down", async () => {
    expect(await statusOf(createReport({ lines: [line] }, "ip", deps({ insertReport: async () => { throw new Error("down"); } })))).toBe(503);
  });
});

describe("reading a shared report", () => {
  const id = "A".repeat(22);
  it("never queries for an id of the wrong shape", async () => {
    const select = vi.fn(async () => null);
    for (const bad of ["", "abc", "../etc/passwd", `${id}x`]) expect(await getReport(bad, select)).toBeNull();
    expect(select).not.toHaveBeenCalled();
  });
  it("returns checked lines, and nothing for a row that no longer validates", async () => {
    const good = await getReport(id, async () => ({ lines: [line], pricing_checked: "2026-12-16" }));
    expect(good?.lines[0].model).toBe("gpt-6.2-sol");
    expect(await getReport(id, async () => ({ lines: [{ ...line, model: "retired" }], pricing_checked: "2026-12-16" }))).toBeNull();
    expect(await getReport(id, async () => null)).toBeNull();
  });
});

const live = describe.skipIf(!process.env.DATABASE_URL);

live("reports against the database", () => {
  const made: string[] = [];
  const email = `test-${Date.now()}@reports.invalid`;
  afterAll(async () => {
    await sql()`DELETE FROM leads WHERE email = ${email}`;
    for (const id of made) await sql()`DELETE FROM reports WHERE id = ${id}`;
  });

  it("saves a report, reads it back, and links a lead to it", async () => {
    const id = await createReport({ lines: [line] }, "ip", { allowHit: async () => true, insertReport });
    made.push(id);
    expect((await getReport(id))?.lines).toEqual([{ ...line, usesCaching: false, usesBatch: false }]);
    await saveLead(leadSchema.parse({ email, intent: "alerts", reportId: id }));
    const [row] = await sql()`SELECT report_id FROM leads WHERE email = ${email}`;
    expect(row.report_id).toBe(id);
  });
});

describe("share summary", () => {
  it("states the saving, and says plainly when there is little to save", () => {
    const big = shareSummary(analyse([{ ...line, requests: 4_000_000, usesCaching: false, usesBatch: false }], catalog), catalog);
    expect(big.quiet).toBeNull();
    expect(big.headline).toMatch(/^Save \$[\d,]+ a month/);
    const small = shareSummary(analyse([{ ...line, requests: 10, usesCaching: false, usesBatch: false }], catalog), catalog);
    expect(small.quiet).toBe("small");
    expect(small.headline).not.toMatch(/Save \$|efficient/i);
  });
});
