import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export { THREE };

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = (x) => { const t = clamp(x); return t * t * (3 - 2 * t); };
export const span = (t, a, b) => smooth((t - a) / (b - a));
export const lerp = (a, b, t) => a + (b - a) * t;

/** Seeded random numbers, so every visit (and every loop) builds the same scene. */
export function random(seed = 3) {
  let s = seed;
  return (a = 0, b = 1) => a + (b - a) * ((s = (s * 16807) % 2147483647) / 2147483647);
}

export const solid = (color, roughness = 0.6, extra) => new THREE.MeshStandardMaterial({ color, roughness, ...extra });

export function canvasTexture(width, height, draw, { repeat, srgb = true } = {}) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext("2d"), width, height);
  const texture = new THREE.CanvasTexture(canvas);
  if (srgb) texture.colorSpace = THREE.SRGBColorSpace;
  if (repeat) {
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(repeat[0], repeat[1]);
  }
  texture.anisotropy = 8;
  return texture;
}

/** Loads the small CC0 textures once; `per` is how many metres one tile covers. */
export function textureLibrary(base) {
  const loader = new THREE.TextureLoader(), images = new Map();
  const load = async (name) => {
    if (!images.has(name)) {
      // A request that fails (common on a first, uncached visit) is retried and never cached as a failure.
      const attempt = async (left) => {
        try { return await loader.loadAsync(`${base}/${name}.jpg`); }
        catch (error) {
          if (left <= 0) throw error;
          await new Promise((resolve) => setTimeout(resolve, 300));
          return attempt(left - 1);
        }
      };
      const request = attempt(2);
      images.set(name, request);
      request.catch(() => images.delete(name));
    }
    return images.get(name);
  };
  const make = async (name, per, srgb = true) => {
    const texture = (await load(name)).clone();
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(1 / per, 1 / per);
    texture.anisotropy = 8;
    texture.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    texture.needsUpdate = true;
    return texture;
  };
  /** Fetch every image at once, so each scene finds its textures already downloaded. */
  make.preload = (names) => Promise.all(names.map((name) => load(name).catch(() => {})));
  return make;
}

/** A box whose texture coordinates are in metres, so tiling stays true on every face. */
export function boxGeometry(w, h, d) {
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv;
  [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]].forEach(([a, b], face) => {
    for (let i = face * 4; i < face * 4 + 4; i++) uv.setXY(i, uv.getX(i) * a, uv.getY(i) * b);
  });
  return g;
}

