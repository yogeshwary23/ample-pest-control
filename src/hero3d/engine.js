import { THREE, smooth, textureLibrary } from "./kit.js";
import { exterior } from "./scenes/exterior.js";
import { ants } from "./scenes/ants.js";
import { kitchen } from "./scenes/kitchen.js";
import { wardrobe } from "./scenes/wardrobe.js";
import { mosquitoes } from "./scenes/mosquitoes.js";
import { createFinale } from "./finale.js";

const WIPE = 0.55;
/** The finale (the shield and the pest-by-pest protection) is nine seconds long. */
const FINALE = 14.8;
export const DURATION = FINALE + 9;
const builders = { exterior, ants, kitchen, wardrobe, mosquitoes };

/** One loop. It opens straight on the cockroaches, already running, and ends on the finale. */
const TIMELINE = [
  { scene: "kitchen", from: 0, local: (t) => t },
  { scene: "wardrobe", from: 3.7, local: (t) => t - 3.7 },
  { scene: "mosquitoes", from: 7.4, local: (t) => t - 7.4 },
  { scene: "ants", from: 11.1, local: (t) => t - 11.1 },
  { scene: "exterior", from: FINALE, local: (t) => t - FINALE },
];

/** When each explanation is on screen, in seconds of the loop. */
const CAPTIONS = [
  ["kitchen", 0.2, 3.7],
  ["wardrobe", 3.95, 7.4],
  ["mosquitoes", 7.65, 11.1],
  ["ants", 11.35, FINALE],
  ["shield", FINALE + 0.9, DURATION - 0.4],
];

// Sharp on dense screens first; a device that cannot keep up steps down.
const TIERS = [
  { ratio: 2, maxWidth: 2560, shadows: true },
  { ratio: 1.75, maxWidth: 1920, shadows: true },
  { ratio: 1, maxWidth: 1366, shadows: false },
];

const nextTask = () => new Promise((resolve) => setTimeout(resolve, 0));

/**
 * Real-time hero film rendered into `container`.
 * `focus` says where the subject sits: its centre and the share of the width it may use.
 * `stopped` lets the caller abandon the build if the page moves on.
 *
 * @param {{ container: HTMLElement, assets?: string, tier?: number, focus?: { x: number, y?: number, width: number },
 *   onFail?: (reason: string) => void, onCaption?: (id: string) => void, stopped?: () => boolean }} options
 */
