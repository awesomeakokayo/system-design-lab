import { z } from "zod";
import { one, query } from "./db";
import { HttpError, checkRateLimit } from "./http";
import { estimateUsageCost, type PricingRow } from "./pricing";

export type AiProvider = "openai" | "anthropic" | "gemini" | "deepseek";

export type AiReasoningEffort = "none" | "low" | "high" | "max";

export type AiConfig = {
  provider: AiProvider;
  apiKey: string;
  model: string;
  baseUrl: string;
  maxOutputTokens: number;
  timeoutMs: number;
  dailyLimit: number;
  reasoningEffort: AiReasoningEffort | null;
};

export type AiUsage = {
  inputTokens: number | null;
  outputTokens: number | null;
  cachedInputTokens: number | null;
  cacheCreationTokens: number | null;
  reasoningTokens: number | null;
  toolTokens: number | null;
};

export type AiCallResult = {
  text: string;
  usage: AiUsage;
  provider: AiProvider;
  model: string;
  requestId: string;
  latencyMs: number;
  retryCount: number;
  estimatedCost: number | null;
  currency: string | null;
  pricingVersion: string | null;
};

const PROVIDERS: AiProvider[] = ["openai", "anthropic", "gemini", "deepseek"];
const REASONING_EFFORTS: AiReasoningEffort[] = ["none", "low", "high", "max"];

function intEnv(name: string, fallback: number, min: number, max: number): number {
  const value = Number(process.env[name]);
  if (!Number.isFinite(value)) return fallback;
  return Math.max(min, Math.min(max, Math.floor(value)));
}

function reasoningEffortEnv(provider: AiProvider): AiReasoningEffort | null {
  const raw = process.env.AI_REASONING_EFFORT?.trim().toLowerCase();
  if (raw && REASONING_EFFORTS.includes(raw as AiReasoningEffort)) return raw as AiReasoningEffort;
  // deepseek-flash thinks by default with effort "high", and reasoning tokens share the
  // max_output_tokens budget. The app's short feedback calls run better with thinking off
  // unless the operator asks for it via AI_REASONING_EFFORT.
  return provider === "deepseek" ? "none" : null;
}

export function getAiConfig(): AiConfig | null {
  const provider = process.env.AI_PROVIDER?.trim().toLowerCase() as AiProvider | undefined;
  const apiKey = process.env.AI_API_KEY?.trim();
  const model = process.env.AI_MODEL?.trim();
  if (!provider || !PROVIDERS.includes(provider) || !apiKey || !model) return null;
  const defaultBase: Record<AiProvider, string> = {
    openai: "https://api.openai.com/v1",
    anthropic: "https://api.anthropic.com/v1",
    gemini: "https://generativelanguage.googleapis.com/v1beta",
    deepseek: "https://api.deepseek.com",
  };
  return {
    provider,
    apiKey,
    model,
    baseUrl: (process.env.AI_BASE_URL?.trim() || defaultBase[provider]).replace(/\/+$/, ""),
    maxOutputTokens: intEnv("AI_MAX_OUTPUT_TOKENS", 900, 100, 4000),
    timeoutMs: intEnv("AI_TIMEOUT_MS", 25_000, 3000, 90_000),
    dailyLimit: intEnv("AI_DAILY_LIMIT", 25, 1, 5000),
    reasoningEffort: reasoningEffortEnv(provider),
  };
}

export function aiConfigurationGaps(): string[] {
  const gaps: string[] = [];
  const provider = process.env.AI_PROVIDER?.trim().toLowerCase();
  if (!provider || !PROVIDERS.includes(provider as AiProvider)) gaps.push("AI_PROVIDER");
  if (!process.env.AI_API_KEY?.trim()) gaps.push("AI_API_KEY");
  if (!process.env.AI_MODEL?.trim()) gaps.push("AI_MODEL");
  return gaps;
}

