"use client";

import { useEffect, useRef, useState } from "react";
import type { SiteContent } from "@/content";
import { AGENT_COLORS, AGENT_IDS, type AgentId } from "@/core/agents";
import { registerLabel, setCoreFocus } from "@/core/store";
import { AgentGlyph } from "../brand/AgentGlyph";
import { CoreStage } from "../core/CoreStage";
import { Icon } from "../ui/Icon";
import { RevealHeading } from "../ui/Reveal";
import { useRoving } from "../ui/Tabs";

export function Agents({ c }: { c: SiteContent["agents"] }) {
  const [sel, setSel] = useState<AgentId | null>(null);
  const labels = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const index = sel ? AGENT_IDS.indexOf(sel) : -1;
  const rove = useRoving(AGENT_IDS.length, index, (i) => setSel(AGENT_IDS[i]));

  useEffect(() => setCoreFocus(sel), [sel]);
  useEffect(() => () => setCoreFocus(null), []);
  useEffect(() => {
    const off = [...labels.current!.querySelectorAll<HTMLElement>("[data-agent]")].map((el) => registerLabel(el.dataset.agent as AgentId, el));
    return () => off.forEach((f) => f());
  }, []);

  const a = sel ? c.items[sel] : null;

  return (
    <section id="features" className="agents" data-core-scope aria-labelledby="agents-title" data-selected={sel ?? undefined} style={sel ? ({ "--accent": AGENT_COLORS[sel] } as React.CSSProperties) : undefined}>
      <div className="wrap">
        <div className="agents__head">
          <RevealHeading id="agents-title" className="h2" lines={[c.title]} />
          <p className="lead">{c.text}</p>
        </div>
        <div className="agents__grid">
          <div className="agents__tabs" role="tablist" aria-label={c.tabsLabel} aria-orientation="vertical" onKeyDown={rove.onKeyDown}>
            {AGENT_IDS.map((id, i) => (
              <button
                key={id}
                ref={rove.ref(i)}
                role="tab"
                type="button"
                id={`agent-tab-${id}`}
                aria-selected={sel === id}
                aria-controls="agent-panel"
                tabIndex={rove.tabIndex(i)}
                className="agent-tab"
                style={{ "--c": AGENT_COLORS[id] } as React.CSSProperties}
                onClick={() => setSel(id)}
              >
                <AgentGlyph id={id} size={30} />
                <span>{c.items[id].name}</span>
              </button>
            ))}
          </div>

          <div className="agents__stage">
            <CoreStage name="agents" />
            {sel && (
              // eslint-disable-next-line @next/next/no-img-element -- static stand-in, hidden while WebGL runs
              <img key={sel} className="agents__still" src={`/core/agent-${sel}.webp`} alt="" width={1000} height={1000} loading="lazy" />
            )}
            {/* Mouse/touch shortcut on the 3D bodies; the tab list is the accessible control. */}
            <div ref={labels} className="agents__labels" aria-hidden="true">
              {AGENT_IDS.map((id) => (
                <div key={id} data-agent={id} data-show="false" className="agent-label" style={{ "--c": AGENT_COLORS[id] } as React.CSSProperties} onClick={() => setSel(id)}>
                  <span>{c.items[id].name}</span>
                </div>
              ))}
            </div>
          </div>

          <div ref={panel} id="agent-panel" className="agents__panel" role="tabpanel" aria-labelledby={sel ? `agent-tab-${sel}` : undefined} aria-label={sel ? undefined : c.hint} tabIndex={0}>
            {a && sel ? (
              <div key={sel} className="profile">
                <h3>{a.name}</h3>
                <p className="profile__role">{a.role}</p>
                <h4>{c.tasksTitle}</h4>
                <ul className="profile__tasks">
                  {a.tasks.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
                <h4>{c.exampleTitle}</h4>
                <dl className="profile__ex">
                  {(["trigger", "action", "result"] as const).map((k) => (
                    <div key={k}>
                      <dt>{c.exampleLabels[k]}</dt>
                      <dd>{a.example[k]}</dd>
                    </div>
                  ))}
                </dl>
                <p className="profile__with">
                  <span>{c.withTitle}</span>
                  {a.worksWith.map((w) => (
                    <button key={w} type="button" onClick={() => setSel(w)}>
                      <AgentGlyph id={w} size={18} /> {c.items[w].name}
                    </button>
                  ))}
                </p>
                <button type="button" className="link-btn" onClick={() => setSel(null)}>
                  <Icon name="back" size={18} /> {c.back}
                </button>
              </div>
            ) : (
              <div className="profile profile--empty">
                <p className="profile__hint">{c.hint}</p>
              </div>
            )}
            <p className="note">{c.note}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
