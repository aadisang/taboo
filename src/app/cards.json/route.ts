import { createHash } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";
import { cacheLife } from "next/cache";
import { getRemoteDeck } from "@/lib/api/global-config";
import type { CardRow } from "@/types/cards";

const maxAge = 60;

function encodeDeck(cards: readonly CardRow[]) {
  const body = JSON.stringify(cards);
  const etag = `W/"${createHash("sha256").update(body).digest("hex")}"`;
  return { body, etag };
}

async function getPublishedDeck() {
  "use cache";
  cacheLife({ revalidate: 30, expire: maxAge });
  const cards = await getRemoteDeck();
  if (!cards) return null;
  return { ...encodeDeck(cards), expiresAt: Date.now() + maxAge * 1000 };
}

export async function GET(request: Request) {
  const ifNoneMatch = request.headers.get("If-None-Match");
  const published = await Promise.race([
    getPublishedDeck().catch(() => null),
    delay(1_500, null, { ref: false }),
  ]);
  const { body, etag } = published ?? encodeDeck((await import("@/data/cards")).cards);
  // Share one freshness window across Next.js, the CDN and the browser.
  const ttl = published ? Math.max(0, Math.ceil((published.expiresAt - Date.now()) / 1000)) : 0;
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": published ? `public, max-age=${ttl}, s-maxage=${ttl}` : "no-store",
    "X-Deck-Source": published ? "remote" : "fallback",
    ETag: etag,
  };
  if (ifNoneMatch === etag) {
    return new Response(null, { status: 304, headers });
  }
  return new Response(body, { headers });
}
