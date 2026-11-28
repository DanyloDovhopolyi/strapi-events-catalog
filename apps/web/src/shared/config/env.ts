import "server-only";
import { z } from "zod";

const envSchema = z.object({
  /** Strapi URL used by the server (inside Docker: http://cms:1337). */
  STRAPI_URL: z.url(),
  /** Strapi URL used by the browser and for media. */
  NEXT_PUBLIC_STRAPI_URL: z.url(),
  /** Read-only API token. Server only. Needed for draft preview. */
  STRAPI_API_TOKEN: z.preprocess(
    // docker compose passes an unset variable as an empty string
    (value) => (value === "" ? undefined : value),
    z.string().min(1).optional(),
  ),
  REVALIDATE_SECRET: z.string().min(16),
  PREVIEW_SECRET: z.string().min(16),
});

export type Env = z.infer<typeof envSchema>;

export function parseEnv(source: Record<string, string | undefined>): Env {
  return envSchema.parse(source);
}

let cached: Env | undefined;

export function getEnv(): Env {
  cached ??= parseEnv(process.env);
  return cached;
}
