import type { z } from "zod";
import type { bannerSchema } from "@/schema/banner";

export type Banner = z.infer<typeof bannerSchema>;
