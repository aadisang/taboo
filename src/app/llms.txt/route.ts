import { absoluteUrl, site } from "@/config/site";

export function GET() {
  const body = [
    `# ${site.name}`,
    "",
    `> ${site.shortDescription}`,
    "",
    "One player gives clues. The team must guess the word before the round ends. The player cannot use the five forbidden words.",
    "",
    "## Links",
    "",
    `- [Play ${site.name}](${site.origin})`,
    `- [Sitemap](${absoluteUrl("/sitemap.xml")})`,
    `- [Crawler rules](${absoluteUrl("/robots.txt")})`,
    "",
  ].join("\n");

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}
