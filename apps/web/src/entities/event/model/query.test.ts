import { describe, expect, it } from "vitest";

import { buildEventsQuery, roundToHour } from "./query";

const NOW = "2026-06-01T10:00:00.000Z";

describe("buildEventsQuery", () => {
  it("always limits to events that have not finished", () => {
    const query = buildEventsQuery({}, "uk", NOW);
    expect(query.filters.$and).toHaveLength(1);
    expect(JSON.stringify(query.filters)).toContain(NOW);
  });

  it("adds a clause per active filter", () => {
    const query = buildEventsQuery(
      { q: "jazz", category: "music", city: "Львів", free: true, page: 2 },
      "en",
      NOW,
    );
    expect(query.filters.$and).toHaveLength(5);
    expect(query.filters.$and).toContainEqual({
      title: { $containsi: "jazz" },
    });
    expect(query.filters.$and).toContainEqual({
      venue: { address: { city: { $eqi: "Львів" } } },
    });
    expect(query.pagination.page).toBe(2);
    expect(query.locale).toBe("en");
  });

  it("does not filter on free when it is off", () => {
    expect(
      JSON.stringify(buildEventsQuery({ free: false }, "uk", NOW)),
    ).not.toContain("isFree");
  });
});

describe("roundToHour", () => {
  it("drops minutes, seconds and milliseconds", () => {
    expect(roundToHour(new Date("2026-06-01T10:37:45.123Z"))).toBe(
      "2026-06-01T10:00:00.000Z",
    );
  });
});
