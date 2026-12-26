"use client";

import { useEffect, useRef, useState } from "react";
import type { Actor, SiteContent } from "@/content";
import { AGENT_COLORS, type AgentId } from "@/core/agents";
import { AgentGlyph } from "../brand/AgentGlyph";
import { Mark } from "../brand/Mark";
import { CtaBand } from "../ui/CtaBand";
import { Icon } from "../ui/Icon";
import { RevealHeading, sentences } from "../ui/Reveal";
import { useRoving } from "../ui/Tabs";

type C = SiteContent["demo"];
const LAST = 7;
const APPROVAL = 5;
const TEAM: (AgentId | "human")[] = ["communication", "knowledge", "organisation", "human", "administration"];

export function Demo({ c, badge, names }: { c: C; badge: string; names: Record<AgentId, string> }) {
  const [step, setStep] = useState(0);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [approved, setApproved] = useState(false);
  const [slot, setSlot] = useState(1);
  const [visible, setVisible] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.2 });
    io.observe(root.current!);
    return () => io.disconnect();
  }, []);

  const waiting = step === APPROVAL && !approved;
  const current = c.steps[step];
  const actor: Actor = current.actor;

  const go = (n: number) => {
    const to = Math.max(0, Math.min(LAST, n));
    if (to < APPROVAL) setApproved(false); // going back before the decision re-opens it
    if (to >= LAST) setPlaying(false);
    setStarted(true);
    setStep(to);
  };
  const next = () => {
    if (!waiting && step < LAST) go(step + 1);
  };
  const start = () => {
    setStarted(true);
    // With reduced motion nothing advances on its own: the visitor steps through.
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) go(1);
    else setPlaying(true);
  };
  const restart = () => {
    setApproved(false);
    setSlot(1);
    setStep(0);
    start();
  };
  const approve = () => {
    setApproved(true);
    go(APPROVAL + 1);
  };

  const fill = (s: string) => s.replace("{slot}", c.calendar.slots[slot]);
  const running = playing && !waiting && visible;

  return (
    <section id="demo" className="demo" aria-labelledby="demo-title">
      <div className="wrap">
        <div className="demo__head">
          <RevealHeading id="demo-title" className="h2 h2--xl" lines={sentences(c.title)} />
          <p className="lead">{c.text}</p>
        </div>

        <div ref={root} className="win" data-actor={actor} data-waiting={waiting} style={{ "--accent": actor === "human" || actor === "core" ? "var(--human)" : AGENT_COLORS[actor] } as React.CSSProperties}>
          <div className="win__bar">
            <Mark size={18} />
            <span className="win__co">{c.company}</span>
            <span className="tag">{badge}</span>
          </div>

          <div className="win__body">
            <ul className="team" aria-label={c.teamTitle} style={{ "--at": TEAM.indexOf(actor as AgentId) } as React.CSSProperties}>
              {TEAM.map((t) => (
                <li key={t} data-active={t === actor} className={t === "human" ? "team__human" : ""}>
                  {t === "human" ? <Icon name="person" size={24} /> : <AgentGlyph id={t} size={24} />}
                  <span>{t === "human" ? c.human : names[t]}</span>
                </li>
              ))}
            </ul>

            <div className="work">
              <div className="work__now" aria-live="polite">
                <h3 key={step}>{current.title}</h3>
                <p>{current.text}</p>
              </div>
              <div className="work__cards" data-step={step}>
                <Cards step={step} c={c} slot={slot} setSlot={setSlot} approve={approve} approved={approved} fill={fill} />
              </div>
              {!started && (
                <button type="button" className="work__start" onClick={start}>
                  <span className="work__play">
                    <Icon name="play" size={26} />
                  </span>
                  {c.controls.start}
                </button>
              )}
            </div>

            <div className="log">
              <h3>{c.logTitle}</h3>
              <ol>
                {c.steps.slice(0, waiting ? step : step + 1).map((s, i) => (
                  <li key={s.log} data-human={s.actor === "human"}>
                    <time>{`08:${String(12 + (i > 5 ? i + 6 : i > 0 ? 1 : 0)).padStart(2, "0")}`}</time>
                    <span>{s.log}</span>
                  </li>
                ))}
                {waiting && <li data-human="true" className="log__wait">{c.waiting}</li>}
              </ol>
            </div>
          </div>

          <div className="ctrl">
            <div className="ctrl__btns">
              <button type="button" className="icon-btn" onClick={() => go(step - 1)} disabled={step === 0} aria-label={c.controls.prev}>
                <Icon name="prev" />
              </button>
              {step === LAST ? (
                <button type="button" className="ctrl__main" onClick={restart}>
                  <Icon name="restart" /> {c.controls.restart}
                </button>
              ) : (
                <button type="button" className="ctrl__main" onClick={() => (started && playing ? setPlaying(false) : start())} disabled={waiting}>
                  <Icon name={playing && !waiting ? "pause" : "play"} />
                  {!started ? c.controls.start : playing ? c.controls.pause : c.controls.resume}
                </button>
              )}
              <button type="button" className="icon-btn" onClick={next} disabled={step === LAST || waiting} aria-label={c.controls.next}>
                <Icon name="next" />
              </button>
              {step > 0 && step < LAST && (
                <button type="button" className="icon-btn" onClick={restart} aria-label={c.controls.restart}>
                  <Icon name="restart" />
                </button>
              )}
            </div>
            <div className="ctrl__steps" aria-hidden="true">
              {c.steps.map((s, i) => (
                <span key={s.title} data-state={i < step ? "done" : i === step ? "now" : "next"} data-human={s.actor === "human"}>
                  {/* The bar is also the clock: it can be paused and resumed exactly where it was. */}
                  {i === step && step < LAST && <i key={`${step}-${started}`} className={playing ? "clock" : ""} style={{ animationPlayState: running ? "running" : "paused" }} onAnimationEnd={next} />}
                </span>
              ))}
            </div>
            <p className="ctrl__count">{waiting ? c.approveHint : `${c.controls.step} ${step + 1} ${c.controls.of} ${LAST + 1}`}</p>
          </div>
        </div>
        <p className="note">{c.label}</p>
        <CtaBand c={c.outro} />
      </div>
    </section>
  );
}