export async function getAiStatus(userId: string): Promise<{
  configured: boolean;
  provider: AiProvider | null;
  model: string | null;
  dailyLimit: number;
  usedToday: number;
  gaps: string[];
}> {
  const config = getAiConfig();
  const limit = config?.dailyLimit ?? intEnv("AI_DAILY_LIMIT", 25, 1, 5000);
  const used = await countAiCallsToday(userId);
  return {
    configured: Boolean(config),
    provider: config?.provider ?? null,
    model: config?.model ?? null,
    dailyLimit: limit,
    usedToday: used,
    gaps: config ? [] : aiConfigurationGaps(),
  };
}

async function countAiCallsToday(userId: string): Promise<number> {
  const row = await one<{ count: string }>(
    "SELECT count(*)::text AS count FROM ai_usage_events WHERE user_id = $1 AND created_at >= date_trunc('day', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC'",
    [userId],
  );
  return Number(row?.count ?? 0);
}

export async function assertAiBudget(userId: string): Promise<AiConfig> {
  const config = getAiConfig();
  if (!config) {
    throw new HttpError(503, "No AI provider is configured. Deterministic practice and feedback remain fully available.", "ai_not_configured");
  }
  const perMinute = checkRateLimit(`ai-minute:${userId}`, 8, 60_000);
  if (!perMinute.allowed) {
    throw new HttpError(429, `Too many AI requests. Try again in ${perMinute.retryAfterSeconds} seconds.`, "ai_rate_limited");
  }
  const used = await countAiCallsToday(userId);
  if (used >= config.dailyLimit) {
    throw new HttpError(429, `Daily AI action limit reached (${config.dailyLimit}). Deterministic practice still works and the limit resets at 00:00 UTC.`, "ai_daily_limit");
  }
  return config;
}

type ProviderResponse = { text: string; usage: AiUsage; requestId: string };

function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};
}

function asNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

async function callOpenAi(config: AiConfig, system: string, user: string, maxOutputTokens: number, signal: AbortSignal): Promise<ProviderResponse> {
  // DeepSeek's native Responses API uses the same request/response shape as OpenAI's.
  const response = await fetch(`${config.baseUrl}/responses`, {
    method: "POST",
    headers: { authorization: `Bearer ${config.apiKey}`, "content-type": "application/json" },
    body: JSON.stringify({
      model: config.model,
      instructions: system,
      input: user,
      max_output_tokens: maxOutputTokens,
      ...(config.reasoningEffort ? { reasoning: { effort: config.reasoningEffort } } : {}),
    }),
    signal,
  });
  if (!response.ok) throw new ProviderHttpError(response.status, await safeText(response));
  const data = asRecord(await response.json());
  let text = typeof data.output_text === "string" ? data.output_text : "";
  if (!text && Array.isArray(data.output)) {
    text = data.output
      .flatMap((item) => {
        const obj = asRecord(item);
        if (obj.type !== "message" || !Array.isArray(obj.content)) return [];
        return obj.content.map((c) => {
          const part = asRecord(c);
          return part.type === "output_text" && typeof part.text === "string" ? part.text : "";
        });
      })
      .join("");
  }
  if (!text.trim()) throw new Error("empty_response");
  const usage = asRecord(data.usage);
  const inputDetails = asRecord(usage.input_tokens_details);
  const outputDetails = asRecord(usage.output_tokens_details);
  return {
    text: text.trim(),
    requestId: typeof data.id === "string" ? data.id : "",
    usage: {
      inputTokens: asNumber(usage.input_tokens),
      outputTokens: asNumber(usage.output_tokens),
      cachedInputTokens: asNumber(inputDetails.cached_tokens),
      cacheCreationTokens: null,
      reasoningTokens: asNumber(outputDetails.reasoning_tokens),
      toolTokens: null,
    },
  };
}

