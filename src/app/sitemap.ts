import type { MetadataRoute } from "next";
import { absoluteUrl, siteMetadata } from "@/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: absoluteUrl(),
      lastModified: siteMetadata.lastModified,
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
