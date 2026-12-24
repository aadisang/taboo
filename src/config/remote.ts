import { createClient } from "@vercel/global-config";
import { cacheLife } from "next/cache";
import { env } from "@/env/server";
import { bannerSchema } from "@/schema/banner";
import { deckSchema } from "@/schema/deck";

const connection = env.GLOBAL_CONFIG ?? env.EDGE_CONFIG;
const config = connection ? createClient(connection) : null;

export async function loadCards() {
  return config ? deckSchema.parse(await config.get("cards")) : null;
}

export async function loadBanner() {
  "use cache";
  cacheLife({ revalidate: 15, expire: 30 });
  try {
    return bannerSchema.nullish().parse(await config?.get("banner"));
  } catch {
    console.warn("Cannot read the announcement from Global Config.");
    return null;
  }
}
