export type PricingRow = {
  id: string;
  provider: string;
  model_id: string;
  display_name: string;
  input_per_million: number | string | null;
  cached_input_per_million: number | string | null;
  output_per_million: number | string | null;
  cache_write_per_million: number | string | null;
  other_charges?: unknown;
  currency: string;
  effective_date: string | Date | null;
  source_url: string | null;
  notes: string | null;
  is_verified: boolean;
};

export type UsageCostInputs = {
  users: number;
  requestsPerUserPerDay: number;
  inputTokens: number;
  outputTokens: number;
  cachedInputPercent: number; // 0..100 of input tokens
  cacheWritePercent?: number; // 0..100 of input tokens written per request
  daysPerMonth?: number;
  pricing: Pick<
    PricingRow,
    | "provider"
    | "model_id"
    | "display_name"
    | "input_per_million"
    | "cached_input_per_million"
    | "output_per_million"
    | "cache_write_per_million"
    | "currency"
  >;
};

export type UsageCostEstimate = {
  requestsPerDay: number;
  requestsPerMonth: number;
  uncachedInputTokensPerRequest: number;
  cachedInputTokensPerRequest: number;
  cacheWriteTokensPerRequest: number;
  costPerRequest: number;
  costPerRequestInput: number;
  costPerRequestCachedInput: number;
  costPerRequestCacheWrite: number;
  costPerRequestOutput: number;
  costPerUserPerMonth: number;
  dailyCost: number;
  monthlyCost: number;
  dailyInputTokens: number;
  dailyOutputTokens: number;
  dailyCachedInputTokens: number;
  dailyUncachedInputTokens: number;
  dailyCacheWriteTokens: number;
  monthlyInputTokens: number;
  monthlyOutputTokens: number;
  monthlyCachedInputTokens: number;
  monthlyUncachedInputTokens: number;
  monthlyCacheWriteTokens: number;
  assumptions: string[];
  warnings: string[];
};

function num(value: number | string | null | undefined, fallback = 0): number {
  if (value === null || value === undefined || value === "") return fallback;
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : fallback;
}

export function sanitizeNonNegative(value: number): number {
  return Number.isFinite(value) && value > 0 ? value : 0;
}

/**
 * General AI usage cost formula. All prices are quoted per million tokens.
 * Request cost =
 *   uncached input × input price
 * + cached input × cached-input price
 * + cache-write tokens × cache-write price
 * + output tokens × output price
 * + other charges (not modelled by this simple estimator)
 * with each token × price product divided by 1,000,000.
 *
 * These are estimates from user-supplied assumptions, not provider-reported usage or an invoice.
 */
