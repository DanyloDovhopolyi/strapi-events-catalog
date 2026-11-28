import { describe, expect, it } from "vitest";

import { strapiApiUrl } from "./strapi";

describe("strapiApiUrl", () => {
  it("serializes filters and populate in Strapi bracket syntax", () => {
    const url = strapiApiUrl("http://cms:1337", "events", {
      locale: "uk",
      filters: { venue: { address: { city: { $eqi: "Львів" } } } },
      populate: { venue: { fields: ["name"] } },
      sort: ["startsAt:asc"],
    });
    const decoded = decodeURIComponent(url);
    expect(decoded).toContain("http://cms:1337/api/events?");
    expect(decoded).toContain("filters[venue][address][city][$eqi]=Львів");
    expect(decoded).toContain("populate[venue][fields][0]=name");
    expect(decoded).toContain("sort[0]=startsAt:asc");
  });

  it("has no query string when there is no query", () => {
    expect(strapiApiUrl("http://cms:1337", "homepage")).toBe(
      "http://cms:1337/api/homepage",
    );
  });
});
