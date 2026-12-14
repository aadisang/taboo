import { createHash } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";
import { createFileRoute } from "@tanstack/react-router";
import { get } from "@vercel/global-config";
import { deckSchema } from "@/lib/schemas/deck";

async function getDeck() {
  const cards = await Promise.race([get("cards"), delay(1_500, null, { ref: false })]);
  return deckSchema.parse(cards);
}

export const Route = createFileRoute("/cards.json")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const cards = await getDeck().catch(() => null);
        const body = JSON.stringify(cards ?? (await import("@/data/cards")).cards);
        const etag = `W/"${createHash("sha256").update(body).digest("hex")}"`;
        const headers = {
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": cards ? "public, max-age=60, s-maxage=60" : "no-store",
          "X-Deck-Source": cards ? "remote" : "fallback",
          ETag: etag,
        };
        if (request.headers.get("If-None-Match") === etag) {
          return new Response(null, { status: 304, headers });
        }
        return new Response(body, { headers });
      },
    },
  },
});
