import { setTimeout as delay } from "node:timers/promises";
import { get } from "@vercel/global-config";
import { cookies } from "next/headers";
import { bannerCookie } from "@/config/site";
import { bannerSchema } from "@/lib/schemas/banner";
import { deckSchema } from "@/lib/schemas/deck";

export async function getRemoteDeck() {
  const cards = await Promise.race([get("cards"), delay(1_500, null, { ref: false })]);
  return deckSchema.parse(cards);
}

export async function getBanner() {
  const dismissed = (await cookies()).get(bannerCookie)?.value;
  try {
    const banner = bannerSchema.safeParse(await get("banner")).data;
    return banner && banner.id !== dismissed ? banner : null;
  } catch {
    return null;
  }
}
