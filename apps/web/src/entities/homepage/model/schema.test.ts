import { describe, expect, it } from "vitest";

import { homepageSchema } from "./schema";

describe("homepageSchema", () => {
  it("keeps known blocks and drops unknown ones", () => {
    const parsed = homepageSchema.parse({
      documentId: "x",
      blocks: [
        { __component: "blocks.hero", title: "Hi" },
        { __component: "blocks.from-the-future", foo: 1 },
        { __component: "blocks.faq", items: [{ question: "q", answer: "a" }] },
      ],
    });
    expect(parsed.blocks.map((b) => b.__component)).toEqual([
      "blocks.hero",
      "blocks.faq",
    ]);
  });

  it("drops a known block whose data is invalid instead of failing the page", () => {
    const parsed = homepageSchema.parse({
      documentId: "x",
      blocks: [{ __component: "blocks.hero" }],
    });
    expect(parsed.blocks).toEqual([]);
  });
});
