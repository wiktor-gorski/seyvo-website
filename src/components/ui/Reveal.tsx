"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** One line per sentence, for headlines made of several short ones. */
export const sentences = (s: string) => s.split(/(?<=\.) /);

/**
 * Headline whose lines rise into place once. Without JavaScript or with
 * reduced motion the text is simply there (see .js .reveal in motion.css).
 */
export function RevealHeading({ lines, as: Tag = "h2", className, id }: { lines: string[]; as?: "h2" | "h3"; className?: string; id?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useInView(ref);
  return (
    <Tag ref={ref} id={id} className={`reveal ${className ?? ""}`}>
      {lines.map((l, i) => (
        <span key={i} className="reveal__line" style={{ "--d": i } as React.CSSProperties}>
          <span>{l}</span>
          {i < lines.length - 1 ? " " : ""}
        </span>
      ))}
    </Tag>
  );
}

/** Marks its element with data-in="true" the first time it becomes visible. */
export function InView({ children, className, as: Tag = "div" }: { children: ReactNode; className?: string; as?: "div" | "ul" | "ol" }) {
  const ref = useRef<HTMLElement>(null);
  useInView(ref);
  return (
    <Tag ref={ref as never} className={className}>
      {children}
    </Tag>
  );
}

function useInView(ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current!;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        el.dataset.in = "true";
        io.disconnect();
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
}
