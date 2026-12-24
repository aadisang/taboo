import { createClient } from "@vercel/global-config";
import { getCookie } from "cookies-next/server";
import { cacheLife } from "next/cache";
import { cookies } from "next/headers";
import { bannerCookie } from "@/config/game";
import { env } from "@/env/server";
import { bannerSchema } from "@/schema/banner";
import { deckSchema } from "@/schema/deck";

const connection = env.GLOBAL_CONFIG ?? env.EDGE_CONFIG;
const client = connection ? createClient(connection) : null;

async function readConfig<T>(key: string, schema: { parse(value: unknown): T }) {
  if (!client) return null;
  return schema.parse(await client.get(key));
}

export function loadCards() {
  return readConfig("cards", deckSchema);
}

async function loadBanner() {
  "use cache";
  cacheLife({ revalidate: 15, expire: 30 });
  try {
    return await readConfig("banner", bannerSchema.nullish());
  } catch {
    console.warn("Cannot read the announcement from Global Config.");
    return null;
  }
}

export async function getBanner() {
  const [banner, dismissed] = await Promise.all([
    loadBanner(),
    getCookie(bannerCookie, { cookies }),
  ]);
  return banner?.id === dismissed ? null : banner;
}
