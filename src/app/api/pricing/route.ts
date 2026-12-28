import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { getPricingRows } from "@/lib/pricingDb";
import { one } from "@/lib/db";
import { assertSameOrigin, HttpError, jsonError, readJson, requireRateLimit } from "@/lib/http";

export const runtime = "nodejs";

const price = z.number().min(0).max(1_000_000).nullable();

const createSchema = z.object({
  provider: z.string().trim().min(1).max(60),
  modelId: z.string().trim().min(1).max(120),
  displayName: z.string().trim().min(1).max(160),
  inputPerMillion: price,
  cachedInputPerMillion: price,
  outputPerMillion: price,
  cacheWritePerMillion: price,
  currency: z.string().trim().toUpperCase().length(3).regex(/^[A-Z]{3}$/),
  effectiveDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  sourceUrl: z.string().trim().url().max(500).nullable().or(z.literal("").transform(() => null)),
  notes: z.string().trim().max(1000).nullable(),
  isVerified: z.boolean().default(false),
});

export async function GET() {
  try {
    const rows = await getPricingRows();
    return Response.json({ rows });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    requireRateLimit(request, "pricing-write", 40, 60_000);
    const user = await requireUser();
    if (user.isGuest) {
      throw new HttpError(403, "Create a free account to edit the shared pricing reference table. Guests can view and use all rows.", "account_required");
    }
    const body = createSchema.parse(await readJson(request));
    const row = await one(
      `INSERT INTO model_pricing
         (provider, model_id, display_name, input_per_million, cached_input_per_million, output_per_million,
          cache_write_per_million, currency, effective_date, source_url, notes, is_verified, updated_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
       RETURNING id`,
      [
        body.provider,
        body.modelId,
        body.displayName,
        body.inputPerMillion,
        body.cachedInputPerMillion,
        body.outputPerMillion,
        body.cacheWritePerMillion,
        body.currency,
        body.effectiveDate,
        body.sourceUrl,
        body.notes,
        body.isVerified,
        user.id,
      ],
    );
    return Response.json({ id: row!.id, rows: await getPricingRows() }, { status: 201 });
  } catch (error) {
    if (typeof error === "object" && error && "code" in error && (error as { code?: string }).code === "23505") {
      return jsonError(new HttpError(409, "A pricing row for that provider, model, and effective date already exists. Edit that row instead.", "duplicate_pricing"));
    }
    return jsonError(error);
  }
}
