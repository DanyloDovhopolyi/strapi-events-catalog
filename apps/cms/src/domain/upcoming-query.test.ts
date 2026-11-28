import { describe, expect, it } from "vitest";

import { parseUpcomingQuery } from "./upcoming-query";

describe("parseUpcomingQuery", () => {
  it("applies defaults", () => {
    expect(parseUpcomingQuery({})).toEqual({
      ok: true,
      value: { locale: "uk", limit: 6 },
    });
  });

  it("parses known params and coerces types", () => {
    const result = parseUpcomingQuery({
      locale: "en",
      city: " Львів ",
      category: "music",
      free: "true",
      limit: "3",
    });
    expect(result).toEqual({
      ok: true,
      value: {
        locale: "en",
        city: "Львів",
        category: "music",
        free: true,
        limit: 3,
      },
    });
  });

  it("ignores unknown params instead of passing them to the database", () => {
    const result = parseUpcomingQuery({
      populate: "*",
      filters: { id: 1 },
      limit: "2",
    });
    expect(result).toEqual({ ok: true, value: { locale: "uk", limit: 2 } });
  });

  it.each([
    { limit: "0" },
    { limit: "500" },
    { limit: "abc" },
    { locale: "de" },
    { free: "maybe" },
    { city: ["a", "b"] },
  ])("rejects invalid input %j", (raw) => {
    expect(parseUpcomingQuery(raw).ok).toBe(false);
  });
});
