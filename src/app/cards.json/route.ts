import { createHash } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";
import { cacheLife } from "next/cache";
import { getRemoteDeck } from "@/lib/api/global-config";

const maxAge = 60;

async function getPublishedDeck() {
  "use cache";
  cacheLife({ revalidate: 30, expire: maxAge });
  const cards = await getRemoteDeck();
  if (!cards) return null;
  const body = JSON.stringify(cards);
  const etag = `W/"${createHash("sha256").update(body).digest("hex")}"`;
  return { body, etag, expiresAt: Date.now() + maxAge * 1000 };
}

export async function GET(request: Request) {
  const ifNoneMatch = request.headers.get("If-None-Match");
  const published = await Promise.race([
    getPublishedDeck().catch(() => null),
    delay(5_000, null, { ref: false }),
  ]);
  if (!published) {
    return new Response(null, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
  const { body, etag, expiresAt } = published;
  // Share one freshness window across Next.js, the CDN and the browser.
  const ttl = Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000));
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": `public, max-age=${ttl}, s-maxage=${ttl}`,
    "X-Deck-Source": "remote",
    ETag: etag,
  };
  if (ifNoneMatch === etag) {
    return new Response(null, { status: 304, headers });
  }
  return new Response(body, { headers });
}
