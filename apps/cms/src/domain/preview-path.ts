export interface PreviewDocument {
  slug?: string | null;
}

/** Frontend path for the admin "Open preview" button, or null when the type has no public page. */
export function previewPathFor(
  uid: string,
  locale: string,
  document: PreviewDocument | null,
): string | null {
  switch (uid) {
    case "api::event.event":
      return document?.slug ? `/${locale}/events/${document.slug}` : null;
    case "api::venue.venue":
      return document?.slug ? `/${locale}/venues/${document.slug}` : null;
    case "api::homepage.homepage":
      return `/${locale}`;
    default:
      return null;
  }
}
