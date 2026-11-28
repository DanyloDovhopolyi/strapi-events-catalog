import { cacheLife, cacheTag } from "next/cache";

import type { Locale } from "@/shared/config";
import { listResponse } from "@/shared/api";
import { strapiGet } from "@/shared/strapi";

import { categorySchema, type Category } from "../model/schema";

export async function listCategories(locale: Locale): Promise<Category[]> {
  "use cache";
  cacheTag("categories");
  cacheLife("hours");
  const response = await strapiGet(
    "categories",
    {
      locale,
      sort: ["name:asc"],
      pagination: { pageSize: 100 },
      fields: ["name", "slug", "color"],
    },
    listResponse(categorySchema),
  );
  return response.data;
}
