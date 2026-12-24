import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { gameStorageKey, MAX_TEAMS, MIN_TEAMS } from "@/config/game";
import { absoluteUrl, siteMetadata as site } from "@/config/site";
import { structuredData } from "@/config/structured-data";
import "../styles.css";

const satoshi = localFont({
  src: "./fonts/Satoshi-Variable.woff2",
  weight: "300 900",
  display: "optional",
  variable: "--font-satoshi",
});

const image = { ...site.socialImage, url: absoluteUrl(site.socialImage.path) };

export const metadata: Metadata = {
  metadataBase: new URL(site.origin),
  title: site.title,
  description: site.description,
  keywords: [...site.keywords],
  applicationName: site.name,
  authors: [{ name: site.name }],
  creator: site.name,
  publisher: site.name,
  alternates: { canonical: site.origin },
  robots: site.robots,
  appleWebApp: { capable: true, title: site.name, statusBarStyle: "black-translucent" },
  formatDetection: { telephone: false },
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: { url: "/apple-touch-icon.png", sizes: "180x180" },
  },
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: site.locale,
    title: site.socialTitle,
    description: site.description,
    url: site.origin,
    images: [{ ...image, secureUrl: image.url }],
  },
  twitter: {
    card: "summary_large_image",
    title: site.socialTitle,
    description: site.description,
    images: [{ url: image.url, alt: image.alt }],
  },
  other: { googlebot: site.robots, "twitter:url": site.origin },
};

export const viewport: Viewport = {
  colorScheme: "dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: site.themeColorLight },
    { media: "(prefers-color-scheme: dark)", color: site.themeColorDark },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang={site.language}
      className={`${satoshi.variable} dark bg-background`}
      suppressHydrationWarning
    >
      <head>
        {/* Keep the first-time rules and default scores out of a returning player's first paint. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try {
              const game = JSON.parse(localStorage.getItem("${gameStorageKey}"))?.state;
              const count = game?.teams?.length;
              if (Array.isArray(game?.teams) && count >= ${MIN_TEAMS} && count <= ${MAX_TEAMS}) {
                const root = document.documentElement;
                root.dataset.savedGame = count;
                if (game.roundNumber > 0) root.dataset.played = "";
              }
            } catch {}`,
          }}
        />
        <meta property="og:updated_time" content={site.lastModified} />
        <link rel="sitemap" href="/sitemap.xml" type="application/xml" />
        <link rel="preload" href="/cards.json" as="fetch" crossOrigin="anonymous" />
      </head>
      <body className="relative min-h-screen font-sans antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
          }}
        />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded focus:border focus:border-border focus:bg-background focus:px-4 focus:py-2 focus:text-foreground focus:text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background"
        >
          Skip to main content
        </a>
        <div className="relative isolate min-h-svh">{children}</div>
      </body>
    </html>
  );
}
