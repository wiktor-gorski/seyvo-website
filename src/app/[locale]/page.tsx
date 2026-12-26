import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { CoreCanvas } from "@/components/core/CoreCanvas";
import { Agents } from "@/components/sections/Agents";
import { Benefits } from "@/components/sections/Benefits";
import { Demo } from "@/components/sections/Demo";
import { Faq } from "@/components/sections/Faq";
import { Final } from "@/components/sections/Final";
import { Hero } from "@/components/sections/Hero";
import { Integrations } from "@/components/sections/Integrations";
import { Knowledge } from "@/components/sections/Knowledge";
import { Problem } from "@/components/sections/Problem";
import { Process } from "@/components/sections/Process";
import { Security } from "@/components/sections/Security";
import { Solution } from "@/components/sections/Solution";
import { UseCases } from "@/components/sections/UseCases";
import { siteConfig } from "@/config/site";
import { getContent } from "@/content";
import { AGENT_IDS, type AgentId } from "@/core/agents";
import { REGION, routing, type Locale } from "@/i18n/routing";
import { pageMetadata } from "@/lib/metadata";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const { meta } = getContent(locale);
  return pageMetadata(locale, "", meta.title, meta.description);
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const c = getContent(locale);
  const names = Object.fromEntries(AGENT_IDS.map((id) => [id, c.agents.items[id].name])) as Record<AgentId, string>;

  // Only confirmed facts: name, site, logo and what the company does.
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", "@id": `${siteConfig.url}/#organization`, name: siteConfig.name, url: siteConfig.url, logo: `${siteConfig.url}/brand/seyvo-mark.svg`, description: c.meta.siteDescription },
      { "@type": "WebSite", "@id": `${siteConfig.url}/#website`, name: siteConfig.name, url: `${siteConfig.url}/${locale}`, inLanguage: routing.locales.map((l) => REGION[l]), publisher: { "@id": `${siteConfig.url}/#organization` } },
    ],
  };

  return (
    <>
      <CoreCanvas />
      <main id="main">
        <Hero c={c.hero} coreAlt={c.common.coreAlt} />
        <Problem c={c.problem} />
        <Demo c={c.demo} badge={c.common.preview} names={names} />
        <Solution c={c.solution} />
        <Agents c={c.agents} />
        <UseCases c={c.useCases} />
        <Benefits c={c.benefits} />
        <Knowledge c={c.knowledge} />
        <Integrations c={c.integrations} planned={c.common.planned} />
        <Security c={c.security} badge={c.common.preview} />
        <Process c={c.process} />
        <Faq c={c.faq} />
        <Final c={c.final} demo={c.modal.closed} />
      </main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </>
  );
}
