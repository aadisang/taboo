import { createHash } from "node:crypto";
import { getRemoteDeck } from "@/lib/api/global-config";

export async function GET(request: Request) {
  const ifNoneMatch = request.headers.get("If-None-Match");
  const cards = await getRemoteDeck().catch(() => null);
  const body = JSON.stringify(cards ?? (await import("@/data/cards")).cards);
  const etag = `W/"${createHash("sha256").update(body).digest("hex")}"`;
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": cards ? "public, max-age=60, s-maxage=60" : "no-store",
    "X-Deck-Source": cards ? "remote" : "fallback",
    ETag: etag,
  };
  if (ifNoneMatch === etag) {
    return new Response(null, { status: 304, headers });
  }
  return new Response(body, { headers });
}
