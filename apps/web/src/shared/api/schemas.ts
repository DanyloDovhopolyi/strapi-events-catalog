import { z } from "zod";

export const mediaSchema = z.object({
  url: z.string(),
  alternativeText: z.string().nullish(),
  width: z.number().nullish(),
  height: z.number().nullish(),
});
export type Media = z.infer<typeof mediaSchema>;

/** Strapi "blocks" rich text. Rendered by @strapi/blocks-react-renderer, which owns the exact shape. */
export const blocksSchema = z.array(z.record(z.string(), z.unknown()));

export const seoSchema = z.object({
  metaTitle: z.string().nullish(),
  metaDescription: z.string().nullish(),
  shareImage: mediaSchema.nullish(),
});
export type Seo = z.infer<typeof seoSchema>;

export const paginationSchema = z.object({
  page: z.number(),
  pageSize: z.number(),
  pageCount: z.number(),
  total: z.number(),
});

export const listResponse = <T extends z.ZodType>(item: T) =>
  z.object({
    data: z.array(item),
    meta: z.object({ pagination: paginationSchema }),
  });

export const singleResponse = <T extends z.ZodType>(item: T) =>
  z.object({ data: item });
