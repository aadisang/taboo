import { get } from "@vercel/global-config";
import { cookies } from "next/headers";
import { bannerCookie } from "@/config/site";
import { bannerSchema } from "@/lib/schemas/banner";

export async function getBanner() {
  const dismissed = (await cookies()).get(bannerCookie)?.value;
  try {
    const banner = bannerSchema.safeParse(await get("banner")).data;
    return banner && banner.id !== dismissed ? banner : null;
  } catch {
    return null;
  }
}
