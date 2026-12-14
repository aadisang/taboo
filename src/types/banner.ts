import type { z } from "zod";
import type { bannerSchema } from "@/lib/schemas/banner";

export type Banner = z.infer<typeof bannerSchema>;
