import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { getContent } from "@/content";
import { REGION, routing, type Locale } from "@/i18n/routing";

/** Canonical, hreflang and Open Graph for a page that exists in every language. */
export function pageMetadata(locale: Locale, path: string, title: string, description: string, index = true): Metadata {
  const url = (l: Locale) => `${siteConfig.url}/${l}${path}`;
  const c = getContent(locale);
  return {
    title,
    description,
    alternates: {
      canonical: url(locale),
      languages: { ...Object.fromEntries(routing.locales.map((l) => [REGION[l], url(l)])), "x-default": url(routing.defaultLocale) },
    },
    openGraph: {
      type: "website",
      siteName: siteConfig.name,
      title,
      description,
      url: url(locale),
      locale: REGION[locale].replace("-", "_"),
      images: [{ url: `/brand/og-${locale}.png`, width: 1200, height: 630, alt: c.meta.ogAlt }],
    },
    twitter: { card: "summary_large_image", title, description, images: [`/brand/og-${locale}.png`] },
    ...(index ? {} : { robots: { index: false, follow: true } }),
  };
}
