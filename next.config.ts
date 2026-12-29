import type { NextConfig } from "next";
import "./src/env/server";
import { env } from "./src/env/client";
import { apiHost, assetHost, proxyPath } from "./src/config/posthog";

const analyticsEnabled = Boolean(env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN);

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // PostHog sends POSTs to slash-terminated paths such as /e/.
  skipTrailingSlashRedirect: analyticsEnabled,
  async rewrites() {
    if (!analyticsEnabled) return [];
    return [
      { source: `${proxyPath}/static/:path*`, destination: `${assetHost}/static/:path*` },
      { source: `${proxyPath}/array/:path*`, destination: `${assetHost}/array/:path*` },
      { source: `${proxyPath}/:path*`, destination: `${apiHost}/:path*` },
    ];
  },
};

export default nextConfig;
