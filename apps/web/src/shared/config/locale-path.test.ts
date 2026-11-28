import { describe, expect, it } from "vitest";

import { pathWithDefaultLocale } from "./locale-path";

describe("pathWithDefaultLocale", () => {
  it("leaves localized paths alone", () => {
    expect(pathWithDefaultLocale("/uk")).toBeNull();
    expect(pathWithDefaultLocale("/en/events/jazz-night")).toBeNull();
  });
  it("prefixes the default locale", () => {
    expect(pathWithDefaultLocale("/")).toBe("/uk");
    expect(pathWithDefaultLocale("/events")).toBe("/uk/events");
    expect(pathWithDefaultLocale("/xx/whatever")).toBe("/uk/xx/whatever");
  });
  it("does not treat a locale-like prefix as a locale", () => {
    expect(pathWithDefaultLocale("/ukraine")).toBe("/uk/ukraine");
  });
});
