import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { LegalPage } from "@/components/sections/LegalPage";
import { getContent } from "@/content";
import type { Locale } from "@/i18n/routing";
import { pageMetadata } from "@/lib/metadata";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const p = getContent(locale).legal.privacy;
  // Kept out of search engines until the required details are complete.
  return pageMetadata(locale, "/datenschutz", `${p.title} – SEYVO`, p.intro, false);
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const { legal } = getContent(locale);
  return <LegalPage locale={locale} back={legal.back} draft={legal.draft} page={legal.privacy} />;
}
