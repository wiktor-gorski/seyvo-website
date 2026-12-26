import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

/** Closed by default; SITE_INDEXABLE=true opens the site to search engines at launch. */
export default function robots(): MetadataRoute.Robots {
  if (!siteConfig.indexable) return { rules: { userAgent: "*", disallow: "/" } };
  return { rules: { userAgent: "*", allow: "/", disallow: "/api/" }, sitemap: `${siteConfig.url}/sitemap.xml` };
}
