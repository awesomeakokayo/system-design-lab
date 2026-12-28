import { one } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Lightweight liveness/readiness probe for hosting platforms and uptime monitors. */
export async function GET() {
  const started = Date.now();
  try {
    await one("SELECT 1 AS ok");
    return Response.json(
      { status: "ok", database: "reachable", latencyMs: Date.now() - started, timestamp: new Date().toISOString() },
      { headers: { "cache-control": "no-store" } },
    );
  } catch {
    // Do not leak connection strings or database error details from a public probe.
    return Response.json(
      { status: "degraded", database: "unreachable", timestamp: new Date().toISOString() },
      { status: 503, headers: { "cache-control": "no-store" } },
    );
  }
}