export function part(parent, geometry, material, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export const box = (parent, w, h, d, material, x, y, z) => part(parent, boxGeometry(w, h, d), material, x, y, z);

/** A box with softly rounded edges, for furniture and appliances that catch the light. */
export function rounded(parent, w, h, d, radius, material, x, y, z) {
  const shape = new THREE.Shape();
  const a = w / 2 - radius, b = h / 2 - radius;
  shape.absarc(a, b, radius, 0, Math.PI / 2);
  shape.absarc(-a, b, radius, Math.PI / 2, Math.PI);
  shape.absarc(-a, -b, radius, Math.PI, Math.PI * 1.5);
  shape.absarc(a, -b, radius, Math.PI * 1.5, Math.PI * 2);
  const bevel = Math.min(radius, d / 4);
  const g = new THREE.ExtrudeGeometry(shape, { depth: d - bevel * 2, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 2, curveSegments: 6 });
  g.translate(0, 0, -(d - bevel * 2) / 2);
  return part(parent, g, material, x, y, z);
}

/** A tube along `points` whose radius follows `radius(t)`, optionally vertex coloured. */
export function tube(points, radius, segments = 24, sides = 10, colour) {
  const curve = new THREE.CatmullRomCurve3(points);
  const frames = curve.computeFrenetFrames(segments, false);
  const position = [], uv = [], index = [], colours = [];
  const p = V();
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    curve.getPointAt(t, p);
    const r = radius(t);
    for (let j = 0; j <= sides; j++) {
      const a = (j / sides) * Math.PI * 2;
      const n = frames.normals[i], b = frames.binormals[i];
      position.push(p.x + r * (Math.cos(a) * n.x + Math.sin(a) * b.x), p.y + r * (Math.cos(a) * n.y + Math.sin(a) * b.y), p.z + r * (Math.cos(a) * n.z + Math.sin(a) * b.z));
      uv.push(j / sides, t);
      if (colour) colours.push(...colour(t).toArray());
    }
  }
  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < sides; j++) {
      const a = i * (sides + 1) + j, c = a + sides + 1;
      index.push(a, a + 1, c, a + 1, c + 1, c);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  if (colour) g.setAttribute("color", new THREE.Float32BufferAttribute(colours, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

/** Ellipsoid whose vertex colours are chosen from the position on the unit sphere. */
export function blob(rx, ry, rz, tint, detail = 32) {
  const g = new THREE.SphereGeometry(1, detail, Math.max(8, Math.round(detail * 0.7)));
  const p = g.attributes.position;
  const colour = [];
  const u = V();
  for (let i = 0; i < p.count; i++) colour.push(...tint(u.fromBufferAttribute(p, i)).toArray());
  g.setAttribute("color", new THREE.Float32BufferAttribute(colour, 3));
  g.scale(rx, ry, rz);
  g.computeVertexNormals();
  return g;
}

/** Joins geometries that share a material into one draw call. */
export function merge(geometries) {
  const mixed = geometries.some((g) => !g.index);
  const list = geometries.map((g) => (mixed && g.index ? g.toNonIndexed() : g));
  const merged = mergeGeometries(list, false);
  if (!merged) throw new Error("hero3d: geometries could not be merged");
  return merged;
}

/** Flattens a finished static group into one mesh per material. */
export function bake(group) {
  group.updateMatrixWorld(true);
  const inverse = group.matrixWorld.clone().invert();
  const byKey = new Map(), keep = [];
  group.traverse((o) => {
    if (!o.isMesh) return;
    if (o.isInstancedMesh || o.userData.live) { keep.push(o); return; }
    const g = o.geometry.clone().applyMatrix4(inverse.clone().multiply(o.matrixWorld));
    const key = `${o.material.uuid}|${Object.keys(g.attributes).sort().join()}|${o.castShadow}`;
    if (!byKey.has(key)) byKey.set(key, { material: o.material, cast: o.castShadow, receive: o.receiveShadow, list: [] });
    byKey.get(key).list.push(g);
  });
  const baked = new THREE.Group();
  for (const { material, cast, receive, list } of byKey.values()) {
    const mesh = new THREE.Mesh(merge(list), material);
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    baked.add(mesh);
  }
  for (const o of keep) {
    o.updateMatrixWorld(true);
    o.matrix.copy(inverse).multiply(o.matrixWorld).decompose(o.position, o.quaternion, o.scale);
    baked.add(o);
  }
  baked.position.copy(group.position);
  baked.quaternion.copy(group.quaternion);
  baked.scale.copy(group.scale);
  return baked;
}

/** Soft dark patch that grounds an object where real ambient light would be blocked. */
let shadowMap;
export function contactShadow(parent, w, d, x, y, z, opacity = 0.55) {
  shadowMap ??= canvasTexture(128, 128, (c) => {
    c.filter = "blur(14px)";
    c.fillStyle = "#000";
    c.fillRect(30, 30, 68, 68);
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.7, d * 1.7), new THREE.MeshBasicMaterial({ map: shadowMap, transparent: true, opacity, depthWrite: false }));
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, y, z);
  mesh.userData.live = true;
  parent.add(mesh);
  return mesh;
}

/** Warm gradient used as the sky and, through PMREM, as the ambient light of every scene. */
export function gradientSky(stops) {
  const texture = canvasTexture(64, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    for (const [at, colour] of stops) g.addColorStop(at, colour);
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  });
  texture.mapping = THREE.EquirectangularReflectionMapping;
  return texture;
}

export function environmentMap(renderer, { sky, ground, glow }) {
  const scene = new THREE.Scene();
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ map: gradientSky([[0, sky], [0.48, "#f3e3c6"], [0.56, ground], [1, ground]]), side: THREE.BackSide })));
  // Two bright panels stand in for a window and the low sun, giving glossy shells their highlights.
  for (const [x, y, z, s, power] of [[-12, 8, 9, 7, 3.2], [10, 6, -8, 5, 1.6]]) {
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ color: new THREE.Color(glow).multiplyScalar(power), side: THREE.DoubleSide }));
    panel.position.set(x, y, z);
    panel.lookAt(0, 0, 0);
    scene.add(panel);
  }
  const generator = new THREE.PMREMGenerator(renderer);
  const texture = generator.fromScene(scene, 0.03).texture;
  generator.dispose();
  return texture;
}

export function sunLight(scene, { colour = 0xffd9a8, intensity = 3, position, size = 12, mapSize = 2048, softness = 3 }) {
  const light = new THREE.DirectionalLight(colour, intensity);
  light.position.set(...position);
  light.castShadow = true;
  light.shadow.mapSize.set(mapSize, mapSize);
  Object.assign(light.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 0.5, far: size * 6 });
  light.shadow.bias = -0.0004;
  light.shadow.normalBias = size * 0.0015;
  light.shadow.radius = softness;
  scene.add(light);
  return light;
}

/** Faint specks of dust drifting in a beam of light. */
export function dust(scene, count, centre, extent, size = 0.012) {
  const rand = random(91);
  const base = Array.from({ length: count }, () => V(centre.x + rand(-1, 1) * extent.x, centre.y + rand(-1, 1) * extent.y, centre.z + rand(-1, 1) * extent.z));
  const geometry = new THREE.BufferGeometry().setFromPoints(base);
  const points = new THREE.Points(geometry, new THREE.PointsMaterial({ color: 0xfff0d0, size, transparent: true, opacity: 0.35, depthWrite: false }));
  points.frustumCulled = false;
  scene.add(points);
  return (t) => {
    const p = geometry.attributes.position;
    base.forEach((v, i) => p.setXYZ(i, v.x + Math.sin(t * 0.4 + i) * extent.x * 0.06, v.y + Math.sin(t * 0.3 + i * 2.1) * extent.y * 0.08, v.z + Math.cos(t * 0.35 + i) * extent.z * 0.06));
    p.needsUpdate = true;
  };
}
