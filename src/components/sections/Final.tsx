import { getDemoConfig } from "@/config/site";
import type { SiteContent } from "@/content";
import { CoreStage } from "../core/CoreStage";
import { DemoButton } from "../ui/DemoCta";
import { Icon } from "../ui/Icon";
import { RevealHeading } from "../ui/Reveal";

export function Final({ c, demo }: { c: SiteContent["final"]; demo: SiteContent["modal"]["closed"] }) {
  return (
    <section className="final" data-core-scope aria-labelledby="final-title">
      <CoreStage name="final" />
      <div className="wrap final__in">
        <RevealHeading id="final-title" className="h2 h2--xl" lines={[c.title]} />
        <p className="lead">{c.text}</p>
        <div className="final__expect">
          <h3>{demo.expectTitle}</h3>
          <ul className="checks">
            {demo.expect.map((x) => (
              <li key={x}>
                <Icon name="check" size={18} /> {x}
              </li>
            ))}
          </ul>
        </div>
        <DemoButton size="lg" />
        {getDemoConfig().mode === "booking" && <p className="note">{c.booking}</p>}
        <p className="final__founders">
          <strong>{c.founders.title}</strong>
          <span>{c.founders.text}</span>
        </p>
      </div>
    </section>
  );
}
