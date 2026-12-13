import { setTimeout as delay } from "node:timers/promises";
import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { getCookie, setResponseHeader } from "@tanstack/react-start/server";
import { get } from "@vercel/global-config";
import { TabooGame } from "@/components/taboo-game";
import { UpdateBanner } from "@/components/update-banner";
import { bannerCookie, siteMetadata } from "@/config/site";
import { bannerSchema } from "@/lib/schemas/banner";

const getBanner = createServerFn({ method: "GET" }).handler(async () => {
  setResponseHeader("Cache-Control", "private, no-store");
  if (!process.env.GLOBAL_CONFIG && !process.env.EDGE_CONFIG) return null;

  try {
    // A slow announcement read shouldn't block the game.
    const value = await Promise.race([get("banner"), delay(1000, null, { ref: false })]);
    const banner = bannerSchema.safeParse(value);
    if (!banner.success || banner.data.id === getCookie(bannerCookie)) return null;
    return banner.data;
  } catch {
    console.warn("Could not read the game banner from Global Config.");
    return null;
  }
});

export const Route = createFileRoute("/")({
  ssr: "data-only",
  pendingMinMs: 0,
  loader: () => getBanner(),
  head: () => ({
    meta: [
      { title: siteMetadata.title },
      { name: "description", content: siteMetadata.description },
      { name: "keywords", content: siteMetadata.keywords.join(", ") },
      { property: "og:title", content: siteMetadata.socialTitle },
      { property: "og:description", content: siteMetadata.description },
      { property: "og:url", content: siteMetadata.origin },
      { name: "twitter:title", content: siteMetadata.socialTitle },
      { name: "twitter:description", content: siteMetadata.description },
      { name: "twitter:url", content: siteMetadata.origin },
    ],
    links: [{ rel: "canonical", href: siteMetadata.origin }],
  }),
  component: HomePage,
});

function HomePage() {
  const banner = Route.useLoaderData();

  return (
    <div className="flex min-h-dvh flex-col">
      {banner && <UpdateBanner key={banner.id} {...banner} />}
      <TabooGame />
    </div>
  );
}
