import { z } from "zod";

export const LOCALES = ["uk", "en"] as const;
export type Locale = (typeof LOCALES)[number];

const boolString = z.enum(["true", "false"]).transform((v) => v === "true");

const schema = z.object({
  locale: z.enum(LOCALES).default("uk"),
  city: z.string().trim().min(1).max(100).optional(),
  category: z.string().trim().min(1).max(100).optional(),
  free: boolString.optional(),
  limit: z.coerce.number().int().min(1).max(50).default(6),
});

export type UpcomingQuery = z.infer<typeof schema>;

export type ParseResult =
  { ok: true; value: UpcomingQuery } | { ok: false; message: string };

/** Whitelists query params of GET /events/upcoming. Unknown keys are dropped (zod object strips them). */
export function parseUpcomingQuery(raw: unknown): ParseResult {
  const parsed = schema.safeParse(raw ?? {});
  if (parsed.success) return { ok: true, value: parsed.data };
  return {
    ok: false,
    message: parsed.error.issues
      .map((i) => `${i.path.join(".")}: ${i.message}`)
      .join("; "),
  };
}
