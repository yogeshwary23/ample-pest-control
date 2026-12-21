import { THREE, rand, createStage, environment, pbr, model, tube, createPipeline, WIDTH, HEIGHT } from "./common.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z);

/** A box whose texture coordinates are in metres, so tiling stays true on every face. */
function boxGeometry(w, h, d) {
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv;
  const faces = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  faces.forEach(([a, b], f) => {
    for (let i = f * 4; i < f * 4 + 4; i++) uv.setXY(i, uv.getX(i) * a, uv.getY(i) * b);
  });
  return g;
}

function part(parent, geometry, material, x, y, z) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

const box = (parent, w, h, d, material, x, y, z) => part(parent, boxGeometry(w, h, d), material, x, y, z);

/** A wall from x0..x1, y0..y1 with real openings, its outer face at z. */
function wall(parent, material, x0, x1, y0, y1, z, openings, depth = 0.24) {
  const shape = new THREE.Shape();
  shape.moveTo(x0, y0);
  shape.lineTo(x1, y0);
  shape.lineTo(x1, y1);
  shape.lineTo(x0, y1);
  for (const { x, y, w, h } of openings) {
    const hole = new THREE.Path();
    hole.moveTo(x - w / 2, y);
    hole.lineTo(x - w / 2, y + h);
    hole.lineTo(x + w / 2, y + h);
    hole.lineTo(x + w / 2, y);
    shape.holes.push(hole);
  }
  part(parent, new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false }), material, 0, 0, z - depth);
}

/** What is seen through a window: lit ceiling, wall, curtains and a little furniture. */
function roomTexture(w, h) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = Math.round((512 * h) / w);
  const x = c.getContext("2d");
  const W = c.width, H = c.height;
  const room = x.createLinearGradient(0, 0, 0, H);
  room.addColorStop(0, "#c99a5e");
  room.addColorStop(0.45, "#a8794a");
  room.addColorStop(1, "#3f2a1b");
  x.fillStyle = room;
  x.fillRect(0, 0, W, H);
  const lampX = W * rand(0.35, 0.65);
  const glow = x.createRadialGradient(lampX, H * 0.12, 4, lampX, H * 0.12, W * 0.55);
  glow.addColorStop(0, "rgba(255,238,200,0.95)");
  glow.addColorStop(0.2, "rgba(255,214,150,0.45)");
  glow.addColorStop(1, "rgba(255,200,130,0)");
  x.fillStyle = glow;
  x.fillRect(0, 0, W, H);
  x.fillStyle = "#fff0cf";
  x.fillRect(lampX - 34, 0, 68, H * 0.035);
  x.fillStyle = "#4b3322";
  x.fillRect(W * rand(0.24, 0.32), H * 0.72, W * 0.36, H * 0.28);
  x.fillStyle = "#6b5138";
  x.fillRect(W * rand(0.6, 0.66), H * 0.36, W * 0.14, H * 0.2);
  for (const [from, width] of [[0, 0.2], [0.82, 0.18]]) {
    for (let i = 0; i < 9; i++) {
      x.fillStyle = i % 2 ? "#d9c9a6" : "#bca882";
      x.fillRect(W * (from + (width * i) / 9), 0, (W * width) / 9 + 1, H);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Room behind an opening, aluminium frame, mullions, glass and a stone sill. */
function glazing(parent, m, { x, y, w, h }, z, leaves = 3, sill = true) {
  const inside = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: roomTexture(w, h), color: 0xcfc4b4 }));
  inside.position.set(x, y + h / 2, z - 0.23);
  parent.add(inside);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m.glass);
  glass.position.set(x, y + h / 2, z - 0.13);
  parent.add(glass);
  for (const dy of [0.03, h - 0.03]) box(parent, w, 0.06, 0.07, m.frame, x, y + dy, z - 0.12);
  for (let i = 0; i <= leaves; i++) box(parent, 0.055, h, 0.07, m.frame, x - w / 2 + 0.028 + ((w - 0.056) * i) / leaves, y + h / 2, z - 0.12);
  if (sill) box(parent, w + 0.14, 0.07, 0.2, m.stone, x, y - 0.035, z + 0.02);
}

/** Window with the concrete sunshade (chajja) typical of Indian RCC homes. */
function window_(parent, m, opening, z, leaves) {
  glazing(parent, m, opening, z, leaves);
  box(parent, opening.w + 0.5, 0.11, 0.55, m.trim, opening.x, opening.y + opening.h + 0.14, z + 0.27);
}

