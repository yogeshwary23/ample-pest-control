import { THREE, rand, createStage, environment, pbr, tube, grainTexture, hairs, createPipeline, WIDTH, HEIGHT } from "./common.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z);

/** Smooth body part lofted along +x with an elliptical, creased cross-section. */
function shell(length, profile, { segments = 90, sides = 64, creases = 0, depth = 0.05, flat = 0.82, tint }) {
  const position = [], uv = [], colour = [], index = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const phase = (t * creases) % 1;
    const crease = creases && t > 0.06 && t < 0.94 ? 1 - depth * Math.exp(-((phase - 0.5) ** 2) / 0.006) : 1;
    const r = profile(t) * crease;
    for (let j = 0; j <= sides; j++) {
      const a = (j / sides) * Math.PI * 2;
      position.push((t - 0.5) * length, Math.sin(a) * r * flat, Math.cos(a) * r);
      uv.push(t * 3, j / sides * 3);
      colour.push(...tint(t, a, crease).toArray());
    }
  }
  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < sides; j++) {
      const a = i * (sides + 1) + j, c = a + sides + 1;
      index.push(a, c, a + 1, a + 1, c, c + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute("color", new THREE.Float32BufferAttribute(colour, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

/** Soft uneven blotches, as seen through a thin pale shell. */
function mottle() {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const x = c.getContext("2d");
  x.fillStyle = "#fff";
  x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) {
    const px = rand(0, 512), py = rand(0, 512), r = rand(4, 34);
    const g = x.createRadialGradient(px, py, 0, px, py, r);
    g.addColorStop(0, `rgba(176,134,82,${rand(0.05, 0.3)})`);
    g.addColorStop(1, "rgba(176,134,82,0)");
    x.fillStyle = g;
    x.fillRect(px - r, py - r, r * 2, r * 2);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Waxy cuticle: soft sheen, a thin clear coat and a warm edge glow that mimics light passing through. */
function cuticle(options) {
  const material = new THREE.MeshPhysicalMaterial({
    vertexColors: true, roughness: 0.5, clearcoat: 0.5, clearcoatRoughness: 0.34,
    sheen: 0.5, sheenColor: new THREE.Color(0xffe6b8), bumpScale: 0.35, ...options,
  });
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
      float rimLight = pow(1.0 - abs(dot(normalize(vViewPosition), normal)), 2.2);
      totalEmissiveRadiance += diffuseColor.rgb * (rimLight * 0.28 + 0.04) * vec3(1.0, 0.72, 0.45);`);
  };
  return material;
}

function termiteWorker(grain) {
  const group = new THREE.Group();
  const cream = new THREE.Color(0xe9d9b4), gut = new THREE.Color(0x8d7650), amber = new THREE.Color(0xc98a3c), pale = new THREE.Color(0xf4ead0), dark = new THREE.Color(0x4a240d);
  const body = cuticle({ bumpMap: grain, map: mottle(), bumpScale: 0.8 });
  const add = (geometry, material, x, y, z) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };

  // Broad abdomen joined without a waist, with soft segment folds and the gut showing through.
  const abdomen = add(shell(5.4, (t) => 1.38 * Math.pow(Math.sin(Math.PI * Math.min(0.985, 0.04 + t * 0.93)), 0.62) * (0.9 + 0.1 * Math.sin(Math.PI * t)), {
    creases: 8, depth: 0.075,
    tint: (t, a, crease) => {
      // The dark, coiled gut shows through the back and flanks of the abdomen.
      const coil = Math.max(0, Math.sin(t * 13 + Math.sin(a * 2 + t * 4) * 2.2)) * Math.max(0, Math.sin(Math.PI * (t * 1.15 - 0.05)));
      const upper = Math.max(0, Math.sin(a) * 0.8 + 0.35);
      return cream.clone().lerp(gut, Math.min(1, coil * upper * 1.25)).lerp(pale, crease < 0.97 ? 0.55 : 0);
    },
  }), body, -2.9, 1.75, 0);
  hairs(abdomen, 900, 0.17, 0.006, 0xe8cf9a);

  // Thorax: three short plates.
  [[0.15, 0.86, 1.15], [1.0, 0.82, 1.05], [1.75, 0.74, 0.95]].forEach(([x, r, len]) => {
    const plate = add(shell(len, (t) => r * Math.pow(Math.sin(Math.PI * (0.1 + t * 0.8)), 0.55), { segments: 24, flat: 0.78, tint: () => cream.clone().lerp(amber, 0.1) }), body, x, 1.55, 0);
    hairs(plate, 70, 0.16, 0.006, 0xd9b878);
  });

  // Rounded head, a shade darker, with no eyes (worker termites are blind).
  const head = add(shell(2.25, (t) => 1.06 * Math.pow(Math.sin(Math.PI * (0.06 + t * 0.86)), 0.5) * (1 - 0.18 * t * t), {
    flat: 0.82,
    tint: (t, a) => cream.clone().lerp(amber, Math.min(1, 0.35 + t * 0.75) * (Math.sin(a) > -0.2 ? 1 : 0.4)),
  }), body, 3.1, 1.6, 0);
  head.rotation.z = -0.14;
  hairs(head, 160, 0.2, 0.006, 0xb98d50);

  const jaw = cuticle({ roughness: 0.25, clearcoat: 1 });
  for (const side of [-1, 1]) {
    const colour = (t) => amber.clone().lerp(dark, Math.min(1, t * 1.5));
    add(tube([V(4.0, 1.28, side * 0.42), V(4.5, 1.1, side * 0.5), V(4.88, 0.98, side * 0.28), V(5.0, 0.93, side * 0.04)], (t) => 0.22 * (1 - t) + 0.025, 20, 12, colour), jaw, 0, 0, 0);
    for (const k of [0.45, 0.68]) add(tube([V(4.35 + k * 0.6, 1.1 - k * 0.15, side * (0.45 - k * 0.3)), V(4.4 + k * 0.62, 1.04 - k * 0.15, side * (0.2 - k * 0.15))], (t) => 0.07 * (1 - t) + 0.008, 6, 8, () => dark), jaw, 0, 0, 0);
    // Palps under the jaws.
    add(tube([V(3.9, 1.0, side * 0.5), V(4.4, 0.72, side * 0.66), V(4.85, 0.55, side * 0.55)], () => 0.07, 12, 8, () => cream), body, 0, 0, 0);

    // Beaded antennae.
    const curve = new THREE.CatmullRomCurve3([V(3.9, 2.0, side * 0.62), V(4.7, 2.75, side * 1.05), V(5.7, 2.9, side * 1.55), V(6.6, 2.35, side * 2.0)]);
    for (let i = 0; i < 17; i++) {
      const t = i / 16;
      const bead = add(new THREE.SphereGeometry(0.115 - t * 0.025, 14, 10), cuticle({ vertexColors: false, color: cream.clone().lerp(amber, 0.45) }), 0, 0, 0);
      bead.position.copy(curve.getPointAt(t));
      bead.scale.set(1.35, 1, 1);
      bead.quaternion.setFromUnitVectors(V(1, 0, 0), curve.getTangentAt(t));
      hairs(bead, 8, 0.12, 0.004, 0xc79c5c);
    }
  }
  return { group, legMaterial: body, cream, amber };
}

/** Six jointed legs walking with an alternating tripod gait; `phase` runs 0..1. */
function legs(parts, phase) {
  const { group, legMaterial, cream, amber } = parts;
  const rig = new THREE.Group();
  const rows = [{ x: 1.8, reach: 2.1, out: 2.45 }, { x: 0.9, reach: 0.15, out: 2.9 }, { x: 0.1, reach: -2.4, out: 2.8 }];
  rows.forEach((row, r) => {
    for (const side of [-1, 1]) {
      const tripod = (r + (side > 0 ? 1 : 0)) % 2;
      const p = (phase + tripod * 0.5) % 1;
      // First half: swing forward in the air. Second half: stay planted and push back.
      const swing = p < 0.5;
      const stride = swing ? -0.55 + 2.2 * p : 0.55 - 2.2 * (p - 0.5);
      const lift = swing ? Math.sin(p * 2 * Math.PI) * 0.55 : 0;
      const hip = V(row.x, 1.1, side * 0.55);
      const foot = V(row.x + row.reach + stride, 0.06 + lift, side * row.out);
      const knee = hip.clone().lerp(foot, 0.42).add(V(0, 1.15 + lift * 0.5, side * 0.35));
      const ankle = knee.clone().lerp(foot, 0.72).add(V(0, -0.12, 0));
      const colour = (from, to) => (t) => cream.clone().lerp(amber, from + (to - from) * t);
      const segment = (points, a, b, tone) => {
        const mesh = new THREE.Mesh(tube(points, (t) => (a + (b - a) * t) * (1 + 0.28 * Math.sin(Math.PI * t)), 16, 12, tone), legMaterial);
        mesh.castShadow = mesh.receiveShadow = true;
        rig.add(mesh);
        hairs(mesh, 40, 0.14, 0.004, 0xc79c5c);
      };
      segment([hip, hip.clone().lerp(knee, 0.5).add(V(0, 0.18, 0)), knee], 0.19, 0.13, colour(0.1, 0.35));
      segment([knee, knee.clone().lerp(ankle, 0.5), ankle], 0.12, 0.085, colour(0.3, 0.5));
      segment([ankle, ankle.clone().lerp(foot, 0.55).add(V(0, -0.04, 0)), foot], 0.075, 0.04, colour(0.45, 0.75));
      for (const c of [-1, 1]) segment([foot, foot.clone().add(V(0.14, 0.03, c * 0.09)), foot.clone().add(V(0.25, -0.04, c * 0.13))], 0.03, 0.008, colour(1, 1));
      const joint = new THREE.Mesh(new THREE.SphereGeometry(0.145, 14, 10), new THREE.MeshPhysicalMaterial({ color: cream.clone().lerp(amber, 0.4), roughness: 0.35, clearcoat: 0.6 }));
      joint.position.copy(knee);
      rig.add(joint);
    }
  });
  group.add(rig);
  return rig;
}

/** Damaged timber: eaten galleries follow the grain. */
async function eatenWood() {
  const galleries = Array.from({ length: 16 }, () => ({ z: rand(-24, 16), x: rand(-22, 22), len: rand(6, 20), width: rand(0.5, 1.7), wave: rand(0, 6), depth: rand(0.8, 2.2) }));
  const carve = (x, z) => galleries.reduce((deepest, g) => {
    const along = Math.max(0, 1 - ((x - g.x) / g.len) ** 4);
    const centre = g.z + Math.sin(x * 0.35 + g.wave) * 0.9;
    const ragged = g.width * (1 + 0.25 * Math.sin(x * 2.3 + g.wave * 3) + 0.15 * Math.sin(x * 5.1));
    const cross = Math.max(0, 1 - ((z - centre) / ragged) ** 2);
    return Math.max(deepest, g.depth * along * Math.sqrt(cross));
  }, 0);
  const geometry = new THREE.PlaneGeometry(70, 60, 520, 440).rotateX(-Math.PI / 2);
  const p = geometry.attributes.position;
  const colour = [];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    // Keep the patch under the main termite flat so its feet touch the wood.
    const keep = Math.min(1, Math.max(0, (Math.hypot(x / 9, z / 3.6) - 0.9) * 2.5));
    const d = carve(x, z) * keep;
    p.setY(i, -d + Math.sin(z * 3.1 + Math.sin(x * 0.4)) * 0.045 + rand(-0.015, 0.015));
    const shade = 1 - Math.min(0.72, d * 0.42);
    colour.push(shade, shade * 0.93, shade * 0.85);
  }
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colour, 3));
  geometry.computeVertexNormals();
  const material = await pbr("wood_table_worn", 2.2, { vertexColors: true, color: 0xd9b48a });
  material.normalScale.set(1.6, 1.6);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.receiveShadow = mesh.castShadow = true;
  return mesh;
}

export async function termite() {
  const stage = createStage({ exposure: 0.95 });
  const { renderer, scene } = stage;
  await environment(renderer, scene, "cayley_interior", { background: false, intensity: 0.55 });
  scene.background = new THREE.Color(0x1a0f08);
  scene.fog = new THREE.Fog(0x1a0f08, 22, 58);
  scene.add(await eatenWood());

  const frass = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.16, 0), new THREE.MeshStandardMaterial({ color: 0xb28a5c, roughness: 0.95 }), 2600);
  const o = new THREE.Object3D();
  for (let i = 0; i < 2600; i++) {
    const cluster = i % 7;
    o.position.set(Math.sin(cluster * 2.4) * 12 + rand(-3.5, 3.5) * rand(), rand(0, 0.12), Math.cos(cluster * 1.7) * 7 + rand(-2.5, 2.5) * rand() - 2);
    if (Math.hypot(o.position.x / 6, o.position.z / 3) < 1) o.position.z -= 6;
    o.rotation.set(rand(0, 6), rand(0, 6), rand(0, 6));
    o.scale.set(rand(0.4, 1.3), rand(0.3, 0.9), rand(0.4, 1.8));
    o.updateMatrix();
    frass.setMatrixAt(i, o.matrix);
  }
  frass.receiveShadow = frass.castShadow = true;
  scene.add(frass);

  const grain = grainTexture();
  const place = (x, z, angle, scale, phase) => {
    const parts = termiteWorker(grain);
    parts.group.position.set(x, 0, z);
    parts.group.rotation.y = angle;
    parts.group.scale.setScalar(scale);
    scene.add(parts.group);
    return { parts, rig: legs(parts, phase) };
  };
  const hero = place(0, 0, -0.12, 1, 0.18);
  place(-10.5, -7, 0.65, 0.88, 0.6);
  place(9, -11, 3.5, 0.82, 0.35);

  const key = new THREE.DirectionalLight(0xffe2b8, 3.1);
  key.position.set(8, 16, 10);
  key.castShadow = true;
  key.shadow.mapSize.set(4096, 4096);
  Object.assign(key.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18, near: 1, far: 50 });
  key.shadow.bias = -0.0004;
  key.shadow.radius = 5;
  const rim = new THREE.DirectionalLight(0xffb866, 2.4);
  rim.position.set(-10, 7, -9);
  scene.add(key, rim);

  const camera = new THREE.PerspectiveCamera(30, WIDTH / HEIGHT, 0.5, 200);
  camera.position.set(11, 9.5, 19);
  camera.lookAt(0.6, 1.1, 0);
  const render = createPipeline(stage, camera, { ao: 0.9, bloom: 0.1, dof: { focus: camera.position.distanceTo(V(2, 1.6, 0.6)), aperture: 0.0011, maxblur: 0.009 } });
  const images = { termite: render() };

  // Four moments of one step cycle, to show that the legs really move.
  camera.position.set(1, 22, 15);
  camera.lookAt(0.8, 0.5, 0);
  const walk = createPipeline(stage, camera, { ao: 0.9 });
  [0, 0.25, 0.5, 0.75].forEach((phase, i) => {
    hero.parts.group.remove(hero.rig);
    hero.rig = legs(hero.parts, phase);
    images[`termite-walk-${i + 1}`] = walk();
  });
  return images;
}
