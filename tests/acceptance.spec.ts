import { expect, test } from "@playwright/test";
import { content, finishDemo, LOCALES, watchErrors } from "./helpers";

const de = content.de;

test("1 · normal visit in German: hero, demo, agent, CTA", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/");
  await expect(page).toHaveURL(/\/de$/);
  for (const line of de.hero.title) await expect(page.getByRole("heading", { level: 1 })).toContainText(line);
  await page.getByRole("link", { name: de.hero.secondary }).click();
  await expect(page.locator("#demo")).toBeInViewport();
  await finishDemo(page);

  const tab = page.getByRole("tab", { name: de.agents.items.research.name });
  await tab.click();
  await expect(tab).toHaveAttribute("aria-selected", "true");
  await expect(page.getByText(de.agents.items.research.role)).toBeVisible();

  await page.locator(".final").getByRole("button", { name: de.common.demoCta }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  expect(errors).toEqual([]);
});

test("1b · the demo plays, pauses, steps back and restarts", async ({ page }) => {
  await page.goto("/de");
  const demo = page.locator("#demo");
  const k = de.demo.controls;
  await demo.scrollIntoViewIfNeeded();
  await demo.locator(".work__start").click();
  await demo.locator(".win").evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" }));
  const count = demo.locator(".ctrl__count");
  await expect(count).toHaveText(/ 2 /, { timeout: 15_000 }); // advances on its own
  await demo.getByRole("button", { name: k.pause }).click();
  const at = await count.textContent();
  await page.waitForTimeout(6000);
  await expect(count).toHaveText(at!);
  await demo.getByRole("button", { name: k.prev }).click();
  await expect(count).toHaveText(/ 1 /);
  await demo.getByRole("button", { name: k.next }).click();
  await demo.getByRole("button", { name: k.restart }).click();
  await expect(count).toHaveText(/ 1 /);
});

test("2 · mobile 390 px: menu, demo, agents and CTA by touch", async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: "de-CH" });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto("/de");
  await page.locator(".header__burger").tap();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("dialog").getByRole("link", { name: de.nav.security }).tap();
  await expect(page.locator("#security")).toBeInViewport();
  await finishDemo(page);
  await page.getByRole("tab", { name: de.agents.items.sales.name }).tap();
  await expect(page.getByText(de.agents.items.sales.role)).toBeVisible();
  await page.locator(".final").getByRole("button", { name: de.common.demoCta }).tap();
  await expect(page.getByRole("dialog")).toBeVisible();
  expect(errors).toEqual([]);
  await ctx.close();
});

test("4 · without WebGL the still images carry the page", async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  const errors = watchErrors(page);
  await page.goto("/de");
  await expect(page.locator("html")).toHaveAttribute("data-core", "static");
  const still = page.locator(".core-stage--hero img");
  await expect(still).toBeVisible();
  expect(await still.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(300);
  await finishDemo(page);
  await page.locator("#features").getByRole("tab").last().click();
  await expect(page.getByText(de.agents.items.knowledge.role)).toBeVisible();
  // three.js reports the missing context itself; anything else would be ours
  expect(errors.filter((e) => !/WebGL/i.test(e))).toEqual([]);
});

test("4b · WebGL on: the live core replaces the stills", async ({ browser }) => {
  const page = await browser.newPage();
  const errors = watchErrors(page);
  await page.goto("/de?gl=force");
  await expect(page.locator("html")).toHaveAttribute("data-core", "live", { timeout: 30_000 });
  expect(errors).toEqual([]);
  await page.close();
});

test("5 · reduced motion: no scroll scenes, no autoplay, everything readable", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  await page.goto("/de");
  await page.waitForTimeout(800);
  const ratio = await page.locator(".problem").evaluate((e) => e.getBoundingClientRect().height / innerHeight);
  expect(ratio).toBeLessThan(1.8); // not pinned
  for (const t of de.problem.tasks) await expect(page.getByText(t.result, { exact: true })).toBeVisible();
  expect(await page.locator(".pin-spacer").count()).toBe(0);
  const running = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running" && Number(a.effect?.getComputedTiming().duration) > 50).length);
  expect(running).toBe(0);
  await page.locator(".work__start").click();
  const count = page.locator(".ctrl__count");
  const at = await count.textContent();
  await page.waitForTimeout(5000);
  await expect(count).toHaveText(at!);
  await ctx.close();
});

