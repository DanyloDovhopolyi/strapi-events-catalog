import { z } from "zod";

export const categorySchema = z.object({
  documentId: z.string(),
  name: z.string(),
  slug: z.string(),
  color: z.string().nullish(),
});
export type Category = z.infer<typeof categorySchema>;
