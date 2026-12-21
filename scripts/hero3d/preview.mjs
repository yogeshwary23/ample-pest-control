/**
 * Renders the website's hero film at chosen moments and saves screenshots for review.
 *   npm install --no-save puppeteer-core esbuild
 *   node scripts/hero3d/preview.mjs [outDir] [times, e.g. 1,4.5,8] [width height]
 */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const modules = process.env.RENDER_MODULES || root;
const require = createRequire(path.join(modules, "package.json"));
const load = async (name) => import(pathToFileURL(require.resolve(name)).href);
const esbuild = await load("esbuild");
const puppeteer = (await load("puppeteer-core")).default;

const [out = path.join(root, "assets-incoming/preview"), times = "1.5,4.8,8.2,11.8,14.9,18", w = "1440", h = "760"] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const wide = Number(w) >= 900;
const bundle = await esbuild.build({
  stdin: { contents: `import { createHero } from "./src/hero3d/engine.js"; window.createHero = createHero;`, resolveDir: root },
  bundle: true, write: false, format: "iife", minify: true,
  nodePaths: [path.join(root, "node_modules")],
});
console.log("bundle", Math.round(bundle.outputFiles[0].contents.length / 1024), "KB minified");

const assets = path.join(root, "public");
const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split("?")[0]);
  if (url === "/") return res.end("<!doctype html><body style='margin:0;background:#000'><div id='h' style='position:relative;width:100vw;height:100vh'></div></body>");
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
const page = await browser.newPage();
await page.setViewport({ width: Number(w), height: Number(h) });
page.on("pageerror", (e) => console.error("pageerror", e.message));
page.on("console", (m) => ["error", "warn"].includes(m.type()) && console.error(m.type(), m.text().slice(0, 600)));
page.on("response", (r) => r.status() >= 400 && console.error(r.status(), r.url()));
await page.goto(`http://127.0.0.1:${server.address().port}/`);
await page.addScriptTag({ content: bundle.outputFiles[0].text });
const started = Date.now();
await page.evaluate(async (isWide) => {
  window.hero = await window.createHero({ container: document.getElementById("h"), focus: isWide ? { x: 0.66, y: 0.44, width: 0.6 } : { x: 0.5, y: 0.5, width: 1 } });
}, wide);
console.log("ready in", Date.now() - started, "ms");
for (const t of times.split(",").map(Number)) {
  const stats = await page.evaluate((time) => { window.hero.seek(time); return window.hero.stats(); }, t);
  await page.screenshot({ path: path.join(out, `t${String(t).replace(".", "_")}.jpg`), type: "jpeg", quality: 88 });
  console.log("t", t, "calls", stats.calls, "tris", stats.triangles);
}
// Time real playback of the whole loop.
const fps = await page.evaluate(async () => {
  window.hero.seek(0);
  let count = 0;
  const draw = performance.now();
  window.hero.play();
  const raf = () => { count++; if (performance.now() - draw < 8000) requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
  await new Promise((r) => setTimeout(r, 8200));
  window.hero.pause();
  return { animationFramesPerSecond: Math.round(count / 8), ...window.hero.stats() };
});
console.log("playback", JSON.stringify(fps));
await browser.close();
server.close();
