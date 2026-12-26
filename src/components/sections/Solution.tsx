"use client";

import { useRef } from "react";
import type { SiteContent } from "@/content";
import { MOTION_OK, PINNED, useScrollScene } from "@/lib/motion";
import { CoreStage } from "../core/CoreStage";
import { RevealHeading } from "../ui/Reveal";

export function Solution({ c }: { c: SiteContent["solution"] }) {
  const ref = useRef<HTMLElement>(null);

  useScrollScene(ref, ({ ScrollTrigger, el, mm }) => {
    mm.add(`${MOTION_OK} and ${PINNED}`, () => {
      const steps = [...el.querySelectorAll<HTMLElement>(".sol-step")];
      const set = (p: number) => {
        const at = Math.min(2, Math.floor(p * 3.15));
        el.style.setProperty("--p", p.toFixed(4));
        steps.forEach((s, i) => {
          const v = i === at ? "now" : i < at ? "done" : "next";
          if (s.dataset.state !== v) s.dataset.state = v;
        });
      };
      set(0);
      const st = ScrollTrigger.create({ trigger: el, start: "top top", end: "bottom bottom", onUpdate: (s) => set(s.progress) });
      set(st.progress);
      return () => {
        steps.forEach((s) => delete s.dataset.state);
        el.style.removeProperty("--p");
      };
    });
  });

  return (
    <section ref={ref} id="product" className="solution" data-core-scope aria-labelledby="solution-title">
      <div className="solution__pin">
        <CoreStage name="solution" />
        <div className="wrap solution__in">
          <div className="solution__head">
            <RevealHeading id="solution-title" className="h2 h2--xl" lines={c.title} />
            <p className="lead">{c.text}</p>
          </div>
          <div className="solution__foot">
            <div className="solution__bar" aria-hidden="true" />
            <ol className="solution__steps">
              {c.steps.map((s) => (
                <li key={s.title} className="sol-step">
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </li>
              ))}
            </ol>
            <p className="note">{c.note}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
