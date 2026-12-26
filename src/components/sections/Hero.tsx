import type { SiteContent } from "@/content";
import { CoreStage } from "../core/CoreStage";
import { DemoButton } from "../ui/DemoCta";
import { Icon } from "../ui/Icon";

export function Hero({ c, coreAlt }: { c: SiteContent["hero"]; coreAlt: string }) {
  return (
    <section className="hero" aria-labelledby="hero-title" data-core-scope>
      <CoreStage name="hero" priority alt={coreAlt} />
      <div className="wrap hero__in">
        <p className="hero__eyebrow">{c.eyebrow}</p>
        <h1 id="hero-title" className="hero__title">
          {c.title.map((l, i) => (
            <span key={l} style={{ "--d": i } as React.CSSProperties}>
              {l}{" "}
            </span>
          ))}
        </h1>
        <p className="hero__sub">{c.sub}</p>
        <div className="hero__cta">
          <DemoButton size="lg" />
          <a href="#demo" className="btn btn--ghost btn--lg">
            <Icon name="play" size={18} />
            <span>{c.secondary}</span>
          </a>
        </div>
        <p className="hero__status">{c.status}</p>
      </div>
    </section>
  );
}
