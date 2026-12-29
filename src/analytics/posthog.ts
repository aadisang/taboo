import type { PostHog } from "posthog-js/dist/module.slim";
import { env } from "@/env/client";
import type { AnalyticsEvent } from "@/types/analytics";

const token = env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
const pageExit = { transport: "sendBeacon", send_instantly: true } as const;
export const analyticsEnabled = Boolean(token);
let client: Promise<PostHog | null> | undefined;

async function loadPostHog(projectToken: string) {
  const [
    { default: posthog },
    { AnalyticsExtensions, ErrorTrackingExtensions, SessionReplayExtensions },
  ] = await Promise.all([
    import("posthog-js/dist/module.slim"),
    import("posthog-js/dist/extension-bundles"),
  ]);
  posthog.init(projectToken, {
    api_host: "/apple",
    ui_host: env.NEXT_PUBLIC_POSTHOG_HOST.replace(".i.posthog.com", ".posthog.com"),
    defaults: "2026-08-30",
    capture_pageview: true,
    persistence: "sessionStorage",
    person_profiles: "never",
    autocapture: true,
    capture_performance: { web_vitals: true },
    capture_exceptions: true,
    __extensionClasses: {
      ...AnalyticsExtensions,
      ...ErrorTrackingExtensions,
      ...SessionReplayExtensions,
    },
    session_recording: { maskAllInputs: true, blockSelector: ".ph-no-capture" },
    enable_recording_console_log: false,
    advanced_disable_feature_flags: true,
  });
  return posthog;
}

export function startAnalytics() {
  if (token) client ??= loadPostHog(token).catch(() => null);
}

export function capture(
  event: AnalyticsEvent,
  properties: Record<string, string | number | boolean | null>,
) {
  const options = properties.reason === "page_exit" ? pageExit : undefined;
  void client?.then((posthog) => posthog?.capture(event, properties, options));
}
