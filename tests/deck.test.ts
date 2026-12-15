import { get } from "@vercel/global-config";
import { expect, it, vi } from "vite-plus/test";
import { GET } from "@/app/cards.json/route";
import { cards } from "@/data/cards";

vi.mock("@vercel/global-config", () => ({ get: vi.fn() }));

const url = "https://taboo.aadisanghvi.com/cards.json";

it("revalidates a cached deck by content and serves a new release when it changes", async () => {
  vi.mocked(get)
    .mockResolvedValueOnce(cards.slice(0, 2))
    .mockResolvedValueOnce(cards.slice(0, 2))
    .mockResolvedValueOnce(cards.slice(0, 3));

  const first = await GET(new Request(url));
  expect(first.headers.get("X-Deck-Source")).toBe("remote");
  expect(first.headers.get("Cache-Control")).toContain("s-maxage=60");
  const etag = first.headers.get("ETag");
  if (!etag) throw new Error("Missing deck version");
  const request = new Request(url, { headers: { "If-None-Match": etag } });
  const unchanged = await GET(request);
  expect(unchanged.status).toBe(304);
  expect(unchanged.body).toBeNull();
  const updated = await GET(request);
  expect(updated.headers.get("ETag")).not.toBe(etag);
  expect(await updated.json()).toEqual(cards.slice(0, 3));
});

it("serves the approved fallback without caching a broken release", async () => {
  vi.mocked(get).mockResolvedValueOnce([["INVALID", []]]);
  const response = await GET(new Request(url));
  expect(response.headers.get("X-Deck-Source")).toBe("fallback");
  expect(response.headers.get("Cache-Control")).toBe("no-store");
  expect(await response.json()).toEqual(cards);
});
