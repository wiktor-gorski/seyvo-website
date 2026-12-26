/** Small neutral line icons on a 20px grid, drawn for this project. */
const PATHS = {
  arrow: "M4 10h11M10.5 5.5 15 10l-4.5 4.5",
  down: "M5 8l5 5 5-5",
  check: "M4.5 10.5 8.5 14.5 15.5 6.5",
  close: "M5 5l10 10M15 5 5 15",
  play: "M7 4.8v10.4l8-5.2z",
  pause: "M7.5 5v10M12.5 5v10",
  next: "M8 5l5 5-5 5",
  prev: "M12 5l-5 5 5 5",
  restart: "M5 10a5 5 0 1 0 1.6-3.7M5 4.5v3h3",
  mail: "M3 5.5h14v9.5H3zM3.5 6l6.5 5 6.5-5",
  calendar: "M3.5 5h13v11.5h-13zM3.5 8.5h13M7 3v3M13 3v3",
  suite: "M3.5 3.5h5.5v5.5H3.5zM11 3.5h5.5v5.5H11zM3.5 11h5.5v5.5H3.5zM11 11h5.5v5.5H11z",
  finance: "M5 3h10v14l-2.5-1.5L10 17l-2.5-1.5L5 17zM8 7h4M8 10h4",
  api: "M7 5 3 10l4 5M13 5l4 5-4 5",
  person: "M10 10a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4zM4 17c.6-3.4 2.9-5 6-5s5.4 1.6 6 5",
  lock: "M5 9h10v7.5H5zM7 9V6.5a3 3 0 0 1 6 0V9",
  back: "M16 10H5M9.5 5.5 5 10l4.5 4.5",
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 20, className }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 20 20" width={size} height={size} className={className} aria-hidden="true" focusable="false" fill={name === "play" ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d={PATHS[name]} />
    </svg>
  );
}
