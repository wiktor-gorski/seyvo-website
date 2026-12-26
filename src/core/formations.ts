import { Euler, Quaternion, Vector3 } from "three";
import { AGENT_IDS, type AgentId } from "./agents";

/**
 * Geometry of the SEYVO knot.
 *
 * Six identical bars, two per axis. Closed, they interlock without touching
 * the centre: a cube-shaped cavity stays free for the light. Opened, the same
 * bars form a six-strut tensegrity that is held together by its connections.
 */
export const SEGMENTS = 7;
export const BAR_LENGTH = 3.5;
export const HALF = 0.245; // half of the bar's square cross-section
export const CLOSED = HALF * 2 + 0.012; // distance bar centre → knot centre when locked
export const OPEN = BAR_LENGTH / 4 + 0.12; // tensegrity spacing
export const SEG_LEN = BAR_LENGTH / SEGMENTS;

export interface Bar {
  axis: Vector3;
  offset: Vector3;
  slide: number;
  rotation: Quaternion;
}

const X = new Vector3(1, 0, 0);
const Y = new Vector3(0, 1, 0);
const Z = new Vector3(0, 0, 1);
const bar = (axis: Vector3, offset: Vector3, slide: number): Bar => ({
  axis,
  offset,
  slide,
  rotation: new Quaternion().setFromUnitVectors(X, axis),
});

export const BARS: Bar[] = [
  bar(X, Y.clone(), 1),
  bar(Z, X.clone().negate(), 1),
  bar(Y, Z.clone(), 1),
  bar(Z, X.clone(), -1),
  bar(X, Y.clone().negate(), -1),
  bar(Y, Z.clone().negate(), -1),
];

/** The 24 tension lines: every bar end to its four neighbours. [barA, endA, barB, endB] */
export const CABLES: [number, number, number, number][] = (() => {
  const ends = BARS.flatMap((b, i) =>
    [1, -1].map((e) => ({
      i,
      e,
      p: b.axis.clone().multiplyScalar((e * BAR_LENGTH) / 2).addScaledVector(b.offset, BAR_LENGTH / 4),
    })),
  );
  const out: [number, number, number, number][] = [];
  for (let a = 0; a < ends.length; a++) {
    const near = ends
      .map((q, b) => ({ b, d: q.p.distanceTo(ends[a].p), i: q.i }))
      .filter((q) => q.i !== ends[a].i)
      .sort((m, n) => m.d - n.d)
      .slice(0, 4);
    for (const n of near) if (n.b > a) out.push([ends[a].i, ends[a].e, ends[n.b].i, ends[n.b].e]);
  }
  return out;
})();

export interface SegmentPose {
  p: Vector3;
  q: Quaternion;
  s: Vector3;
}

const e = new Euler();
const set = (o: SegmentPose, px: number, py: number, pz: number, rx: number, ry: number, rz: number, sx: number, sy: number, sz: number) => {
  o.p.set(px, py, pz);
  o.q.setFromEuler(e.set(rx, ry, rz));
  o.s.set(sx, sy, sz);
};

/** Step with a soft landing, like a clock hand. */
const tick = (t: number) => {
  const i = Math.floor(t);
  const f = Math.min(1, (t - i) * 2.6);
  return i + 1 - Math.pow(1 - f, 4);
};

/**
 * Each agent rearranges the seven segments of "its" bar into a body with its
 * own silhouette and movement. `f` (0…1) is how strongly it is focused.
 */
const BEINGS: Record<AgentId, (j: number, t: number, f: number, o: SegmentPose) => void> = {
  // A travelling wave: something is being said.
  communication(j, t, f, o) {
    const x = j - 3;
    const w = Math.sin(t * 1.7 - j * 0.85);
    set(o, x * 0.27, w * (0.12 + f * 0.13), 0, 0, 0.35, 0, 0.34, 2.25 - Math.abs(x) * 0.42 + w * 0.3, 0.55);
  },
  // A stack of sheets, one of them always being pulled for filing.
  administration(j, t, f, o) {
    const c = (((t * 0.55) % 7) + 7) % 7;
    const d = Math.max(0, 1 - Math.abs(c - j - 0.5) * 1.5);
    const out = d * d * (3 - 2 * d) * (0.35 + f * 0.35);
    set(o, out, (j - 3) * 0.2, out * 0.35, 0, 0.42 + (j - 3) * 0.035, 0, 2.5, 0.2, 1.75);
  },
  // Seven positions on a dial, moving in measured steps.
  organisation(j, t, f, o) {
    const a = ((j + tick(t * 0.5)) / 7) * Math.PI * 2;
    const r = 0.72 + f * 0.1;
    set(o, Math.cos(a) * r, Math.sin(a) * r, 0, 0, 0, a, 0.6, 1.02, 0.95);
  },
  // A spiral stair: one step leads to the next.
  sales(j, t, f, o) {
    const a = j * 0.52 + t * 0.35;
    const lift = (j - 3) * (0.215 + f * 0.03);
    set(o, Math.cos(a) * 0.36, lift, Math.sin(a) * 0.36, 0, -a, 0, 1.75, 0.3, 0.75);
  },
  // An iris that opens and closes around a point of interest.
  research(j, t, f, o) {
    if (j === 6) return set(o, 0, 0, 0.05, t * 0.4, t * 0.6, 0, 0.5, 0.46, 0.46);
    const open = 0.62 + Math.sin(t * 0.8) * 0.1 + f * 0.08;
    const a = (j / 6) * Math.PI * 2 + t * 0.12;
    set(o, Math.cos(a) * open, Math.sin(a) * open, 0, 0, 0, a + Math.PI / 2 + 0.42, 2.0, 0.42, 0.5);
  },
  // A lattice: every part knows its neighbours.
  knowledge(j, t, f, o) {
    const r = 0.56 + Math.sin(t * 0.9) * 0.05 + f * 0.08;
    const s = j === 6 ? 0.95 : 0.78;
    const k = j >> 1;
    const g = j % 2 ? -r : r;
    set(o, k === 0 && j < 6 ? g : 0, k === 1 ? g : 0, k === 2 ? g : 0, 0, 0, 0, s, s * 0.9, s * 0.9);
  },
};

export function beingPose(agent: number, segment: number, t: number, focus: number, out: SegmentPose) {
  BEINGS[AGENT_IDS[agent]](segment, t, focus, out);
}

/** Resting orientation of each being (radians), animated slightly by the scene. */
export const BEING_TILT: [number, number][] = [
  [0.25, -0.5],
  [0.55, 0.1],
  [-0.35, 0.55],
  [0.42, 0],
  [-0.2, -0.5],
  [0.5, 0.7],
];

/** Places on the ring around the core for wide and tall stages. */
export function ringPosition(i: number, aspect: number, out: Vector3) {
  const a = Math.PI / 2 - (i / 6) * Math.PI * 2 + Math.PI / 6;
  const wide = Math.min(1.35, Math.max(1, aspect));
  return out.set(Math.cos(a) * 2.5 * wide, Math.sin(a) * 2.2, Math.sin(a * 2) * 0.25);
}
