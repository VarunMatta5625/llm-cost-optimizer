import { clientIp } from "@/lib/client-ip";
import { LeadError, submitLead } from "@/lib/leads";

export async function POST(request: Request) {
  try {
    const { emailed } = await submitLead(await request.json().catch(() => null), clientIp(request));
    return Response.json({ ok: true, emailed });
  } catch (error) {
    if (error instanceof LeadError) return Response.json({ error: error.message }, { status: error.status });
    return Response.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
