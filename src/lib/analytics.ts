import type { PostHog } from "posthog-js/dist/module.slim.no-external";
import type { InputMethod } from "@/types/game";

const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
export const analyticsEnabled = Boolean(token);
let client: Promise<PostHog | null> | undefined;

async function loadPostHog(projectToken: string) {
  const { default: posthog } = await import("posthog-js/dist/module.slim.no-external");
  posthog.init(projectToken, {
    api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com",
    defaults: "2026-08-30",
    capture_pageview: true,
    persistence: "sessionStorage",
    person_profiles: "never",
    autocapture: false,
    disable_session_recording: true,
    advanced_disable_flags: true,
  });
  return posthog;
}

export function initAnalytics() {
  if (token) client ??= loadPostHog(token).catch(() => null);
}

export function capture(
  event:
    | "game_started"
    | "round_started"
    | "round_completed"
    | "round_abandoned"
    | "card_played"
    | "settings_saved"
    | "feature_used"
    | "banner_interaction"
    | "deck_loaded",
  properties: Record<string, string | number | boolean | null>,
) {
  void client?.then((posthog) =>
    posthog?.capture(
      event,
      properties,
      properties.reason === "page_exit"
        ? { transport: "sendBeacon", send_instantly: true }
        : undefined,
    ),
  );
}

export function trackFeature(
  feature: "help" | "settings" | "reset" | "previous" | "pause",
  input: InputMethod,
) {
  capture("feature_used", { feature, input });
}
