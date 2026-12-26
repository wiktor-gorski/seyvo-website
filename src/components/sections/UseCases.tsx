"use client";

import { useState } from "react";
import type { SiteContent } from "@/content";
import { CtaBand } from "../ui/CtaBand";
import { Icon } from "../ui/Icon";
import { RevealHeading } from "../ui/Reveal";
import { useRoving } from "../ui/Tabs";

export function UseCases({ c }: { c: SiteContent["useCases"] }) {
  const [sel, setSel] = useState(0);
  const rove = useRoving(c.items.length, sel, setSel);
  const u = c.items[sel];
  return (
    <section id="use-cases" className="cases" aria-labelledby="cases-title">
      <div className="wrap">
        <div className="cases__head">
          <RevealHeading id="cases-title" className="h2" lines={[c.title]} />
          <p className="lead">{c.text}</p>
        </div>
        <div className="cases__tabs" role="tablist" aria-label={c.tabsLabel} onKeyDown={rove.onKeyDown}>
          {c.items.map((x, i) => (
            <button key={x.id} ref={rove.ref(i)} id={`case-${x.id}`} type="button" role="tab" aria-selected={sel === i} aria-controls="case-panel" tabIndex={rove.tabIndex(i)} onClick={() => setSel(i)}>
              {x.name}
            </button>
          ))}
        </div>
        <div id="case-panel" role="tabpanel" aria-labelledby={`case-${u.id}`} tabIndex={0}>
          <div key={u.id} className="case">
            <h3>{u.headline}</h3>
            <dl className="case__path">
              <div>
                <dt>{c.labels.situation}</dt>
                <dd>{u.situation}</dd>
              </div>
              <div className="case__task">
                <dt>{c.labels.task}</dt>
                <dd>{u.task}</dd>
              </div>
              <div className="case__human">
                <dt>
                  <Icon name="person" size={18} /> {c.labels.decision}
                </dt>
                <dd>{u.decision}</dd>
              </div>
              <div>
                <dt>{c.labels.benefit}</dt>
                <dd>{u.benefit}</dd>
              </div>
            </dl>
          </div>
        </div>
        <p className="note">{c.note}</p>
        <CtaBand c={c.outro} />
      </div>
    </section>
  );
}
