import { describe, expect, it } from "vitest";

import { formatDateParts, formatDateRange, formatPrice } from "./format";

describe("formatPrice", () => {
  it("returns null when there is no price", () => {
    expect(formatPrice(null, "uk")).toBeNull();
    expect(formatPrice(undefined, "en")).toBeNull();
  });
  it("formats UAH without decimals", () => {
    expect(formatPrice(350, "en")).toContain("350");
    expect(formatPrice(350, "uk")).toMatch(/350/);
  });
});

describe("formatDateRange", () => {
  it("shows only the start when there is no end", () => {
    expect(formatDateRange("2026-06-01T10:00:00Z", null, "en")).not.toContain(
      "–",
    );
  });
  it("renders time in Europe/Kyiv (UTC+3 in summer)", () => {
    expect(
      formatDateRange("2026-06-01T10:00:00Z", "2026-06-01T12:00:00Z", "en"),
    ).toContain("13:00");
  });
});

describe("formatDateParts", () => {
  it("splits a date into day, month and weekday in Kyiv time", () => {
    // 22:30 UTC in winter is already the next day in Kyiv (UTC+2).
    expect(formatDateParts("2026-12-01T22:30:00Z", "en")).toEqual({
      day: "2",
      month: "Dec",
      weekday: "Wed",
    });
  });
  it("localizes the month and weekday", () => {
    const parts = formatDateParts("2026-12-01T12:00:00Z", "uk");
    expect(parts.day).toBe("1");
    expect(parts.month).toMatch(/груд/);
  });
});