async function callAnthropic(config: AiConfig, system: string, user: string, maxOutputTokens: number, signal: AbortSignal): Promise<ProviderResponse> {
  const response = await fetch(`${config.baseUrl}/messages`, {
    method: "POST",
    headers: {
      "x-api-key": config.apiKey,
      "anthropic-version": "2023-06-01",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model: config.model,
      max_tokens: maxOutputTokens,
      system,
      messages: [{ role: "user", content: user }],
    }),
    signal,
  });
  if (!response.ok) throw new ProviderHttpError(response.status, await safeText(response));
  const data = asRecord(await response.json());
  const text = Array.isArray(data.content)
    ? data.content
        .map((block) => {
          const obj = asRecord(block);
          return obj.type === "text" && typeof obj.text === "string" ? obj.text : "";
        })
        .join("")
    : "";
  if (!text.trim()) throw new Error("empty_response");
  const usage = asRecord(data.usage);
  const uncached = asNumber(usage.input_tokens) ?? 0;
  const cacheRead = asNumber(usage.cache_read_input_tokens);
  const cacheWrite = asNumber(usage.cache_creation_input_tokens);
  // Anthropic reports uncached input separately from cache read/write tokens.
  const totalInput = uncached + (cacheRead ?? 0) + (cacheWrite ?? 0);
  return {
    text: text.trim(),
    requestId: typeof data.id === "string" ? data.id : "",
    usage: {
      inputTokens: asNumber(usage.input_tokens) === null && cacheRead === null && cacheWrite === null ? null : totalInput,
      outputTokens: asNumber(usage.output_tokens),
      cachedInputTokens: cacheRead,
      cacheCreationTokens: cacheWrite,
      reasoningTokens: null,
      toolTokens: null,
    },
  };
}

async function callGemini(config: AiConfig, system: string, user: string, maxOutputTokens: number, signal: AbortSignal): Promise<ProviderResponse> {
  const response = await fetch(`${config.baseUrl}/models/${encodeURIComponent(config.model)}:generateContent`, {
    method: "POST",
    headers: { "x-goog-api-key": config.apiKey, "content-type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: "user", parts: [{ text: user }] }],
      generationConfig: { maxOutputTokens },
    }),
    signal,
  });
  if (!response.ok) throw new ProviderHttpError(response.status, await safeText(response));
  const data = asRecord(await response.json());
  const candidates = Array.isArray(data.candidates) ? data.candidates : [];
  const first = asRecord(candidates[0]);
  const content = asRecord(first.content);
  const parts = Array.isArray(content.parts) ? content.parts : [];
  const text = parts
    .map((part) => {
      const obj = asRecord(part);
      return obj.thought === true ? "" : typeof obj.text === "string" ? obj.text : "";
    })
    .join("");
  if (!text.trim()) throw new Error("empty_response");
  const usage = asRecord(data.usageMetadata);
  return {
    text: text.trim(),
    requestId: typeof data.responseId === "string" ? data.responseId : "",
    usage: {
      inputTokens: asNumber(usage.promptTokenCount),
      outputTokens: asNumber(usage.candidatesTokenCount),
      cachedInputTokens: asNumber(usage.cachedContentTokenCount),
      cacheCreationTokens: null,
      reasoningTokens: asNumber(usage.thoughtsTokenCount),
      toolTokens: asNumber(usage.toolUsePromptTokenCount),
    },
  };
}

class ProviderHttpError extends Error {
  status: number;
  constructor(status: number, body: string) {
    super(`provider_status_${status}: ${body.slice(0, 240)}`);
    this.name = "ProviderHttpError";
    this.status = status;
  }
}

async function safeText(response: Response): Promise<string> {
  try {
    return (await response.text()).slice(0, 500);
  } catch {
    return "";
  }
}

async function pricingFor(config: AiConfig): Promise<PricingRow | null> {
  return one<PricingRow>(
    `SELECT id, provider, model_id, display_name, input_per_million, cached_input_per_million, output_per_million,
            cache_write_per_million, other_charges, currency, effective_date, source_url, notes, is_verified
     FROM model_pricing
     WHERE lower(provider) = lower($1) AND model_id = $2
     ORDER BY effective_date DESC NULLS LAST, updated_at DESC
     LIMIT 1`,
    [config.provider, config.model],
  );
}

