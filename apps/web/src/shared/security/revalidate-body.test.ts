import { describe, expect, it } from "vitest";

import { parseRevalidateBody } from "./revalidate-body";

describe("parseRevalidateBody", () => {
  it("accepts known tags and removes duplicates", () => {
    expect(
      parseRevalidateBody({ tags: ["events", "events", "venues"] }),
    ).toEqual({ ok: true, tags: ["events", "venues"] });
  });
  it.each([
    null,
    {},
    { tags: [] },
    { tags: ["secret-tag"] },
    { tags: "events" },
    "events",
  ])("rejects %j", (raw) => {
    expect(parseRevalidateBody(raw).ok).toBe(false);
  });
});
