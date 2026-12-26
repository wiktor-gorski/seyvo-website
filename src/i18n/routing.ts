import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["de", "en", "fr", "it"],
  defaultLocale: "de",
  localePrefix: "always",
});

export type Locale = (typeof routing.locales)[number];

/** Swiss regional variants for hreflang, Open Graph and formatting. */
export const REGION: Record<Locale, string> = { de: "de-CH", en: "en-CH", fr: "fr-CH", it: "it-CH" };

export const LOCALE_NAMES: Record<Locale, string> = { de: "Deutsch", en: "English", fr: "Français", it: "Italiano" };