export function estimateUsageCost(raw: UsageCostInputs): UsageCostEstimate {
  const users = sanitizeNonNegative(raw.users);
  const requestsPerUserPerDay = sanitizeNonNegative(raw.requestsPerUserPerDay);
  const inputTokens = sanitizeNonNegative(raw.inputTokens);
  const outputTokens = sanitizeNonNegative(raw.outputTokens);
  const cachedPct = Math.max(0, Math.min(100, sanitizeNonNegative(raw.cachedInputPercent)));
  const writePct = Math.max(0, Math.min(100 - cachedPct, sanitizeNonNegative(raw.cacheWritePercent ?? 0)));
  const daysPerMonth = raw.daysPerMonth && raw.daysPerMonth > 0 ? raw.daysPerMonth : 30;

  const warnings: string[] = [];
  const inputPrice = num(raw.pricing.input_per_million);
  const outputPrice = num(raw.pricing.output_per_million);
  const cachedRaw = raw.pricing.cached_input_per_million;
  const cacheWriteRaw = raw.pricing.cache_write_per_million;
  const hasCachedPrice = cachedRaw !== null && cachedRaw !== undefined && cachedRaw !== "";
  const hasCacheWritePrice = cacheWriteRaw !== null && cacheWriteRaw !== undefined && cacheWriteRaw !== "";
  const cachedPrice = hasCachedPrice ? num(cachedRaw) : inputPrice;
  const cacheWritePrice = hasCacheWritePrice ? num(cacheWriteRaw) : inputPrice;

  if (cachedPct > 0 && !hasCachedPrice) {
    warnings.push("This pricing row has no cached-input price, so cached tokens are charged at the standard input rate.");
  }
  if (writePct > 0 && !hasCacheWritePrice) {
    warnings.push("This pricing row has no cache-write price; cache writes are costed at the standard input rate as a placeholder.");
  }

  const uncachedInputTokensPerRequest = inputTokens * (1 - cachedPct / 100 - writePct / 100);
  const cachedInputTokensPerRequest = inputTokens * (cachedPct / 100);
  const cacheWriteTokensPerRequest = inputTokens * (writePct / 100);

  const costPerRequestInput = (uncachedInputTokensPerRequest * inputPrice) / 1_000_000;
  const costPerRequestCachedInput = (cachedInputTokensPerRequest * cachedPrice) / 1_000_000;
  const costPerRequestCacheWrite = (cacheWriteTokensPerRequest * cacheWritePrice) / 1_000_000;
  const costPerRequestOutput = (outputTokens * outputPrice) / 1_000_000;
  const costPerRequest = costPerRequestInput + costPerRequestCachedInput + costPerRequestCacheWrite + costPerRequestOutput;

  const requestsPerDay = users * requestsPerUserPerDay;
  const requestsPerMonth = requestsPerDay * daysPerMonth;
  const dailyInputTokens = requestsPerDay * inputTokens;
  const dailyOutputTokens = requestsPerDay * outputTokens;
  const dailyCachedInputTokens = requestsPerDay * cachedInputTokensPerRequest;
  const dailyUncachedInputTokens = requestsPerDay * uncachedInputTokensPerRequest;
  const dailyCacheWriteTokens = requestsPerDay * cacheWriteTokensPerRequest;

  const assumptions = [
    `All prices are per 1,000,000 tokens in ${raw.pricing.currency}.`,
    `${Math.round(daysPerMonth)} days per month; ${requestsPerUserPerDay.toLocaleString()} requests per user per day.`,
    `${cachedPct}% of input tokens are cache reads; ${writePct}% are cache writes.`,
    "Fixed usage per request; ignores retries, failed calls, taxes, batch discounts, negotiated rates, and provider price-tier changes.",
    "Uses the pricing row you selected at its effective date; this is not provider-reported usage or an invoice.",
  ];

  return {
    requestsPerDay,
    requestsPerMonth,
    uncachedInputTokensPerRequest,
    cachedInputTokensPerRequest,
    cacheWriteTokensPerRequest,
    costPerRequest,
    costPerRequestInput,
    costPerRequestCachedInput,
    costPerRequestCacheWrite,
    costPerRequestOutput,
    costPerUserPerMonth: users > 0 ? (costPerRequest * requestsPerMonth) / users : 0,
    dailyCost: costPerRequest * requestsPerDay,
    monthlyCost: costPerRequest * requestsPerMonth,
    dailyInputTokens,
    dailyOutputTokens,
    dailyCachedInputTokens,
    dailyUncachedInputTokens,
    dailyCacheWriteTokens,
    monthlyInputTokens: dailyInputTokens * daysPerMonth,
    monthlyOutputTokens: dailyOutputTokens * daysPerMonth,
    monthlyCachedInputTokens: dailyCachedInputTokens * daysPerMonth,
    monthlyUncachedInputTokens: dailyUncachedInputTokens * daysPerMonth,
    monthlyCacheWriteTokens: dailyCacheWriteTokens * daysPerMonth,
    assumptions,
    warnings,
  };
}

export function formatCurrency(value: number, currency = "USD", maximumFractionDigits = 2): string {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: value > 0 && value < 0.01 ? 4 : maximumFractionDigits,
      minimumFractionDigits: value > 0 && value < 0.01 ? 4 : 2,
    }).format(value);
  } catch {
    return `${currency} ${value.toFixed(4)}`;
  }
}

export function formatCompact(value: number, digits = 1): string {
  if (!Number.isFinite(value)) return "–";
  const abs = Math.abs(value);
  if (abs >= 1e12) return `${(value / 1e12).toFixed(digits)}T`;
  if (abs >= 1e9) return `${(value / 1e9).toFixed(digits)}B`;
  if (abs >= 1e6) return `${(value / 1e6).toFixed(digits)}M`;
  if (abs >= 1e3) return `${(value / 1e3).toFixed(digits)}K`;
  return value.toLocaleString("en-US", { maximumFractionDigits: digits });
}

export function formatExact(value: number): string {
  return Math.round(value).toLocaleString("en-US");
}

/** Break-even reuse count for a cached prefix. Returns null when caching cannot pay back. */
export function cacheBreakEvenReuses(uncachedInputPrice: number, cacheWritePrice: number, cachedInputPrice: number): number | null {
  const savedPerReuse = uncachedInputPrice - cachedInputPrice;
  const writePremium = cacheWritePrice - uncachedInputPrice;
  if (savedPerReuse <= 0) return null;
  if (writePremium <= 0) return 0;
  return Math.ceil(writePremium / savedPerReuse);
}
