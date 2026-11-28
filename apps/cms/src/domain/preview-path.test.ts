import { describe, expect, it } from "vitest";

import { previewPathFor } from "./preview-path";

describe("previewPathFor", () => {
  it("maps content types to public pages", () => {
    expect(
      previewPathFor("api::event.event", "uk", { slug: "jazz-night" }),
    ).toBe("/uk/events/jazz-night");
    expect(previewPathFor("api::venue.venue", "en", { slug: "opera" })).toBe(
      "/en/venues/opera",
    );
    expect(previewPathFor("api::homepage.homepage", "uk", null)).toBe("/uk");
  });
  it("returns null without a slug or for types with no page", () => {
    expect(previewPathFor("api::event.event", "uk", {})).toBeNull();
    expect(
      previewPathFor("api::category.category", "uk", { slug: "music" }),
    ).toBeNull();
  });
});