interface CardsProps {
  step: number;
  c: C;
  slot: number;
  setSlot: (n: number) => void;
  approve: () => void;
  approved: boolean;
  fill: (s: string) => string;
}

/** Always shows what came in (left) next to what is being made of it (right). */
function Cards({ step, c, slot, setSlot, approve, approved, fill }: CardsProps) {
  const mail = <MailCard key="mail" c={c.mail} />;
  const classify = <RowsCard key="classify" title={c.classify.title} rows={c.classify.rows} />;
  const info = <RowsCard key="info" title={c.knowledge.title} sub={c.knowledge.object} rows={c.knowledge.rows} foot={c.knowledge.source} />;
  const cal = <CalendarCard key="cal" c={c.calendar} slot={slot} booked={step >= 6} />;
  const reply = <ReplyCard key="reply" c={c.reply} fill={fill} />;
  const approval = <ApprovalCard key="ok" c={c.approval} slots={c.calendar.slots} slot={slot} setSlot={setSlot} approve={approve} approved={approved} />;
  const confirm = (
    <div key="confirm" className="card card--done">
      <Icon name="check" size={28} />
      <h4>{c.confirm.title}</h4>
      <p>{fill(c.confirm.text)}</p>
      <p className="card__foot">{c.confirm.simulated}</p>
    </div>
  );
  const record = <RowsCard key="record" title={c.record.title} rows={c.record.rows.map((r) => ({ ...r, value: fill(r.value) }))} foot={c.record.done} />;
  return [[mail], [mail, classify], [classify, info], [info, cal], [cal, reply], [reply, approval], [cal, confirm], [confirm, record]][step];
}