function house(m) {
  const h = new THREE.Group();
  const G = 3.2, F = 6.4, FRONT = 3.5;

  // Plinth and slabs.
  box(h, 11.3, 0.45, 7.4, m.stone, 0, 0.225, -0.05);
  box(h, 11.5, 0.24, 7.9, m.trim, 0, G + 0.45, 0.15);
  box(h, 11.5, 0.24, 7.9, m.trim, 0, F + 0.45, 0.15);

  // Ground floor: living room window, entrance door and a smaller window.
  const living = { x: -3.1, y: 1.15, w: 2.9, h: 1.75 };
  const door = { x: 0.35, y: 0.45, w: 1.45, h: 2.5 };
  const study = { x: 3.55, y: 1.3, w: 1.9, h: 1.55 };
  wall(h, m.wall, -5.5, 5.5, 0.45, G + 0.45, FRONT - 0.6, [living, door, study]);
  window_(h, m, living, FRONT - 0.6, 4);
  window_(h, m, study, FRONT - 0.6, 3);

  // Teak entrance door with fluting, handle and a lit side lantern.
  box(h, door.w, door.h, 0.08, m.teak, door.x, door.y + door.h / 2, FRONT - 0.76);
  for (let i = 0; i < 7; i++) box(h, 0.03, door.h - 0.16, 0.03, m.teak, door.x - 0.6 + i * 0.16, door.y + door.h / 2, FRONT - 0.71);
  box(h, 0.05, 0.7, 0.05, m.steel, door.x + 0.55, door.y + 1.15, FRONT - 0.66);
  box(h, 0.14, 0.34, 0.12, m.lamp, door.x - 1.05, 2.45, FRONT - 0.54);
  for (let i = 0; i < 3; i++) box(h, 2.6 - i * 0.3, 0.15, 1.5 - i * 0.4, m.stone, door.x, 0.075 + i * 0.15, FRONT + 0.15 - i * 0.2);

  // First floor: bedroom doors onto the balcony and a bedroom window.
  const balconyDoor = { x: -2.55, y: G + 0.58, w: 2.9, h: 2.4 };
  const bedroom = { x: 3.35, y: G + 1.45, w: 2.3, h: 1.4 };
  wall(h, m.wall, -5.5, 5.5, G + 0.57, F + 0.33, FRONT - 0.6, [balconyDoor, bedroom]);
  glazing(h, m, balconyDoor, FRONT - 0.6, 4, false);
  window_(h, m, bedroom, FRONT - 0.6, 3);

  // Balcony: projecting slab, frameless glass and a steel top rail.
  box(h, 6.1, 0.2, 1.55, m.trim, -2.45, G + 0.47, FRONT + 0.2);
  box(h, 6.0, 0.9, 0.035, m.railGlass, -2.45, G + 1.04, FRONT + 0.92);
  for (const x of [-5.45, 0.55]) box(h, 0.035, 0.9, 1.45, m.railGlass, x, G + 1.04, FRONT + 0.2);
  box(h, 6.08, 0.055, 0.075, m.steel, -2.45, G + 1.52, FRONT + 0.92);
  for (let i = 0; i <= 5; i++) box(h, 0.05, 0.95, 0.05, m.steel, -5.43 + i * 1.19, G + 1.05, FRONT + 0.92);

  // Teak louvre tower that ties the two floors together beside the entrance.
  box(h, 1.35, F - 0.12, 0.12, m.dark, 1.55, (F + 0.45) / 2 + 0.2, FRONT - 0.55);
  for (let i = 0; i < 9; i++) box(h, 0.065, F - 0.12, 0.2, m.teak, 0.94 + i * 0.152, (F + 0.45) / 2 + 0.2, FRONT - 0.4);

  // Side and back walls, with side windows.
  for (const side of [-1, 1]) {
    box(h, 0.24, F, 6.2, m.wall, side * 5.38, F / 2 + 0.45, -0.45);
    for (const y of [1.3, G + 1.4]) {
      box(h, 0.06, 1.45, 1.5, m.frame, side * 5.51, y + 0.7, -0.3);
      box(h, 0.07, 1.3, 1.34, m.sideGlass, side * 5.52, y + 0.7, -0.3);
      box(h, 0.5, 0.1, 1.9, m.trim, side * 5.7, y + 1.55, -0.3);
    }
  }
  box(h, 11, F, 0.24, m.wall, 0, F / 2 + 0.45, -3.55);

  // Terrace parapet with coping, stair-head room (mumty), water tank and pipes.
  const T = F + 0.57;
  for (const [w, d, x, z] of [[11.5, 0.2, 0, 4.0], [11.5, 0.2, 0, -3.7], [0.2, 7.9, -5.65, 0.15], [0.2, 7.9, 5.65, 0.15]]) {
    box(h, w, 0.78, d, m.wall, x, T + 0.39, z);
    box(h, w + 0.1, 0.09, d + 0.1, m.stone, x, T + 0.82, z);
  }
  box(h, 3, 2.1, 3, m.accent, 3.4, T + 1.05, -1.8);
  box(h, 3.35, 0.16, 3.35, m.trim, 3.4, T + 2.18, -1.8);
  part(h, new THREE.CylinderGeometry(0.72, 0.72, 1.15, 40), m.tank, 3.4, T + 2.85, -1.8);
  part(h, new THREE.SphereGeometry(0.72, 40, 12, 0, Math.PI * 2, 0, Math.PI / 2), m.tank, 3.4, T + 3.42, -1.8).scale.y = 0.3;
  for (const y of [2.55, 2.85, 3.15]) part(h, new THREE.TorusGeometry(0.725, 0.02, 8, 48), m.tank, 3.4, T + y, -1.8).rotation.x = Math.PI / 2;
  part(h, new THREE.CylinderGeometry(0.05, 0.05, F + 0.3, 12), m.trim, 5.55, F / 2 + 0.45, -2.6);
  return h;
}

