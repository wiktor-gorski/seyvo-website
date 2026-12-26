import type { SiteContent } from "@/content";
import { CoreStage } from "../core/CoreStage";
import { DemoButton } from "../ui/DemoCta";
import { RevealHeading } from "../ui/Reveal";

export function Final({ c }: { c: SiteContent["final"] }) {
  return (
    <section className="final" data-core-scope aria-labelledby="final-title">
      <CoreStage name="final" />
      <div className="wrap final__in">
        <RevealHeading id="final-title" className="h2 h2--xl" lines={[c.title]} />
        <p className="lead">{c.text}</p>
        <DemoButton size="lg" />
      </div>
    </section>
  );
}
