import type { SiteContent } from "@/content";

export function navItems(nav: SiteContent["nav"]) {
  return [
    { href: "#demo", label: nav.demo },
    { href: "#features", label: nav.features },
    { href: "#use-cases", label: nav.useCases },
    { href: "#security", label: nav.security },
    { href: "#setup", label: nav.setup },
    { href: "#faq", label: nav.faq },
  ];
}
