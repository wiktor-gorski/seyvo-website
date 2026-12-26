"use client";

import { useRef } from "react";
import type { SiteContent } from "@/content";
import { MOTION_OK, PINNED, useScrollScene } from "@/lib/motion";
import { CoreStage } from "../core/CoreStage";
import { Icon } from "../ui/Icon";
import { RevealHeading } from "../ui/Reveal";

/** Where the cards float before SEYVO sorts them: share of the free area, and tilt. */
const SCATTER = [
  { u: 0.0, v: 0.12, r: -5 },
  { u: 0.7, v: 0.0, r: 4 },
  { u: 0.06, v: 0.72, r: 4 },
  { u: 1.0, v: 0.36, r: -4 },
  { u: 0.42, v: 1.0, r: 3 },
  { u: 0.92, v: 0.8, r: -3 },
];

/**
 * The markup is the end state: an ordered list. Scrolling only plays the way
 * there, so the content is complete without JavaScript or motion.
 */
export function Problem({ c }: { c: SiteContent["problem"] }) {
  const ref = useRef<HTMLElement>(null);

  useScrollScene(ref, ({ gsap, el, mm }) => {
    mm.add({ wide: `${MOTION_OK} and ${PINNED} and (min-width: 1000px)`, narrow: `${MOTION_OK} and (max-width: 999px)` }, (ctx) => {
      const { wide, narrow } = ctx.conditions as { wide: boolean; narrow: boolean };
      if (!wide && !narrow) return;
      const stage = el.querySelector<HTMLElement>(".core-stage")!;
      const list = el.querySelector<HTMLElement>(".tasks")!;
      const cards = gsap.utils.toArray<HTMLElement>(".task", el);
      // offsetLeft/Top ignore transforms, so this stays correct on refresh
      const home = (card: HTMLElement) => ({
        x: stage.offsetLeft + stage.offsetWidth / 2 - (list.offsetLeft + card.offsetLeft + card.offsetWidth / 2),
        y: stage.offsetTop + stage.offsetHeight / 2 - (list.offsetTop + card.offsetTop + card.offsetHeight / 2),
      });
      // the free area never touches the copy: right of it on wide screens, below it on narrow ones
      const from = (card: HTMLElement, i: number, pull: number) => {
        const right = Math.max(stage.offsetLeft + stage.offsetWidth, list.offsetLeft + list.offsetWidth);
        const room = Math.max(0, right - stage.offsetLeft - card.offsetWidth);
        const spanX = wide ? room : stage.offsetWidth * 0.22;
        const midX = stage.offsetLeft + (wide ? card.offsetWidth + room : stage.offsetWidth) / 2;
        const spanY = stage.offsetHeight * 0.95;
        return {
          x: midX + (SCATTER[i].u - 0.5) * spanX * pull - (list.offsetLeft + card.offsetLeft + card.offsetWidth / 2),
          y: stage.offsetTop + stage.offsetHeight / 2 + (SCATTER[i].v - 0.5) * spanY * pull - (list.offsetTop + card.offsetTop + card.offsetHeight / 2),
        };
      };

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: wide ? el : stage,
          start: wide ? "top top" : "top 72%",
          end: wide ? "bottom bottom" : () => `+=${window.innerHeight * 0.75}`,
          scrub: 0.6,
          invalidateOnRefresh: true,
          onUpdate: (s) => {
            el.dataset.phase = s.progress > 0.74 ? "after" : "before";
          },
        },
      });
      cards.forEach((card, i) => {
        const s = SCATTER[i];
        const at = 0.18 + i * 0.045;
        tl.fromTo(
          card,
          { x: () => from(card, i, 1).x, y: () => from(card, i, 1).y, rotation: s.r, scale: narrow ? 0.78 : 0.96 },
          { x: () => from(card, i, 0.9).x, y: () => from(card, i, 0.9).y, rotation: s.r * 0.6, duration: at },
          0,
        )
          .to(card, { x: () => home(card).x, y: () => home(card).y, rotation: 0, scale: 0.16, opacity: 0, duration: 0.17, ease: "power2.in" }, at)
          .to(card, { x: 0, y: 0, scale: 1, opacity: 1, duration: 0.2, ease: "power3.out" }, at + 0.22);
      });
      tl.set({}, {}, 1);
      el.dataset.phase = "before";
      return () => {
        delete el.dataset.phase;
      };
    });
  });

  return (
    <section ref={ref} className="problem" data-core-scope aria-labelledby="problem-title">
      <div className="problem__pin wrap">
        <div className="problem__copy">
          <RevealHeading id="problem-title" className="h2" lines={[c.title]} />
          <p className="lead">{c.text}</p>
          <p className="phase" aria-hidden="true">
            <span>{c.before}</span>
            <span>{c.after}</span>
          </p>
        </div>
        <CoreStage name="problem" />
        <ul className="tasks">
          {c.tasks.map((t) => (
            <li key={t.title} className={`task ${t.human ? "task--human" : ""}`}>
              <span className="task__src">{t.source}</span>
              <strong>{t.title}</strong>
              <span className="task__detail">{t.detail}</span>
              <span className="task__result">
                <Icon name={t.human ? "person" : "check"} size={16} />
                {t.result}
              </span>
            </li>
          ))}
        </ul>
        <p className="problem__closing">{c.closing}</p>
      </div>
    </section>
  );
}
