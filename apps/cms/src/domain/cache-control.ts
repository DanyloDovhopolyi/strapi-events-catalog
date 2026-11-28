export interface CacheInput {
  method: string;
  status: number;
  hasAuthorization: boolean;
}

/** Cache-Control for API responses; `undefined` means "do not touch the header". */
export function cacheControlFor({
  method,
  status,
  hasAuthorization,
}: CacheInput): string | undefined {
  if (method !== "GET" || status !== 200) return undefined;
  return hasAuthorization
    ? "no-store"
    : "public, max-age=60, stale-while-revalidate=300";
}
