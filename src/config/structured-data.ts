import { absoluteUrl, site } from "@/config/site";

const imageUrl = absoluteUrl(site.socialImage.path);

const siteId = `${site.origin}/#website`;
const pageId = `${site.origin}/#webpage`;
const appId = `${site.origin}/#webapp`;
const imageId = `${imageUrl}#primaryimage`;

export const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": siteId,
      name: site.name,
      alternateName: "Taboo Online",
      url: site.origin,
      description: site.description,
      inLanguage: site.language,
    },
    {
      "@type": "WebPage",
      "@id": pageId,
      url: site.origin,
      name: site.title,
      description: site.description,
      dateModified: site.lastModified,
      isPartOf: {
        "@id": siteId,
      },
      primaryImageOfPage: {
        "@id": imageId,
      },
      mainEntity: {
        "@id": appId,
      },
      inLanguage: site.language,
    },
    {
      "@type": "ImageObject",
      "@id": imageId,
      url: imageUrl,
      contentUrl: imageUrl,
      width: site.socialImage.width,
      height: site.socialImage.height,
      caption: site.socialImage.alt,
      inLanguage: site.language,
    },
    {
      "@type": ["WebApplication", "Game"],
      "@id": appId,
      name: site.name,
      alternateName: ["Taboo Online", "Free Taboo Game"],
      description: site.description,
      url: site.origin,
      image: {
        "@id": imageId,
      },
      applicationCategory: "GameApplication",
      applicationSubCategory: "Party Game",
      genre: ["Party", "Word", "Family"],
      gamePlatform: "Web Browser",
      operatingSystem: "Any",
      browserRequirements: "Requires JavaScript. Works on modern browsers.",
      isAccessibleForFree: true,
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
        availability: "https://schema.org/InStock",
      },
      audience: {
        "@type": "PeopleAudience",
        suggestedMinAge: 8,
      },
      numberOfPlayers: {
        "@type": "QuantitativeValue",
        minValue: 2,
      },
      playMode: "MultiPlayer",
      inLanguage: site.language,
    },
  ],
} as const;
