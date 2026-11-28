import { describe, expect, it } from "vitest";

import { cacheControlFor } from "./cache-control";

describe("cacheControlFor", () => {
  it("caches anonymous successful GET", () => {
    expect(
      cacheControlFor({ method: "GET", status: 200, hasAuthorization: false }),
    ).toBe("public, max-age=60, stale-while-revalidate=300");
  });
  it("never caches requests that carry a token", () => {
    expect(
      cacheControlFor({ method: "GET", status: 200, hasAuthorization: true }),
    ).toBe("no-store");
  });
  it("leaves non-GET and error responses alone", () => {
    expect(
      cacheControlFor({ method: "POST", status: 200, hasAuthorization: false }),
    ).toBeUndefined();
    expect(
      cacheControlFor({ method: "GET", status: 404, hasAuthorization: false }),
    ).toBeUndefined();
  });
});
