import { z } from "zod";

export const bannerCookie = "taboo-dismissed-update";

export const bannerSchema = z.object({
  id: z.string().regex(/^[\w-]{1,80}$/),
  message: z.string().trim().min(1).max(180),
});

export type Banner = z.infer<typeof bannerSchema>;
