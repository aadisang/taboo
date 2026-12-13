import { setTimeout as delay } from "node:timers/promises";
import { createServerFn } from "@tanstack/react-start";
import { getCookie, setResponseHeader } from "@tanstack/react-start/server";
import { get } from "@vercel/global-config";
import { bannerCookie, bannerSchema } from "@/config/banner";

export const getBanner = createServerFn({ method: "GET" }).handler(async () => {
  setResponseHeader("Cache-Control", "private, no-store");
  if (!process.env.GLOBAL_CONFIG) return null;

  // A missing announcement is preferable to blocking the game on a slow read.
  let value: unknown;
  try {
    value = await Promise.race([get("banner"), delay(1000, null, { ref: false })]);
  } catch {
    console.warn("Could not read the game banner from Global Config.");
    return null;
  }

  if (value == null) return null;
  const banner = bannerSchema.safeParse(value);
  if (!banner.success || banner.data.id === getCookie(bannerCookie)) return null;
  return banner.data;
});
