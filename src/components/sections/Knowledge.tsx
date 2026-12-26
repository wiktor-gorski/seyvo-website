"use client";

import { useState } from "react";
import type { SiteContent } from "@/content";
import { RevealHeading } from "../ui/Reveal";
import { useRoving } from "../ui/Tabs";

/** Six layers of company knowledge as an isometric stack; a question pulls out only what it needs. */
export function Knowledge({ c }: { c: SiteContent["knowledge"] }) {
  const [q, setQ] = useState(0);
  const rove = useRoving(c.questions.length, q, setQ);
  const current = c.questions[q];
  const used = (id: string) => current.uses.some((u) => u.layer === id);
  return (
    <section className="knowledge" aria-labelledby="knowledge-title">
      <div className="wrap knowledge__grid">
        <div className="knowledge__copy">
          <RevealHeading id="knowledge-title" className="h2" lines={c.title} />
          <p className="lead">{c.text}</p>
        </div>

        <div className="stack">
          <div className="stack__plates" aria-hidden="true">
            {c.layers.map((l, i) => (
              <div key={l.id} className="plate" data-on={used(l.id)} style={{ "--i": c.layers.length - 1 - i } as React.CSSProperties}>
                <i /><i /><i />
              </div>
            ))}
          </div>
          <ul className="stack__labels">
            {c.layers.map((l) => (
              <li key={l.id} data-on={used(l.id)}>
                <strong>{l.name}</strong>
                <span>{l.detail}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="ask">
          <p className="ask__label" id="ask-label">{c.askLabel}</p>
          <div className="ask__qs" role="tablist" aria-labelledby="ask-label" aria-orientation="vertical" onKeyDown={rove.onKeyDown}>
            {c.questions.map((x, i) => (
              <button key={x.q} ref={rove.ref(i)} id={`ask-${i}`} role="tab" type="button" aria-selected={q === i} aria-controls="ask-panel" tabIndex={rove.tabIndex(i)} onClick={() => setQ(i)}>
                {x.q}
              </button>
            ))}
          </div>
          <div id="ask-panel" role="tabpanel" aria-labelledby={`ask-${q}`} tabIndex={0} className="answer">
            <div key={q} className="answer__in">
              <p className="answer__text">{current.a}</p>
              <p className="answer__src">{c.sourcesLabel}</p>
              <ul>
                {current.uses.map((u, i) => (
                  <li key={u.layer} style={{ "--d": i } as React.CSSProperties}>
                    <strong>{c.layers.find((l) => l.id === u.layer)?.name}</strong>
                    <span>{u.excerpt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <p className="note">{c.note}</p>
        </div>
      </div>
    </section>
  );
}
