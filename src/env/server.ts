import { createEnv } from "@t3-oss/env-nextjs";
import { parseConnectionString } from "@vercel/global-config";
import { z } from "zod";

const connection = z
  .string()
  .refine((value) => parseConnectionString(value) !== null)
  .optional();

export const env = createEnv({
  server: {
    GLOBAL_CONFIG: connection,
    EDGE_CONFIG: connection,
    SITE_URL: z.url({ protocol: /^https?$/ }).default("https://taboo.aadisanghvi.com"),
  },
  experimental__runtimeEnv: {},
  emptyStringAsUndefined: true,
});
