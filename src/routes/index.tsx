import { Await, createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { getCookie, setResponseHeader } from "@tanstack/react-start/server";
import { get } from "@vercel/global-config";
import { Suspense } from "react";
import { Banner } from "@/components/banner";
import { TabooGame } from "@/components/taboo-game";
import { bannerCookie, siteMetadata } from "@/config/site";
import { bannerSchema } from "@/lib/schemas/banner";

const getBanner = createServerFn({ method: "GET" }).handler(async () => {
  setResponseHeader("Cache-Control", "private, no-store");
  const banner = bannerSchema.safeParse(await get("banner")).data;
  return banner && banner.id !== getCookie(bannerCookie) ? banner : null;
});

export const Route = createFileRoute("/")({
  ssr: "data-only",
  pendingMinMs: 0,
  loader: () => ({ banner: getBanner().catch(() => null) }),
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
    links: [
      { rel: "canonical", href: siteMetadata.origin },
      { rel: "preload", href: "/cards.json", as: "fetch", crossOrigin: "anonymous" },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const { banner: bannerPromise } = Route.useLoaderData();

  return (
    <div className="flex min-h-dvh flex-col">
      <div className="min-h-12">
        <Suspense fallback={null}>
          <Await promise={bannerPromise}>
            {(banner) => banner && <Banner key={banner.id} {...banner} />}
          </Await>
        </Suspense>
      </div>
      <TabooGame />
    </div>
  );
}
