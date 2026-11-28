import { describe, expect, it } from "vitest";

import { normalizeEventData } from "./validate-event";

describe("normalizeEventData", () => {
  it("rejects endsAt that is not after startsAt", () => {
    const result = normalizeEventData(
      {
        startsAt: "2026-06-01T10:00:00Z",
        endsAt: "2026-06-01T10:00:00Z",
        isFree: true,
      },
      "create",
    );
    expect(result.errors).toEqual(["endsAt must be after startsAt"]);
  });

  it("clears the price of a free event", () => {
    const result = normalizeEventData(
      { startsAt: "2026-06-01T10:00:00Z", isFree: true, price: 100 },
      "create",
    );
    expect(result.errors).toEqual([]);
    expect(result.data.price).toBeNull();
  });

  it("requires a price for a paid event on create", () => {
    const result = normalizeEventData(
      { startsAt: "2026-06-01T10:00:00Z", isFree: false },
      "create",
    );
    expect(result.errors).toEqual(["price is required for a paid event"]);
  });

  it("does not require fields on a partial update", () => {
    expect(normalizeEventData({ summary: "x" }, "update").errors).toEqual([]);
  });

  it("rejects an update that explicitly makes an event paid without a price", () => {
    const result = normalizeEventData({ isFree: false, price: null }, "update");
    expect(result.errors).toEqual(["price is required for a paid event"]);
  });
});
