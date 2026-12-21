/**
 * Composes the home-page hero artwork from licensed photographs (no AI imagery):
 * a house cut out and set in a garden, a protective shield drawn over it, and pests kept outside.
 * Sources and licences are listed in public/images/ASSET-SOURCES.md.
 *
 *   npm install --no-save puppeteer-core
 *   node scripts/render-hero/compose.mjs
 *
 * Needs Google Chrome (set CHROME_PATH if it is not in the default Windows location).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";
import { drawScene } from "./draw.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
// Resolve tools from RENDER_MODULES (a folder with node_modules) or from the project.
const require = createRequire(path.join(process.env.RENDER_MODULES || root, "package.json"));
const load = async (name) => (await import(pathToFileURL(require.resolve(name)).href));

const puppeteer = (await load("puppeteer-core")).default;
const sharp = (await load("sharp")).default;

const dataUrl = (file) => `data:image/${path.extname(file).slice(1).replace("jpg", "jpeg")};base64,${fs.readFileSync(file).toString("base64")}`;
const images = {
  house: dataUrl(path.join(here, "sources/house.jpg")),
  garden: dataUrl(path.join(here, "sources/garden.jpg")),
  termite: dataUrl(path.join(here, "sources/termite.jpg")),
  ...Object.fromEntries(["cockroach", "mosquito", "ant"].map((n) => [n, dataUrl(path.join(root, `public/images/pests/${n}.webp`))])),
};

const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
const page = await browser.newPage();
await page.setContent("<!doctype html><body></body>");
const layers = await page.evaluate(drawScene, images);
await browser.close();

const outDir = process.env.PREVIEW_DIR || path.join(root, "public/images/hero");
fs.mkdirSync(outDir, { recursive: true });
for (const [name, url] of Object.entries(layers)) {
  const png = Buffer.from(url.split(",")[1], "base64");
  for (const [suffix, width] of [["", 2400], ["-sm", 1200]]) {
    const info = await sharp(png).resize({ width }).webp({ quality: 80, alphaQuality: 90 }).toFile(path.join(outDir, `hero-${name}${suffix}.webp`));
    console.log(`hero-${name}${suffix}.webp ${Math.round(info.size / 1024)}KB`);
  }
}
if (process.env.PREVIEW_DIR) {
  await sharp(path.join(outDir, "hero-scene.webp")).composite([{ input: path.join(outDir, "hero-flyers.webp") }]).png().toFile(path.join(outDir, "composite.png"));
}
