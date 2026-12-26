import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { content, LOCALES, walk } from "./helpers";

const scan = async (page: import("@playwright/test").Page) => {
  const { violations } = await new AxeBuilder({ page: page as never }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]).analyze();
  return violations.map((v) => `${v.id}: ${v.nodes.slice(0, 4).map((n) => n.target.join(" ")).join(" | ")} ${v.nodes[0].any[0]?.message ?? ""}`);
};

for (const locale of LOCALES)
  for (const width of [390, 1440])
    test(`axe ${locale} ${width}px`, async ({ browser }) => {
      const ctx = await browser.newContext({ viewport: { width, height: 900 } });
      const page = await ctx.newPage();
      await page.goto(`/${locale}?gl=off`);
      await walk(page, 120);
      await page.waitForTimeout(1200);
      expect(await scan(page)).toEqual([]);
      await ctx.close();
    });

test("axe: open dialog, selected agent, approval step, legal pages", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  await page.goto("/de?gl=off");
  for (const t of await page.locator("#features").getByRole("tab").all()) {
    await t.click();
    expect(await scan(page)).toEqual([]);
  }
  for (let i = 0; i < 5; i++) await page.locator("#demo").getByRole("button", { name: content.de.demo.controls.next }).click();
  expect(await scan(page)).toEqual([]);
  // In booking mode the CTA leaves the page; there is no dialog to scan.
  if (process.env.DEMO_MODE !== "booking") {
    await page.locator(".hero .btn--primary").click();
    expect(await scan(page)).toEqual([]);
  }
  for (const p of ["impressum", "datenschutz"]) {
    await page.goto(`/de/${p}`);
    expect(await scan(page)).toEqual([]);
  }
  await ctx.close();
});

test("keyboard: skip link, visible focus, FAQ and tabs by arrow keys", async ({ page }) => {
  await page.goto("/de?gl=off");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: content.de.common.skip });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press("Tab");
  expect(await page.evaluate(() => getComputedStyle(document.activeElement!).outlineStyle)).not.toBe("none");

  const tabs = page.locator("#features").getByRole("tab");
  await tabs.first().focus();
  await page.keyboard.press("ArrowDown");
  await expect(tabs.nth(1)).toBeFocused();

  const q = page.locator("#faq").getByRole("button").nth(1);
  await q.focus();
  await page.keyboard.press("Enter");
  await expect(q).toHaveAttribute("aria-expanded", "true");
});
