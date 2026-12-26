"use client";

import { useEffect, useRef } from "react";
import { pulseCore } from "@/core/store";

declare global {
  interface Window {
    __seyvoCore?: import("@/core/SeyvoScene").SeyvoScene;
  }
}

/**
 * Hosts the one WebGL context of the page. The scene is loaded after the page
 * is interactive; if WebGL is missing, too slow or lost, <html data-core>
 * switches to "static" and the still images stay in place.
 */
export function CoreCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const flag = new URLSearchParams(location.search).get("gl"); // ?gl=off | ?gl=force for testing
    if (flag === "off") {
      root.dataset.core = "static";
      return;
    }
    let scene: import("@/core/SeyvoScene").SeyvoScene | null = null;
    let cancelled = false;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");

    const start = async () => {
      try {
        const { SeyvoScene } = await import("@/core/SeyvoScene");
        if (cancelled || !ref.current) return;
        scene = new SeyvoScene(ref.current, {
          reduced: motion.matches,
          force: flag === "force",
          onReady: () => (root.dataset.core = "live"),
          onLost: () => (root.dataset.core = "static"),
        });
        if (flag === "force") window.__seyvoCore = scene;
      } catch {
        // No (usable) WebGL: the still images are the intended experience.
        root.dataset.core = "static";
      }
    };
    const restart = () => {
      scene?.dispose();
      scene = null;
      void start();
    };

    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 200));
    const cancelIdle = window.cancelIdleCallback ?? window.clearTimeout;
    let handle = 0;
    const schedule = () => (handle = idle(() => void start(), { timeout: 1500 }) as number);
    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });
    motion.addEventListener("change", restart);

    // Tapping the core makes it open and close once.
    const onClick = (e: MouseEvent) => {
      if ((e.target as Element).closest?.(".core-stage--hero, .core-stage--final")) pulseCore();
    };
    document.addEventListener("click", onClick);

    return () => {
      cancelled = true;
      window.removeEventListener("load", schedule);
      cancelIdle(handle);
      motion.removeEventListener("change", restart);
      document.removeEventListener("click", onClick);
      scene?.dispose();
      delete root.dataset.core;
    };
  }, []);

  return <canvas ref={ref} className="core-canvas" aria-hidden="true" />;
}
