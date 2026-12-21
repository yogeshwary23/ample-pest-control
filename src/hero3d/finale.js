import { THREE, V, clamp, lerp, smooth, span, canvasTexture, environmentMap, sunLight } from "./kit.js";
import { ant, cockroach, termite, mosquito } from "./insects.js";

/** The finale, in seconds from its start: each pest gets its own turn against the shield. */
export const TURNS = { first: 0.6, each: 0.85, hit: 0.75, out: [8.2, 9] };

const DOME = { x: 8.6, y: 10.5, z: 0.4 };

/** Where each pest meets the dome (degrees from the right) and how it is shown in its circle. */
const PESTS = [
  { name: "Ants", angle: 160, side: 1, make: ant, size: 0.41, background: ["#f4ead3", "#cdbd9a"], from: [0.1, 6.2, 3.6], at: [0, 0.35, 0] },
  { name: "Cockroaches", angle: 122, side: 1, make: cockroach, size: 0.255, background: ["#f3ecdd", "#c3b79d"], from: [0.2, 6.4, 3.0], at: [0.1, 0.2, 0] },
  { name: "Termites", angle: 58, side: -1, make: termite, size: 0.215, background: ["#6e4126", "#2c180d"], from: [0.2, 6.2, 3.6], at: [0, 0.3, 0] },
  { name: "Mosquitoes", angle: 20, side: -1, make: mosquito, size: 0.3, background: ["#e9f0d4", "#a9b987"], from: [1.4, 3.2, 6.2], at: [0, 0.85, 0], flies: true },
];

/** A small studio for one pest: it walks (or hovers) in place, facing the house. */
function portrait(renderer, light, pest) {
  const scene = new THREE.Scene();
  scene.background = canvasTexture(128, 128, (c) => {
    const g = c.createRadialGradient(64, 52, 6, 64, 64, 90);
    g.addColorStop(0, pest.background[0]);
    g.addColorStop(1, pest.background[1]);
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  scene.environment = light;
  scene.environmentIntensity = 0.9;
  const body = pest.make();
  body.scale.setScalar(pest.size);
  body.rotation.y = (pest.side > 0 ? 0 : Math.PI) + (pest.flies ? pest.side * -0.45 : pest.side * -0.18);
  scene.add(body);
  if (!pest.flies) {
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.ShadowMaterial({ opacity: 0.28 }));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);
  }
  sunLight(scene, { position: [-2, 6, 3], intensity: 2.4, size: 2.4, mapSize: 512, softness: 3 });
  const camera = new THREE.PerspectiveCamera(24, 1, 0.5, 40);
  camera.position.set(...pest.from);
  camera.lookAt(...pest.at);
  const target = new THREE.WebGLRenderTarget(384, 384, { type: THREE.HalfFloatType, samples: 4 });
  return {
    scene, camera, target,
    animate(t) {
      if (pest.flies) {
        body.userData.pose(t, 1);
        body.position.set(Math.sin(t * 2.3) * 0.08, Math.sin(t * 3.1) * 0.1 - 0.15, 0);
      } else {
        body.userData.walk(t * 4.2);
        body.userData.feel(t);
      }
    },
  };
}

function plate(width, height, draw, geometry = new THREE.PlaneGeometry(2, 2)) {
  const material = new THREE.MeshBasicMaterial({ map: canvasTexture(width, height, draw), transparent: true, depthTest: false, depthWrite: false, toneMapped: false });
  return new THREE.Mesh(geometry, material);
}

const flat = (geometry, color) => new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }));

/**
 * Circular pest badges drawn over the exterior shot. One at a time each appears, walks up to the
 * shield, is stopped with a red cross, and settles back outside.
 */
