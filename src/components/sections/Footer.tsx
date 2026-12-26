import type { SiteContent } from "@/content";
import { siteConfig } from "@/config/site";
import type { Locale } from "@/i18n/routing";
import { Logo } from "../brand/Mark";
import { navItems } from "../ui/nav-items";
import { LocaleSwitch } from "../ui/LocaleSwitch";

export function Footer({ c, locale }: { c: SiteContent; locale: Locale }) {
  const f = c.footer;
  return (
    <footer className="footer">
      <div className="wrap footer__grid">
        <div>
          <Logo />
          <p>{f.text}</p>
        </div>
        <nav aria-label={c.common.footerNav}>
          <h2>{f.sections}</h2>
          <ul>
            {navItems(c.nav).map((i) => (
              <li key={i.href}>
                <a href={`/${locale}${i.href}`}>{i.label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label={f.legal}>
          <h2>{f.legal}</h2>
          <ul>
            <li>
              <a href={`/${locale}/impressum`}>{f.imprint}</a>
            </li>
            <li>
              <a href={`/${locale}/datenschutz`}>{f.privacy}</a>
            </li>
            {siteConfig.contactEmail && (
              <li>
                <a href={`mailto:${siteConfig.contactEmail}`}>{f.contact}</a>
              </li>
            )}
          </ul>
        </nav>
      </div>
      <div className="wrap footer__base">
        <p>
          © {new Date().getFullYear()} SEYVO. {f.rights}
        </p>
        <LocaleSwitch locale={locale} label={`${c.common.language} (${c.common.footerNav})`} />
      </div>
      <p className="wrap footer__credit" lang="en">
        Website by{" "}
        <a href="https://peakvio.ch" target="_blank" rel="noopener">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/peakvio.webp" alt="" width={16} height={16} loading="lazy" />
          Peakvio
        </a>
      </p>
    </footer>
  );
}
