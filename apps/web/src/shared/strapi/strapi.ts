import "server-only";
import qs from "qs";
import type { z } from "zod";

import { getEnv } from "@/shared/config/server";

import { fetchJson } from "@/shared/api";

export interface StrapiGetOptions {
  /** Read drafts with the server-only API token (preview). Never cached by the caller. */
  draft?: boolean;
  signal?: AbortSignal;
}

/** Builds `${STRAPI_URL}/api/<path>?<qs>` with Strapi's bracket syntax. */
export function strapiApiUrl(
  baseUrl: string,
  path: string,
  query: Record<string, unknown> = {},
): string {
  const search = qs.stringify(query, { encodeValuesOnly: true });
  return `${baseUrl}/api/${path}${search ? `?${search}` : ""}`;
}

export function strapiGet<T>(
  path: string,
  query: Record<string, unknown>,
  schema: z.ZodType<T>,
  options: StrapiGetOptions = {},
): Promise<T> {
  const env = getEnv();
  const withDraft = options.draft && env.STRAPI_API_TOKEN;
  const url = strapiApiUrl(
    env.STRAPI_URL,
    path,
    withDraft ? { ...query, status: "draft" } : query,
  );
  return fetchJson(url, schema, {
    ...(options.signal ? { signal: options.signal } : {}),
    ...(withDraft
      ? { headers: { authorization: `Bearer ${env.STRAPI_API_TOKEN}` } }
      : {}),
  });
}

/** Media urls from Strapi are relative to the public Strapi origin. */
export function mediaUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${getEnv().NEXT_PUBLIC_STRAPI_URL}${path}`;
}
