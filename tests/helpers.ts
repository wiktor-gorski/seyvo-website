import { expect, type Page } from "@playwright/test";
import de from "../src/content/de";
import en from "../src/content/en";
import fr from "../src/content/fr";
import it from "../src/content/it";

export const content = { de, en, fr, it };
export const LOCALES = ["de", "en", "fr", "it"] as const;

/** Collects everything the browser complains about; assert with `expect(errors).toEqual([])`. */
export function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => {
    // Software rendering in CI reports slow GPU read-backs; that is not a page problem.
    if (m.type() === "error" || (m.type() === "warning" && !/GPU stall|GL Driver|swiftshader/i.test(m.text()))) errors.push(`${m.type()}: ${m.text()}`);
  });
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`);
  });
  return errors;
}

/** Scrolls through the whole page the way a visitor would. */
export async function walk(page: Page, pause = 60) {
  await page.evaluate(async (pause) => {
    const step = innerHeight * 0.7;
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      scrollTo({ top: y, behavior: "instant" });
      await new Promise((r) => setTimeout(r, pause));
    }
  }, pause);
}

/** Text elements that stick out of the viewport or are cut off by their own box. */
export async function layoutProblems(page: Page) {
  return page.evaluate(() => {
    const out: string[] = [];
    const vw = document.documentElement.clientWidth;
    if (document.documentElement.scrollWidth > vw) out.push(`page scrolls sideways: ${document.documentElement.scrollWidth} > ${vw}`);
    for (const el of document.querySelectorAll<HTMLElement>("h1,h2,h3,h4,p,li,a,button,dt,dd,label,strong")) {
      if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || el.closest(".agent-label,.team,.tasks,.form__trap,.skip,.sr-only,[data-state=next],[data-state=done]")) continue;
      const range = document.createRange();
      range.selectNodeContents(el);
      const r = range.getBoundingClientRect();
      if (r.width === 0) continue;
      if (r.right > vw + 1 || r.left < -1) out.push(`${el.tagName}.${el.className} "${el.textContent?.slice(0, 40)}" ${Math.round(r.left)}–${Math.round(r.right)}`);
    }
    return out;
  });
}

export async function finishDemo(page: Page, locale: (typeof LOCALES)[number] = "de") {
  const c = content[locale].demo;
  const demo = page.locator("#demo");
  const next = demo.getByRole("button", { name: c.controls.next });
  for (let i = 0; i < 5; i++) await next.click();
  await expect(demo.getByRole("button", { name: c.approval.approve })).toBeVisible();
  await expect(next).toBeDisabled(); // nothing continues without a person
  await demo.getByRole("radio").nth(2).click();
  await demo.getByRole("button", { name: c.approval.approve }).click();
  await expect(demo.getByText(c.confirm.simulated)).toBeVisible();
  await next.click();
  await expect(demo.getByText(c.record.done)).toBeVisible();
}