test("6 · language switch keeps the section and localises everything", async ({ page }) => {
  await page.goto("/de#security");
  for (const l of ["en", "fr", "it"] as const) {
    await page.locator(".header__locales").getByRole("link", { name: l === "en" ? "English" : l === "fr" ? "Français" : "Italiano" }).click();
    await expect(page).toHaveURL(new RegExp(`/${l}#security$`));
    await expect(page.locator("html")).toHaveAttribute("lang", new RegExp(`^${l}`));
    await expect(page).toHaveTitle(content[l].meta.title);
    await expect(page.locator("#security")).toBeInViewport();
  }
  await page.goto("/");
  await expect(page).toHaveURL(/\/it$/); // choice is remembered
});

test("6b · metadata, hreflang and canonical per language", async ({ page }) => {
  for (const l of LOCALES) {
    await page.goto(`/${l}`);
    expect(await page.locator("h1").count()).toBe(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(`/${l}$`));
    expect(await page.locator('link[rel="alternate"][hreflang]').count()).toBe(5);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", content[l].meta.description);
    const og = await page.locator('meta[property="og:image"]').first().getAttribute("content");
    expect((await page.request.get(new URL(og!).pathname)).status()).toBe(200);
  }
});

test("7 · every integration is marked as planned", async ({ page }) => {
  for (const l of LOCALES) {
    await page.goto(`/${l}`);
    const c = content[l].integrations;
    const rows = page.locator(".integrations").getByRole("tab");
    const badges = page.locator(".integrations").getByText(content[l].common.planned, { exact: true });
    expect(await badges.count()).toBe(c.items.length);
    expect(await rows.count()).toBe(c.items.length);
  }
});

test("no invented contact data, phone links or placeholder links", async ({ page }) => {
  for (const l of LOCALES) {
    await page.goto(`/${l}`);
    expect(await page.locator('a[href^="tel:"], a[href^="mailto:"], a[href="#"], a:not([href])').count()).toBe(0);
    const text = await page.locator("body").innerText();
    expect(text).not.toMatch(/lorem ipsum|ß|\d+\s?%/i);
    // every on-page link has a target
    const missing = await page.evaluate(() => [...document.querySelectorAll<HTMLAnchorElement>('a[href*="#"]')].filter((a) => a.hash && !document.querySelector(a.hash)).map((a) => a.hash));
    expect(missing).toEqual([]);
  }
});

test("unknown pages answer 404", async ({ page }) => {
  expect((await page.goto("/de/gibt-es-nicht"))?.status()).toBe(404);
});

test("8 · section order, one CTA wording, and every CTA opens the request", async ({ page }) => {
  for (const l of LOCALES) {
    await page.goto(`/${l}?gl=off`);
    const c = content[l];
    const order = await page.locator("main > section").evaluateAll((s) => s.map((e) => e.className.split(" ")[0]));
    expect(order).toEqual(["hero", "problem", "demo", "solution", "agents", "cases", "benefits", "knowledge", "integrations", "security", "process", "faq", "final"]);
    const ctas = page.locator("main .btn--primary");
    expect(await ctas.count()).toBe(4); // hero, demo, industries, final
    for (const b of await ctas.all()) {
      await expect(b).toHaveText(c.common.demoCta);
      await b.click();
      await expect(page.getByRole("dialog")).toBeVisible();
      await page.keyboard.press("Escape");
    }
    for (const g of c.security.status.groups) await expect(page.locator("#security").getByText(g.label, { exact: true })).toBeVisible();
  }
});

test("9 · every navigation entry reaches its section", async ({ browser }) => {
  const page = await browser.newPage({ reducedMotion: "reduce", viewport: { width: 1280, height: 800 } });
  await page.goto("/de?gl=off");
  for (const a of await page.locator(".header__nav a").all()) {
    const target = (await a.getAttribute("href"))!;
    await a.click();
    await expect(page).toHaveURL(new RegExp(`${target}$`));
    await expect(page.locator(target)).toBeInViewport();
  }
  await page.close();
});

test("10 · credit line is the last footer element in every language", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  for (const l of LOCALES) {
    await page.goto(`/${l}?gl=off`);
    const credit = page.locator("footer > :last-child");
    await expect(credit).toHaveText("Website by Peakvio");
    const link = credit.getByRole("link", { name: "Peakvio" });
    await expect(link).toHaveAttribute("href", "https://peakvio.ch");
    await expect(link).toHaveAttribute("target", "_blank");
    await link.scrollIntoViewIfNeeded();
    await expect(link).toBeInViewport({ ratio: 1 });
    await expect.poll(() => link.locator("img").evaluate((i: HTMLImageElement) => i.naturalWidth)).toBe(64);
  }
});
