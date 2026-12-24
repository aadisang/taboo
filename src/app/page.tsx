import { cookies } from "next/headers";
import { Suspense } from "react";
import { Banner } from "@/components/banner";
import { Game } from "@/components/game/play";
import { bannerCookie } from "@/config/game";
import { loadBanner } from "@/config/remote";
import { QueryProvider } from "./provider";

async function Announcement() {
  const banner = await loadBanner();
  if (!banner || (await cookies()).get(bannerCookie)?.value === banner.id) return null;
  return <Banner key={banner.id} {...banner} />;
}

export default function HomePage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <div className="min-h-12">
        <Suspense fallback={null}>
          <Announcement />
        </Suspense>
      </div>
      <QueryProvider>
        <Game />
      </QueryProvider>
    </div>
  );
}
