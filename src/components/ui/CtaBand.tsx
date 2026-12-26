import type { Outro } from "@/content/types";
import { DemoButton } from "./DemoCta";

/** Closes a section with the one question that leads to the demo. */
export function CtaBand({ c }: { c: Outro }) {
  return (
    <div className="cta-band">
      <div>
        <p className="cta-band__q">{c.title}</p>
        <p className="cta-band__t">{c.text}</p>
      </div>
      <DemoButton size="lg" />
    </div>
  );
}
