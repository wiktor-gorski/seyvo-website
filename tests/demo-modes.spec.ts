import { expect, test } from "@playwright/test";
import { siteConfig } from "../src/config/site";
import { content, LOCALES } from "./helpers";

/** 3 · What the CTA does without a confirmed booking link. The mode is fixed at build time. */
const mode = process.env.DEMO_MODE ?? "preview";
const m = content.de.modal;

test.beforeEach(async ({ page }) => {
  await page.goto("/de");
});
const open = (page: import("@playwright/test").Page) => page.locator(".hero").getByRole("button", { name: content.de.common.demoCta }).click();

test("preview: validates, but never claims a booking", async ({ page }) => {
  test.skip(mode !== "preview", "needs a DEMO_MODE=preview build");
  const posts: string[] = [];
  page.on("request", (r) => r.method() === "POST" && posts.push(r.url()));
  await open(page);
  const d = page.getByRole("dialog");
  await expect(d.getByText(m.preview.badge)).toBeVisible();
  await d.getByRole("button", { name: m.preview.submit }).click();
  await expect(d.getByText(m.errors.required).first()).toBeVisible();
  await expect(d.getByLabel(m.fields.name, { exact: true })).toBeFocused();
  await d.getByLabel(m.fields.name, { exact: true }).fill("Nora Beispiel");
  await d.getByLabel(m.fields.company).fill("Musterfirma");
  await d.getByLabel(m.fields.email).fill("nora@beispiel");
  await d.getByRole("button", { name: m.preview.submit }).click();
  await expect(d.getByText(m.errors.email)).toBeVisible();
  await d.getByLabel(m.fields.email).fill("nora@beispiel.example");
  await d.getByRole("button", { name: m.preview.submit }).click();
  await expect(d.getByRole("status")).toHaveText(m.preview.result);
  await expect(d.getByText(m.success.title)).toHaveCount(0);
  expect(posts).toEqual([]);
});

test("closed: honest notice without a form", async ({ page }) => {
  test.skip(mode !== "closed", "needs a DEMO_MODE=closed build");
  await open(page);
  const d = page.getByRole("dialog");
  await expect(d.getByRole("heading", { name: m.closed.title })).toBeVisible();
  await expect(d.locator("input")).toHaveCount(0);
  await d.getByRole("link").click();
  await expect(d).toBeHidden();
  await expect(page.locator("#demo")).toBeInViewport();
});

test("form: reports failure when nothing is configured to receive it", async ({ page }) => {
  test.skip(mode !== "form", "needs a DEMO_MODE=form build without DEMO_WEBHOOK_URL");
  await open(page);
  const d = page.getByRole("dialog");
  await d.getByLabel(m.fields.name, { exact: true }).fill("Nora Beispiel");
  await d.getByLabel(m.fields.company).fill("Musterfirma");
  await d.getByLabel(m.fields.email).fill("nora@beispiel.example");
  await d.getByRole("button", { name: m.submit }).click();
  await expect(d.getByText(m.failure)).toBeVisible();
  await expect(d.getByText(m.success.title)).toHaveCount(0);
});

test("the API refuses to accept requests without a receiver", async ({ request }) => {
  const res = await request.post("/api/demo", { data: { name: "a", company: "c", email: "a@b.example" } });
  expect(res.status()).toBe(503);
});

test("booking: every CTA leads to the confirmed booking page", async ({ page }) => {
  test.skip(mode !== "booking", "needs a DEMO_MODE=booking build");
  for (const l of LOCALES) {
    await page.goto(`/${l}`);
    const ctas = page.locator(".btn--primary", { hasText: content[l].common.demoCta });
    expect(await ctas.count()).toBeGreaterThanOrEqual(5);
    for (const a of await ctas.all()) await expect(a).toHaveAttribute("href", siteConfig.bookingUrl);
    await expect(page.getByText(content[l].final.booking)).toBeVisible();
  }
  await page.route("https://calendar.app.google/**", (r) => r.fulfill({ contentType: "text/html", body: "ok" }));
  await page.locator(".hero .btn--primary").click();
  await expect(page).toHaveURL(siteConfig.bookingUrl);
});
