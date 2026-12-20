import { Suspense } from "react";
import { AnnouncementBanner } from "@/components/announcement-banner";
import { TabooGame } from "@/components/game/taboo-game";
import { getBanner } from "@/lib/api/global-config";
import { QueryProvider } from "./query-provider";

async function Announcement() {
  const banner = await getBanner();
  return banner && <AnnouncementBanner key={banner.id} {...banner} />;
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
        <TabooGame />
      </QueryProvider>
    </div>
  );
}
