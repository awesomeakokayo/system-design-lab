"use client";

export async function postJson<T = unknown>(url: string, body: unknown, method: "POST" | "PATCH" | "DELETE" = "POST"): Promise<T> {
  const response = await fetch(url, {
    method,
    headers: { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = (await response.json().catch(() => ({}))) as T & { error?: string };
  if (!response.ok) throw new Error(data.error || `Request failed (${response.status}).`);
  return data;
}

export async function recordLabAttempt(payload: {
  simulationId: string;
  score?: number | null;
  passed?: boolean | null;
  summary?: string | null;
  result?: Record<string, unknown>;
}): Promise<boolean> {
  try {
    await postJson("/api/simulation/attempt", payload);
    return true;
  } catch {
    return false;
  }
}