function MailCard({ c }: { c: C["mail"] }) {
  return (
    <div className="card card--mail">
      <div className="card__from">
        <span className="avatar" aria-hidden="true">NB</span>
        <div>
          <strong>{c.from}</strong>
          <span>{c.address}</span>
        </div>
        <span className="card__new">{c.new}</span>
        <time>{c.time}</time>
      </div>
      <h4>{c.subject}</h4>
      {c.body.map((p) => (
        <p key={p}>{p}</p>
      ))}
    </div>
  );
}

function RowsCard({ title, sub, rows, foot }: { title: string; sub?: string; rows: { label: string; value: string }[]; foot?: string }) {
  return (
    <div className="card">
      <h4>{title}</h4>
      {sub && <p className="card__sub">{sub}</p>}
      <dl className="rows">
        {rows.map((r, i) => (
          <div key={r.label} style={{ "--d": i } as React.CSSProperties}>
            <dt>{r.label}</dt>
            <dd>{r.value}</dd>
          </div>
        ))}
      </dl>
      {foot && <p className="card__foot">{foot}</p>}
    </div>
  );
}

/** Busy blocks per day: [start, length] in half-hour rows from 15:00 to 19:00. */
const BUSY = [
  [[0, 3], [7, 1]],
  [[1, 2], [4, 1]],
  [[0, 2], [6, 2]],
];
const FREE = [5, 6, 4];

function CalendarCard({ c, slot, booked }: { c: C["calendar"]; slot: number; booked: boolean }) {
  return (
    <div className="card">
      <h4>{c.title}</h4>
      <p className="card__sub">{c.who}</p>
      <div className="cal" role="img" aria-label={`${c.free}: ${c.slots.join("; ")}`}>
        <div className="cal__hours">
          {["15", "16", "17", "18"].map((h) => (
            <span key={h}>{h}:00</span>
          ))}
        </div>
        {c.days.map((d, i) => (
          <div key={d} className="cal__day">
            <span className="cal__name">{d}</span>
            <div className="cal__col">
              {BUSY[i].map(([a, n]) => (
                <span key={a} className="cal__busy" style={{ gridRow: `${a + 1} / span ${n}` }}>
                  {n > 1 ? c.busy : ""}
                </span>
              ))}
              {(!booked || slot === i) && (
                <span className="cal__free" data-on={slot === i} data-booked={booked} style={{ gridRow: `${FREE[i] + 1} / span 1`, "--d": i } as React.CSSProperties}>
                  {c.slots[i].match(/\d\d.*\d\d/)?.[0]}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ReplyCard({ c, fill }: { c: C["reply"]; fill: (s: string) => string }) {
  return (
    <div className="card card--reply">
      <div className="card__title">
        <h4>{c.title}</h4>
        <span className="tag">{c.draft}</span>
      </div>
      <p className="card__sub">{c.to}</p>
      {c.body.map((p, i) => (
        <p key={i} className="write" style={{ "--d": i } as React.CSSProperties}>
          {fill(p)}
        </p>
      ))}
    </div>
  );
}

function ApprovalCard({ c, slots, slot, setSlot, approve, approved }: { c: C["approval"]; slots: string[]; slot: number; setSlot: (n: number) => void; approve: () => void; approved: boolean }) {
  const rove = useRoving(slots.length, slot, setSlot);
  return (
    <div className="card card--human">
      <h4>{c.title}</h4>
      <p className="card__q">{c.question}</p>
      <p className="card__sub" id="slot-label">{c.slotLabel}</p>
      <div className="slots" role="radiogroup" aria-labelledby="slot-label" onKeyDown={rove.onKeyDown}>
        {slots.map((s, i) => (
          <button key={s} ref={rove.ref(i)} type="button" role="radio" aria-checked={slot === i} tabIndex={rove.tabIndex(i)} onClick={() => setSlot(i)}>
            {s}
          </button>
        ))}
      </div>
      <button type="button" className="btn btn--human btn--md" onClick={approve} disabled={approved}>
        <Icon name="check" size={18} />
        <span>{c.approve}</span>
      </button>
      <p className="card__foot">{c.note}</p>
    </div>
  );
}
