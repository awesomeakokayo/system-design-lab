export type PricingSeed = {
  provider: string;
  modelId: string;
  displayName: string;
  inputPerMillion: number | null;
  cachedInputPerMillion: number | null;
  outputPerMillion: number | null;
  cacheWritePerMillion: number | null;
  currency: string;
  effectiveDate: string;
  sourceUrl: string;
  notes: string;
};

/**
 * Reference rows read from official provider pricing pages on 2026-12-25.
 * Prices change. The application never relies on these constants at runtime:
 * the seed copies them into the editable `model_pricing` table, and every estimate
 * shows the selected row's currency, effective date, and source.
 */
export const PRICING_SEED: PricingSeed[] = [
  {
    provider: "OpenAI",
    modelId: "gpt-6.1-terra",
    displayName: "GPT-6.1 Terra (Standard, short context)",
    inputPerMillion: 1.0,
    cachedInputPerMillion: 0.05,
    outputPerMillion: 5.0,
    cacheWritePerMillion: 1.25,
    currency: "USD",
    effectiveDate: "2026-12-25",
    sourceUrl: "https://developers.openai.com/api/docs/pricing",
    notes: "Standard short-context rate per 1M tokens. 30-minute cache write listed. Long-context rates apply above 272K input tokens.",
  },
  {
    provider: "OpenAI",
    modelId: "gpt-6.2-sol",
    displayName: "GPT-6.2 Sol (Standard, short context)",
    inputPerMillion: 2.0,
    cachedInputPerMillion: 0.1,
    outputPerMillion: 10.0,
    cacheWritePerMillion: 2.5,
    currency: "USD",
    effectiveDate: "2026-12-25",
    sourceUrl: "https://developers.openai.com/api/docs/pricing",
    notes: "Standard short-context rate per 1M tokens. 30-minute cache write listed. Long-context rates apply above 272K input tokens.",
  },
  {
    provider: "Anthropic",
    modelId: "claude-sonnet-5-6",
    displayName: "Claude Sonnet 5.6",
    inputPerMillion: 2.0,
    cachedInputPerMillion: 0.1,
    outputPerMillion: 10.0,
    cacheWritePerMillion: 2.5,
    currency: "USD",
    effectiveDate: "2026-12-25",
    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
    notes: "Base input, cache hit, output, and 5-minute cache write per 1M tokens. 1-hour cache writes are priced at 2x base input.",
  },
  {
    provider: "Anthropic",
    modelId: "claude-haiku-5-5",
    displayName: "Claude Haiku 5.5 (prompts up to 100K tokens)",
    inputPerMillion: 0.1,
    cachedInputPerMillion: 0.01,
    outputPerMillion: 0.5,
    cacheWritePerMillion: 0.125,
    currency: "USD",
    effectiveDate: "2026-12-25",
    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
    notes: "Rate for prompts up to 100,000 input tokens. Higher rates apply above that prompt length; see the official pricing page.",
  },
  {
    provider: "Google",
    modelId: "gemini-4-neon",
    displayName: "Gemini 4 Neon (Standard, paid tier)",
    inputPerMillion: 3.0,
    cachedInputPerMillion: 0.15,
    outputPerMillion: 15.0,
    cacheWritePerMillion: null,
    currency: "USD",
    effectiveDate: "2026-12-25",
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    notes: "Standard paid-tier rate per 1M tokens; output price includes thinking tokens. Implicit caching only on this date. Google documents upcoming cache-write and TTL changes effective 2027-01-12.",
  },
  {
    provider: "DeepSeek",
    modelId: "deepseek-flash",
    displayName: "DeepSeek V4.1 Flash 1214 (deepseek-flash, off-peak)",
    inputPerMillion: 0.15,
    cachedInputPerMillion: 0.003,
    outputPerMillion: 0.6,
    cacheWritePerMillion: null,
    currency: "USD",
    effectiveDate: "2026-12-27",
    sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing/",
    notes: "Off-peak rate per 1M tokens. Model id deepseek-flash is served by DeepSeek-V4.1-Flash-1214. Peak hours (01:00-04:00 and 06:00-10:00 UTC, Monday-Friday, excluding Chinese public holidays) cost 2x: input $0.30, cache hit $0.006, output $1.20. Thinking/reasoning tokens bill at the output rate; automatic context caching only, no cache-write fee.",
  },
];
