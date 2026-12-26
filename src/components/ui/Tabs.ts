import { useRef, type KeyboardEvent } from "react";

/** Roving tabindex and arrow keys for ARIA tab lists and radio groups. */
export function useRoving(count: number, current: number, select: (i: number) => void) {
  const refs = useRef<(HTMLElement | null)[]>([]);
  return {
    ref: (i: number) => (el: HTMLElement | null) => {
      refs.current[i] = el;
    },
    tabIndex: (i: number) => (i === Math.max(0, current) ? 0 : -1),
    onKeyDown: (e: KeyboardEvent) => {
      const at = refs.current.indexOf(document.activeElement as HTMLElement);
      if (at < 0) return;
      const to = { ArrowRight: at + 1, ArrowDown: at + 1, ArrowLeft: at - 1, ArrowUp: at - 1, Home: 0, End: count - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      const n = (to + count) % count;
      refs.current[n]?.focus();
      select(n);
    },
  };
}
