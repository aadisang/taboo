import { env } from "../env/client";

export const proxyPath = "/apple";
export const apiHost = env.NEXT_PUBLIC_POSTHOG_HOST.replace(/\/+$/, "");

const cloud = /^https:\/\/(us|eu)\.i\.posthog\.com$/.exec(apiHost);
export const assetHost = cloud ? `https://${cloud[1]}-assets.i.posthog.com` : apiHost;
export const uiHost = cloud ? `https://${cloud[1]}.posthog.com` : apiHost;
