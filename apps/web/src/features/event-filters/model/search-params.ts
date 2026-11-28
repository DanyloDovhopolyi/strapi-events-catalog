import { z } from "zod";

export interface ParsedFilters {
  q?: string;
  category?: string;
  city?: string;
  free?: boolean;
  page: number;
}

export type RawSearchParams = Record<string, string | string[] | undefined>;

const text = z.string().trim().min(1).max(100);

const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;

/** Never throws: an invalid value in the URL is ignored, so a mistyped link still renders the list. */
export function parseEventFilters(raw: RawSearchParams): ParsedFilters {
  const result: ParsedFilters = { page: 1 };
  const q = text.safeParse(first(raw.q));
  if (q.success) result.q = q.data;
  const category = text.safeParse(first(raw.category));
  if (category.success) result.category = category.data;
  const city = text.safeParse(first(raw.city));
  if (city.success) result.city = city.data;
  if (first(raw.free) === "1") result.free = true;
  const page = z.coerce
    .number()
    .int()
    .min(1)
    .max(1000)
    .safeParse(first(raw.page));
  if (page.success) result.page = page.data;
  return result;
}

/** Query string for links (pagination). Defaults are omitted to keep URLs short and canonical. */
export function toQueryString(
  filters: ParsedFilters,
  overrides: Partial<ParsedFilters> = {},
): string {
  const merged = { ...filters, ...overrides };
  const params = new URLSearchParams();
  if (merged.q) params.set("q", merged.q);
  if (merged.category) params.set("category", merged.category);
  if (merged.city) params.set("city", merged.city);
  if (merged.free) params.set("free", "1");
  if (merged.page > 1) params.set("page", String(merged.page));
  const query = params.toString();
  return query ? `?${query}` : "";
}