function estimateCallCost(usage: AiUsage, pricing: PricingRow): number | null {
  if (usage.inputTokens === null && usage.outputTokens === null) return null;
  const input = usage.inputTokens ?? 0;
  const cached = Math.min(input, usage.cachedInputTokens ?? 0);
  const write = Math.min(Math.max(0, input - cached), usage.cacheCreationTokens ?? 0);
  const cachedPercent = input > 0 ? (cached / input) * 100 : 0;
  const writePercent = input > 0 ? (write / input) * 100 : 0;
  const estimate = estimateUsageCost({
    users: 1,
    requestsPerUserPerDay: 1,
    inputTokens: input,
    outputTokens: usage.outputTokens ?? 0,
    cachedInputPercent: cachedPercent,
    cacheWritePercent: writePercent,
    daysPerMonth: 1,
    pricing,
  });
  return Number(estimate.costPerRequest.toFixed(6));
}

async function recordUsage(options: {
  userId: string | null;
  config: AiConfig;
  feature: string;
  usage: AiUsage;
  requestId: string;
  latencyMs: number;
  retryCount: number;
  status: "success" | "error";
  errorCode?: string | null;
}): Promise<{ estimatedCost: number | null; currency: string | null; pricingVersion: string | null }> {
  let pricing: PricingRow | null = null;
  try {
    pricing = await pricingFor(options.config);
  } catch {
    pricing = null;
  }
  const estimatedCost = pricing && options.status === "success" ? estimateCallCost(options.usage, pricing) : null;
  const effectiveDate = pricing?.effective_date ? new Date(pricing.effective_date).toISOString().slice(0, 10) : null;
  const pricingVersion = pricing ? `${pricing.provider}:${pricing.model_id}:${effectiveDate ?? "undated"}` : null;
  try {
    await query(
      `INSERT INTO ai_usage_events
         (user_id, provider, model_id, request_id, feature, input_tokens, output_tokens, cached_input_tokens,
          cache_creation_tokens, reasoning_tokens, tool_tokens, latency_ms, retry_count, estimated_cost,
          provider_reported_cost, pricing_version, pricing_snapshot, status, error_code)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,NULL,$15,$16,$17,$18)`,
      [
        options.userId,
        options.config.provider,
        options.config.model,
        options.requestId || null,
        options.feature,
        options.usage.inputTokens,
        options.usage.outputTokens,
        options.usage.cachedInputTokens,
        options.usage.cacheCreationTokens,
        options.usage.reasoningTokens,
        options.usage.toolTokens,
        Math.round(options.latencyMs),
        options.retryCount,
        estimatedCost,
        pricingVersion,
        pricing ? JSON.stringify(pricing) : null,
        options.status,
        options.errorCode ?? null,
      ],
    );
  } catch (error) {
    console.error("[ai] failed to record usage event:", error instanceof Error ? error.message : error);
  }
  return { estimatedCost, currency: pricing?.currency ?? null, pricingVersion };
}

function zeroUsage(): AiUsage {
  return { inputTokens: null, outputTokens: null, cachedInputTokens: null, cacheCreationTokens: null, reasoningTokens: null, toolTokens: null };
}

/**
 * Server-side provider call with timeout, bounded retries, usage extraction, and cost recording.
 * Returns only provider text plus accounting metadata; API keys never leave this module.
 */
