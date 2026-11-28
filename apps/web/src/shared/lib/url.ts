/** Only http(s) links from the CMS are rendered as hrefs. Blocks `javascript:` and `data:` URLs. */
export function safeHttpUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:"
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

/** A site-relative path ("/uk/events") is allowed; protocol-relative ("//evil.com") is not. */
export function safeInternalPath(
  value: string | null | undefined,
): string | null {
  if (!value?.startsWith("/") || value.startsWith("//")) return null;
  return value;
}
