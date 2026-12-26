import { expect, test } from "@playwright/test";
import { layoutProblems, LOCALES, walk } from "./helpers";

const SIZES = [[320, 640], [375, 667], [390, 844], [430, 932], [768, 1024], [1024, 768], [1200, 800], [1280, 720], [1440, 900], [1920, 1080]] as const;

for (const [width, height] of SIZES)
  for (const locale of LOCALES)
    test(`layout ${width}px ${locale}`, async ({ browser }) => {
      const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 800 });
      await page.goto(`/${locale}?gl=off`);
      await walk(page);
      await page.waitForTimeout(900);
      expect(await layoutProblems(page)).toEqual([]);
      // the headline never disappears below the fold
      await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
      const h1 = (await page.locator("h1").boundingBox())!;
      expect(h1.y).toBeGreaterThan(56);
      expect(h1.y + h1.height).toBeLessThanOrEqual(height);
      await page.close();
    });
