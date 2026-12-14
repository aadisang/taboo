"use client";

import Cookies from "js-cookie";
import { useEffect, useRef } from "react";
import { Alert, AlertTitle } from "@/components/ui/alert";
import { bannerCookie } from "@/config/site";
import { analyticsEnabled, capture } from "@/lib/analytics";
import { useGameStore } from "@/stores/game";
import type { Banner as BannerProps } from "@/types/banner";

export function Banner({ id, message }: BannerProps) {
  const active = useGameStore((s) => s.round !== null);
  const banner = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = banner.current;
    if (!analyticsEnabled || !element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting || entry.intersectionRatio < 0.5 || document.hidden) return;
        capture("banner_interaction", { id, action: "impression" });
        stop();
      },
      { threshold: 0.5 },
    );
    const observe = () => {
      observer.disconnect();
      observer.observe(element);
    };
    const stop = () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", observe);
    };
    document.addEventListener("visibilitychange", observe);
    observe();
    return stop;
  }, [id]);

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
          capture("banner_interaction", { id, action: "dismiss" });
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
