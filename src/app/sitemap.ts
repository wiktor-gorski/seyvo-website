import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { REGION, routing } from "@/i18n/routing";

export default function sitemap(): MetadataRoute.Sitemap {
  const url = (l: string) => `${siteConfig.url}/${l}`;
  const languages = Object.fromEntries(routing.locales.map((l) => [REGION[l], url(l)]));
  return routing.locales.map((l) => ({ url: url(l), changeFrequency: "monthly", priority: l === routing.defaultLocale ? 1 : 0.8, alternates: { languages } }));
}
