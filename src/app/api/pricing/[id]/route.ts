import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { getPricingRows } from "@/lib/pricingDb";
import { query } from "@/lib/db";
import { assertSameOrigin, HttpError, jsonError, readJson, requireRateLimit } from "@/lib/http";

export const runtime = "nodejs";

const uuid = z.string().uuid();

const price = z.number().min(0).max(1_000_000).nullable();

const patchSchema = z.object({
  provider: z.string().trim().min(1).max(60).optional(),
  modelId: z.string().trim().min(1).max(120).optional(),
  displayName: z.string().trim().min(1).max(160).optional(),
  inputPerMillion: price.optional(),
  cachedInputPerMillion: price.optional(),
  outputPerMillion: price.optional(),
  cacheWritePerMillion: price.optional(),
  currency: z.string().trim().toUpperCase().length(3).regex(/^[A-Z]{3}$/).optional(),
  effectiveDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  sourceUrl: z.string().trim().url().max(500).nullable().or(z.literal("").transform(() => null)).optional(),
  notes: z.string().trim().max(1000).nullable().optional(),
  isVerified: z.boolean().optional(),
});

const columns: Record<string, string> = {
  provider: "provider",
  modelId: "model_id",
  displayName: "display_name",
  inputPerMillion: "input_per_million",
  cachedInputPerMillion: "cached_input_per_million",
  outputPerMillion: "output_per_million",
  cacheWritePerMillion: "cache_write_per_million",
  currency: "currency",
  effectiveDate: "effective_date",
  sourceUrl: "source_url",
  notes: "notes",
  isVerified: "is_verified",
};

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    assertSameOrigin(request);
    requireRateLimit(request, "pricing-write", 60, 60_000);
    const user = await requireUser();
    if (user.isGuest) throw new HttpError(403, "Create a free account to edit pricing rows.", "account_required");
    const { id } = await context.params;
    if (!uuid.safeParse(id).success) throw new HttpError(400, "Invalid pricing row id.", "invalid_id");
    const body = patchSchema.parse(await readJson(request));
    const entries = Object.entries(body).filter(([, value]) => value !== undefined);
    if (entries.length === 0) throw new HttpError(400, "No fields to update.", "empty_update");

    const sets: string[] = [];
    const params: unknown[] = [id, user.id];
    entries.forEach(([key, value], index) => {
      sets.push(`${columns[key]} = $${index + 3}`);
      params.push(value);
    });
    sets.push("updated_at = now()");
    const result = await query(`UPDATE model_pricing SET ${sets.join(", ")} WHERE id = $1 RETURNING id`, params);
    if (result.rows.length === 0) throw new HttpError(404, "Pricing row not found.", "not_found");
    return Response.json({ rows: await getPricingRows() });
  } catch (error) {
    if (typeof error === "object" && error && "code" in error && (error as { code?: string }).code === "23505") {
      return jsonError(new HttpError(409, "Another row already uses that provider, model, and effective date.", "duplicate_pricing"));
    }
    return jsonError(error);
  }
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    assertSameOrigin(request);
    requireRateLimit(request, "pricing-write", 60, 60_000);
    const user = await requireUser();
    if (user.isGuest) throw new HttpError(403, "Create a free account to edit pricing rows.", "account_required");
    const { id } = await context.params;
    if (!uuid.safeParse(id).success) throw new HttpError(400, "Invalid pricing row id.", "invalid_id");
    const result = await query("DELETE FROM model_pricing WHERE id = $1 RETURNING id", [id]);
    if (result.rows.length === 0) throw new HttpError(404, "Pricing row not found.", "not_found");
    return Response.json({ rows: await getPricingRows() });
  } catch (error) {
    return jsonError(error);
  }
}