export async function callAi(options: {
  userId: string;
  feature: string;
  system: string;
  user: string;
  maxOutputTokens?: number;
  config?: AiConfig;
}): Promise<AiCallResult> {
  const config = options.config ?? (await assertAiBudget(options.userId));
  const maxOutputTokens = Math.max(100, Math.min(config.maxOutputTokens + 200, options.maxOutputTokens ?? config.maxOutputTokens));
  const call = config.provider === "openai" || config.provider === "deepseek" ? callOpenAi : config.provider === "anthropic" ? callAnthropic : callGemini;
  const startedAt = Date.now();
  let retryCount = 0;
  let lastError: unknown = null;

  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt > 0) {
      retryCount += 1;
      await new Promise((resolve) => setTimeout(resolve, 350 * 2 ** (attempt - 1)));
    }
    try {
      const response = await call(config, options.system, options.user, maxOutputTokens, AbortSignal.timeout(config.timeoutMs));
      const latencyMs = Date.now() - startedAt;
      const accounting = await recordUsage({
        userId: options.userId,
        config,
        feature: options.feature,
        usage: response.usage,
        requestId: response.requestId,
        latencyMs,
        retryCount,
        status: "success",
      });
      return {
        text: response.text,
        usage: response.usage,
        provider: config.provider,
        model: config.model,
        requestId: response.requestId,
        latencyMs,
        retryCount,
        estimatedCost: accounting.estimatedCost,
        currency: accounting.currency,
        pricingVersion: accounting.pricingVersion,
      };
    } catch (error) {
      lastError = error;
      const status = error instanceof ProviderHttpError ? error.status : 0;
      const retryable = status === 429 || status >= 500 || error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError" || error.message === "fetch failed");
      if (!retryable || attempt === 2) break;
    }
  }

  const errorCode =
    lastError instanceof ProviderHttpError
      ? `http_${lastError.status}`
      : lastError instanceof Error
        ? lastError.name === "TimeoutError" || lastError.name === "AbortError"
          ? "timeout"
          : lastError.message.slice(0, 80)
        : "unknown";
  await recordUsage({
    userId: options.userId,
    config,
    feature: options.feature,
    usage: zeroUsage(),
    requestId: "",
    latencyMs: Date.now() - startedAt,
    retryCount,
    status: "error",
    errorCode,
  });
  console.error(`[ai] provider call failed (${errorCode}) for feature ${options.feature}`);
  throw new HttpError(502, "The AI provider could not complete the request. Deterministic practice and feedback are still available.", "ai_provider_error");
}

const structuredFeedbackSchema = z.object({
  summary: z.string().min(1).max(1200),
  strengths: z.array(z.string().min(1).max(400)).min(1).max(6),
  gaps: z.array(z.string().min(1).max(400)).min(0).max(6),
  nextStep: z.string().min(1).max(500),
  score: z.number().min(0).max(100).optional(),
});

export type StructuredFeedback = z.infer<typeof structuredFeedbackSchema>;

