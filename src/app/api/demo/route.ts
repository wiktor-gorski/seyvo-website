import { hasLocale } from "next-intl";
import { NextResponse } from "next/server";
import { routing } from "@/i18n/routing";
import { parseDemoRequest } from "@/lib/demo-request";

export const runtime = "nodejs";

const WINDOW_MS = 10 * 60_000;
const MAX_PER_WINDOW = 5;
const recent = new Map<string, number[]>();

function limited(ip: string) {
  const now = Date.now();
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  hits.push(now);
  recent.set(ip, hits);
  if (recent.size > 5000) recent.clear();
  return hits.length > MAX_PER_WINDOW;
}

/**
 * Forwards a demo request to DEMO_WEBHOOK_URL. Without that variable the route
 * answers 503, so the form can never report a success that did not happen.
 */
export async function POST(req: Request) {
  const target = process.env.DEMO_WEBHOOK_URL;
  if (!target) return NextResponse.json({ error: "not_configured" }, { status: 503 });

  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== req.headers.get("host")) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  if (Number(req.headers.get("content-length") ?? 0) > 10_000) return NextResponse.json({ error: "too_large" }, { status: 413 });
  if (limited(req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown")) return NextResponse.json({ error: "rate_limited" }, { status: 429 });

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const { data, errors } = parseDemoRequest(body);
  if (Object.keys(errors).length) return NextResponse.json({ error: "invalid", fields: errors }, { status: 422 });
  // Honeypot: people never see this field. Rejected openly rather than faking success.
  if (body?.website) return NextResponse.json({ error: "invalid" }, { status: 422 });

  const locale = hasLocale(routing.locales, body?.locale) ? body.locale : routing.defaultLocale;
  try {
    const res = await fetch(target, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(process.env.DEMO_WEBHOOK_TOKEN ? { authorization: `Bearer ${process.env.DEMO_WEBHOOK_TOKEN}` } : {}),
      },
      body: JSON.stringify({ ...data, locale, receivedAt: new Date().toISOString() }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`Webhook answered ${res.status}`);
  } catch (err) {
    console.error("Demo request could not be delivered:", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "delivery_failed" }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