export async function createHero({ container, assets = "/hero3d", tier = 0, focus = { x: 0.5, width: 1 }, onFail = () => {}, onCaption = () => {}, stopped = () => false }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  const overlay = document.createElement("canvas");
  const overlayContext = overlay.getContext("2d");
  for (const canvas of [renderer.domElement, overlay]) {
    Object.assign(canvas.style, { position: "absolute", inset: "0", width: "100%", height: "100%", display: "block" });
    container.appendChild(canvas);
  }
  overlay.style.visibility = "hidden";
  // A fine lime line leads each change of scene.
  const edge = document.createElement("div");
  Object.assign(edge.style, { position: "absolute", top: "0", bottom: "0", width: "3px", background: "#a6ce39", boxShadow: "0 0 14px #a6ce39", visibility: "hidden" });
  container.appendChild(edge);

  const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 500);
  const tex = textureLibrary(assets);
  // Download all the texture images in parallel now, rather than one scene after another.
  tex.preload(["paving", "grass", "concrete", "granite", "oak", "plaster-n", "timber"]);
  const scenes = {};
  let width = 1, height = 1, level = tier, time = 0, raf = 0, last = 0, fadeKey = -1, disposed = false;
  let frames = 0, spent = 0, caption = "", looped = false;

  const applyTier = () => {
    const { ratio, maxWidth, shadows } = TIERS[level];
    width = Math.max(1, container.clientWidth);
    height = Math.max(1, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, ratio, maxWidth / width));
    renderer.setSize(width, height, false);
    renderer.shadowMap.enabled = shadows;
    overlay.width = renderer.domElement.width;
    overlay.height = renderer.domElement.height;
    fadeKey = -1;
  };

  const renderShot = (entry, t) => {
    const shot = scenes[entry.scene];
    const local = entry.local(t);
    shot.update(local);
    const { pos, target, fw, fh } = shot.view(local, focus.width > 0.99);
    camera.position.copy(pos);
    camera.lookAt(target);
    const aspect = width / height;
    const distance = pos.distanceTo(target);
    const tall = Math.max(fh, fw / (aspect * focus.width));
    camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(tall / 2 / distance));
    camera.aspect = aspect;
    camera.near = distance / 60;
    camera.far = distance * 14;
    // Slide the lens so the subject sits beside the headline instead of behind it.
    // In the close-ups on wide screens the subject also sits higher, leaving the lower centre to the explanation.
    const y = entry.scene !== "exterior" && focus.width < 0.99 ? 0.38 : focus.y ?? 0.5;
    camera.setViewOffset(width, height, (0.5 - focus.x) * width, (0.5 - y) * height, width, height);
    renderer.render(shot.scene, camera);
    // The pest-by-pest protection sequence is drawn over the finale.
    if (entry.scene === "exterior") finale.draw(local, camera, width, height, focus);
  };

  const draw = (t) => {
    time = ((t % DURATION) + DURATION) % DURATION;
    let i = TIMELINE.length - 1;
    while (TIMELINE[i].from > time) i--;
    const entry = TIMELINE[i];
    const since = time - entry.from;
    // Scenes change with a wipe: each side of the line shows one sharp frame, never two blended together.
    // The finale gives way to the cockroaches with the same wipe, but only once the loop has come round:
    // the very first frame is the cockroaches themselves, with no transition before them.
    const wiping = (i > 0 || looped) && since < WIPE;
    if (wiping && fadeKey !== i) {
      renderShot(i > 0 ? TIMELINE[i - 1] : TIMELINE[TIMELINE.length - 1], i > 0 ? entry.from : DURATION);
      overlayContext.drawImage(renderer.domElement, 0, 0, overlay.width, overlay.height);
      fadeKey = i;
    }
    const swept = wiping ? smooth(since / WIPE) * 100 : 0;
    overlay.style.visibility = edge.style.visibility = wiping ? "visible" : "hidden";
    overlay.style.clipPath = `inset(0 0 0 ${swept}%)`;
    edge.style.left = `${swept}%`;
    renderShot(entry, time);
    const next = CAPTIONS.find(([, from, to]) => time >= from && time < to)?.[0] ?? "";
    if (next !== caption) {
      caption = next;
      onCaption(caption);
    }
  };

  let finale;
  // The badge font loads while the scenes are built, not after.
  const fontReady = Promise.resolve(document.fonts?.load('600 42px "Plus Jakarta Sans Variable"')).catch(() => {});
  performance.mark("hero:build-start");
  for (const [name, build] of Object.entries(builders)) {
    if (stopped()) break;
    scenes[name] = await build({ renderer, tex });
    await nextTask();
  }
  performance.mark("hero:scenes-built");
  if (!stopped()) {
    await fontReady;
    finale = createFinale(renderer);
    await nextTask();
  }
  if (stopped()) {
    renderer.dispose();
    renderer.forceContextLoss();
    renderer.domElement.remove();
    overlay.remove();
    edge.remove();
    return null;
  }
  applyTier();
  caption = "";
  await finale.prepare();
  performance.mark("hero:finale-ready");
  // Only the opening scene (the cockroaches) has to be ready before the film starts, so a cold GPU does not keep the
  // visitor waiting on every scene's shaders. The others compile in the background while the cockroaches play.
  await renderer.compileAsync(scenes[TIMELINE[0].scene].scene, camera);
  performance.mark("hero:compiled");
  draw(0);
  (async () => {
    for (const name of new Set(TIMELINE.slice(1).map((entry) => entry.scene))) {
      if (disposed) return;
      try { await renderer.compileAsync(scenes[name].scene, camera); } catch { /* compiled on first sight instead */ }
      await nextTask();
    }
  })();
  performance.mark("hero:ready");

  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    if (!last) { last = now; return; }
    const elapsed = now - last;
    if (elapsed < 31) return; // 30 frames a second is plenty and spares batteries.
    last = now;
    const next = time + Math.min(elapsed, 100) / 1000;
    if (next >= DURATION) looped = true;
    draw(next);
    // Step the quality down if this device cannot keep up, and give up below that.
    if (elapsed < 500) { spent += elapsed; frames++; }
    if (frames === 75) {
      const average = spent / frames;
      frames = spent = 0;
      if (average > 48 && level < TIERS.length - 1) { level++; applyTier(); }
      else if (average > 90) { cancelAnimationFrame(raf); raf = 0; onFail("too-slow"); }
    }
  };

  const onContextLost = (event) => { event.preventDefault(); if (!disposed) onFail("context-lost"); };
  renderer.domElement.addEventListener("webglcontextlost", onContextLost);
  const resizer = new ResizeObserver(() => { applyTier(); draw(time); });
  resizer.observe(container);

  return {
    play() { if (!raf && !disposed) { last = 0; raf = requestAnimationFrame(frame); } },
    pause() { cancelAnimationFrame(raf); raf = 0; },
    seek: draw,
    setFocus(next) { focus = next; fadeKey = -1; draw(time); },
    stats: () => ({ level, calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, gpu: gpuName(renderer) }),
    dispose() {
      disposed = true;
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      this.pause();
      resizer.disconnect();
      for (const shot of Object.values(scenes)) {
        shot.scene.traverse((o) => {
          o.geometry?.dispose();
          for (const material of [o.material].flat().filter(Boolean)) {
            for (const value of Object.values(material)) if (value?.isTexture) value.dispose();
            material.dispose();
          }
        });
      }
      finale.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
      overlay.remove();
      edge.remove();
    },
  };
}

function gpuName(renderer) {
  const gl = renderer.getContext();
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  return info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
}
