/**
 * Single place for everything that is still missing or may change before launch.
 * `null` means "not confirmed": the UI then omits the element instead of inventing it.
 */
export const siteConfig = {
  name: "SEYVO",
  url: (process.env.SITE_URL ?? "https://seyvo.ch").replace(/\/$/, ""),
  /** Public contact address. Shown in the footer once it is confirmed. */
  contactEmail: null as string | null,
  /** Search engines are only allowed in when this is set explicitly. */
  indexable: process.env.SITE_INDEXABLE === "true",
} as const;

/**
 * booking  external booking page (DEMO_BOOKING_URL)
 * form     built-in form, delivered to DEMO_WEBHOOK_URL
 * preview  form with validation only, clearly marked (development)
 * closed   honest notice without a form (default for public builds)
 */
export type DemoMode = "booking" | "form" | "preview" | "closed";

export interface DemoConfig {
  mode: DemoMode;
  bookingUrl: string | null;
}

export function getDemoConfig(): DemoConfig {
  const bookingUrl = process.env.DEMO_BOOKING_URL || null;
  const wanted = process.env.DEMO_MODE;
  if (wanted === "booking") {
    if (!bookingUrl?.startsWith("https://")) throw new Error("DEMO_MODE=booking requires DEMO_BOOKING_URL (https://…).");
    return { mode: "booking", bookingUrl };
  }
  if (wanted === "form" || wanted === "preview" || wanted === "closed") return { mode: wanted, bookingUrl: null };
  if (wanted) throw new Error(`Unknown DEMO_MODE "${wanted}".`);
  return { mode: process.env.NODE_ENV === "development" ? "preview" : "closed", bookingUrl: null };
}
