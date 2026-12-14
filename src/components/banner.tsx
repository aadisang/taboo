"use client";

import Cookies from "js-cookie";
import { Alert, AlertTitle } from "@/components/ui/alert";
import { bannerCookie } from "@/config/site";
import { useGameStore } from "@/stores/game";
import type { Banner as BannerProps } from "@/types/banner";

export function Banner({ id, message }: BannerProps) {
  const active = useGameStore((s) => s.round !== null);

  return (
    <div
      hidden={active}
      className="grid grid-rows-[1fr] transition-[grid-template-rows,opacity] duration-200 ease-out starting:opacity-0 motion-safe:starting:grid-rows-[0fr]"
    >
      <Alert
        variant="banner"
        className="overflow-hidden"
        role="region"
        aria-label="Banner"
        dismissLabel="Dismiss banner"
        onDismiss={(event) => {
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
