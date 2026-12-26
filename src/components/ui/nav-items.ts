import type { SiteContent } from "@/content";

export function navItems(nav: SiteContent["nav"]) {
  return [
    { href: "#product", label: nav.product },
    { href: "#features", label: nav.features },
    { href: "#use-cases", label: nav.useCases },
    { href: "#security", label: nav.security },
    { href: "#faq", label: nav.faq },
  ];
}
