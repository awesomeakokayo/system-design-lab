import { endCurrentSession } from "@/lib/auth";
import { assertSameOrigin, jsonError } from "@/lib/http";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    await endCurrentSession();
    return Response.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
