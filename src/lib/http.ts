export class HttpError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(status: number, message: string, code = "request_error", details?: unknown) {
    super(message);
    this.name = "HttpError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function jsonError(error: unknown): Response {
  if (error instanceof HttpError) {
    return Response.json({ error: error.message, code: error.code, details: error.details }, { status: error.status });
  }
  if (error instanceof Error && error.name === "ZodError") {
    return Response.json({ error: "Some fields are invalid.", code: "validation_error" }, { status: 400 });
  }
  const message = error instanceof Error ? error.message : "Unknown error";
  if (message.includes("DATABASE_URL")) {
    return Response.json({ error: "The database is not configured on this server.", code: "db_not_configured" }, { status: 503 });
  }
  console.error("[api] unhandled error:", message);
  return Response.json({ error: "Something went wrong on the server.", code: "internal_error" }, { status: 500 });
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new HttpError(400, "Request body must be valid JSON.", "invalid_json");
  }
}

/**
 * Same-origin check for cookie-authenticated mutations. Browsers send Origin on cross-origin
 * state-changing requests; rejecting foreign origins complements SameSite=Lax cookies.
 */
export function assertSameOrigin(request: Request): void {
  const origin = request.headers.get("origin");
  if (!origin) return; // Non-browser clients and same-origin GET-like probes do not send Origin.
  let originHost: string;
  try {
    originHost = new URL(origin).host;
  } catch {
    throw new HttpError(403, "Invalid request origin.", "bad_origin");
  }
  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = forwardedHost || request.headers.get("host");
  if (!host || originHost !== host) {
    throw new HttpError(403, "Cross-origin requests are not allowed.", "bad_origin");
  }
}

type Bucket = { count: number; resetAt: number };
type GlobalWithLimiter = typeof globalThis & { __sdlRateBuckets?: Map<string, Bucket> };

export function checkRateLimit(key: string, limit: number, windowMs: number): { allowed: boolean; retryAfterSeconds: number } {
  const g = globalThis as GlobalWithLimiter;
  if (!g.__sdlRateBuckets) g.__sdlRateBuckets = new Map();
  const buckets = g.__sdlRateBuckets;
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    if (buckets.size > 5000) {
      for (const [k, v] of buckets) if (v.resetAt <= now) buckets.delete(k);
    }
    return { allowed: true, retryAfterSeconds: 0 };
  }
  if (bucket.count >= limit) {
    return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)) };
  }
  bucket.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}

export function clientKey(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "local"
  );
}

export function requireRateLimit(request: Request, scope: string, limit: number, windowMs: number): void {
  const result = checkRateLimit(`${scope}:${clientKey(request)}`, limit, windowMs);
  if (!result.allowed) {
    throw new HttpError(429, `Too many requests. Try again in ${result.retryAfterSeconds} seconds.`, "rate_limited");
  }
}