export function parseStructuredFeedback(text: string): StructuredFeedback | null {
  const cleaned = text.replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/i, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try {
    const parsed = JSON.parse(cleaned.slice(start, end + 1));
    const result = structuredFeedbackSchema.safeParse(parsed);
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}

export function clip(value: string, max = 3500): string {
  return value.length > max ? `${value.slice(0, max)}\n[truncated]` : value;
}

/** Optional measured input-token count using the configured provider's official endpoint. */
export async function countProviderTokens(userId: string, provider: string, modelId: string, text: string): Promise<{ measured: boolean; tokens: number | null; reason?: string }> {
  const config = getAiConfig();
  if (!config) return { measured: false, tokens: null, reason: "No AI provider is configured; showing an illustrative local estimate." };
  if (config.provider !== provider.toLowerCase() || config.model !== modelId) {
    return { measured: false, tokens: null, reason: "The configured provider/model does not match this pricing row; showing an illustrative local estimate." };
  }
  const limit = checkRateLimit(`ai-count:${userId}`, 20, 60_000);
  if (!limit.allowed) return { measured: false, tokens: null, reason: "Token-count rate limit hit; showing an illustrative local estimate." };
  try {
    if (config.provider === "openai") {
      const response = await fetch(`${config.baseUrl}/responses/input_tokens`, {
        method: "POST",
        headers: { authorization: `Bearer ${config.apiKey}`, "content-type": "application/json" },
        body: JSON.stringify({ model: config.model, input: text }),
        signal: AbortSignal.timeout(config.timeoutMs),
      });
      if (!response.ok) throw new Error(`http_${response.status}`);
      const data = asRecord(await response.json());
      const tokens = asNumber(data.input_tokens);
      return tokens === null ? { measured: false, tokens: null, reason: "Provider returned no token count." } : { measured: true, tokens };
    }
    if (config.provider === "deepseek") {
      // DeepSeek exposes official token counting only on its Anthropic-compatible surface.
      const response = await fetch(`${config.baseUrl}/anthropic/v1/messages/count_tokens`, {
        method: "POST",
        headers: { "x-api-key": config.apiKey, "anthropic-version": "2023-06-01", "content-type": "application/json" },
        body: JSON.stringify({ model: config.model, messages: [{ role: "user", content: text }] }),
        signal: AbortSignal.timeout(config.timeoutMs),
      });
      if (!response.ok) throw new Error(`http_${response.status}`);
      const data = asRecord(await response.json());
      const tokens = asNumber(data.input_tokens);
      return tokens === null ? { measured: false, tokens: null, reason: "Provider returned no token count." } : { measured: true, tokens };
    }
    if (config.provider === "anthropic") {
      const response = await fetch(`${config.baseUrl}/messages/count_tokens`, {
        method: "POST",
        headers: { "x-api-key": config.apiKey, "anthropic-version": "2023-06-01", "content-type": "application/json" },
        body: JSON.stringify({ model: config.model, messages: [{ role: "user", content: text }] }),
        signal: AbortSignal.timeout(config.timeoutMs),
      });
      if (!response.ok) throw new Error(`http_${response.status}`);
      const data = asRecord(await response.json());
      const tokens = asNumber(data.input_tokens);
      return tokens === null ? { measured: false, tokens: null, reason: "Provider returned no token count." } : { measured: true, tokens };
    }
    const response = await fetch(`${config.baseUrl}/models/${encodeURIComponent(config.model)}:countTokens`, {
      method: "POST",
      headers: { "x-goog-api-key": config.apiKey, "content-type": "application/json" },
      body: JSON.stringify({ contents: [{ role: "user", parts: [{ text }] }] }),
      signal: AbortSignal.timeout(config.timeoutMs),
    });
    if (!response.ok) throw new Error(`http_${response.status}`);
    const data = asRecord(await response.json());
    const tokens = asNumber(data.totalTokens);
    return tokens === null ? { measured: false, tokens: null, reason: "Provider returned no token count." } : { measured: true, tokens };
  } catch (error) {
    const code = error instanceof Error ? error.message.slice(0, 60) : "error";
    return { measured: false, tokens: null, reason: `Measured count unavailable (${code}); showing an illustrative local estimate.` };
  }
}

export async function getRecentAiUsage(userId: string, limit = 30) {
  const rows = await query<{
    id: string;
    provider: string;
    model_id: string;
    feature: string;
    input_tokens: number | null;
    output_tokens: number | null;
    cached_input_tokens: number | null;
    cache_creation_tokens: number | null;
    reasoning_tokens: number | null;
    latency_ms: number | null;
    retry_count: number;
    estimated_cost: string | null;
    status: string;
    error_code: string | null;
    pricing_version: string | null;
    created_at: Date;
  }>(
    `SELECT id, provider, model_id, feature, input_tokens, output_tokens, cached_input_tokens, cache_creation_tokens,
            reasoning_tokens, latency_ms, retry_count, estimated_cost, status, error_code, pricing_version, created_at
     FROM ai_usage_events WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2`,
    [userId, limit],
  );
  return rows.rows.map((row) => ({
    ...row,
    estimated_cost: row.estimated_cost === null ? null : Number(row.estimated_cost),
    created_at: new Date(row.created_at).toISOString(),
  }));
}
