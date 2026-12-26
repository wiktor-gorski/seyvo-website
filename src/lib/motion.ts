import type { gsap as Gsap } from "gsap";
import type { ScrollTrigger as ST } from "gsap/ScrollTrigger";
import { useEffect, type DependencyList, type RefObject } from "react";

let loading: Promise<{ gsap: typeof Gsap; ScrollTrigger: typeof ST }> | null = null;

/** GSAP is only needed for scroll-linked scenes, so it is loaded after hydration. */
export function loadGsap() {
  loading ??= Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([g, s]) => {
    g.gsap.registerPlugin(s.ScrollTrigger);
    return { gsap: g.gsap, ScrollTrigger: s.ScrollTrigger };
  });
  return loading;
}

export interface SceneContext {
  gsap: typeof Gsap;
  ScrollTrigger: typeof ST;
  el: HTMLElement;
  mm: gsap.MatchMedia;
}

export const MOTION_OK = "(prefers-reduced-motion: no-preference)";
/** Sticky scenes need a certain height; must match the media query in the CSS. */
export const PINNED = "(min-height: 600px)";

/** Runs a scroll scene inside a gsap.matchMedia scope and cleans it up again. */
export function useScrollScene(ref: RefObject<HTMLElement | null>, build: (ctx: SceneContext) => void, deps: DependencyList = []) {
  useEffect(() => {
    let mm: gsap.MatchMedia | undefined;
    let cancelled = false;
    void loadGsap().then(({ gsap, ScrollTrigger }) => {
      if (cancelled || !ref.current) return;
      mm = gsap.matchMedia(ref.current);
      build({ gsap, ScrollTrigger, el: ref.current, mm });
    });
    return () => {
      cancelled = true;
      mm?.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the caller controls when to rebuild
  }, deps);
}
