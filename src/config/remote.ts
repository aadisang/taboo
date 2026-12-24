import { get } from "@vercel/global-config";
import { cacheLife } from "next/cache";
import { cookies } from "next/headers";
import { bannerCookie } from "@/config/site";
import { bannerSchema } from "@/schema/banner";
import { deckSchema } from "@/schema/deck";

const configured = Boolean(process.env.GLOBAL_CONFIG || process.env.EDGE_CONFIG);

export async function loadCards() {
  return configured ? deckSchema.parse(await get("cards")) : null;
}

async function loadBanner() {
  "use cache";
  cacheLife({ revalidate: 15, expire: 30 });
  if (!configured) return null;
  return bannerSchema.safeParse(await get("banner")).data ?? null;
}

export async function getBanner() {
  const dismissed = (await cookies()).get(bannerCookie)?.value;
  try {
    const banner = await loadBanner();
    return banner && banner.id !== dismissed ? banner : null;
  } catch {
    return null;
  }
}
