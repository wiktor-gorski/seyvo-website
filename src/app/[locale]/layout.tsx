import type { Metadata, Viewport } from "next";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Footer } from "@/components/sections/Footer";
import { DemoProvider } from "@/components/ui/DemoCta";
import { Header } from "@/components/ui/Header";
import { getDemoConfig, siteConfig } from "@/config/site";
import { getContent } from "@/content";
import { REGION, routing } from "@/i18n/routing";
import { body, display } from "../fonts";
import "../globals.css";

export const generateStaticParams = () => routing.locales.map((locale) => ({ locale }));
export const dynamicParams = false;

export const viewport: Viewport = { themeColor: "#050608", colorScheme: "dark", width: "device-width", initialScale: 1 };

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  applicationName: siteConfig.name,
  robots: siteConfig.indexable ? undefined : { index: false, follow: false },
};

export default async function LocaleLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const c = getContent(locale);
  return (
    <html lang={REGION[locale]} className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <body id="top">
        {/* Enables entrance styles only when scripts can also resolve them. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        <a href="#main" className="skip">
          {c.common.skip}
        </a>
        <NextIntlClientProvider locale={locale} messages={null}>
          <DemoProvider config={getDemoConfig()} content={c.modal} common={{ demoCta: c.common.demoCta, close: c.common.close, demoLink: c.hero.secondary }} locale={locale}>
            <Header nav={c.nav} common={c.common} locale={locale} />
            {children}
            <Footer c={c} locale={locale} />
          </DemoProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
