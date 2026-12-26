"use client";

import { useEffect, useRef } from "react";
import { registerStage, type StageName } from "@/core/store";

/**
 * A place on the page the shared 3D core can occupy. Contains a still image
 * that stands in while the scene loads, or permanently without WebGL.
 * The nearest ancestor with [data-core-scope] supplies the scroll progress.
 */
export function CoreStage({ name, className, priority = false, alt = "" }: { name: StageName; className?: string; priority?: boolean; alt?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!;
    return registerStage({ name, el, scope: el.closest<HTMLElement>("[data-core-scope]") ?? el });
  }, [name]);
  return (
    <div ref={ref} className={`core-stage core-stage--${name} ${className ?? ""}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized static asset, no optimizer needed */}
      <img src={`/core/${name}.webp`} srcSet={`/core/${name}-s.webp 600w, /core/${name}.webp 1000w`} sizes="(min-width: 1000px) 60vw, 70vw" alt={alt} width={1000} height={1000} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"} decoding="async" draggable={false} />
    </div>
  );
}
