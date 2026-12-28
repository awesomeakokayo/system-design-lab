import { requireUser } from "@/lib/auth";
import { getAiStatus, getRecentAiUsage } from "@/lib/ai";
import { jsonError } from "@/lib/http";

export const runtime = "nodejs";

export async function GET() {
  try {
    const user = await requireUser();
    const status = await getAiStatus(user.id);
    const recentUsage = await getRecentAiUsage(user.id, 25);
    return Response.json({ status, recentUsage });
  } catch (error) {
    return jsonError(error);
  }
}
