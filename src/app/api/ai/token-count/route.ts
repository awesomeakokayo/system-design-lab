import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { countProviderTokens } from "@/lib/ai";
import { assertSameOrigin, jsonError, readJson } from "@/lib/http";

export const runtime = "nodejs";

const schema = z.object({
  provider: z.string().trim().min(1).max(60),
  modelId: z.string().trim().min(1).max(160),
  text: z.string().max(20_000),
});

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const user = await requireUser();
    const body = schema.parse(await readJson(request));
    const result = await countProviderTokens(user.id, body.provider, body.modelId, body.text);
    return Response.json(result);
  } catch (error) {
    return jsonError(error);
  }
}
