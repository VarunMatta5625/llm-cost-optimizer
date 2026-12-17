import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

/**
 * One HTTP-based Postgres client per server instance. The HTTP driver suits serverless:
 * no connection pool to exhaust. It cannot hold an interactive transaction, so every
 * guard in `abuse.ts` is a single atomic statement.
 */
let client: NeonQueryFunction<false, false> | undefined;

export function sql() {
  if (!client) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL is not set");
    client = neon(url);
  }
  return client;
}
