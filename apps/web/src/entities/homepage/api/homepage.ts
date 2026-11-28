import { cacheLife, cacheTag } from "next/cache";

import type { Locale } from "@/shared/config";
import { singleResponse } from "@/shared/api";
import { strapiGet } from "@/shared/strapi";

import { homepageSchema, type Homepage } from "../model/schema";

const QUERY = {
  populate: {
    blocks: {
      on: {
        "blocks.hero": { fields: ["title", "subtitle", "ctaLabel", "ctaUrl"] },
        "blocks.rich-text": { fields: ["body"] },
        "blocks.upcoming-events": { fields: ["title", "limit"] },
        "blocks.faq": {
          fields: ["title"],
          populate: { items: { fields: ["question", "answer"] } },
        },
      },
    },
    seo: {
      populate: {
        shareImage: { fields: ["url", "alternativeText", "width", "height"] },
      },
    },
  },
};

async function fetchHomepage(
  locale: Locale,
  draft: boolean,
): Promise<Homepage> {
  const { data } = await strapiGet(
    "homepage",
    { locale, ...QUERY },
    singleResponse(homepageSchema),
    { draft },
  );
  return data;
}

async function getHomepageCached(locale: Locale): Promise<Homepage> {
  "use cache";
  cacheTag("homepage", "events");
  cacheLife("minutes");
  return fetchHomepage(locale, false);
}

export function getHomepage(locale: Locale, draft = false): Promise<Homepage> {
  return draft ? fetchHomepage(locale, true) : getHomepageCached(locale);
}
