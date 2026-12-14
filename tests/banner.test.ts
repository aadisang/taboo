import { getCookie } from "@tanstack/react-start/server";
import { get } from "@vercel/global-config";
import { expect, it, vi } from "vite-plus/test";
import { getRouter } from "@/router";

// Tests run without Start's compiler, so call the server handler directly.
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => ({ handler: (fn: () => Promise<unknown>) => fn }),
}));
vi.mock("@tanstack/react-start/server", () => ({ getCookie: vi.fn(), setResponseHeader: vi.fn() }));
vi.mock("@vercel/global-config", () => ({ get: vi.fn() }));

async function loadPage() {
  const router = getRouter();
  await router.load();
  const home = router.state.matches.find((match) => match.routeId === "/");
  if (!home?.loaderData) throw new Error("Home route failed to load");
  return home.loaderData;
}

it("keeps corrections dismissed but shows a new banner", async () => {
  vi.mocked(getCookie).mockReturnValueOnce("a").mockReturnValueOnce("a");
  const banner = { id: "b", message: "New announcement" };
  vi.mocked(get)
    .mockResolvedValueOnce({ id: "a", message: "Correction" })
    .mockResolvedValueOnce(banner);

  await expect((await loadPage()).banner).resolves.toBeNull();
  await expect((await loadPage()).banner).resolves.toEqual(banner);
});

it.each([null, { id: "bad;id", message: "Invalid" }, { id: "b", message: " " }])(
  "skips a disabled or malformed banner: %j",
  async (value) => {
    vi.mocked(get).mockResolvedValueOnce(value);
    await expect((await loadPage()).banner).resolves.toBeNull();
  },
);

it("returns the page data immediately and absorbs a failed read", async () => {
  const read = Promise.withResolvers<never>();
  vi.mocked(get).mockReturnValueOnce(read.promise);
  const page = await loadPage();
  expect(page.banner).toBeInstanceOf(Promise);
  read.reject(new Error("Unavailable"));
  expect(await page.banner).toBeNull();
});
