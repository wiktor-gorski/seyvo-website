import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

/**
 * next-intl handles routing, locale negotiation and links. The copy itself
 * lives in src/content as typed objects, so messages stay empty on purpose.
 */
export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  return { locale: hasLocale(routing.locales, requested) ? requested : routing.defaultLocale, messages: {}, timeZone: "Europe/Zurich" };
});
