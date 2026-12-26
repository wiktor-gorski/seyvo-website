"use client";

import { LOCALE_NAMES, routing, type Locale } from "@/i18n/routing";
import { usePathname } from "@/i18n/navigation";

/** Plain links to the same page in every language; keeps the current section. */
export function LocaleSwitch({ locale, label, className }: { locale: Locale; label: string; className?: string }) {
  const pathname = usePathname();
  return (
    <nav className={`locales ${className ?? ""}`} aria-label={label}>
      {routing.locales.map((l) => (
        <a
          key={l}
          href={`/${l}${pathname === "/" ? "" : pathname}`}
          lang={l}
          hrefLang={l}
          aria-label={`${l.toUpperCase()}, ${LOCALE_NAMES[l]}`}
          aria-current={l === locale ? "true" : undefined}
          onClick={(e) => {
            // Remember the choice (same cookie next-intl reads) and stay at the same section.
            document.cookie = `NEXT_LOCALE=${l}; path=/; max-age=31536000; samesite=lax`;
            if (location.hash) e.currentTarget.hash = location.hash;
          }}
        >
          {l.toUpperCase()}
        </a>
      ))}
    </nav>
  );
}
