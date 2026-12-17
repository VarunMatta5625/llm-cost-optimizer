import { z } from "zod";
import { MAX_INTAKE_CHARS } from "@/lib/limits";
import { IntakeError, runIntake } from "@/lib/intake/run";

// The description is never logged or stored: it is sent to the model and discarded.
const bodySchema = z.object({ description: z.string().trim().min(1).max(MAX_INTAKE_CHARS) });

const fail = (message: string, status: number) => Response.json({ error: message }, { status });

export async function POST(request: Request) {
  const body = bodySchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return fail(`Describe your workload in 1 to ${MAX_INTAKE_CHARS} characters, or use the form.`, 400);

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || request.headers.get("x-real-ip") || "unknown";
  try {
    return Response.json({ lines: await runIntake(body.data.description, ip) });
  } catch (error) {
    if (error instanceof IntakeError) return fail(error.message, error.status);
    return fail("Something went wrong. Please use the form.", 500);
  }
}
