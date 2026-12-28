import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { saveSimulationAttempt } from "@/lib/progress";
import { assertSameOrigin, jsonError, readJson, requireRateLimit } from "@/lib/http";

export const runtime = "nodejs";

const schema = z.object({
  simulationId: z.string().min(1).max(120),
  score: z.number().min(0).max(100).nullable().optional(),
  passed: z.boolean().nullable().optional(),
  summary: z.string().max(500).nullable().optional(),
  result: z.record(z.string(), z.unknown()).optional(),
});

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    requireRateLimit(request, "simulation-attempt", 120, 60_000);
    const user = await requireUser();
    const raw = schema.parse(await readJson(request));
    // Guard against oversized result payloads (learning records, not file uploads).
    const serialized = JSON.stringify(raw.result ?? {});
    if (serialized.length > 12_000) {
      return Response.json({ error: "Result payload is too large.", code: "payload_too_large" }, { status: 413 });
    }
    const saved = await saveSimulationAttempt({
      userId: user.id,
      simulationId: raw.simulationId,
      score: raw.score ?? null,
      passed: raw.passed ?? null,
      summary: raw.summary ?? null,
      result: raw.result,
    });
    return Response.json({ id: saved.id, saved: true }, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}
