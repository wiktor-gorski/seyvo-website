"use client";

import { useEffect, useRef, useState } from "react";
import type { SiteContent } from "@/content";
import { InView, RevealHeading, sentences } from "../ui/Reveal";

type Kind = keyof SiteContent["benefits"]["blocks"];

/** [kind, [left, width] fragmented, [left, width] supported, background lane?] in percent of a working day. */
const DAY: { k: Kind; a: [number, number]; b: [number, number]; low?: boolean }[] = [
  { k: "focus", a: [0, 6], b: [5, 15] },
  { k: "search", a: [6, 5], b: [4, 10], low: true },
  { k: "admin", a: [11, 8], b: [15, 14], low: true },
  { k: "focus", a: [19, 5], b: [20, 15] },
  { k: "customer", a: [24, 12], b: [35, 16] },
  { k: "admin", a: [36, 8], b: [36, 12], low: true },
  { k: "search", a: [44, 5], b: [51, 9], low: true },
  { k: "focus", a: [49, 7], b: [56, 14] },
  { k: "admin", a: [56, 9], b: [62, 13], low: true },
  { k: "customer", a: [65, 12], b: [83, 17] },
  { k: "search", a: [77, 5], b: [77, 8], low: true },
  { k: "focus", a: [82, 5], b: [70, 13] },
  { k: "admin", a: [87, 8], b: [86, 12], low: true },
  { k: "search", a: [95, 5], b: [99, 0], low: true },
  { k: "approve", a: [0, 0], b: [0, 5] },
  { k: "approve", a: [54, 0], b: [51, 5] },
];

export function Benefits({ c }: { c: SiteContent["benefits"] }) {
  const [on, setOn] = useState(false);
  const day = useRef<HTMLDivElement>(null);
  const touched = useRef(false);

  // Shows the comparison once by itself; after that the visitor is in charge.
  useEffect(() => {
    let timer = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        timer = window.setTimeout(() => !touched.current && setOn(true), 1100);
      },
      { threshold: 0.8 },
    );
    io.observe(day.current!);
    return () => {
      io.disconnect();
      clearTimeout(timer);
    };
  }, []);

  const choose = (v: boolean) => {
    touched.current = true;
    setOn(v);
  };

  return (
    <section className="benefits" aria-labelledby="benefits-title">
      <div className="wrap">
        <div className="benefits__head">
          <RevealHeading id="benefits-title" className="h2 h2--xl" lines={sentences(c.title)} />
          <p className="lead">{c.text}</p>
        </div>

        <div ref={day} className="day" data-on={on}>
          <div className="seg" role="group" aria-label={c.switchLabel}>
            <button type="button" aria-pressed={!on} onClick={() => choose(false)}>
              {c.without}
            </button>
            <button type="button" aria-pressed={on} onClick={() => choose(true)}>
              {c.with}
            </button>
          </div>
          <p className="day__text" aria-live="polite">
            {on ? c.dayWith : c.dayWithout}
          </p>
          <div className="day__track" aria-hidden="true">
            {DAY.map((d, i) => {
              const [l, w] = on ? d.b : d.a;
              return <span key={i} className={`block block--${d.k}`} data-low={on && d.low} style={{ left: `${l}%`, width: `${w}%`, "--d": i } as React.CSSProperties} />;
            })}
          </div>
          <div className="day__hours" aria-hidden="true">
            <span>08:00</span>
            <span>12:00</span>
            <span>17:00</span>
          </div>
          <ul className="day__legend">
            {(Object.keys(c.blocks) as Kind[]).map((k) => (
              <li key={k} data-dim={k === "approve" && !on}>
                <i className={`block--${k}`} /> {c.blocks[k]}
              </li>
            ))}
          </ul>
          <p className="note">{c.legend}</p>
        </div>

        <InView as="ul" className="gains">
          {c.items.map((x, i) => (
            <li key={x.title} style={{ "--d": i } as React.CSSProperties}>
              <strong>{x.title}</strong>
              <span>{x.text}</span>
            </li>
          ))}
        </InView>
        <p className="note benefits__goal">{c.goal}</p>
      </div>
    </section>
  );
}
