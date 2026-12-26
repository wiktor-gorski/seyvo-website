"use client";

import { useState } from "react";
import type { SiteContent } from "@/content";
import { RevealHeading } from "../ui/Reveal";

export function Faq({ c }: { c: SiteContent["faq"] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="faq" aria-labelledby="faq-title">
      <div className="wrap faq__grid">
        <div className="faq__head">
          <RevealHeading id="faq-title" className="h2" lines={[c.title]} />
          <p className="lead">{c.text}</p>
        </div>
        <div className="acc">
          {c.items.map((x, i) => {
            const on = open === i;
            return (
              <div key={x.q} className="acc__item" data-open={on}>
                <h3>
                  <button type="button" id={`faq-q-${i}`} aria-expanded={on} aria-controls={`faq-a-${i}`} onClick={() => setOpen(on ? null : i)}>
                    {x.q}
                    <span className="acc__icon" aria-hidden="true" />
                  </button>
                </h3>
                <div id={`faq-a-${i}`} role="region" aria-labelledby={`faq-q-${i}`} className="acc__body">
                  <div>
                    <p>{x.a}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
