import { Suspense } from "react";
import { Banner } from "@/components/banner";
import { Game } from "@/components/game/play";
import { getBanner } from "@/config/remote";
import { QueryProvider } from "./provider";

async function Announcement() {
  const banner = await getBanner();
  if (!banner) return null;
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
