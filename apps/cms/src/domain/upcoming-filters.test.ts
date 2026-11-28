import { describe, expect, it } from "vitest";

import { buildUpcomingFilters } from "./upcoming-filters";

const now = new Date("2026-06-01T10:00:00.000Z");

describe("buildUpcomingFilters", () => {
  it("keeps events that have not ended, or have no end and have not started", () => {
    expect(buildUpcomingFilters({ locale: "uk", limit: 6 }, now)).toEqual({
      $and: [
        {
          $or: [
            { endsAt: { $gte: "2026-06-01T10:00:00.000Z" } },
            {
              $and: [
                { endsAt: { $null: true } },
                { startsAt: { $gte: "2026-06-01T10:00:00.000Z" } },
              ],
            },
          ],
        },
      ],
    });
  });

  it("adds city, category and free filters through relations", () => {
    const filters = buildUpcomingFilters(
      { locale: "uk", limit: 6, city: "Львів", category: "music", free: true },
      now,
    );
    expect(filters.$and).toContainEqual({
      venue: { address: { city: { $eqi: "Львів" } } },
    });
    expect(filters.$and).toContainEqual({
      category: { slug: { $eq: "music" } },
    });
    expect(filters.$and).toContainEqual({ isFree: { $eq: true } });
  });

  it("does not filter on free when it is not requested", () => {
    const filters = buildUpcomingFilters({ locale: "uk", limit: 6 }, now);
    expect(JSON.stringify(filters)).not.toContain("isFree");
  });
});
