import type { AgentId } from "./agents";

/**
 * Tiny bridge between React and the WebGL scene. React writes intent
 * (which agent is focused, "please pulse"), the scene reads it every frame.
 * Nothing in here triggers React renders.
 */
export type StageName = "hero" | "problem" | "solution" | "agents" | "build" | "final";

export interface Stage {
  name: StageName;
  /** Element whose box the core occupies. */
  el: HTMLElement;
  /** Tall element whose scroll progress drives the pose (0…1). */
  scope: HTMLElement;
}

interface CoreStore {
  stages: Map<StageName, Stage>;
  focus: AgentId | null;
  labels: Map<AgentId, HTMLElement>;
  pulseAt: number;
  /** Bumped on every write so a paused / reduced-motion scene knows to redraw. */
  version: number;
  wake: (() => void) | null;
}

export const coreStore: CoreStore = {
  stages: new Map(),
  focus: null,
  labels: new Map(),
  pulseAt: -10_000,
  version: 0,
  wake: null,
};

function touch() {
  coreStore.version++;
  coreStore.wake?.();
}

export function registerStage(stage: Stage) {
  coreStore.stages.set(stage.name, stage);
  touch();
  return () => {
    coreStore.stages.delete(stage.name);
    touch();
  };
}

export function registerLabel(id: AgentId, el: HTMLElement) {
  coreStore.labels.set(id, el);
  touch();
  return () => {
    coreStore.labels.delete(id);
  };
}

export function setCoreFocus(id: AgentId | null) {
  coreStore.focus = id;
  touch();
}

export function pulseCore() {
  coreStore.pulseAt = performance.now();
  touch();
}

/** 0 while the scope's top is at/below the viewport top, 1 once fully scrolled through. */
export function scopeProgress(scope: HTMLElement, viewportHeight: number) {
  const r = scope.getBoundingClientRect();
  const travel = r.height - viewportHeight;
  if (travel < 40) {
    // Not taller than the screen: progress while it passes through.
    return clamp01((viewportHeight - r.top) / (viewportHeight + r.height));
  }
  return clamp01(-r.top / travel);
}

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
