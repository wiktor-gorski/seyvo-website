import type { Locale } from "@/i18n/routing";
import { Icon } from "../ui/Icon";

interface Props {
  locale: Locale;
  back: string;
  draft: string;
  page: { title: string; intro: string; sections?: { title: string; text: string }[]; missingTitle: string; missing: string[] };
}

export function LegalPage({ locale, back, draft, page }: Props) {
  return (
    <main id="main" className="legal wrap">
      <a href={`/${locale}`} className="link-btn">
        <Icon name="back" size={18} /> {back}
      </a>
      <h1 className="h2">{page.title}</h1>
      <p className="notice">{draft}</p>
      <p className="lead">{page.intro}</p>
      {page.sections?.map((s) => (
        <section key={s.title}>
          <h2>{s.title}</h2>
          <p>{s.text}</p>
        </section>
      ))}
      <section>
        <h2>{page.missingTitle}</h2>
        <ul>
          {page.missing.map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ul>
      </section>
    </main>
  );
}
