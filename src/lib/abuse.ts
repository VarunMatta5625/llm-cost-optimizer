import { createHash } from "node:crypto";
import { sql } from "./db";

/** Whole micro-dollars, so money is never a float in storage. */
export const toMicros = (usd: number): number => Math.round(usd * 1_000_000);

const utcDay = (d = new Date()): string => d.toISOString().slice(0, 10);

/** Visitors are keyed by a hash, so the table never holds a raw IP address. */
export function ipKey(route: string, ip: string): string {
  return `${route}:${createHash("sha256").update(ip).digest("hex").slice(0, 32)}`;
}

/**
 * Reserve `costMicros` of today's budget before a paid call.
 * One statement: the row is created or raised only if the new total stays within the cap,
 * so concurrent requests can never overshoot it together.
 * Returns false when the cap would be exceeded.
 */
export async function reserveSpend(costMicros: number, capMicros: number, day = utcDay()): Promise<boolean> {
  if (costMicros > capMicros) return false;
  const rows = await sql()`
    INSERT INTO daily_spend (day, micros) VALUES (${day}, ${costMicros})
    ON CONFLICT (day) DO UPDATE SET micros = daily_spend.micros + ${costMicros}
      WHERE daily_spend.micros + ${costMicros} <= ${capMicros}
    RETURNING micros`;
  return rows.length > 0;
}

/** Give back part of a reservation once the real cost is known (never below zero). */
export async function refundSpend(micros: number, day = utcDay()): Promise<void> {
  if (micros <= 0) return;
  await sql()`UPDATE daily_spend SET micros = GREATEST(micros - ${micros}, 0) WHERE day = ${day}`;
}

/**
 * Count one hit for `key` in the current window and say whether it is allowed.
 * A hit over the limit is not counted, and the window is a fixed length.
 */
export async function allowHit(key: string, limit: number, windowSeconds: number, now = new Date()): Promise<boolean> {
  const start = new Date(Math.floor(now.getTime() / (windowSeconds * 1000)) * windowSeconds * 1000).toISOString();
  const rows = await sql()`
    INSERT INTO rate_hits (key, window_start, hits) VALUES (${key}, ${start}, 1)
    ON CONFLICT (key, window_start) DO UPDATE SET hits = rate_hits.hits + 1
      WHERE rate_hits.hits < ${limit}
    RETURNING hits`;
  return rows.length > 0;
}
