import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { GTAOPass } from "three/examples/jsm/postprocessing/GTAOPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { BokehPass } from "three/examples/jsm/postprocessing/BokehPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

export { THREE };
export const WIDTH = 1600;
export const HEIGHT = 1000;

let seed = 3;
export const rand = (a = 0, b = 1) => a + (b - a) * ((seed = (seed * 16807) % 2147483647) / 2147483647);

export function createStage({ exposure = 1 } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(WIDTH, HEIGHT);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = exposure;
  document.body.appendChild(renderer.domElement);
  return { renderer, scene: new THREE.Scene() };
}

export async function environment(renderer, scene, name, { background = true, blur = 0, intensity = 1, rotation = 0, backgroundIntensity = 1 } = {}) {
  const texture = await new RGBELoader().loadAsync(`/hdri/${name}.hdr`);
  texture.mapping = THREE.EquirectangularReflectionMapping;
  scene.environment = texture;
  scene.environmentIntensity = intensity;
  scene.environmentRotation.set(0, rotation, 0);
  if (background) {
    scene.background = texture;
    scene.backgroundBlurriness = blur;
    scene.backgroundIntensity = backgroundIntensity;
    scene.backgroundRotation.set(0, rotation, 0);
  }
}

const textureLoader = new THREE.TextureLoader();
async function texture(url, repeat, srgb) {
  const t = await textureLoader.loadAsync(url);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, repeat);
  t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Physically based material from a Poly Haven texture set; `repeat` is tiles per UV unit. */
export async function pbr(name, repeat, extra = {}) {
  const [map, normalMap, roughnessMap] = await Promise.all([
    texture(`/textures/${name}_diff.jpg`, repeat, true), texture(`/textures/${name}_nor.jpg`, repeat), texture(`/textures/${name}_rough.jpg`, repeat),
  ]);
  return new THREE.MeshStandardMaterial({ map, normalMap, roughnessMap, roughness: 1, ...extra });
}

export async function model(id) {
  const gltf = await new GLTFLoader().loadAsync(`/models/${id}/model.gltf`);
  gltf.scene.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = o.receiveShadow = true;
    if (o.material.alphaTest || o.material.transparent) { o.material.transparent = false; o.material.alphaTest = 0.5; o.material.side = THREE.DoubleSide; }
  });
  return gltf.scene;
}

/** A tube along `points` whose radius follows `radius(t)`. */
export function tube(points, radius, segments = 24, sides = 10, colour) {
  const curve = new THREE.CatmullRomCurve3(points);
  const frames = curve.computeFrenetFrames(segments, false);
  const position = [], uv = [], index = [], colours = [];
  const p = new THREE.Vector3();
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

/** Fine grain used as a bump map so smooth shells do not look like plastic. */
export function grainTexture(size = 512, dots = 22000, repeat = 4) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const x = c.getContext("2d");
  x.fillStyle = "#808080";
  x.fillRect(0, 0, size, size);
  for (let i = 0; i < dots; i++) {
    const v = Math.floor(rand(60, 200));
    x.fillStyle = `rgba(${v},${v},${v},0.6)`;
    x.beginPath();
    x.arc(rand(0, size), rand(0, size), rand(0.5, 2.6), 0, 7);
    x.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, repeat);
  return t;
}

/** Short hairs scattered over a mesh surface. */
export function hairs(mesh, count, length, thickness, colour) {
  const geometry = new THREE.ConeGeometry(thickness, length, 4).translate(0, length / 2, 0);
  const instanced = new THREE.InstancedMesh(geometry, new THREE.MeshStandardMaterial({ color: colour, roughness: 0.5 }), count);
  const position = mesh.geometry.attributes.position, normal = mesh.geometry.attributes.normal;
  const dummy = new THREE.Object3D(), up = new THREE.Vector3(0, 1, 0), n = new THREE.Vector3();
  for (let i = 0; i < count; i++) {
    const v = Math.floor(rand(0, position.count));
    dummy.position.fromBufferAttribute(position, v);
    n.fromBufferAttribute(normal, v).add(new THREE.Vector3(rand(-0.5, 0.5), rand(-0.3, 0.5), rand(-0.5, 0.5))).normalize();
    dummy.quaternion.setFromUnitVectors(up, n);
    dummy.scale.setScalar(rand(0.5, 1.2));
    dummy.updateMatrix();
    instanced.setMatrixAt(i, dummy.matrix);
  }
  mesh.add(instanced);
  return instanced;
}

/** Real-time post pipeline: ambient occlusion, gentle bloom and optional depth of field. */
export function createPipeline({ renderer, scene }, camera, { ao, bloom, dof } = {}) {
  const target = new THREE.WebGLRenderTarget(WIDTH, HEIGHT, { type: THREE.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, target);
  composer.addPass(new RenderPass(scene, camera));
  if (ao) {
    const pass = new GTAOPass(scene, camera, WIDTH, HEIGHT);
    pass.updateGtaoMaterial({ radius: ao, distanceExponent: 1.5, thickness: 1, samples: 16 });
    pass.blendIntensity = 0.85;
    composer.addPass(pass);
  }
  if (dof) composer.addPass(new BokehPass(scene, camera, dof));
  if (bloom) composer.addPass(new UnrealBloomPass(new THREE.Vector2(WIDTH, HEIGHT), bloom, 0.5, 0.92));
  composer.addPass(new OutputPass());
  return () => {
    composer.render();
    return renderer.domElement.toDataURL("image/jpeg", 0.92);
  };
}
