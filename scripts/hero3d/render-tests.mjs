/**
 * Renders the test stills (house, termite, mosquito) with the same real-time pipeline the site would use.
 *   npm install --no-save three@0.180 puppeteer-core esbuild
 *   node scripts/hero3d/fetch-assets.mjs
 *   node scripts/hero3d/render-tests.mjs [house termite mosquito]
 * Images are written to assets-incoming/test-renders. Nothing here is part of the website.
 */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const require = createRequire(path.join(process.env.RENDER_MODULES || root, "package.json"));
const load = async (name) => import(pathToFileURL(require.resolve(name)).href);
const esbuild = await load("esbuild");
const puppeteer = (await load("puppeteer-core")).default;

const names = process.argv.slice(2).length ? process.argv.slice(2) : ["house", "termite", "mosquito"];
const assets = path.join(root, "assets-incoming/polyhaven");
const out = path.join(root, "assets-incoming/test-renders");
fs.mkdirSync(out, { recursive: true });

const bundle = await esbuild.build({
  entryPoints: [path.join(here, "main.js")], bundle: true, write: false, format: "iife",
  nodePaths: [path.join(process.env.RENDER_MODULES || root, "node_modules")],
});

const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split("?")[0]);
  if (url === "/") return res.end("<!doctype html><body style='margin:0'></body>");
  const file = path.join(assets, url);
  if (!file.startsWith(assets) || !fs.existsSync(file)) { res.statusCode = 404; return res.end(); }
  fs.createReadStream(file).pipe(res);
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));

const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true, protocolTimeout: 0,
  args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--disable-gpu-watchdog"],
});
for (const name of names) {
  const page = await browser.newPage();
  page.on("pageerror", (e) => console.error(name, e.message));
  page.on("console", (m) => m.type() === "error" && console.error(name, m.text().slice(0, 300)));
  await page.goto(`http://127.0.0.1:${server.address().port}/`);
  await page.addScriptTag({ content: bundle.outputFiles[0].text });
  const started = Date.now();
  const images = await page.evaluate((n) => window.renderTest(n), name);
  for (const [key, url] of Object.entries(images)) fs.writeFileSync(path.join(out, `${key}.jpg`), Buffer.from(url.split(",")[1], "base64"));
  console.log(name, Object.keys(images).join(", "), `${Math.round((Date.now() - started) / 1000)}s`);
  await page.close();
}
await browser.close();
server.close();
