import { describe, expect, it } from "vitest";

import { safeHexColor } from "./color";

describe("safeHexColor", () => {
  it("accepts #rrggbb", () => {
    expect(safeHexColor("#7c3aed")).toBe("#7c3aed");
  });
  it.each([
    "red",
    "#fff",
    "url(javascript:alert(1))",
    "#7c3aed; background:url(x)",
    "",
    null,
    undefined,
  ])("rejects %s", (value) => {
    expect(safeHexColor(value)).toBeNull();
  });
});
