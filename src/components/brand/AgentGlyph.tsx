import { AGENT_COLORS, type AgentId } from "@/core/agents";

const R = (x: number, y: number, w: number, h: number, rot = 0, o = 1) => ({ x: x - w / 2, y: y - h / 2, w, h, rot, cx: x, cy: y, o });

/** Two-dimensional counterparts of the 3D bodies in core/formations.ts, seven parts each. */
const SHAPES: Record<AgentId, ReturnType<typeof R>[]> = {
  communication: [6, 13, 20, 26, 18, 12, 7].map((h, i) => R(4 + i * 4, 16, 2.4, h)),
  administration: [0, 1, 2, 3, 4, 5, 6].map((i) => R(16 + (i === 2 ? 4 : 0), 5 + i * 3.7, 19, 2.3, 0, i === 2 ? 1 : 0.72)),
  organisation: [0, 1, 2, 3, 4, 5, 6].map((i) => {
    const a = (i / 7) * Math.PI * 2 - Math.PI / 2;
    return R(round(16 + Math.cos(a) * 10.4), round(16 + Math.sin(a) * 10.4), 3.4, 6.2, round((a * 180) / Math.PI), i === 0 ? 1 : 0.72);
  }),
  sales: [0, 1, 2, 3, 4, 5, 6].map((i) => R(6.4 + i * 3.2, 26.6 - i * 3.5, 9, 2.3, 0, 0.55 + i * 0.075)),
  research: [
    ...[0, 1, 2, 3, 4, 5].map((i) => {
      const a = (i / 6) * Math.PI * 2;
      return R(round(16 + Math.cos(a) * 8.6), round(16 + Math.sin(a) * 8.6), 12.5, 2.4, round((a * 180) / Math.PI + 114), 0.78);
    }),
    R(16, 16, 4.6, 4.6, 45),
  ],
  knowledge: [R(16, 16, 6.4, 6.4), R(16, 6.6, 5, 5, 0, 0.75), R(16, 25.4, 5, 5, 0, 0.75), R(6.6, 16, 5, 5, 0, 0.75), R(25.4, 16, 5, 5, 0, 0.75), R(24.4, 7.6, 3.4, 3.4, 0, 0.5), R(7.6, 24.4, 3.4, 3.4, 0, 0.5)],
};

function round(n: number) {
  return Math.round(n * 100) / 100;
}

export function AgentGlyph({ id, size = 28, className }: { id: AgentId; size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} className={`glyph glyph--${id} ${className ?? ""}`} style={{ color: AGENT_COLORS[id] }} aria-hidden="true" focusable="false">
      {SHAPES[id].map((s, i) => (
        <rect key={i} x={round(s.x)} y={round(s.y)} width={s.w} height={s.h} rx="0.9" fill="currentColor" opacity={round(s.o)} transform={s.rot ? `rotate(${s.rot} ${s.cx} ${s.cy})` : undefined} />
      ))}
    </svg>
  );
}
