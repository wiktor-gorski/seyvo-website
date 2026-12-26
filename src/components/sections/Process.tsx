"use client";

import { useRef } from "react";
import type { SiteContent } from "@/content";
import { MOTION_OK, useScrollScene } from "@/lib/motion";
import { CoreStage } from "../core/CoreStage";
import { RevealHeading, sentences } from "../ui/Reveal";

/** The core is assembled bar by bar while the steps pass by. */
export function Process({ c }: { c: SiteContent["process"] }) {
  const ref = useRef<HTMLElement>(null);
  useScrollScene(ref, ({ ScrollTrigger, el, mm }) => {
    mm.add(MOTION_OK, () => {
      const list = el.querySelector<HTMLElement>(".steps")!;
      const items = [...list.children] as HTMLElement[];
      items.forEach((item) =>
        ScrollTrigger.create({ trigger: item, start: "top 62%", onToggle: (s) => (item.dataset.on = String(s.isActive || s.progress === 1)), end: "bottom top" }),
      );
      ScrollTrigger.create({ trigger: list, start: "top 62%", end: "bottom 62%", onUpdate: (s) => list.style.setProperty("--p", s.progress.toFixed(4)) });
      list.dataset.live = "true";
      return () => {
        delete list.dataset.live;
        items.forEach((i) => delete i.dataset.on);
        list.style.removeProperty("--p");
      };
    });
  });
  return (
    <section ref={ref} id="setup" className="process" data-core-scope aria-labelledby="process-title">
      <div className="wrap process__grid">
        <div className="process__side">
          <CoreStage name="build" />
        </div>
        <div className="process__main">
          <RevealHeading id="process-title" className="h2" lines={sentences(c.title)} />
          <p className="lead">{c.text}</p>
          <ol className="steps">
            {c.steps.map((s) => (
              <li key={s.title}>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
                <p className="steps__you">
                  <strong>{c.youLabel}:</strong> {s.you}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
