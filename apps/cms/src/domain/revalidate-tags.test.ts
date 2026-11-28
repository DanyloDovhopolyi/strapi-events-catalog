import { describe, expect, it } from "vitest";

import { tagsToRevalidate } from "./revalidate-tags";

const event = { uid: "api::event.event", draftAndPublish: true };
const category = { uid: "api::category.category", draftAndPublish: false };

describe("tagsToRevalidate", () => {
  it("revalidates events on publish, unpublish and delete", () => {
    for (const action of ["publish", "unpublish", "delete"]) {
      expect(tagsToRevalidate(event, action)).toEqual(["events"]);
    }
  });
  it("ignores draft-only writes of a Draft & Publish type", () => {
    expect(tagsToRevalidate(event, "create")).toEqual([]);
    expect(tagsToRevalidate(event, "update")).toEqual([]);
  });
  it("revalidates a type without Draft & Publish on every write", () => {
    expect(tagsToRevalidate(category, "update")).toEqual([
      "categories",
      "events",
    ]);
  });
  it("a changed venue also refreshes event pages that show it", () => {
    expect(
      tagsToRevalidate(
        { uid: "api::venue.venue", draftAndPublish: true },
        "publish",
      ),
    ).toEqual(["venues", "events"]);
  });
  it("ignores content types it does not know", () => {
    expect(
      tagsToRevalidate(
        { uid: "plugin::upload.file", draftAndPublish: false },
        "update",
      ),
    ).toEqual([]);
  });
  it("reads never revalidate", () => {
    expect(tagsToRevalidate(event, "findMany")).toEqual([]);
  });
});
