"use client";

import { setCookie } from "cookies-next/client";
import { X } from "lucide-react";
import { useCallback, useState } from "react";
import { observeBanner, trackBanner } from "@/analytics/banner";
import { Button } from "@/components/ui/button";
import { bannerCookie } from "@/config/game";
import { useGame, useSaveFailed } from "@/store/game";
import type { Banner as BannerProps } from "@/types/banner";

export function Banner({ id, message }: BannerProps) {
  const active = useGame((state) => state.round !== null);
  const saveFailed = useSaveFailed();
  const [dismissed, setDismissed] = useState(false);
  const banner = useCallback(
    (element: HTMLDivElement | null) => {
      if (element) return observeBanner(element, id);
    },
    [id],
  );

  if (dismissed) return null;

  return (
    <div
      ref={banner}
      role="region"
      aria-label="Banner"
      hidden={active || saveFailed}
      className="grid h-12 w-full grid-cols-[minmax(2.75rem,1fr)_auto_minmax(2.75rem,1fr)] items-center border-b border-border bg-muted text-xs text-foreground transition-opacity duration-200 starting:opacity-0 motion-reduce:transition-none"
    >
      <div className="col-start-2 max-h-full overflow-y-auto py-1 text-center font-medium wrap-anywhere">
        {message}
      </div>
      <Button
        variant="ghost"
        size="icon-lg"
        className="justify-self-end rounded-none! focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-4 focus-visible:outline-foreground focus-visible:ring-0! active:bg-foreground/10"
        aria-label="Dismiss banner"
        onClick={(event) => {
          setDismissed(true);
          trackBanner(id, "dismiss");
          setCookie(bannerCookie, id, {
            maxAge: 365 * 24 * 60 * 60,
            path: "/",
            sameSite: "lax",
            secure: location.protocol === "https:",
          });
          if (!event.detail) document.getElementById("settings-trigger")?.focus();
        }}
      >
        <X aria-hidden="true" />
      </Button>
    </div>
  );
}
