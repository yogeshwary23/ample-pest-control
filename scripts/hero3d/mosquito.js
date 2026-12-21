import { THREE, rand, createStage, environment, pbr, tube, grainTexture, hairs, createPipeline, WIDTH, HEIGHT } from "./common.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const BLACK = new THREE.Color(0x17120f);
const BROWN = new THREE.Color(0x3a2a1e);
const WHITE = new THREE.Color(0xd9d4c4);

/** Aedes-style cuticle: dark, velvety, with pale scale markings. */
function skin(extra = {}) {
  return new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.78, clearcoat: 0.08, clearcoatRoughness: 0.6, sheen: 0.6, sheenColor: new THREE.Color(0x8a6a4a), ...extra });
}

const banded = (bands, base = BLACK) => (t) => (bands.some(([a, b]) => t >= a && t <= b) ? WHITE : base);

/** Ellipsoid with vertex colours decided by position on the unit sphere. */
function blob(rx, ry, rz, tint, detail = 96) {
  const g = new THREE.SphereGeometry(1, detail, Math.round(detail * 0.7));
  const p = g.attributes.position;
  const colour = [];
  for (let i = 0; i < p.count; i++) {
    const u = V(p.getX(i), p.getY(i), p.getZ(i));
    const speckle = 0.82 + 0.36 * Math.abs(Math.sin(u.x * 41 + u.y * 53) * Math.sin(u.z * 47 - u.y * 29));
    colour.push(...tint(u).clone().multiplyScalar(speckle).toArray());
  }
  g.setAttribute("color", new THREE.Float32BufferAttribute(colour, 3));
  g.scale(rx, ry, rz);
  g.computeVertexNormals();
  return g;
}