export function createFinale(renderer) {
  const light = environmentMap(renderer, { sky: "#f0e6cc", ground: "#7a6a4c", glow: "#ffe0ae" });
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(0, 1, 1, 0, -10, 10);
  const circle = new THREE.CircleGeometry(1, 64);
  const shadow = (c) => {
    const g = c.createRadialGradient(64, 64, 30, 64, 64, 64);
    g.addColorStop(0, "rgba(10,25,15,0.55)");
    g.addColorStop(1, "rgba(10,25,15,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  };
  const cross = (c) => {
    c.fillStyle = "#d92d20";
    c.beginPath();
    c.arc(64, 64, 56, 0, 7);
    c.fill();
    c.lineWidth = 8;
    c.strokeStyle = "#fff";
    c.stroke();
    c.lineWidth = 15;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(42, 42);
    c.lineTo(86, 86);
    c.moveTo(86, 42);
    c.lineTo(42, 86);
    c.stroke();
  };
  const label = (text) => (c, w, h) => {
    c.font = '600 42px "Plus Jakarta Sans Variable", system-ui, sans-serif';
    const width = Math.min(w - 4, c.measureText(text).width + 52);
    c.fillStyle = "#fff";
    c.beginPath();
    c.roundRect((w - width) / 2, 6, width, h - 12, (h - 12) / 2);
    c.fill();
    c.fillStyle = "#14452f";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(text, w / 2, h / 2 + 3);
  };

  const badges = PESTS.map((pest) => {
    const view = portrait(renderer, light, pest);
    const badge = new THREE.Group();
    const dim = plate(128, 128, shadow);
    dim.scale.setScalar(1.32);
    const picture = new THREE.Mesh(circle, new THREE.MeshBasicMaterial({ map: view.target.texture, transparent: true, depthTest: false, depthWrite: false }));
    const rim = flat(new THREE.RingGeometry(0.97, 1.07, 64), 0xffffff);
    const halo = flat(new THREE.RingGeometry(1.1, 1.14, 64), 0xa6ce39);
    const name = plate(384, 80, label(pest.name), new THREE.PlaneGeometry(2, 2 * (80 / 384)));
    name.position.y = -1.24;
    name.scale.setScalar(0.98);
    badge.add(dim, picture, rim, halo, name);
    const mark = plate(128, 128, cross);
    const ripple = flat(new THREE.RingGeometry(0.86, 1, 48), 0xd8ff6a);
    return { ...pest, view, badge, mark, ripple, parts: badge.children };
  });
  // Ripples under every badge, crosses above them.
  scene.add(...badges.map((b) => b.ripple), ...badges.map((b) => b.badge), ...badges.map((b) => b.mark));

  const opacity = (object, value) => {
    object.visible = value > 0.002;
    object.material.opacity = value;
  };
  const point = V(), right = V();
  const project = (world, main, width, height) => {
    point.copy(world).project(main);
    return { x: ((point.x + 1) / 2) * width, y: ((1 - point.y) / 2) * height };
  };

  return {
    draw(u, main, width, height, focus) {
      if (u < TURNS.first || u >= TURNS.out[1]) return;
      camera.right = width;
      camera.top = height;
      camera.updateProjectionMatrix();
      main.updateMatrixWorld();

      // The dome as it appears on screen, as an ellipse resting on the ground.
      right.setFromMatrixColumn(main.matrixWorld, 0).setY(0).normalize();
      const base = project(V(0, 0, DOME.z), main, width, height);
      const top = project(V(0, DOME.y, DOME.z), main, width, height);
      const edge = project(V(0, 0, DOME.z).addScaledVector(right, DOME.x), main, width, height);
      const a = Math.abs(edge.x - base.x), b = base.y - top.y;
      const radius = clamp(a * 0.25, 32, 78);
      const left = (focus.x - focus.width / 2) * width;
      const gone = 1 - span(u, ...TURNS.out);
      const before = renderer.getRenderTarget();

      badges.forEach((pest, i) => {
        const t = u - TURNS.first - i * TURNS.each;
        const shown = span(t, 0, 0.3) * gone;
        const angle = THREE.MathUtils.degToRad(pest.angle);
        const contact = { x: base.x + a * Math.cos(angle), y: base.y - b * Math.sin(angle) };
        // Outward direction from the ellipse, in screen space.
        const nx = Math.cos(angle) / a, ny = -Math.sin(angle) / b, n = Math.hypot(nx, ny) || 1;
        const rest = {
          x: clamp(contact.x + (nx / n) * radius * 2.05, left + radius * 1.15, width - radius * 1.2),
          y: clamp(contact.y + (ny / n) * radius * 2.05, radius * 1.2, height - radius * 1.8),
        };
        const touch = { x: contact.x + (nx / n) * radius * 0.92, y: contact.y + (ny / n) * radius * 0.92 };
        // Walk in, accelerating, then recoil to the resting place.
        const k = t < TURNS.hit ? smooth((t - 0.3) / (TURNS.hit - 0.3)) : 1 - span(t, TURNS.hit + 0.1, TURNS.hit + 0.55);
        const x = lerp(rest.x, touch.x, k), y = lerp(rest.y, touch.y, k);
        pest.badge.position.set(x, height - y, 0);
        pest.badge.scale.setScalar(radius * (0.8 + 0.2 * span(t, 0, 0.35)));
        for (const part of pest.parts) opacity(part, shown);

        const since = t - TURNS.hit;
        const pop = span(since, 0, 0.2);
        pest.mark.position.set(contact.x, height - contact.y, 0);
        pest.mark.scale.setScalar(radius * 0.4 * (pop + 0.35 * Math.sin(Math.PI * clamp(since / 0.4))));
        opacity(pest.mark, since > 0 ? pop * gone : 0);
        pest.ripple.position.copy(pest.mark.position);
        pest.ripple.scale.setScalar(radius * (0.4 + clamp(since / 0.7) * 1.3));
        opacity(pest.ripple, since > 0 && since < 0.7 ? (1 - since / 0.7) * gone : 0);

        if (shown > 0.002) {
          pest.view.animate(u);
          renderer.setRenderTarget(pest.view.target);
          renderer.render(pest.view.scene, pest.view.camera);
        }
      });

      renderer.setRenderTarget(before);
      renderer.autoClear = false;
      renderer.clearDepth();
      renderer.render(scene, camera);
      renderer.autoClear = true;
    },
    /** Compiles the badges' shaders one small piece at a time, so loading never stalls on them. */
    async prepare() {
      const pause = () => new Promise((resolve) => setTimeout(resolve, 0));
      const before = renderer.getRenderTarget();
      // All four portraits compile together, then draw once each to upload their textures.
      renderer.setRenderTarget(badges[0].view.target);
      await Promise.all(badges.map((pest) => renderer.compileAsync(pest.view.scene, pest.view.camera)));
      for (const pest of badges) {
        renderer.setRenderTarget(pest.view.target);
        pest.view.animate(0);
        renderer.render(pest.view.scene, pest.view.camera);
        await pause();
      }
      renderer.setRenderTarget(before);
      await renderer.compileAsync(scene, camera);
    },
    dispose() {
      for (const pest of badges) pest.view.target.dispose();
    },
  };
}
