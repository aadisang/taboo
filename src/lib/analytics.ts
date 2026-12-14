import type { InputMethod } from "@/types/game";

const token = import.meta.env.VITE_PUBLIC_POSTHOG_PROJECT_TOKEN;
export const analyticsEnabled = !import.meta.env.SSR && Boolean(token);

// Start loading before hydration, without delaying the game or losing early events.
const client = analyticsEnabled
  ? import("posthog-js/dist/module.slim.no-external")
      .then(({ default: posthog }) => {
        posthog.init(token, {
          api_host: import.meta.env.VITE_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com",
          defaults: "2026-08-30",
          capture_pageview: true,
          persistence: "sessionStorage",
          person_profiles: "never",
          autocapture: false,
          disable_session_recording: true,
          advanced_disable_flags: true,
        });
        return posthog;
      })
      .catch(() => null)
  : null;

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
