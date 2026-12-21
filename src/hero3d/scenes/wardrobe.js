import { THREE, V, random, span, lerp, solid, part, box, rounded, bake, contactShadow, environmentMap, sunLight, dust } from "../kit.js";
import { route } from "../rig.js";
import { termite } from "../insects.js";

const SCALE = 0.0062; // termite units to metres
const CUT = { x: 0.34, y: 0.92, w: 0.46, h: 0.34 };

/** A bedroom wardrobe with one panel opened up to show termite galleries (units are metres). */
export async function wardrobe({ renderer, tex }) {
  const rand = random(57);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1d140d);
  scene.environment = environmentMap(renderer, { sky: "#ecdfc4", ground: "#755b40", glow: "#ffdcab" });
  scene.environmentIntensity = 0.44;

  const oakMap = await tex("oak", 1.1);
  const m = {
    oak: solid(0xc89466, 0.42, { map: oakMap }),
    dark: solid(0x8a5c39, 0.5, { map: oakMap }),
    shutter: solid(0xe9e0cc, 0.38),
    wall: solid(0xb9c0a6, 0.9, { normalMap: await tex("plaster-n", 1.5, false) }),
    floor: solid(0xb98a5e, 0.28, { map: await tex("oak", 2.2) }),
    steel: solid(0xc9c7c0, 0.25, { metalness: 1 }),
    linen: solid(0xe4d9c2, 0.95), olive: solid(0x7c8a54, 0.95), shadow: solid(0x1c130c, 1),
    mud: solid(0x9a7650, 1),
    lamp: new THREE.MeshStandardMaterial({ color: 0xfff1d0, emissive: 0xffc36a, emissiveIntensity: 1.8 }),
  };
  const world = new THREE.Group();

  box(world, 18, 0.1, 6, m.floor, 0, -0.05, 2);
  box(world, 18, 3.6, 0.1, m.wall, 0, 1.6, -0.45);
  box(world, 8, 0.09, 0.03, m.dark, 0, 0.045, -0.39);

  // Carcass, plinth, cornice and three shutters; the right one is cut open.
  box(world, 1.86, 0.08, 0.56, m.shadow, 0, 0.04, -0.12);
  box(world, 1.9, 0.05, 0.62, m.dark, 0, 2.2, -0.09);
  for (const x of [-0.93, 0.93]) box(world, 0.035, 2.12, 0.6, m.dark, x, 1.13, -0.1);
  box(world, 1.84, 2.12, 0.02, m.dark, 0, 1.13, -0.39);
  for (const [x, material] of [[-0.61, m.oak], [0, m.shutter]]) rounded(world, 0.595, 2.06, 0.028, 0.008, material, x, 1.12, 0.2);
  for (const x of [-0.34, 0.27]) rounded(world, 0.018, 0.5, 0.03, 0.006, m.steel, x, 1.15, 0.235);

  const door = new THREE.Shape().moveTo(0.312, 0.09).lineTo(0.908, 0.09).lineTo(0.908, 2.15).lineTo(0.312, 2.15);
  const ragged = [];
  for (let i = 0; i < 44; i++) {
    const a = (i / 44) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    const squarish = 1 / Math.max(Math.abs(c), Math.abs(s)) ** 0.7;
    const wobble = 1 + rand(-0.09, 0.07);
    ragged.push(new THREE.Vector2(CUT.x + CUT.w / 2 + c * squarish * (CUT.w / 2) * wobble, CUT.y + s * squarish * (CUT.h / 2) * wobble));
  }
  door.holes.push(new THREE.Path(ragged));
  const geometry = new THREE.ExtrudeGeometry(door, { depth: 0.028, bevelEnabled: false });
  part(world, geometry, m.oak, 0, 0, 0.186);
  ragged.forEach((p, i) => {
    const q = ragged[(i + 1) % ragged.length];
    for (let k = 0; k < 3; k++) {
      const chip = part(world, new THREE.DodecahedronGeometry(rand(0.004, 0.012), 0), m.dark, lerp(p.x, q.x, k / 3), lerp(p.y, q.y, k / 3), 0.2 + rand(-0.012, 0.012));
      chip.rotation.set(rand(0, 6), rand(0, 6), 0);
    }
  });

  // Shelves and folded clothes beside the damaged panel.
  box(world, 1.82, 0.025, 0.52, m.dark, 0, 0.62, -0.13);
  box(world, 1.82, 0.025, 0.52, m.dark, 0, 1.45, -0.13);

  // Mud tubes, the tell-tale sign of subterranean termites, climbing from the floor.
  for (const [x, top] of [[0.5, 0.62], [0.78, 0.5], [0.93, 1.5]]) {
    let px = x;
    for (let y = 0; y < top; y += 0.018) {
      px += rand(-0.007, 0.007);
      part(world, new THREE.DodecahedronGeometry(rand(0.009, 0.017), 0), m.mud, px, y, 0.218).scale.z = 0.55;
    }
  }

  // Bedside lamp and a bed corner give the room its sense of place.
  box(world, 0.5, 0.5, 0.42, m.oak, -1.45, 0.25, -0.15);
  box(world, 0.46, 0.012, 0.01, m.steel, -1.45, 0.34, 0.065);
  part(world, new THREE.CylinderGeometry(0.05, 0.07, 0.2, 20), m.steel, -1.45, 0.6, -0.15);
  part(world, new THREE.CylinderGeometry(0.11, 0.15, 0.2, 28, 1, true), m.lamp, -1.45, 0.8, -0.15);
  rounded(world, 0.9, 0.28, 1.5, 0.05, m.linen, 1.75, 0.28, 0.75);
  rounded(world, 0.92, 0.06, 0.6, 0.02, m.olive, 1.75, 0.44, 1.1);
  rounded(world, 0.6, 0.12, 0.3, 0.05, m.shutter, 1.75, 0.48, 0.2);
  contactShadow(world, 1.9, 0.65, 0, 0.004, -0.06, 0.65);
  contactShadow(world, 0.95, 1.55, 1.75, 0.004, 0.75, 0.55);
  scene.add(bake(world));

  /* ---- Inside the panel: eaten timber, galleries and a working column of termites ---- */
  const inside = new THREE.Group();
  inside.position.set(CUT.x + CUT.w / 2, CUT.y, 0.188);
  inside.rotation.x = Math.PI / 2;
  inside.scale.setScalar(SCALE);
  scene.add(inside);

  // Local space is flat: x across, z down the panel, y out towards the viewer.
  const galleries = [-19, -6.5, 7, 20].map((z, i) => ({ z, wave: i * 1.7 }));
  const lane = (g, x) => g.z + Math.sin(x * 0.17 + g.wave) * 2.2;
  const carve = (x, z) => {
    let depth = 0;
    for (const g of galleries) {
      const width = 5.2 + Math.sin(x * 0.7 + g.wave * 3) * 0.7 + Math.sin(x * 1.9) * 0.35;
      const cross = Math.max(0, 1 - ((z - lane(g, x)) / width) ** 2);
      depth = Math.max(depth, 4 * Math.sqrt(cross));
    }
    // Cross passages between the main galleries.
    for (const x0 of [-24, -3, 22]) depth = Math.max(depth, 3.4 * Math.sqrt(Math.max(0, 1 - ((x - x0 - Math.sin(z * 0.3) * 2) / 3.4) ** 2)));
    return depth;
  };
  const wood = new THREE.PlaneGeometry(86, 66, 200, 154).rotateX(-Math.PI / 2);
  const position = wood.attributes.position, colour = [];
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), z = position.getZ(i), d = carve(x, z);
    const grain = Math.sin(x * 0.33 + Math.sin(z * 0.5) * 2) * 0.35 + Math.sin(z * 2.6 + Math.sin(x * 0.21) * 2) * 0.16;
    position.setY(i, -d + grain * (1 - Math.min(1, d / 2)) + rand(-0.06, 0.06));
    const shade = 1 - Math.min(0.46, d * 0.12) - (grain < -0.2 ? 0.07 : 0);
    colour.push(shade, shade * 0.9, shade * 0.76);
  }
  wood.setAttribute("color", new THREE.Float32BufferAttribute(colour, 3));
  wood.computeVertexNormals();
  const timber = solid(0xe8c294, 0.75, { map: await tex("timber", 40), vertexColors: true });
  const slab = new THREE.Mesh(wood, timber);
  slab.receiveShadow = slab.castShadow = true;
  inside.add(slab);

  const pellets = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.34, 0), new THREE.MeshStandardMaterial({ roughness: 0.95 }), 1100);
  const o = new THREE.Object3D(), tint = new THREE.Color();
  for (let i = 0; i < pellets.count; i++) {
    const g = galleries[i % 4], x = rand(-38, 38), z = lane(g, x) + rand(-4.4, 4.4) * (rand() > 0.3 ? 1 : 0.5);
    o.position.set(x, -carve(x, z) + 0.2, z);
    o.rotation.set(rand(0, 6), rand(0, 6), rand(0, 6));
    o.scale.set(rand(0.4, 1.1), rand(0.35, 0.7), rand(0.5, 1.5));
    o.updateMatrix();
    pellets.setMatrixAt(i, o.matrix);
    pellets.setColorAt(i, tint.setHSL(rand(0.07, 0.1), rand(0.35, 0.5), rand(0.28, 0.55)));
  }
  pellets.receiveShadow = true;
  inside.add(pellets);

  const trails = galleries.map((g, i) => {
    const xs = Array.from({ length: 11 }, (_, k) => -42 + k * 8.4);
    if (i % 2) xs.reverse();
    return route(xs.map((x) => V(x, -3.85, lane(g, x))), V(0, 1, 0));
  });
  const colony = trails.flatMap((path, i) => [0, 1, 2].map((k) => {
    const body = termite();
    body.scale.setScalar(rand(0.95, 1.2));
    inside.add(body);
    return { body, path, offset: ((k + rand(0, 0.35)) / 3) * path.length, speed: 4.2 + i * 0.5, phase: rand(0, 6) };
  }));

  sunLight(scene, { position: [-1.8, 2.8, 2.6], intensity: 2.7, size: 1.8, softness: 4 });
  const lamp = new THREE.PointLight(0xffc27a, 1.4, 3, 2);
  lamp.position.set(-1.45, 0.82, 0.05);
  const close = new THREE.PointLight(0xffd7a0, 0, 1.2, 2);
  close.position.set(CUT.x - 0.04, CUT.y + 0.16, 0.5);
  scene.add(lamp, close);
  const motes = dust(scene, 80, V(0.4, 0.95, 0.4), V(0.5, 0.4, 0.2), 0.003);

  const pos = V(), target = V();
  return {
    scene,
    view(t) {
      const k = span(t, 0.1, 2.4);
      pos.set(lerp(-1.3, CUT.x + CUT.w / 2 - 0.12, k), lerp(1.55, CUT.y + 0.09, k), lerp(4.1, 1.18, k));
      target.set(lerp(0, CUT.x + CUT.w / 2, k), lerp(1.1, CUT.y, k), lerp(0, 0.19, k));
      return { pos, target, fw: lerp(2.9, 0.4, k), fh: lerp(2.45, 0.3, k) };
    },
    update(t) {
      close.intensity = 0.35 * span(t, 0.8, 2.4);
      for (const { body, path, offset, speed, phase } of colony) {
        const distance = (offset + speed * 0.82 * (t + 4)) % path.length;
        path.place(body, distance);
        body.userData.walk(distance / body.scale.x);
        body.userData.feel(t + phase);
      }
      motes(t);
    },
  };
}
