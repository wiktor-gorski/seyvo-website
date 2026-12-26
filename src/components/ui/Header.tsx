"use client";

import { useEffect, useRef, useState } from "react";
import type { SiteContent } from "@/content";
import type { Locale } from "@/i18n/routing";
import { usePathname } from "@/i18n/navigation";
import { Logo } from "../brand/Mark";
import { DemoButton } from "./DemoCta";
import { Icon } from "./Icon";
import { LocaleSwitch } from "./LocaleSwitch";
import { navItems } from "./nav-items";

export function Header({ nav, common, locale }: { nav: SiteContent["nav"]; common: SiteContent["common"]; locale: Locale }) {
  const items = navItems(nav);
  const home = `/${locale}`;
  const onHome = usePathname() === "/";
  const prefix = onHome ? "" : home;
  const header = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const onScroll = () => {
      header.current!.dataset.scrolled = String(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!onHome) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const h = `#${e.target.id}`;
          if (e.isIntersecting) setActive(h);
          else setActive((a) => (a === h ? null : a));
        }
      },
      { rootMargin: "-45% 0px -54% 0px" },
    );
    for (const i of ["product", "features", "use-cases", "security", "faq"]) {
      const el = document.getElementById(i);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, [onHome]);

  const closeMenu = () => menu.current?.close();

  return (
    <header ref={header} className="header">
      <div className="header__in">
        <a href={onHome ? "#top" : home} className="header__logo" aria-label={common.home}>
          <Logo />
        </a>
        <nav className="header__nav" aria-label={common.mainNav}>
          {items.map((i) => (
            <a key={i.href} href={prefix + i.href} aria-current={active === i.href ? "location" : undefined}>
              {i.label}
            </a>
          ))}
        </nav>
        <div className="header__end">
          <LocaleSwitch locale={locale} label={common.language} className="header__locales" />
          <DemoButton size="sm" />
          <button type="button" className="icon-btn header__burger" aria-label={common.menuOpen} aria-haspopup="dialog" onClick={() => menu.current?.showModal()}>
            <span className="burger" aria-hidden="true" />
          </button>
        </div>
      </div>

      <dialog ref={menu} className="menu" aria-label={common.mainNav}>
        <div className="menu__top">
          <Logo />
          <button type="button" className="icon-btn" aria-label={common.menuClose} onClick={closeMenu}>
            <Icon name="close" />
          </button>
        </div>
        <nav className="menu__nav" aria-label={common.mainNav}>
          {items.map((i, n) => (
            <a key={i.href} href={prefix + i.href} onClick={closeMenu} style={{ "--d": n } as React.CSSProperties}>
              {i.label}
            </a>
          ))}
        </nav>
        <div className="menu__foot">
          <LocaleSwitch locale={locale} label={common.language} />
          <DemoButton onOpen={closeMenu} />
        </div>
      </dialog>
    </header>
  );
}
