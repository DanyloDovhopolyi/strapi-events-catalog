import { describe, expect, it } from "vitest";

import { safeHttpUrl, safeInternalPath } from "./url";

describe("safeHttpUrl", () => {
  it("accepts http and https", () => {
    expect(safeHttpUrl("https://tickets.example/e/1")).toBe(
      "https://tickets.example/e/1",
    );
    expect(safeHttpUrl("http://example.com")).toBe("http://example.com/");
  });
  it.each([
    "javascript:alert(1)",
    "data:text/html,x",
    "not a url",
    "",
    null,
    undefined,
  ])("rejects %s", (v) => {
    expect(safeHttpUrl(v)).toBeNull();
  });
});

describe("safeInternalPath", () => {
  it("accepts site-relative paths only", () => {
    expect(safeInternalPath("/uk/events")).toBe("/uk/events");
    expect(safeInternalPath("//evil.com")).toBeNull();
    expect(safeInternalPath("https://evil.com")).toBeNull();
    expect(safeInternalPath(null)).toBeNull();
  });
});
