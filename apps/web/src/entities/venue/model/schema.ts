import { z } from "zod";

import { blocksSchema, mediaSchema } from "@/shared/api";

export const addressSchema = z.object({
  city: z.string(),
  street: z.string().nullish(),
  lat: z.number().nullish(),
  lng: z.number().nullish(),
});
export type Address = z.infer<typeof addressSchema>;

export const venueSchema = z.object({
  documentId: z.string(),
  name: z.string(),
  slug: z.string(),
  description: blocksSchema.nullish(),
  capacity: z.number().nullish(),
  address: addressSchema,
  photos: z.array(mediaSchema).nullish(),
});
export type Venue = z.infer<typeof venueSchema>;
