import type { Core } from "@strapi/strapi";

/** The Public role may only read. Everything else stays closed. */
export const PUBLIC_ACTIONS = [
  "api::event.event.find",
  "api::event.event.findOne",
  "api::event.event.upcoming",
  "api::venue.venue.find",
  "api::venue.venue.findOne",
  "api::venue.venue.cities",
  "api::category.category.find",
  "api::category.category.findOne",
  "api::homepage.homepage.find",
] as const;

/** Makes the Public role match PUBLIC_ACTIONS exactly (adds missing, removes extra). Idempotent. */
export async function syncPublicPermissions(
  strapi: Core.Strapi,
): Promise<void> {
  const role = await strapi.db
    .query("plugin::users-permissions.role")
    .findOne({ where: { type: "public" } });
  if (!role) throw new Error("Public role not found");

  const query = strapi.db.query("plugin::users-permissions.permission");
  const current = (await query.findMany({ where: { role: role.id } })) as {
    id: number;
    action: string;
  }[];
  const wanted = new Set<string>(PUBLIC_ACTIONS);

  for (const permission of current) {
    if (!wanted.has(permission.action))
      await query.delete({ where: { id: permission.id } });
  }
  const have = new Set(current.map((p) => p.action));
  for (const action of PUBLIC_ACTIONS) {
    if (!have.has(action))
      await query.create({ data: { action, role: role.id } });
  }
}
