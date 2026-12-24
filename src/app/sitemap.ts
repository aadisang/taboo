import type { MetadataRoute } from "next";
import { absoluteUrl, site } from "@/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: absoluteUrl(),
      lastModified: site.lastModified,
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
