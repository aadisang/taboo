import { get } from "@vercel/global-config";
import { expect, it, vi } from "vite-plus/test";
import { bannerCookie } from "@/config/site";
import { getBanner } from "@/lib/api/global-config";

vi.mock("next/headers", () => ({
  cookies: async () => new Map([[bannerCookie, { value: "a" }]]),
}));
vi.mock("@vercel/global-config", () => ({ get: vi.fn() }));

it("keeps corrections dismissed but shows a new banner", async () => {
  const banner = { id: "b", message: "New announcement" };
  vi.mocked(get)
    .mockResolvedValueOnce({ id: "a", message: "Correction" })
    .mockResolvedValueOnce(banner);

  await expect(getBanner()).resolves.toBeNull();
  await expect(getBanner()).resolves.toEqual(banner);
});

it("omits the banner if Global Config is unavailable", async () => {
  vi.mocked(get).mockRejectedValueOnce(new Error("Unavailable"));
  await expect(getBanner()).resolves.toBeNull();
});
