import { describe, expect, it } from "vitest";

import type { Event } from "@/entities/event";

import { buildEventJsonLd, serializeJsonLd } from "./json-ld";

const event: Event = {
  documentId: "1",
  title: "Jazz Night",
  slug: "jazz-night",
  summary: "Live jazz",
  startsAt: "2026-06-01T17:00:00.000Z",
  endsAt: "2026-06-01T20:00:00.000Z",
  isFree: false,
  price: 350,
  ticketUrl: "https://tickets.example/1",
  venue: {
    name: "Opera",
    slug: "opera",
    address: { city: "Львів", street: "Svobody 28" },
  },
};

describe("buildEventJsonLd", () => {
  it("describes a paid event with place and offer", () => {
    const ld = buildEventJsonLd(
      event,
      null,
      "https://site.test/uk/events/jazz-night",
    );
    expect(ld["@type"]).toBe("Event");
    expect(ld.location).toMatchObject({
      name: "Opera",
      address: { addressLocality: "Львів" },
    });
    expect(ld.offers).toMatchObject({
      price: 350,
      priceCurrency: "UAH",
      url: "https://tickets.example/1",
    });
  });

  it("uses price 0 for a free event and drops unsafe ticket links", () => {
    const ld = buildEventJsonLd(
      { ...event, isFree: true, price: null, ticketUrl: "javascript:alert(1)" },
      null,
      "x",
    );
    expect(ld.offers).toEqual({
      "@type": "Offer",
      price: 0,
      priceCurrency: "UAH",
      availability: "https://schema.org/InStock",
    });
  });
});

describe("serializeJsonLd", () => {
  it("cannot close the script tag", () => {
    expect(serializeJsonLd({ a: "</script><script>alert(1)" })).not.toContain(
      "</script>",
    );
  });
});