/** Boundary wall with stone-capped pillars and a slatted steel gate left open. */
function boundary(scene, m) {
  const Z = 9.2;
  const run = (x0, x1) => {
    const w = x1 - x0, x = (x0 + x1) / 2;
    box(scene, w, 0.95, 0.22, m.wall, x, 0.475, Z);
    box(scene, w, 0.09, 0.3, m.stone, x, 0.99, Z);
    const bars = Math.floor(w / 0.16);
    for (let i = 0; i <= bars; i++) box(scene, 0.035, 0.45, 0.035, m.frame, x0 + (i * w) / bars, 1.25, Z);
    box(scene, w, 0.05, 0.05, m.frame, x, 1.49, Z);
  };
  const pillar = (x, z = Z) => {
    box(scene, 0.5, 1.65, 0.42, m.accent, x, 0.825, z);
    box(scene, 0.62, 0.1, 0.54, m.stone, x, 1.7, z);
    box(scene, 0.18, 0.18, 0.18, m.lamp, x, 1.84, z);
  };
  run(-10.5, -1.9);
  run(4.3, 10.5);
  for (const x of [-10.5, -1.9, 4.3, 10.5]) pillar(x);
  const gate = new THREE.Group();
  for (let i = 0; i < 9; i++) box(gate, 3, 0.09, 0.05, m.teak, 1.5, 0.22 + i * 0.15, 0);
  for (const x of [0.04, 2.96]) box(gate, 0.08, 1.4, 0.07, m.frame, x, 0.82, 0);
  gate.position.set(-1.65, 0, Z);
  gate.rotation.y = 0.55;
  scene.add(gate);
}

function leafTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const x = c.getContext("2d");
  x.fillStyle = "#fff";
  x.beginPath();
  x.moveTo(4, 64);
  x.bezierCurveTo(34, 22, 88, 26, 124, 64);
  x.bezierCurveTo(88, 102, 34, 106, 4, 64);
  x.fill();
  x.strokeStyle = "#c4c4c4";
  x.lineWidth = 4;
  x.beginPath();
  x.moveTo(6, 64);
  x.lineTo(118, 64);
  x.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Thousands of individual leaves placed by `place(vector)`. */
function foliage(parent, map, count, size, place) {
  const mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(size, size), new THREE.MeshStandardMaterial({ map, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.6 }), count);
  const dummy = new THREE.Object3D(), colour = new THREE.Color();
  for (let i = 0; i < count; i++) {
    place(dummy.position);
    dummy.rotation.set(rand(-1.2, 1.2), rand(0, 6.28), rand(-1.2, 1.2));
    dummy.scale.setScalar(rand(0.7, 1.3));
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    mesh.setColorAt(i, colour.setHSL(rand(0.22, 0.3), rand(0.4, 0.62), rand(0.12, 0.27)));
  }
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
}

