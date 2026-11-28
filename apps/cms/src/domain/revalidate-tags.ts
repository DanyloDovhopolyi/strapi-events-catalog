export type DocumentAction = string;

interface ContentTypeInfo {
  uid: string;
  draftAndPublish: boolean;
}

/** Cache tags of the frontend that a change to this content type makes stale. */
const TAGS: Record<string, readonly string[]> = {
  "api::event.event": ["events"],
  "api::venue.venue": ["venues", "events"],
  "api::category.category": ["categories", "events"],
  "api::homepage.homepage": ["homepage"],
};

/**
 * Which frontend tags to revalidate after a Document Service call.
 * With Draft & Publish only publish/unpublish/delete change what the public sees;
 * without it every write does.
 */
export function tagsToRevalidate(
  type: ContentTypeInfo,
  action: DocumentAction,
): readonly string[] {
  const tags = TAGS[type.uid];
  if (!tags) return [];
  const publicActions = type.draftAndPublish
    ? ["publish", "unpublish", "delete"]
    : ["create", "update", "delete"];
  return publicActions.includes(action) ? tags : [];
}
