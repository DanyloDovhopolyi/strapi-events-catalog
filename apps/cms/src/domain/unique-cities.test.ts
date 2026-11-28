import { describe, expect, it } from "vitest";

import { uniqueCities } from "./unique-cities";

describe("uniqueCities", () => {
  it("removes duplicates, blanks and missing addresses, then sorts", () => {
    const venues = [
      { address: { city: "Львів" } },
      { address: { city: " Київ " } },
      { address: { city: "Львів" } },
      { address: { city: "  " } },
      { address: null },
      {},
    ];
    expect(uniqueCities(venues)).toEqual(["Київ", "Львів"]);
  });
});