/** Broad shade tree: trunk, forking branches and leaf clumps. */
function tree(scene, m, map, x, z, s) {
  const g = new THREE.Group();
  part(g, tube([V(0, 0, 0), V(0.1, 1.6, 0), V(-0.05, 3.2, 0.05)], (t) => 0.3 - t * 0.12, 20, 12), m.bark, 0, 0, 0);
  const tips = [];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * 6.28, r = rand(1.1, 2.3);
    const tip = V(Math.cos(a) * r, rand(4.0, 6.2), Math.sin(a) * r);
    tips.push(tip);
    part(g, tube([V(0, 2.8, 0), V(tip.x * 0.45, (2.8 + tip.y) / 2 + 0.3, tip.z * 0.45), tip], (t) => 0.13 - t * 0.1, 12, 8), m.bark, 0, 0, 0);
  }
  tips.push(V(0, 6.4, 0), V(0.4, 5.2, 0.3));
  foliage(g, map, 8000, 0.26, (p) => {
    const tip = tips[Math.floor(rand(0, tips.length))];
    const dir = V(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize().multiplyScalar(Math.pow(rand(), 0.4));
    p.set(tip.x + dir.x * 1.15, tip.y + dir.y * 0.85, tip.z + dir.z * 1.15);
  });
  g.position.set(x, 0, z);
  g.scale.setScalar(s);
  scene.add(g);
}

/** The tall narrow Ashoka tree found along Indian boundary walls. */
function ashoka(scene, m, map, x, z, height) {
  const g = new THREE.Group();
  part(g, new THREE.CylinderGeometry(0.05, 0.1, height * 0.9, 10), m.bark, 0, height * 0.45, 0);
  foliage(g, map, 2600, 0.22, (p) => {
    const t = rand();
    const r = 0.62 * Math.sin(Math.PI * Math.min(1, 0.16 + t * 0.84)) * Math.pow(rand(), 0.25);
    const a = rand(0, 6.28);
    p.set(Math.cos(a) * r, 0.5 + t * (height - 0.5), Math.sin(a) * r);
  });
  g.position.set(x, 0, z);
  scene.add(g);
}

/** Individual blades over the lawn, skipping the drive and the house. */
function grass(scene, count) {
  const blade = new THREE.ConeGeometry(0.012, 0.12, 3).translate(0, 0.06, 0);
  const mesh = new THREE.InstancedMesh(blade, new THREE.MeshStandardMaterial({ roughness: 0.8 }), count);
  const dummy = new THREE.Object3D(), colour = new THREE.Color();
  let i = 0;
  while (i < count) {
    const x = rand(-11, 11), z = rand(-1, 9);
    if ((x > -1.2 && x < 3.7 && z > 2) || (Math.abs(x) < 5.8 && z < 3.9)) continue;
    dummy.position.set(x, 0.02, z);
    dummy.rotation.set(rand(-0.35, 0.35), rand(0, 6.28), rand(-0.35, 0.35));
    dummy.scale.setScalar(rand(0.5, 1.3));
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    mesh.setColorAt(i++, colour.setHSL(rand(0.21, 0.28), rand(0.45, 0.65), rand(0.15, 0.3)));
  }
  mesh.receiveShadow = true;
  scene.add(mesh);
}

/** Places a copy of a downloaded plant, scaled to the wanted height. */
function plant(scene, source, x, y, z, height) {
  const copy = source.clone();
  const bounds = new THREE.Box3().setFromObject(source);
  const s = height / (bounds.max.y - bounds.min.y);
  copy.scale.setScalar(s);
  copy.position.set(x, y - bounds.min.y * s, z);
  copy.rotation.y = rand(0, 6.28);
  scene.add(copy);
}

