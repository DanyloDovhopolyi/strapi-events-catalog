import type { z } from "zod";

import { AppError } from "./errors";

export interface FetchJsonOptions {
  signal?: AbortSignal;
  timeoutMs?: number;
  /** Retries apply to GET only, on network / timeout / 5xx / 429. */
  retries?: number;
  headers?: Record<string, string>;
  next?: { tags?: string[]; revalidate?: number | false };
}

const RETRY_BASE_MS = 150;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function isRetryable(error: AppError): boolean {
  if (error.kind === "network" || error.kind === "timeout") return true;
  return (
    error.kind === "http" &&
    (error.status === 429 || (error.status ?? 0) >= 500)
  );
}

async function attempt<T>(
  url: string,
  schema: z.ZodType<T>,
  options: FetchJsonOptions,
): Promise<T> {
  const timeout = AbortSignal.timeout(options.timeoutMs ?? 8000);
  const signal = options.signal
    ? AbortSignal.any([options.signal, timeout])
    : timeout;

  let response: Response;
  try {
    response = await fetch(url, {
      signal,
      headers: { accept: "application/json", ...options.headers },
      ...(options.next ? { next: options.next } : {}),
    });
  } catch (cause) {
    if (options.signal?.aborted)
      throw new AppError("aborted", "Request aborted", { cause });
    if (timeout.aborted)
      throw new AppError("timeout", `Request timed out: ${url}`, { cause });
    throw new AppError("network", `Network error: ${url}`, { cause });
  }

  if (response.status === 404)
    throw new AppError("not-found", `Not found: ${url}`, { status: 404 });
  if (!response.ok)
    throw new AppError("http", `HTTP ${response.status}: ${url}`, {
      status: response.status,
    });

  let body: unknown;
  try {
    body = await response.json();
  } catch (cause) {
    throw new AppError("invalid-response", `Response is not JSON: ${url}`, {
      cause,
    });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    throw new AppError(
      "invalid-response",
      `Unexpected response shape: ${url}`,
      { cause: parsed.error },
    );
  }
  return parsed.data;
}

/** The only HTTP client. GET-only: timeout, abort, typed errors, retry with backoff + jitter. */
export async function fetchJson<T>(
  url: string,
  schema: z.ZodType<T>,
  options: FetchJsonOptions = {},
): Promise<T> {
  const retries = options.retries ?? 2;
  for (let n = 0; ; n++) {
    try {
      return await attempt(url, schema, options);
    } catch (error) {
      if (!(error instanceof AppError) || n >= retries || !isRetryable(error))
        throw error;
      await wait(RETRY_BASE_MS * 2 ** n * (0.5 + Math.random()));
    }
  }
}
