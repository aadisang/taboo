"use client";

import Cookies from "js-cookie";
import { useCallback } from "react";
import { Alert, AlertTitle } from "@/components/ui/alert";
import { bannerCookie } from "@/config/site";
import { observeBanner, trackBannerDismissal } from "@/lib/analytics/banner-events";
import { useGameStore, useSaveFailed } from "@/stores/game-store";
import type { Banner } from "@/types/banner";

export function AnnouncementBanner({ id, message }: Banner) {
  const active = useGameStore((s) => s.round !== null);
  const saveFailed = useSaveFailed();
  const banner = useCallback(
    (element: HTMLDivElement | null) => {
      if (element) return observeBanner(element, id);
    },
    [id],
  );

  return (
    <div
      hidden={active || saveFailed}
      className="transition-opacity duration-200 starting:opacity-0 motion-reduce:transition-none"
    >
      <Alert
        ref={banner}
        variant="banner"
        className="h-12"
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
          if (!event.detail) document.getElementById("settings-trigger")?.focus();
        }}
      >
        <AlertTitle className="col-start-2 max-h-full overflow-y-auto py-1 text-center wrap-anywhere">
          {message}
        </AlertTitle>
      </Alert>
    </div>
  );
}
