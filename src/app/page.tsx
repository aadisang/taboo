import { Suspense } from "react";
import { Banner } from "@/components/banner";
import { TabooGame } from "@/components/taboo-game";
import { getBanner } from "@/lib/api/banner";
import { QueryProvider } from "./query-provider";

async function Announcement() {
  const banner = await getBanner();
  return banner && <Banner key={banner.id} {...banner} />;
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