/** Wing membrane with its vein pattern, drawn once and used as colour and opacity. */
function wingTexture() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 320;
  const x = c.getContext("2d");
  const outline = new Path2D("M6 170 C140 96 420 52 760 66 C920 74 1018 120 1016 166 C1014 222 900 262 720 262 C520 262 300 232 150 208 C80 196 30 186 6 170Z");
  x.fillStyle = "rgba(196,178,150,0.17)";
  x.fill(outline);
  x.strokeStyle = "rgba(48,34,24,0.9)";
  x.lineCap = "round";
  const vein = (d, width) => { x.lineWidth = width; x.stroke(new Path2D(d)); };
  x.lineWidth = 7;
  x.stroke(outline);
  vein("M8 170 C220 104 520 76 990 122", 7);
  vein("M60 166 C300 120 600 112 1008 152", 4);
  vein("M180 144 C420 140 560 150 700 146 C820 140 900 132 970 118", 3);
  vein("M700 146 C820 164 920 178 1010 184", 3);
  vein("M60 174 C320 168 520 176 660 188 C780 198 900 208 986 218", 3);
  vein("M520 176 C640 204 760 236 860 252", 2.5);
  vein("M40 180 C220 196 380 214 560 258", 3);
  vein("M300 168 L330 142 M470 142 L500 176 M610 148 L628 186", 2);
  // Fringe of scales along the trailing edge and dusting over the membrane.
  for (let i = 0; i < 2600; i++) {
    const t = i / 2600;
    const px = 140 + t * 860 + rand(-6, 6);
    const py = t < 0.68 ? 205 + Math.sin(t * 1.5) * 66 : 262 - ((t - 0.68) / 0.32) ** 2 * 96;
    x.strokeStyle = "rgba(48,34,24,0.7)";
    x.lineWidth = 1.2;
    x.beginPath();
    x.moveTo(px, py - 4);
    x.lineTo(px - 8 + rand(-3, 3), py + rand(8, 18));
    x.stroke();
  }
  for (let i = 0; i < 4000; i++) {
    const px = rand(20, 1000), py = rand(60, 262);
    if (!x.isPointInPath(outline, px, py)) continue;
    x.fillStyle = "rgba(60,44,30,0.35)";
    x.fillRect(px, py, 2.4, 1.2);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** A female Aedes mosquito facing +x, standing on y = 0. */
function aedes() {
  const bug = new THREE.Group();
  const material = skin({ bumpMap: grainTexture(256, 9000, 6), bumpScale: 0.5 });
  const add = (geometry, x, y, z, mat = material) => {
    const mesh = new THREE.Mesh(geometry, mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    bug.add(mesh);
    return mesh;
  };
  const limb = (points, r0, r1, colour, fuzz = 90) => {
    const mesh = add(tube(points, (t) => r0 + (r1 - r0) * t, 64, 9, colour), 0, 0, 0);
    hairs(mesh, fuzz, 0.11, 0.0035, 0x2a1f17);
    return mesh;
  };

  // Thorax: humped, with the white lyre-shaped stripes of Aedes aegypti.
  const thorax = add(blob(1.3, 0.86, 0.7, (u) => {
    if (u.y > 0.45) {
      const lyre = Math.abs(Math.abs(u.z) - (0.2 + 0.38 * Math.max(0, u.x) ** 2)) < 0.055 || (Math.abs(u.z) < 0.03 && u.x < 0.5);
      if (lyre) return WHITE;
    }
    if (Math.abs(u.y + 0.15) < 0.16 && Math.sin(u.x * 11) > 0.55 && Math.abs(u.z) > 0.6) return WHITE;
    return u.y < -0.3 ? BROWN : BLACK;
  }, 160), 0, 3.5, 0);
  thorax.rotation.z = 0.12;
  hairs(thorax, 1500, 0.2, 0.006, 0x241a12);

  // Abdomen: tapering, with a white band at the base of each segment.
  const spine = new THREE.CatmullRomCurve3([V(-0.8, 3.35, 0), V(-2.2, 3.2, 0), V(-3.8, 2.85, 0), V(-5.3, 2.35, 0)]);
  const abdomen = add(tube(spine.getPoints(12), (t) => 0.66 * Math.pow(Math.sin(Math.PI * (0.12 + t * 0.85)), 0.7) * (1 - 0.06 * Math.exp(-((((t * 7) % 1) - 0.5) ** 2) / 0.01)), 140, 48,
    (t) => ((t * 7) % 1 < 0.2 ? WHITE : t > 0.15 ? BLACK : BROWN)), 0, 0, 0);
  hairs(abdomen, 800, 0.17, 0.004, 0x3a2c20);

  // Head with large faceted eyes.
  const head = add(blob(0.58, 0.55, 0.6, (u) => (Math.abs(u.z) < 0.16 && u.y > 0.3 ? WHITE : BLACK)), 1.55, 3.4, 0);
  hairs(head, 120, 0.18, 0.005, 0x241a12);
  const facets = document.createElement("canvas");
  facets.width = facets.height = 512;
  const f = facets.getContext("2d");
  f.fillStyle = "#222";
  f.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 48; row++) {
    for (let col = 0; col < 40; col++) {
      const px = col * 13 + (row % 2) * 6.5, py = row * 11;
      const g = f.createRadialGradient(px, py, 0, px, py, 6.5);
      g.addColorStop(0, "#fff");
      g.addColorStop(1, "#222");
      f.fillStyle = g;
      f.beginPath();
      f.arc(px, py, 6.5, 0, 7);
      f.fill();
    }
  }
  const eye = new THREE.MeshPhysicalMaterial({ color: 0x1c2a1c, roughness: 0.16, clearcoat: 1, bumpMap: new THREE.CanvasTexture(facets), bumpScale: 2.5, iridescence: 0.5 });
  for (const side of [-1, 1]) add(new THREE.SphereGeometry(0.4, 64, 48), 1.72, 3.45, side * 0.4, eye);

  // Proboscis, palps and feathery antennae.
  limb([V(1.95, 3.2, 0), V(2.9, 2.75, 0), V(3.9, 2.05, 0), V(4.55, 1.35, 0)], 0.1, 0.035, banded([[0.46, 0.55]]), 160);
  for (const side of [-1, 1]) {
    limb([V(1.95, 3.25, side * 0.12), V(2.45, 3.0, side * 0.2), V(2.85, 2.72, side * 0.24)], 0.07, 0.045, banded([[0.82, 1]]), 40);
    const curve = new THREE.CatmullRomCurve3([V(1.95, 3.7, side * 0.18), V(2.7, 4.25, side * 0.55), V(3.5, 4.55, side * 1.0), V(4.2, 4.45, side * 1.45)]);
    limb(curve.getPoints(8), 0.032, 0.012, () => BROWN, 20);
    for (let k = 1; k < 13; k++) {
      const at = curve.getPointAt(k / 13);
      for (let h = 0; h < 6; h++) {
        const dir = V(rand(-0.2, 0.7), Math.sin((h / 6) * 6.28), Math.cos((h / 6) * 6.28)).normalize().multiplyScalar(rand(0.2, 0.42));
        add(tube([at, at.clone().add(dir)], () => 0.004, 2, 4, () => BROWN), 0, 0, 0);
      }
    }
  }

  // Wings folded back over the abdomen, slightly raised, plus the small halteres.
  const map = wingTexture();
  const membrane = new THREE.MeshPhysicalMaterial({ map, transparent: true, side: THREE.DoubleSide, depthWrite: false, roughness: 0.18, iridescence: 1, iridescenceIOR: 1.35, iridescenceThicknessRange: [180, 520], envMapIntensity: 1.1 });
  for (const side of [-1, 1]) {
    const geometry = new THREE.PlaneGeometry(6.4, 2.1, 24, 4).translate(3.2, 0, 0).rotateX(-Math.PI / 2);
    const wing = add(geometry, -0.1, 4.2, side * 0.3, membrane);
    wing.rotation.order = "YZX";
    wing.rotation.set(side * 0.5, Math.PI + side * 0.42, 0.2 + (side < 0 ? 0.12 : 0));
    wing.castShadow = false;
    limb([V(-0.7, 3.55, side * 0.75), V(-1.05, 3.65, side * 1.15)], 0.03, 0.02, () => BROWN, 6);
    add(blob(0.12, 0.1, 0.1, () => WHITE, 20), -1.1, 3.67, side * 1.2);
  }

  // Six long jointed legs with white bands; the hind pair is raised, as Aedes often holds it.
  const rows = [
    { hip: V(0.75, 2.95, 0.4), knee: V(2.3, 4.0, 1.9), ankle: V(3.0, 1.35, 2.7), foot: V(3.9, 0, 3.2) },
    { hip: V(0.15, 2.85, 0.45), knee: V(0.1, 4.4, 2.8), ankle: V(0.5, 1.5, 3.9), foot: V(1.2, 0, 4.9) },
    { hip: V(-0.5, 2.9, 0.4), knee: V(-2.7, 4.9, 2.2), ankle: V(-4.9, 3.1, 2.9), foot: V(-7.0, 3.9, 3.5) },
  ];
  rows.forEach((row, r) => {
    for (const side of [-1, 1]) {
      const m = (v) => V(v.x + rand(-0.12, 0.12), v.y, v.z * side);
      const hip = m(row.hip), knee = m(row.knee), ankle = m(row.ankle), foot = m(row.foot);
      limb([hip, hip.clone().lerp(knee, 0.5).add(V(0, 0.15, 0)), knee], 0.12, 0.062, banded([[0.9, 1]], BROWN));
      limb([knee, knee.clone().lerp(ankle, 0.5), ankle], 0.062, 0.042, banded([[0, 0.05]]));
      const mid = ankle.clone().lerp(foot, 0.55).add(V(0, r === 2 ? 0.25 : -0.28, 0));
      limb([ankle, mid, foot], 0.04, 0.02, banded([[0, 0.12], [0.34, 0.46], [0.68, 0.8]]));
      for (const joint of [knee, ankle]) add(blob(0.075, 0.075, 0.075, () => (joint === knee ? WHITE : BLACK), 16), joint.x, joint.y, joint.z);
    }
  });
  return bug;
}

export async function mosquito() {
  const stage = createStage({ exposure: 1.05 });
  const { renderer, scene } = stage;
  await environment(renderer, scene, "cayley_interior", { blur: 0.22, intensity: 0.9, rotation: 4.4, backgroundIntensity: 0.28 });

  const bug = aedes();
  bug.rotation.y = -0.22;
  scene.add(bug);

  // Painted window ledge it has landed on.
  const ledge = new THREE.Mesh(new THREE.BoxGeometry(60, 1.6, 11), await pbr("white_plaster_02", 1, { color: 0xd8d2c4 }));
  ledge.material.map.repeat.set(7, 1.4);
  ledge.material.normalMap.repeat.set(7, 1.4);
  ledge.material.roughnessMap.repeat.set(7, 1.4);
  ledge.position.set(0, -0.82, 0.5);
  ledge.receiveShadow = true;
  scene.add(ledge);

  const key = new THREE.DirectionalLight(0xffedd2, 3);
  key.position.set(7, 13, 9);
  key.castShadow = true;
  key.shadow.mapSize.set(4096, 4096);
  Object.assign(key.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 40 });
  key.shadow.bias = -0.0002;
  key.shadow.radius = 4;
  const rim = new THREE.DirectionalLight(0xfff4e0, 3.2);
  rim.position.set(-6, 8, -10);
  scene.add(key, rim);

  const camera = new THREE.PerspectiveCamera(28, WIDTH / HEIGHT, 0.5, 300);
  camera.position.set(7, 9.5, 22);
  camera.lookAt(-0.5, 2.6, 0);
  const render = createPipeline(stage, camera, { ao: 0.5, bloom: 0.08, dof: { focus: camera.position.distanceTo(V(1.4, 3.4, 0.6)), aperture: 0.0007, maxblur: 0.008 } });
  return { mosquito: render() };
}
