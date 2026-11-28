export interface EventData {
  startsAt?: string | null;
  endsAt?: string | null;
  isFree?: boolean | null;
  price?: number | null;
  [key: string]: unknown;
}

export interface NormalizedEvent {
  data: EventData;
  errors: string[];
}

/** Validates the event invariants and applies "free event has no price". Pure, no Strapi. */
export function normalizeEventData(
  input: EventData,
  mode: "create" | "update",
): NormalizedEvent {
  const data: EventData = { ...input };
  const errors: string[] = [];

  if (
    data.startsAt &&
    data.endsAt &&
    new Date(data.endsAt).getTime() <= new Date(data.startsAt).getTime()
  ) {
    errors.push("endsAt must be after startsAt");
  }

  if (data.isFree === true) {
    data.price = null;
  } else if (
    data.isFree === false ||
    (mode === "create" && data.isFree === undefined)
  ) {
    const priceMissing =
      data.price === null || (mode === "create" && data.price === undefined);
    if (priceMissing && (data.isFree === false || mode === "create")) {
      errors.push("price is required for a paid event");
    }
  }

  return { data, errors };
}
