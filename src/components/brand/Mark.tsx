/**
 * The SEYVO mark: an S made of bars that overlap like a timber joint, with one
 * bar of light in the middle. Point-symmetric, like the 3D knot.
 * scripts/render-brand.mjs mirrors these values.
 */
export const MARK_BARS = [
  { x: 8, y: 4, w: 36, h: 8 },
  { x: 8, y: 14, w: 8, h: 14 },
  { x: 18, y: 20, w: 12, h: 8, light: true },
  { x: 32, y: 20, w: 8, h: 14 },
  { x: 4, y: 36, w: 36, h: 8 },
];

export function Mark({ className, size = 28, animated = false }: { className?: string; size?: number; animated?: boolean }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} className={`mark ${animated ? "mark--animated" : ""} ${className ?? ""}`} aria-hidden="true" focusable="false">
      {MARK_BARS.map((b, i) => (
        <rect key={i} x={b.x} y={b.y} width={b.w} height={b.h} rx="1" fill={b.light ? "var(--mark-light, currentColor)" : "currentColor"} style={{ "--i": i } as React.CSSProperties} />
      ))}
    </svg>
  );
}

/** Wordmark drawn from the same bars: E without a stem, O as a frame, V and Y share one angle. */
export function Wordmark({ className, height = 16 }: { className?: string; height?: number }) {
  return (
    <svg viewBox="0 0 118 20" height={height} width={(height * 118) / 20} className={className} aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="3.4">
      <path d="M18 1.7H1.7V10H16.3V18.3H0" />
      <path d="M25 1.7H41M25 10H39M25 18.3H41" />
      <path d="M46.6 0 55 11.2 63.4 0M55 10V20" />
      <path d="M69.6 0 78.4 17.4 87.2 0" strokeLinejoin="bevel" />
      <path d="M95.7 1.7H116.3V18.3H95.7Z" />
    </svg>
  );
}

export function Logo({ markSize = 26 }: { markSize?: number }) {
  return (
    <span className="logo">
      <Mark size={markSize} animated />
      <Wordmark height={markSize * 0.52} />
    </span>
  );
}
