import type { Metadata, MetadataRoute } from "next";

export const SITE_URL = "https://alterega.ru";
export const SITE_NAME = "Alterega Store";
export const HOME_TITLE =
  "Alterega Store - AEGACut для Premiere Pro и инструменты для монтажа";
export const HOME_DESCRIPTION =
  "AEGACut для Premiere Pro, AEGA Panel, AEGA Sync и другие инструменты Alterega для монтажеров и motion-дизайнеров.";
export const DEFAULT_LAST_MODIFIED = new Date("2026-04-01T00:00:00.000Z");
export const DEFAULT_OG_IMAGE = {
  url: `${SITE_URL}/alterega-store-og.png`,
  alt: "Alterega Store"
} as const;
export const PRIVATE_CRAWL_PATHS = [] as const;
export const NOINDEX_X_ROBOTS_TAG = "noindex, nofollow, noarchive";
export type SeoLocale = "ru" | "en" | "de";

const SEO_COPY: Record<
  SeoLocale,
  {
    title: string;
    description: string;
    canonical: string;
    openGraphLocale: string;
    url: string;
    inLanguage: string;
  }
> = {
  ru: {
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    canonical: "/",
    openGraphLocale: "ru_RU",
    url: SITE_URL,
    inLanguage: "ru-RU"
  },
  en: {
    title: "Alterega Store - AEGACut for Premiere Pro and editing tools",
    description:
      "AEGACut for Premiere Pro, AEGA Panel, AEGA Sync, presets, SFX, and other tools for video editors and motion designers.",
    canonical: "/en",
    openGraphLocale: "en_US",
    url: `${SITE_URL}/en`,
    inLanguage: "en-US"
  },
  de: {
    title: "Alterega Store - AEGACut für Premiere Pro und Tools für den Schnitt",
    description:
      "AEGACut für Premiere Pro, AEGA Panel, AEGA Sync, Presets, SFX und weitere Tools für Videoeditoren und Motion-Designer.",
    canonical: "/de",
    openGraphLocale: "de_DE",
    url: `${SITE_URL}/de`,
    inLanguage: "de-DE"
  }
};

export type StructuredDataEntry = {
  "@context": "https://schema.org";
  "@type": string;
  [key: string]: unknown;
};

export function getHomeMetadata(locale: SeoLocale = "ru"): Metadata {
  const copy = SEO_COPY[locale];

  return {
    metadataBase: new URL(SITE_URL),
    title: copy.title,
    description: copy.description,
    alternates: {
      canonical: copy.canonical,
      languages: {
        ru: "/",
        en: "/en",
        de: "/de"
      }
    },
    openGraph: {
      type: "website",
      locale: copy.openGraphLocale,
      url: copy.url,
      siteName: SITE_NAME,
      title: copy.title,
      description: copy.description,
      images: [DEFAULT_OG_IMAGE]
    },
    twitter: {
      card: "summary_large_image",
      title: copy.title,
      description: copy.description,
      images: [DEFAULT_OG_IMAGE.url]
    },
    robots: {
      index: true,
      follow: true
    }
  };
}

export function getNoIndexMetadata(title: string): Metadata {
  return {
    title,
    robots: {
      index: false,
      follow: false,
      nocache: true,
      googleBot: {
        index: false,
        follow: false,
        noimageindex: true,
        "max-snippet": 0,
        "max-image-preview": "none",
        "max-video-preview": 0
      }
    }
  };
}

export function applyNoIndexHeaders(response: Response): Response {
  const headers = new Headers(response.headers);
  headers.set("X-Robots-Tag", NOINDEX_X_ROBOTS_TAG);

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}

export function getRootStructuredData(locale: SeoLocale = "ru"): StructuredDataEntry[] {
  const copy = SEO_COPY[locale];

  return [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "Alterega",
      url: SITE_URL,
      logo: `${SITE_URL}/android-chrome-512x512.png`,
      sameAs: [
        "https://t.me/alteregaedit",
        "https://www.youtube.com/@alteregaedit",
        "https://www.instagram.com/alterega_store/",
        "https://www.tiktok.com/@alterega_store"
      ]
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: SITE_NAME,
      url: SITE_URL,
      inLanguage: copy.inLanguage,
      publisher: {
        "@type": "Organization",
        name: "Alterega"
      }
    }
  ];
}

export function getRobotsConfig(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [...PRIVATE_CRAWL_PATHS]
      }
    ],
    host: SITE_URL,
    sitemap: `${SITE_URL}/sitemap.xml`
  };
}

export function getSitemapEntries(
  lastModified: Date = DEFAULT_LAST_MODIFIED
): MetadataRoute.Sitemap {
  return [
    {
      url: SITE_URL,
      lastModified,
      changeFrequency: "weekly",
      priority: 1
    },
    {
      url: `${SITE_URL}/en`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9
    },
    {
      url: `${SITE_URL}/de`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9
    }
  ];
}
