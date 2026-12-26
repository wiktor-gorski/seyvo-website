"use client";

import { useState } from "react";
import type { PermissionLevel, SiteContent } from "@/content";
import { Mark } from "../brand/Mark";
import { Icon } from "../ui/Icon";
import { RevealHeading } from "../ui/Reveal";

const LEVELS: PermissionLevel[] = ["auto", "approval", "blocked"];
const ICON = { auto: "check", approval: "person", blocked: "lock" } as const;

export function Security({ c, badge }: { c: SiteContent["security"]; badge: string }) {
  const initial = c.actions.map((a) => a.level);
  const [levels, setLevels] = useState<PermissionLevel[]>(initial);
  const changed = levels.some((l, i) => l !== initial[i]);
  return (
    <section id="security" className="security" aria-labelledby="security-title">
      <div className="wrap security__grid">
        <div className="security__copy">
          <RevealHeading id="security-title" className="h2" lines={[c.title]} />
          <p className="lead">{c.text}</p>
          <ul className="principles">
            {c.principles.map((p) => (
              <li key={p.title}>
                <strong>{p.title}</strong>
                <span>{p.text}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="perm">
          <div className="win__bar">
            <Mark size={18} />
            <h3 className="win__co">{c.panelTitle}</h3>
            <span className="tag">{badge}</span>
          </div>
          <div className="perm__rows">
            {c.actions.map((a, i) => (
              <fieldset key={a.name} className="perm__row" data-level={levels[i]}>
                <legend>{a.name}</legend>
                <div className="tri" style={{ "--at": LEVELS.indexOf(levels[i]) } as React.CSSProperties}>
                  {LEVELS.map((l) => (
                    <label key={l}>
                      <input type="radio" name={`perm-${i}`} value={l} checked={levels[i] === l} onChange={() => setLevels((x) => x.map((v, n) => (n === i ? l : v)))} />
                      <span>{c.levels[l]}</span>
                    </label>
                  ))}
                </div>
                <p key={levels[i]} className="perm__out" aria-live="polite">
                  <Icon name={ICON[levels[i]]} size={16} />
                  <span>{a.outcome[levels[i]]}</span>
                </p>
              </fieldset>
            ))}
          </div>
          <div className="perm__foot">
            <p className="note">{c.note}</p>
            <button type="button" className="link-btn" disabled={!changed} onClick={() => setLevels(initial)}>
              <Icon name="restart" size={18} /> {c.reset}
            </button>
          </div>
        </div>
      </div>

      <div className="wrap trust">
        <div className="trust__errors">
          <h3>{c.errors.title}</h3>
          <p className="trust__text">{c.errors.text}</p>
          <ul className="principles">
            {c.errors.items.map((x) => (
              <li key={x.title}>
                <strong>{x.title}</strong>
                <span>{x.text}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="trust__status">
          <h3>{c.status.title}</h3>
          <p className="trust__text">{c.status.text}</p>
          <dl>
            {c.status.groups.map((g, i) => (
              <div key={g.label} data-stage={i}>
                <dt>{g.label}</dt>
                {g.items.map((x) => (
                  <dd key={x}>{x}</dd>
                ))}
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
