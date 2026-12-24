const origin = (process.env.SITE_URL ?? "https://taboo.aadisanghvi.com").replace(/\/+$/, "");

export const bannerCookie = "taboo-dismissed-update";

export const site = {
  origin,
  name: "Taboo",
  title: "Play Taboo Online | Free Party Word Game",
  socialTitle: "Play Taboo Online",
  description:
    "Play Taboo online for free. Form teams. Help your team guess the word before time runs out. Do not use the five forbidden words.",
  shortDescription:
    "Play Taboo for free in your browser. The game keeps time and records each team’s score.",
  themeColorLight: "#fafafa",
  themeColorDark: "#0a0a0a",
  locale: "en_US",
  language: "en",
  category: "game",
  lastModified: "2026-06-22",
  keywords: [
    "taboo",
    "taboo game",
    "play taboo",
    "taboo online",
    "play taboo online",
    "free taboo game",
    "online taboo",
    "word game",
    "party game",
    "guessing game",
    "team game",
    "family game",
    "forbidden words",
    "word card game",
    "browser game",
    "taboo cards",
  ],
  socialImage: {
    path: "/og-image.png",
    alt: "Taboo online party word game",
    width: 1200,
    height: 630,
    type: "image/png",
  },
  robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
} as const;

export const absoluteUrl = (path = "/") => new URL(path, origin).href;
