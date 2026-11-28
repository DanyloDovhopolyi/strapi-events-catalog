import { z } from "zod";

/** Only tags the app really uses can be revalidated through the webhook. */
export const REVALIDATE_TAGS = [
  "events",
  "venues",
  "categories",
  "homepage",
] as const;

const bodySchema = z.object({
  tags: z.array(z.enum(REVALIDATE_TAGS)).min(1).max(REVALIDATE_TAGS.length),
});

export type ParsedRevalidateBody = { ok: true; tags: string[] } | { ok: false };

export function parseRevalidateBody(raw: unknown): ParsedRevalidateBody {
  const parsed = bodySchema.safeParse(raw);
  return parsed.success
    ? { ok: true, tags: [...new Set(parsed.data.tags)] }
    : { ok: false };
}
