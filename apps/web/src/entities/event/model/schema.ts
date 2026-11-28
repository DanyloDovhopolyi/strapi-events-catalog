import { z } from "zod";

import { blocksSchema, mediaSchema, seoSchema } from "@/shared/api";

const categoryRef = z.object({
  name: z.string(),
  slug: z.string(),
  color: z.string().nullish(),
});
const venueRef = z.object({
  name: z.string(),
  slug: z.string(),
  address: z
    .object({
      city: z.string(),
      street: z.string().nullish(),
      lat: z.number().nullish(),
      lng: z.number().nullish(),
    })
    .nullish(),
});

export const eventSchema = z.object({
  documentId: z.string(),
  title: z.string(),
  slug: z.string(),
  summary: z.string().nullish(),
  description: blocksSchema.nullish(),
  startsAt: z.string(),
  endsAt: z.string().nullish(),
  isFree: z.boolean(),
  price: z.number().nullish(),
  ticketUrl: z.string().nullish(),
  cover: mediaSchema.nullish(),
  category: categoryRef.nullish(),
  venue: venueRef.nullish(),
  seo: seoSchema.nullish(),
});
export type Event = z.infer<typeof eventSchema>;
