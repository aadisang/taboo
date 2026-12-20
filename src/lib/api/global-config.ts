import { get } from "@vercel/global-config";
import { cacheLife } from "next/cache";
import { cookies } from "next/headers";
import { bannerCookie } from "@/config/site";
import { bannerSchema } from "@/lib/schemas/banner";
import { deckSchema } from "@/lib/schemas/deck";

const configured = Boolean(process.env.GLOBAL_CONFIG || process.env.EDGE_CONFIG);

export async function getRemoteDeck() {
  return configured ? deckSchema.parse(await get("cards")) : null;
}

async function getPublishedBanner() {
  "use cache";
  cacheLife({ revalidate: 15, expire: 30 });
  if (!configured) return null;
  return bannerSchema.safeParse(await get("banner")).data ?? null;
}

export async function getBanner() {
  const dismissed = (await cookies()).get(bannerCookie)?.value;
  try {
    const banner = await getPublishedBanner();
    return banner && banner.id !== dismissed ? banner : null;
  } catch {
    return null;
  }
}
