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
    VERCEL_PROJECT_PRODUCTION_URL: z.hostname().default("taboo.aadisanghvi.com"),
  },
  experimental__runtimeEnv: {},
  emptyStringAsUndefined: true,
});
