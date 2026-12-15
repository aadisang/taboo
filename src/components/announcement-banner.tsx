"use client";

import Cookies from "js-cookie";
import { useCallback } from "react";
import { Alert, AlertTitle } from "@/components/ui/alert";
import { bannerCookie } from "@/config/site";
import { observeBanner, trackBannerDismissal } from "@/lib/analytics/banner-events";
import { useGameStore } from "@/stores/game-store";
import type { Banner } from "@/types/banner";

export function AnnouncementBanner({ id, message }: Banner) {
  const active = useGameStore((s) => s.round !== null);
  const banner = useCallback(
    (element: HTMLDivElement | null) => {
      if (element) return observeBanner(element, id);
    },
    [id],
  );

  return (
    <div
      hidden={active}
      className="grid grid-rows-[1fr] transition-[grid-template-rows,opacity] duration-200 ease-out starting:opacity-0 motion-safe:starting:grid-rows-[0fr]"
    >
      <Alert
        ref={banner}
        variant="banner"
        className="overflow-hidden"
        role="region"
        aria-label="Banner"
        dismissLabel="Dismiss banner"
        onDismiss={(event) => {
          trackBannerDismissal(id);
          Cookies.set(bannerCookie, id, {
            expires: 365,
            sameSite: "lax",
            secure: location.protocol === "https:",
          });
          if (!event.detail) document.getElementById("help-trigger")?.focus();
        }}
      >
        <AlertTitle className="col-start-2 py-1 text-center wrap-anywhere">{message}</AlertTitle>
      </Alert>
    </div>
  );
}
