import { randomBytes } from "node:crypto";
import { z } from "zod";
import { allowHit, ipKey } from "./abuse";
import { sql } from "./db";
import { catalog } from "./engine/catalog";
import { lineSchema, type Line } from "./engine/line";
import { REPORT_PER_IP_LIMIT, REPORT_WINDOW_SECONDS } from "./limits";
import { REPORT_ID } from "./report-id";
import { MAX_LINES } from "./workload";

/**
 * The trust boundary for shared reports. `lineSchema` keeps only the numeric and enum fields,
 * so line names and anything else a client adds are dropped before storage.
 */
export const reportSchema = z.object({
  lines: z
    .array(lineSchema.refine((l) => Object.hasOwn(catalog.models, l.model)))
    .min(1)
    .max(MAX_LINES),
});

export interface Report {
  lines: Line[];
  /** The date the prices were checked when the report was made. */
  pricingChecked: string;
}

/** Every way creating a report can fail. The message is safe to show. */
export class ReportError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

export async function insertReport(id: string, report: Report): Promise<void> {
  await sql()`
    INSERT INTO reports (id, lines, pricing_checked)
    VALUES (${id}, ${JSON.stringify(report.lines)}::jsonb, ${report.pricingChecked})`;
}

async function selectReport(id: string): Promise<{ lines: unknown; pricing_checked: string } | null> {
  const rows = await sql()`SELECT lines, pricing_checked FROM reports WHERE id = ${id}`;
  return (rows[0] as { lines: unknown; pricing_checked: string } | undefined) ?? null;
}

export interface Deps {
  allowHit: typeof allowHit;
  insertReport: typeof insertReport;
}

const real: Deps = { allowHit, insertReport };

/** Validate, rate-limit and store one report. Returns its unguessable id. */
export async function createReport(raw: unknown, ip: string, deps: Deps = real): Promise<string> {
  const parsed = reportSchema.safeParse(raw);
  if (!parsed.success) throw new ReportError("Those workload lines are not valid.", 400);

  const unavailable = new ReportError("We couldn’t create a link right now. Please try again later.", 503);
  let allowed: boolean;
  try {
    allowed = await deps.allowHit(ipKey("reports", ip), REPORT_PER_IP_LIMIT, REPORT_WINDOW_SECONDS);
  } catch {
    throw unavailable;
  }
  if (!allowed) throw new ReportError("Too many links from this connection. Please try again in an hour.", 429);

  const id = randomBytes(16).toString("base64url");
  try {
    await deps.insertReport(id, { lines: parsed.data.lines, pricingChecked: catalog.checked });
  } catch {
    throw unavailable;
  }
  return id;
}

/** The stored report, or null if there is none (or it names a model we no longer price). */
export async function getReport(id: string, select: typeof selectReport = selectReport): Promise<Report | null> {
  if (!REPORT_ID.test(id)) return null;
  const row = await select(id);
  if (!row) return null;
  const parsed = reportSchema.safeParse({ lines: row.lines });
  return parsed.success ? { lines: parsed.data.lines, pricingChecked: row.pricing_checked } : null;
}
