import type { Core } from "@strapi/strapi";

const LOCALES = [
  { code: "uk", name: "Ukrainian (uk)" },
  { code: "en", name: "English (en)" },
] as const;

/** Ensures `uk` (default) and `en` exist. Idempotent. */
export async function ensureLocales(strapi: Core.Strapi): Promise<void> {
  const service = strapi.plugin("i18n").service("locales");
  const existing = new Set<string>(
    (await service.find()).map((l: { code: string }) => l.code),
  );

  for (const locale of LOCALES) {
    if (!existing.has(locale.code))
      await service.create({ ...locale, isDefault: false });
  }
  if ((await service.getDefaultLocale()) !== "uk")
    await service.setDefaultLocale({ code: "uk" });
}
