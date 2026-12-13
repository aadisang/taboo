"use client";

import { X } from "@phosphor-icons/react";
import { useState, type MouseEvent } from "react";
import { Alert, AlertAction, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { bannerCookie } from "@/config/site";
import type { Banner as BannerProps } from "@/lib/schemas/banner";
import { useGameStore } from "@/stores/game";

export function Banner({ id, message }: BannerProps) {
  const gameStarted = useGameStore((s) => s.gameStarted);
  const [dismissed, setDismissed] = useState(false);

  function dismiss(event: MouseEvent<HTMLButtonElement>) {
    document.cookie = `${bannerCookie}=${id}; Path=/; Max-Age=31536000; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
    setDismissed(true);
    if (event.detail === 0) {
      document.querySelector<HTMLButtonElement>("main header button")?.focus();
    }
  }

  if (dismissed || gameStarted) return null;

  return (
    <div className="grid grid-rows-[1fr] transition-[grid-template-rows,opacity] duration-200 ease-out starting:opacity-0 motion-safe:starting:grid-rows-[0fr]">
      <Alert variant="banner" className="overflow-hidden" role="region" aria-label="Banner">
        <AlertTitle className="col-start-2 py-1 text-center wrap-anywhere">{message}</AlertTitle>
        <AlertAction className="col-start-3 justify-self-end">
          <Button
            variant="ghost"
            size="icon"
            className="size-11 rounded-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-4 focus-visible:outline-foreground focus-visible:ring-0 active:bg-foreground/10 sm:size-11"
            aria-label="Dismiss banner"
            onClick={dismiss}
          >
            <X aria-hidden="true" />
          </Button>
        </AlertAction>
      </Alert>
    </div>
  );
}
