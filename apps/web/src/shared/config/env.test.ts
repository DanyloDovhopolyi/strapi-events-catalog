import { describe, expect, it } from "vitest";

import { parseEnv } from "./env";

const valid = {
  STRAPI_URL: "http://cms:1337",
  NEXT_PUBLIC_STRAPI_URL: "http://localhost:1337",
  REVALIDATE_SECRET: "x".repeat(16),
  PREVIEW_SECRET: "y".repeat(16),
};

describe("parseEnv", () => {
  it("accepts a complete environment", () => {
    expect(parseEnv(valid).STRAPI_URL).toBe("http://cms:1337");
  });

  it("treats an empty API token as not set", () => {
    expect(
      parseEnv({ ...valid, STRAPI_API_TOKEN: "" }).STRAPI_API_TOKEN,
    ).toBeUndefined();
  });

  it("rejects short secrets", () => {
    expect(() => parseEnv({ ...valid, REVALIDATE_SECRET: "short" })).toThrow();
  });
});
