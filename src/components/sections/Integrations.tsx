"use client";

import { useState } from "react";
import type { SiteContent } from "@/content";
import { Mark } from "../brand/Mark";
import { Icon } from "../ui/Icon";
import { RevealHeading } from "../ui/Reveal";
import { useRoving } from "../ui/Tabs";

export function Integrations({ c, planned }: { c: SiteContent["integrations"]; planned: string }) {
  const [sel, setSel] = useState(0);
  const n = c.items.length;
  const rove = useRoving(n, sel, setSel);
  const item = c.items[sel];
  return (
    <section className="integrations" aria-labelledby="integrations-title">
      <div className="wrap">
        <div className="integrations__head">
          <RevealHeading id="integrations-title" className="h2" lines={c.title} />
          <p className="lead">{c.text}</p>
        </div>
        <div className="flow">
          <div className="flow__list" role="tablist" aria-label={c.listLabel} aria-orientation="vertical" onKeyDown={rove.onKeyDown}>
            {c.items.map((x, i) => (
              <button key={x.name} ref={rove.ref(i)} id={`int-${i}`} type="button" role="tab" aria-selected={sel === i} aria-controls="int-panel" tabIndex={rove.tabIndex(i)} onClick={() => setSel(i)}>
                <Icon name={x.kind} size={22} />
                <span className="flow__name">{x.name}</span>
                <span className="tag">{planned}</span>
              </button>
            ))}
          </div>
          <svg className="flow__lines" viewBox={`0 0 100 ${n * 10}`} preserveAspectRatio="none" aria-hidden="true">
            {c.items.map((x, i) => {
              const y = i * 10 + 5;
              const m = (n * 10) / 2;
              const d = `M0 ${y} C 50 ${y}, 50 ${m}, 100 ${m}`;
              return <path key={x.name} d={d} vectorEffect="non-scaling-stroke" />;
            })}
            <path key={sel} className="flow__live" pathLength={1} vectorEffect="non-scaling-stroke" d={`M0 ${sel * 10 + 5} C 50 ${sel * 10 + 5}, 50 ${(n * 10) / 2}, 100 ${(n * 10) / 2}`} />
          </svg>
          <div className="flow__hub">
            <Mark size={52} />
          </div>
          <div id="int-panel" role="tabpanel" aria-labelledby={`int-${sel}`} tabIndex={0} className="flow__io">
            <div key={sel} className="flow__io-in">
              <h3>{item.name}</h3>
              <dl>
                <div>
                  <dt>{c.inLabel}</dt>
                  <dd>{item.inflow}</dd>
                </div>
                <div>
                  <dt>{c.outLabel}</dt>
                  <dd>{item.outflow}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
        <p className="note">{c.note}</p>
      </div>
    </section>
  );
}
