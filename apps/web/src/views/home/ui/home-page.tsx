import { connection } from "next/server";

import { getHomepage } from "@/entities/homepage";
import type { Locale } from "@/shared/config";
import { BlockRenderer } from "@/widgets/dynamic-zone";

export async function HomePage({
  locale,
  draft = false,
}: {
  locale: Locale;
  draft?: boolean;
}) {
  // Render at request time: the build must not need a running CMS.
  await connection();
  const homepage = await getHomepage(locale, draft);
  return (
    <div className="space-y-14">
      {homepage.blocks.map((block, index) => (
        <BlockRenderer
          key={`${block.__component}-${index}`}
          block={block}
          locale={locale}
          index={index}
        />
      ))}
    </div>
  );
}

export async function getHomeSeo(locale: Locale) {
  await connection();
  return (await getHomepage(locale)).seo;
}
