const HEX = /^#[0-9a-fA-F]{6}$/;

/** A colour from the CMS is used inline in a style attribute, so only plain #rrggbb passes. */
export function safeHexColor(value: string | null | undefined): string | null {
  return value && HEX.test(value) ? value : null;
}
