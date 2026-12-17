import { afterAll, describe, expect, it } from "vitest";
import { allowHit, ipKey, refundSpend, reserveSpend, toMicros } from "./abuse";
import { sql } from "./db";

describe("helpers", () => {
  it("stores money as whole micro-dollars", () => {
    expect(toMicros(0.0123)).toBe(12_300);
    expect(toMicros(5)).toBe(5_000_000);
  });
  it("keys a visitor by a hash, never the raw address", () => {
    const key = ipKey("intake", "203.0.113.7");
    expect(key).toMatch(/^intake:[0-9a-f]{32}$/);
    expect(key).not.toContain("203.0.113.7");
    expect(ipKey("intake", "203.0.113.7")).toBe(key);
    expect(ipKey("lead", "203.0.113.7")).not.toBe(key);
  });
});

// These run against the real database, so they only run when DATABASE_URL is set (not in CI).
const live = describe.skipIf(!process.env.DATABASE_URL);
const day = "1999-01-01";
const keyPrefix = `test-${Date.now()}`;

live("abuse guards against the database", () => {
  afterAll(async () => {
    await sql()`DELETE FROM daily_spend WHERE day = ${day}`;
    await sql()`DELETE FROM rate_hits WHERE key LIKE ${keyPrefix + "%"}`;
  });

  it("never lets concurrent reservations overshoot the daily cap", async () => {
    await sql()`DELETE FROM daily_spend WHERE day = ${day}`;
    const cap = 1_000_000;
    const results = await Promise.all(Array.from({ length: 10 }, () => reserveSpend(300_000, cap, day)));
    expect(results.filter(Boolean)).toHaveLength(3);
    const [row] = await sql()`SELECT micros FROM daily_spend WHERE day = ${day}`;
    expect(Number(row.micros)).toBe(900_000);
  });

  it("refuses a single reservation larger than the whole cap", async () => {
    expect(await reserveSpend(2_000_000, 1_000_000, day)).toBe(false);
  });

  it("frees budget when a reservation is refunded", async () => {
    expect(await reserveSpend(300_000, 1_000_000, day)).toBe(false);
    await refundSpend(300_000, day);
    expect(await reserveSpend(300_000, 1_000_000, day)).toBe(true);
  });

  it("allows only `limit` hits per window, even when sent together", async () => {
    const key = `${keyPrefix}-a`;
    const now = new Date("2026-12-17T10:00:00Z");
    const results = await Promise.all(Array.from({ length: 8 }, () => allowHit(key, 3, 3600, now)));
    expect(results.filter(Boolean)).toHaveLength(3);
  });

  it("starts a fresh count in the next window and keeps visitors apart", async () => {
    const key = `${keyPrefix}-b`;
    const t1 = new Date("2026-12-17T10:00:00Z");
    const t2 = new Date("2026-12-17T11:00:01Z");
    expect(await allowHit(key, 1, 3600, t1)).toBe(true);
    expect(await allowHit(key, 1, 3600, t1)).toBe(false);
    expect(await allowHit(key, 1, 3600, t2)).toBe(true);
    expect(await allowHit(`${key}-other`, 1, 3600, t1)).toBe(true);
  });
});
