import { createEnv } from "@t3-oss/env-nextjs";
import * as z from "zod/mini";

export const env = createEnv({
  client: {
    NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN: z.optional(z.string().check(z.trim(), z.minLength(1))),
    NEXT_PUBLIC_POSTHOG_HOST: z._default(
      z.url({ protocol: /^https?$/ }),
      "https://us.i.posthog.com",
    ),
  },
  runtimeEnv: {
    NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN: process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN,
    NEXT_PUBLIC_POSTHOG_HOST: process.env.NEXT_PUBLIC_POSTHOG_HOST,
  },
  emptyStringAsUndefined: true,
});