async function renderHouse() {
  const stage = createStage({ exposure: 0.95 });
  const { renderer, scene } = stage;
  await environment(renderer, scene, "belfast_sunset_puresky", { intensity: 0.8, rotation: 2.2, backgroundIntensity: 0.42 });

  const metres = async (name, per, extra) => pbr(name, 1 / per, extra);
  const solid = (color, roughness = 0.6, extra) => new THREE.MeshStandardMaterial({ color, roughness, ...extra });
  const m = {
    wall: await metres("white_plaster_02", 2.4, { color: 0xf1e9da }),
    accent: await metres("white_plaster_02", 2.4, { color: 0x8d9b7e }),
    trim: await metres("white_plaster_02", 2.4, { color: 0xfaf6ec }),
    stone: await metres("granite_tile", 1.6, { color: 0xb9ad9a }),
    teak: await metres("oak_veneer_01", 1.4, { color: 0xa4653a }),
    paving: await metres("pavement_02", 2, { color: 0xc9bca6 }),
    lawn: await metres("leafy_grass", 2.2, { color: 0x93a867 }),
    road: await metres("concrete_floor_02", 3, { color: 0x77736c }),
    bark: await metres("wood_table_worn", 1, { color: 0x6d5a45 }),
    frame: solid(0x2b2a26, 0.4, { metalness: 0.7 }),
    steel: solid(0xb9b8b2, 0.25, { metalness: 1 }),
    dark: solid(0x2e241b, 0.8),
    tank: solid(0x1b1b19, 0.45),
    lamp: new THREE.MeshStandardMaterial({ color: 0xfff1d0, emissive: 0xffc36a, emissiveIntensity: 2.4 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x3a3a34, roughness: 0.04, metalness: 0.2, transparent: true, opacity: 0.26, depthWrite: false, envMapIntensity: 1.8 }),
    railGlass: new THREE.MeshPhysicalMaterial({ color: 0xdfe8dc, roughness: 0.03, transparent: true, opacity: 0.2, depthWrite: false, envMapIntensity: 1.6 }),
    sideGlass: solid(0x4b4437, 0.08, { metalness: 0.6 }),
  };

  // Fresh paint: keep the plaster relief, drop the weathered colour map.
  for (const key of ["wall", "accent", "trim"]) {
    m[key].map = null;
    m[key].normalScale.set(0.6, 0.6);
    m[key].roughness = 0.9;
    m[key].roughnessMap = null;
  }
  m.wall.color.set(0xe9dfca);
  m.accent.color.set(0x6f8260);
  m.trim.color.set(0xf4efe3);

  scene.add(house(m));
  boundary(scene, m);
  box(scene, 80, 0.1, 80, m.lawn, 0, -0.06, 0);
  box(scene, 4.8, 0.04, 6.4, m.paving, 1.25, 0.005, 6);
  box(scene, 60, 0.04, 5, m.road, 0, 0.0, 12.2);
  box(scene, 60, 0.14, 0.25, m.stone, 0, 0.05, 9.65);
  grass(scene, 26000);

  const leaf = leafTexture();
  tree(scene, m, leaf, -9, -0.5, 1.15);
  tree(scene, m, leaf, 10.5, -4, 1.25);
  tree(scene, m, leaf, -14, -9, 1.4);
  for (const [x, z, h] of [[-6.8, -2.5, 6.4], [7.0, -0.5, 5.6], [7.9, -2.6, 6.6], [14, -7, 7], [-17, -3, 6]]) ashoka(scene, m, leaf, x, z, h);

  // A soft line of trees behind the plot closes off the horizon.
  for (let x = -46; x <= 46; x += 5.2) tree(scene, m, leaf, x + rand(-1.5, 1.5), rand(-30, -17), rand(0.75, 1.15));

  const [tall, bushy, small, shrub, fern] = await Promise.all(["potted_plant_01", "potted_plant_02", "potted_plant_04", "shrub_sorrel_01", "fern_02"].map(model));
  plant(scene, tall, -0.75, 0.45, 3.35, 0.95);
  plant(scene, tall, 2.8, 0.05, 3.9, 1.05);
  plant(scene, bushy, 1.45, 0.45, 3.2, 0.7);
  plant(scene, small, -4.8, 3.77, 3.9, 0.5);
  plant(scene, bushy, 0.0, 3.77, 3.85, 0.55);
  for (let x = -5.4; x <= -1.4; x += 0.5) plant(scene, fern, x, 0, 3.6 + rand(-0.1, 0.2), rand(0.4, 0.6));
  for (let x = 4.0; x <= 5.8; x += 0.55) plant(scene, fern, x, 0, 3.6 + rand(-0.1, 0.2), rand(0.4, 0.6));
  for (let x = -10; x <= -2.6; x += 0.62) plant(scene, shrub, x, 0, 8.6 + rand(-0.15, 0.1), rand(0.35, 0.6));
  for (let x = 4.9; x <= 10; x += 0.62) plant(scene, shrub, x, 0, 8.6 + rand(-0.15, 0.1), rand(0.35, 0.6));

  scene.fog = new THREE.Fog(0xb9aa93, 34, 120);
  const sun = new THREE.DirectionalLight(0xffcf98, 3.4);
  sun.position.set(-16, 15, 20);
  sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096);
  Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 5, far: 80 });
  sun.shadow.bias = -0.0003;
  sun.shadow.normalBias = 0.03;
  scene.add(sun);
  for (const [x, y] of [[0.35, 2.6], [-3.1, 2.4], [-2.5, 5.6]]) {
    const warm = new THREE.PointLight(0xffb866, 3, 6, 2);
    warm.position.set(x, y, 3.5);
    scene.add(warm);
  }

  const camera = new THREE.PerspectiveCamera(32, WIDTH / HEIGHT, 0.5, 400);
  camera.position.set(-10.5, 4.6, 24);
  camera.lookAt(0.1, 3.6, 1);
  const render = createPipeline(stage, camera, { ao: 0.45, bloom: 0.05 });
  return { house: render() };
}

export { renderHouse as house };
