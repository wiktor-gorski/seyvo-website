/**
 * Renders the still images of the core from the real 3D scene, so fallback and
 * WebGL always match. Usage: npm run build && npm start, then npm run assets:posters
 */
import { mkdir } from "node:fs/promises";
import { chromium } from "@playwright/test";
import sharp from "sharp";

const base = process.env.BASE_URL ?? "http://localhost:3000";
const out = new URL("../public/core/", import.meta.url).pathname;
const SIZE = 1400;

/** [file, stage, scroll progress, focused agent] */
const SHOTS = [
  ["hero", "hero", 0, -1],
  ["problem", "problem", 0.95, -1],
  ["solution", "solution", 1, -1],
  ["agents", "agents", 0, -1],
  ["build", "build", 1, -1],
  ["final", "final", 0.6, -1],
  ...["communication", "administration", "organisation", "sales", "research", "knowledge"].map((id, i) => [`agent-${id}`, "agents", 0, i]),
];

await mkdir(out, { recursive: true });
const browser = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
await Promise.all(SHOTS.map(async ([file, stage, p, focus]) => {
  const page = await browser.newPage({ viewport: { width: 500, height: 400 } });
  await page.goto(`${base}/de?gl=force`);
  await page.waitForFunction(() => window.__seyvoCore, null, { timeout: 60_000 });
  const url = await page.evaluate(([s, p, z, f]) => window.__seyvoCore.capture(s, p, z, z, f), [stage, p, SIZE, focus]);
  const png = Buffer.from(url.split(",")[1], "base64");
  // Flattened onto the page background: far smaller than an alpha channel and free of banding.
  const save = (px, name) => sharp(png).resize(px, px).flatten({ background: "#050608" }).webp({ quality: 72, effort: 6 }).toFile(`${out}${name}.webp`);
  const { size } = await save(1000, file);
  if (!file.startsWith("agent-")) await save(600, `${file}-s`);
  console.log(`${file}.webp  ${(size / 1024).toFixed(0)} KB`);
  await page.close();
}));
await browser.close();
