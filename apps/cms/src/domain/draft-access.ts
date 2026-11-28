export interface DraftAccessInput {
  status: unknown;
  authStrategy: string | undefined;
}

/** Drafts are visible only to requests authenticated with an API token (used by the preview route). */
export function isDraftRequestAllowed({
  status,
  authStrategy,
}: DraftAccessInput): boolean {
  if (status !== "draft") return true;
  return authStrategy === "api-token";
}
