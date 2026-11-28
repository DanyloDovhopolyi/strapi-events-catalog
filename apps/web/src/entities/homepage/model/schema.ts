import { z } from "zod";

import { blocksSchema, seoSchema } from "@/shared/api";

const hero = z.object({
  __component: z.literal("blocks.hero"),
  title: z.string(),
  subtitle: z.string().nullish(),
  ctaLabel: z.string().nullish(),
  ctaUrl: z.string().nullish(),
});
const richText = z.object({
  __component: z.literal("blocks.rich-text"),
  body: blocksSchema,
});
const upcomingEvents = z.object({
  __component: z.literal("blocks.upcoming-events"),
  title: z.string(),
  limit: z.number().nullish(),
});
const faq = z.object({
  __component: z.literal("blocks.faq"),
  title: z.string().nullish(),
  items: z
    .array(z.object({ question: z.string(), answer: z.string() }))
    .default([]),
});

export const blockSchema = z.discriminatedUnion("__component", [
  hero,
  richText,
  upcomingEvents,
  faq,
]);
export type Block = z.infer<typeof blockSchema>;

/** Unknown components (added in the CMS before the frontend knows them) are dropped, not fatal. */
const lenientBlocks = z.array(z.unknown()).transform((items) =>
  items.flatMap((item) => {
    const parsed = blockSchema.safeParse(item);
    return parsed.success ? [parsed.data] : [];
  }),
);

export const homepageSchema = z.object({
  documentId: z.string(),
  blocks: lenientBlocks,
  seo: seoSchema.nullish(),
});
export type Homepage = z.infer<typeof homepageSchema>;
