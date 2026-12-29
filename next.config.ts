import type { NextConfig } from "next";
import "./src/env/server";
import { env } from "./src/env/client";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // PostHog sends POSTs to slash-terminated paths such as /e/.
  skipTrailingSlashRedirect: true,
  async rewrites() {
    const host = env.NEXT_PUBLIC_POSTHOG_HOST.replace(/\/$/, "");
    const assets = host.replace(".i.posthog.com", "-assets.i.posthog.com");
    return [
      { source: "/apple/static/:path*", destination: `${assets}/static/:path*` },
      { source: "/apple/array/:path*", destination: `${assets}/array/:path*` },
      { source: "/apple/:path*", destination: `${host}/:path*` },
    ];
  },
};

export default nextConfig;
