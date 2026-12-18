import { clientIp } from "@/lib/client-ip";
import { createReport, ReportError } from "@/lib/reports";

export async function POST(request: Request) {
  try {
    const id = await createReport(await request.json().catch(() => null), clientIp(request));
    return Response.json({ id });
  } catch (error) {
    if (error instanceof ReportError) return Response.json({ error: error.message }, { status: error.status });
    return Response.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
