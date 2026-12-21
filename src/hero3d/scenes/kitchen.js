import { THREE, V, random, span, lerp, solid, canvasTexture, part, box, rounded, bake, contactShadow, environmentMap, sunLight, dust } from "../kit.js";
import { route } from "../rig.js";
import { cockroach } from "../insects.js";

/** A modern Indian kitchen seen from near the floor (units are metres). */
export async function kitchen({ renderer, tex }) {
  const rand = random(41);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1d160f);
  scene.environment = environmentMap(renderer, { sky: "#efe2c6", ground: "#7a6248", glow: "#ffe0b0" });
  scene.environmentIntensity = 0.48;

  const tiles = canvasTexture(512, 256, (c, w, h) => {
    c.fillStyle = "#b9ad97";
    c.fillRect(0, 0, w, h);
    for (let row = 0; row < 4; row++) {
      for (let x = -(row % 2) * 64; x < w; x += 128) {
        const shade = rand(-6, 6);
        c.fillStyle = `rgb(${232 + shade},${224 + shade},${205 + shade})`;
        c.fillRect(x + 3, row * 64 + 3, 122, 58);
      }
    }
  }, { repeat: [4, 2] });

  const m = {
    cabinet: solid(0x6f8262, 0.38),
    upper: solid(0xefe7d6, 0.35),
    counter: solid(0x6a6257, 0.18, { map: await tex("granite", 0.6), metalness: 0.15 }),
    floor: solid(0xd2c2a6, 0.22, { map: await tex("granite", 0.8) }),
    oak: solid(0xc99a6a, 0.45, { map: await tex("oak", 1.2) }),
    wall: solid(0xe6dcc6, 0.9, { normalMap: await tex("plaster-n", 1.5, false) }),
    tile: solid(0xffffff, 0.14, { map: tiles }),
    steel: solid(0xc9c7c0, 0.24, { metalness: 1 }),
    fridge: solid(0x8f908b, 0.33, { metalness: 0.85 }),
    black: solid(0x14130f, 0.12, { metalness: 0.4 }),
    shadow: solid(0x1a120c, 1),
    grout: solid(0x9d9078, 0.8),
    glass: new THREE.MeshStandardMaterial({ color: 0xe8efe4, roughness: 0.05, transparent: true, opacity: 0.28, depthWrite: false, envMapIntensity: 2 }),
    grain: solid(0xc9962f, 0.8), dal: solid(0xb5562a, 0.8), rice: solid(0xe9e1cc, 0.8), lid: solid(0x7a5532, 0.4),
  };
  const world = new THREE.Group();

  box(world, 18, 0.1, 6, m.floor, 0, -0.05, 2);
  for (let x = -3.6; x <= 3.6; x += 0.8) box(world, 0.006, 0.002, 6, m.grout, x, 0.001, 2);
  for (let z = -0.2; z <= 4.8; z += 0.8) box(world, 8, 0.002, 0.006, m.grout, 0, 0.001, z);
  box(world, 18, 3.4, 0.1, m.wall, 0, 1.7, -0.66);

  // Base units standing on short legs, so there is a real dark gap under the cabinets.
  box(world, 2.9, 0.1, 0.45, m.shadow, -0.55, 0.05, -0.36);
  box(world, 2.9, 0.72, 0.58, m.cabinet, -0.55, 0.5, -0.31);
  for (let i = 0; i < 5; i++) {
    const x = -1.71 + i * 0.58;
    rounded(world, 0.56, i === 2 ? 0.2 : 0.68, 0.025, 0.012, m.cabinet, x, i === 2 ? 0.74 : 0.5, -0.008);
    if (i === 2) for (const y of [0.5, 0.27]) rounded(world, 0.56, 0.21, 0.025, 0.012, m.cabinet, x, y, -0.008);
    box(world, 0.2, 0.014, 0.025, m.steel, x, i === 2 ? 0.8 : 0.78, 0.022);
  }
  for (const x of [-1.9, -0.55, 0.82]) box(world, 0.05, 0.14, 0.05, m.steel, x, 0.07, -0.08);
  rounded(world, 2.96, 0.05, 0.68, 0.012, m.counter, -0.55, 0.885, -0.27);
  box(world, 3.0, 0.62, 0.02, m.tile, -0.55, 1.22, -0.6);

  // Wall units with a warm strip light beneath.
  for (let i = 0; i < 5; i++) {
    if (i === 2) continue;
    const x = -1.71 + i * 0.58;
    box(world, 0.575, 0.7, 0.32, m.oak, x, 1.88, -0.45);
    rounded(world, 0.56, 0.68, 0.022, 0.01, m.upper, x, 1.88, -0.28);
    box(world, 0.014, 0.18, 0.025, m.steel, x + 0.22, 1.66, -0.25);
  }
  box(world, 0.56, 0.12, 0.4, m.steel, -0.55, 1.72, -0.42);
  box(world, 0.22, 0.6, 0.2, m.steel, -0.55, 2.08, -0.5);
  box(world, 2.7, 0.015, 0.05, new THREE.MeshStandardMaterial({ color: 0xfff0d0, emissive: 0xffcf88, emissiveIntensity: 2 }), -0.55, 1.52, -0.38);

  // Hob with pan supports, kettle, steel tins, jars and a chopping board.
  rounded(world, 0.62, 0.025, 0.4, 0.008, m.black, -0.55, 0.925, -0.25);
  for (const x of [-0.7, -0.4]) {
    part(world, new THREE.TorusGeometry(0.075, 0.008, 8, 28), m.steel, x, 0.95, -0.25).rotation.x = Math.PI / 2;
    for (let a = 0; a < 4; a++) box(world, 0.17, 0.008, 0.01, m.black, x, 0.957, -0.25).rotation.y = (a * Math.PI) / 4;
  }
  part(world, new THREE.LatheGeometry([[0, 0], [0.09, 0], [0.1, 0.03], [0.085, 0.15], [0.05, 0.2], [0, 0.205]].map((p) => new THREE.Vector2(...p)), 28), m.steel, -0.4, 0.96, -0.25);
  [[-1.7, m.grain], [-1.5, m.dal], [-1.3, m.rice]].forEach(([x, fill]) => {
    part(world, new THREE.CylinderGeometry(0.072, 0.072, 0.15, 24), fill, x, 0.99, -0.42);
    part(world, new THREE.CylinderGeometry(0.08, 0.08, 0.22, 24), m.glass, x, 1.02, -0.42).castShadow = false;
    part(world, new THREE.CylinderGeometry(0.083, 0.083, 0.03, 24), m.lid, x, 1.145, -0.42);
  });
  for (const [x, r] of [[0.35, 0.08], [0.52, 0.06]]) part(world, new THREE.CylinderGeometry(r, r, r * 2.4, 24), m.steel, x, 0.91 + r * 1.2, -0.4);
  rounded(world, 0.42, 0.3, 0.028, 0.01, m.oak, 0.72, 1.07, -0.55);

  // Tall refrigerator standing slightly proud of the units.
  box(world, 0.72, 0.04, 0.5, m.shadow, 1.36, 0.02, -0.32);
  rounded(world, 0.76, 1.85, 0.62, 0.035, m.fridge, 1.36, 0.975, -0.22);
  box(world, 0.74, 0.008, 0.004, m.black, 1.36, 1.25, 0.092);
  for (const y of [0.95, 1.55]) rounded(world, 0.025, 0.4, 0.03, 0.008, m.steel, 1.08, y, 0.12);

  // A pedal bin and a basket of onions on the floor.
  part(world, new THREE.CylinderGeometry(0.14, 0.12, 0.36, 28), m.steel, -1.78, 0.18, 0.22);
  part(world, new THREE.CylinderGeometry(0.145, 0.145, 0.03, 28), m.black, -1.78, 0.375, 0.22);
  const onion = solid(0x9a4b55, 0.5);
  part(world, new THREE.CylinderGeometry(0.2, 0.16, 0.09, 24, 1, true), solid(0x8a6438, 0.9, { side: THREE.DoubleSide }), 1.0, 0.045, 0.42);
  for (let i = 0; i < 9; i++) part(world, new THREE.SphereGeometry(rand(0.04, 0.055), 16, 12), onion, 1.0 + rand(-0.11, 0.11), 0.06 + (i > 5 ? 0.06 : 0), 0.42 + rand(-0.11, 0.11)).scale.y = 0.85;
  for (let i = 0; i < 90; i++) part(world, new THREE.DodecahedronGeometry(rand(0.002, 0.006), 0), m.grain, rand(-1.5, 0.9), 0.003, rand(0, 0.5));
  contactShadow(world, 2.9, 0.6, -0.55, 0.004, -0.2, 0.5);
  contactShadow(world, 0.8, 0.65, 1.36, 0.004, -0.2, 0.7);
  scene.add(bake(world));

  const up = V(0, 1, 0), front = V(0, 0, 1);
  const floorPath = (list) => route(list.map(([x, z]) => V(x, 0.002, z)), up);
  const facePath = (list) => route(list.map(([x, y]) => V(x, y, 0.014)), front);
  const runs = [
    [floorPath([[-0.45, -0.45], [-0.4, 0], [-0.22, 0.32], [-0.35, 0.6], [-0.05, 0.85], [0.5, 0.95], [1.1, 1.2]]), 0.2, 0.34, 1.15],
    [floorPath([[0.25, -0.45], [0.2, 0.05], [0.4, 0.22], [0.2, 0.5], [-0.35, 0.75], [-1, 0.7]]), -0.35, 0.3, 1],
    [floorPath([[-1.3, -0.45], [-1.2, 0.05], [-0.8, 0.2], [-0.55, 0.45], [-0.15, 0.55], [0.35, 0.45], [0.55, 0.15], [0.5, -0.4]]), 0, 0.27, 0.9],
    [floorPath([[1.9, 0.5], [1.3, 0.28], [1.0, 0.12], [0.88, -0.1], [0.9, -0.55]]), 0, 0.24, 1.05],
    [floorPath([[-1.65, 0.7], [-1.2, 0.35], [-0.75, 0.12], [-0.7, -0.45]]), -0.15, 0.22, 0.85],
    [facePath([[-0.2, 0.06], [-0.16, 0.2], [-0.3, 0.38], [-0.2, 0.56], [-0.36, 0.72], [-0.3, 0.86]]), 0.05, 0.14, 0.95],
    [facePath([[0.7, 0.8], [0.55, 0.62], [0.65, 0.45], [0.45, 0.28], [0.5, 0.08]]), -0.1, 0.12, 0.8],
    [route([V(-1.2, 0.914, 0.03), V(-0.95, 0.914, -0.06), V(-1.05, 0.914, -0.3), V(-1.45, 0.914, -0.32)], up), 0, 0.09, 0.9],
  ];
  const roaches = runs.map(([path, lead, speed, size], i) => {
    const body = cockroach();
    body.scale.setScalar(0.025 * size);
    scene.add(body);
    return { body, path, lead, speed, phase: i * 1.9 };
  });

  sunLight(scene, { position: [-2.2, 3.4, 3.2], intensity: 2.8, size: 2.6, softness: 4 });
  const under = new THREE.PointLight(0xffcf90, 1.6, 2.2, 2);
  under.position.set(-0.55, 1.42, -0.2);
  const floorFill = new THREE.PointLight(0xffd9a8, 0.8, 2.5, 2);
  floorFill.position.set(0.4, 0.45, 0.9);
  scene.add(under, floorFill);
  const motes = dust(scene, 90, V(0, 0.6, 0.5), V(1.4, 0.5, 0.6), 0.006);

  const pos = V(), target = V();
  return {
    scene,
    view(t) {
      const k = span(t, -0.4, 2.8);
      pos.set(lerp(1.0, 0.25, k), lerp(1.2, 0.55, k), lerp(2.6, 1.45, k));
      target.set(lerp(-0.25, -0.15, k), lerp(0.55, 0.17, k), 0.08);
      return { pos, target, fw: lerp(2.3, 0.95, k), fh: lerp(1.55, 0.62, k) };
    },
    update(t) {
      for (const { body, path, lead, speed, phase } of roaches) {
        // Cockroaches dart, pause with antennae working, then dart again.
        const clock = Math.max(0, t + 0.8 + lead);
        const travelled = speed * 0.72 * (clock + 0.28 * Math.sin(clock * 3.2 + phase));
        const distance = travelled % path.length;
        path.place(body, distance);
        body.userData.walk(distance / body.scale.x);
        body.userData.feel(t + phase);
      }
      motes(t);
    },
  };
}
