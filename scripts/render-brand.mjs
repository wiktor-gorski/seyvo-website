/**
 * Generates every logo file, favicon and social image from one definition.
 * The bars below mirror src/components/brand/Mark.tsx.
 * Usage: npm run assets:brand (after npm run assets:posters)
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { chromium } from "@playwright/test";

const root = new URL("..", import.meta.url).pathname;
const brand = `${root}public/brand/`;
await mkdir(brand, { recursive: true });

const BARS = [[8, 4, 36, 8], [8, 14, 8, 14], [18, 20, 12, 8], [32, 20, 8, 14], [4, 36, 36, 8]];
const bars = (fill, inner = fill) => BARS.map(([x, y, w, h], i) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1" fill="${i === 2 ? inner : fill}"/>`).join("");
const word = (color) => `<g fill="none" stroke="${color}" stroke-width="3.4"><path d="M18 1.7H1.7V10H16.3V18.3H0"/><path d="M25 1.7H41M25 10H39M25 18.3H41"/><path d="M46.6 0 55 11.2 63.4 0M55 10V20"/><path d="M69.6 0 78.4 17.4 87.2 0" stroke-linejoin="bevel"/><path d="M95.7 1.7H116.3V18.3H95.7Z"/></g>`;
const svg = (vb, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" role="img" aria-label="SEYVO">${body}</svg>\n`;
const lockup = (c, i) => svg("0 0 196 48", `${bars(c, i)}<g transform="translate(62 11.6) scale(1.12)">${word(c)}</g>`);

const tile = (r) => svg("0 0 64 64", `<rect width="64" height="64" rx="${r}" fill="#0b0d12"/><g transform="translate(9 9) scale(.958)">${bars("#f5f7fa", "#6de5ff")}</g>`);
const files = {
  "seyvo-mark.svg": svg("0 0 48 48", bars("#f5f7fa", "#6de5ff")),
  "seyvo-mark-black.svg": svg("0 0 48 48", bars("#050608")),
  "seyvo-mark-white.svg": svg("0 0 48 48", bars("#ffffff")),
  "seyvo-logo.svg": lockup("#f5f7fa", "#6de5ff"),
  "seyvo-logo-black.svg": lockup("#050608"),
  "seyvo-logo-white.svg": lockup("#ffffff"),
};
for (const [name, data] of Object.entries(files)) await writeFile(brand + name, data);
await writeFile(`${root}src/app/icon.svg`, tile(14));

const browser = await chromium.launch();
const page = await browser.newPage();
const shot = async (html, w, h, path) => {
  await page.setViewportSize({ width: w, height: h });
  await page.setContent(html);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(60);
  return page.screenshot({ path, omitBackground: true });
};
const icon = (size, r, path) => shot(`<style>body{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${tile(r)}`, size, size, path);
await icon(192, 0, `${brand}icon-192.png`);
await icon(512, 0, `${brand}icon-512.png`);
await icon(180, 0, `${root}src/app/apple-icon.png`);

// favicon.ico: a container around 16, 32 and 48 px PNGs
const sizes = [16, 32, 48];
const pngs = [];
for (const s of sizes) pngs.push(await icon(s, 12));
const head = Buffer.alloc(6 + 16 * sizes.length);
head.writeUInt16LE(1, 2);
head.writeUInt16LE(sizes.length, 4);
let offset = head.length;
sizes.forEach((s, i) => {
  const o = 6 + i * 16;
  head.writeUInt8(s, o);
  head.writeUInt8(s, o + 1);
  head.writeUInt16LE(1, o + 4);
  head.writeUInt16LE(32, o + 6);
  head.writeUInt32LE(pngs[i].length, o + 8);
  head.writeUInt32LE(offset, o + 12);
  offset += pngs[i].length;
});
await writeFile(`${root}src/app/favicon.ico`, Buffer.concat([head, ...pngs]));

// Open Graph images, one per language. Headlines come from the content files.
const b64 = async (p) => (await readFile(root + p)).toString("base64");
const font = await b64("src/fonts/HostGrotesk-latin.woff2");
const core = await b64("public/core/hero.webp");
for (const locale of ["de", "en", "fr", "it"]) {
  const source = await readFile(`${root}src/content/${locale}.ts`, "utf8");
  const lines = JSON.parse(source.match(/hero: \{[\s\S]*?title: (\[.*?\])/)[1]);
  await shot(
    `<style>@font-face{font-family:H;src:url(data:font/woff2;base64,${font});font-weight:300 800}
    body{margin:0;width:1200px;height:630px;background:#050608;color:#f5f7fa;font-family:H;position:relative;overflow:hidden}
    img{position:absolute;right:-70px;top:-55px;width:740px}h1{position:absolute;left:72px;bottom:64px;margin:0;font-size:92px;line-height:.98;letter-spacing:-.035em;font-weight:500}
    .l{position:absolute;left:72px;top:62px;width:210px}</style><img src="data:image/webp;base64,${core}"><div class="l">${lockup("#f5f7fa", "#6de5ff")}</div><h1>${lines.join("<br>")}</h1>`,
    1200, 630, `${brand}og-${locale}.png`,
  );
}
await browser.close();
console.log("Brand assets written.");
