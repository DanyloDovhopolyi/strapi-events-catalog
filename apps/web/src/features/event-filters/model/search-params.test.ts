import { describe, expect, it } from "vitest";

import { parseEventFilters, toQueryString } from "./search-params";

describe("parseEventFilters", () => {
  it("reads known params", () => {
    expect(
      parseEventFilters({
        q: " jazz ",
        category: "music",
        city: "Львів",
        free: "1",
        page: "2",
      }),
    ).toEqual({
      q: "jazz",
      category: "music",
      city: "Львів",
      free: true,
      page: 2,
    });
  });
  it("falls back to defaults for junk instead of throwing", () => {
    expect(
      parseEventFilters({
        page: "-3",
        free: "yes",
        q: "",
        category: ["a", "b"],
      }),
    ).toEqual({ category: "a", page: 1 });
  });
  it("ignores unknown params", () => {
    expect(parseEventFilters({ populate: "*" })).toEqual({ page: 1 });
  });
});

describe("toQueryString", () => {
  it("omits defaults and applies overrides", () => {
    expect(toQueryString({ page: 1 })).toBe("");
    expect(toQueryString({ q: "a", page: 1 }, { page: 3 })).toBe("?q=a&page=3");
  });
});
