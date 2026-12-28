import { many } from "./db";
import type { PricingRow } from "./pricing";

export async function getPricingRows(): Promise<PricingRow[]> {
  const rows = await many<PricingRow>(
    `SELECT id, provider, model_id, display_name, input_per_million, cached_input_per_million, output_per_million,
            cache_write_per_million, other_charges, currency, effective_date, source_url, notes, is_verified
     FROM model_pricing
     ORDER BY provider ASC, display_name ASC, effective_date DESC NULLS LAST`,
  );
  return rows.map((row) => ({
    ...row,
    input_per_million: row.input_per_million === null ? null : Number(row.input_per_million),
    cached_input_per_million: row.cached_input_per_million === null ? null : Number(row.cached_input_per_million),
    output_per_million: row.output_per_million === null ? null : Number(row.output_per_million),
    cache_write_per_million: row.cache_write_per_million === null ? null : Number(row.cache_write_per_million),
    effective_date:
      row.effective_date instanceof Date ? row.effective_date.toISOString().slice(0, 10) : row.effective_date ? String(row.effective_date).slice(0, 10) : null,
  }));
}
