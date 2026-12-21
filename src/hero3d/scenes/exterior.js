import { TURNS } from "../finale.js";
import { THREE, V, random, span, lerp, solid, canvasTexture, part, box, tube, bake, contactShadow, gradientSky, environmentMap, sunLight } from "../kit.js";

const SKY = [[0, "#7fafdc"], [0.28, "#a9cbe6"], [0.44, "#d6e6ea"], [0.5, "#f1ecd8"], [0.54, "#7f9a55"], [1, "#3f5c28"]];
const FRONT = 3.5, G = 3.2, F = 6.4;

/** What is seen through a window: lit wall, curtains and a little furniture. */
function roomTexture(rand) {
  return canvasTexture(256, 160, (x, W, H) => {
    const room = x.createLinearGradient(0, 0, 0, H);
    room.addColorStop(0, "#c99a5e");
    room.addColorStop(0.5, "#9c7046");
    room.addColorStop(1, "#35241a");
    x.fillStyle = room;
    x.fillRect(0, 0, W, H);
    const lamp = W * rand(0.35, 0.65);
    const glow = x.createRadialGradient(lamp, H * 0.15, 2, lamp, H * 0.15, W * 0.55);
    glow.addColorStop(0, "rgba(255,238,200,0.95)");
    glow.addColorStop(0.25, "rgba(255,214,150,0.4)");
    glow.addColorStop(1, "rgba(255,200,130,0)");
    x.fillStyle = glow;
    x.fillRect(0, 0, W, H);
    x.fillStyle = "#43301f";
    x.fillRect(W * rand(0.22, 0.34), H * 0.72, W * 0.34, H * 0.28);
    x.fillStyle = "#6d543a";
    x.fillRect(W * rand(0.6, 0.68), H * 0.34, W * 0.13, H * 0.2);
    for (const [from, width] of [[0, 0.2], [0.8, 0.2]]) {
      for (let i = 0; i < 8; i++) {
        x.fillStyle = i % 2 ? "#d9c9a6" : "#b29d76";
        x.fillRect(W * (from + (width * i) / 8), 0, (W * width) / 8 + 1, H);
      }
    }
  });
}

/** A card carrying a whole spray of leaves, so a few hundred cards read as a full crown. */
function sprayTexture(rand) {
  return canvasTexture(256, 256, (x) => {
    for (let i = 0; i < 70; i++) {
      const a = rand(0, 6.28), r = Math.sqrt(rand()) * 96;
      x.save();
      x.translate(128 + Math.cos(a) * r, 128 + Math.sin(a) * r);
      x.rotate(rand(0, 6.28));
      const shade = Math.round(rand(130, 255));
      x.fillStyle = `rgb(${shade},${shade},${shade})`;
      x.beginPath();
      x.moveTo(-26, 0);
      x.quadraticCurveTo(0, -13, 28, 0);
      x.quadraticCurveTo(0, 13, -26, 0);
      x.fill();
      x.restore();
    }
  });
}

export async function exterior({ renderer, tex }) {
  const rand = random(7);
  const scene = new THREE.Scene();
  scene.background = gradientSky(SKY);
  scene.environment = environmentMap(renderer, { sky: "#c9cdc4", ground: "#8d8567", glow: "#ffd9a0" });
  scene.environmentIntensity = 0.55;
  scene.fog = new THREE.Fog(0xcbdbe0, 75, 180);

  const relief = await tex("plaster-n", 2.4, false);
  const paint = (color) => solid(color, 0.88, { normalMap: relief, normalScale: new THREE.Vector2(0.55, 0.55) });
  const mapped = async (name, per, color, roughness = 0.85) => solid(color, roughness, { map: await tex(name, per) });
  const m = {
    wall: paint(0xeadfc8), accent: paint(0x6d805d), trim: paint(0xf5f0e4), peach: paint(0xd9b08a), sage: paint(0xb8c0a4), cream: paint(0xe3d5b4),
    stone: await mapped("granite", 1.6, 0xc6b9a4, 0.6),
    teak: await mapped("oak", 1.4, 0xb4714a, 0.55),
    paving: await mapped("paving", 2, 0xcdbfa8),
    lawn: await mapped("grass", 2.2, 0x9fcb63, 1),
    road: await mapped("concrete", 3, 0xb3ada2, 0.95),
    frame: solid(0x2b2a26, 0.4, { metalness: 0.7 }),
    steel: solid(0xbdbcb5, 0.28, { metalness: 1 }),
    dark: solid(0x2e241b, 0.8), tank: solid(0x1b1b19, 0.45), white: solid(0xe9e7e0, 0.45), clay: solid(0x9c5432, 0.8), bark: solid(0x4d3b2b, 0.95),
    lamp: new THREE.MeshStandardMaterial({ color: 0xfff1d0, emissive: 0xffc36a, emissiveIntensity: 2.2 }),
    farGlass: solid(0x514a3c, 0.15, { metalness: 0.5 }),
    glass: new THREE.MeshStandardMaterial({ color: 0x45443a, roughness: 0.04, metalness: 0.35, transparent: true, opacity: 0.28, depthWrite: false, envMapIntensity: 2 }),
    railGlass: new THREE.MeshStandardMaterial({ color: 0xe3ecdf, roughness: 0.03, transparent: true, opacity: 0.18, depthWrite: false, envMapIntensity: 1.8 }),
  };
  const rooms = [0, 1, 2, 3].map(() => new THREE.MeshBasicMaterial({ map: roomTexture(rand), color: 0xd2c6b4 }));

  const world = new THREE.Group();

  /* ---- The house ---- */
  const wall = (material, x0, x1, y0, y1, z, openings) => {
    const shape = new THREE.Shape().moveTo(x0, y0).lineTo(x1, y0).lineTo(x1, y1).lineTo(x0, y1);
    for (const { x, y, w, h } of openings) shape.holes.push(new THREE.Path().moveTo(x - w / 2, y).lineTo(x - w / 2, y + h).lineTo(x + w / 2, y + h).lineTo(x + w / 2, y));
    part(world, new THREE.ExtrudeGeometry(shape, { depth: 0.24, bevelEnabled: false }), material, 0, 0, z - 0.24);
  };
  let room = 0;
  const glazing = ({ x, y, w, h }, z, leaves, sill = true) => {
    part(world, new THREE.PlaneGeometry(w, h), rooms[room++ % rooms.length], x, y + h / 2, z - 0.23);
    part(world, new THREE.PlaneGeometry(w, h), m.glass, x, y + h / 2, z - 0.13).castShadow = false;
    for (const dy of [0.03, h - 0.03]) box(world, w, 0.06, 0.07, m.frame, x, y + dy, z - 0.12);
    for (let i = 0; i <= leaves; i++) box(world, 0.055, h, 0.07, m.frame, x - w / 2 + 0.028 + ((w - 0.056) * i) / leaves, y + h / 2, z - 0.12);
    if (sill) box(world, w + 0.14, 0.07, 0.2, m.stone, x, y - 0.035, z + 0.02);
  };
  /** Window with the concrete sunshade (chajja) typical of Indian RCC homes. */
  const windowWithShade = (o, z, leaves) => {
    glazing(o, z, leaves);
    box(world, o.w + 0.5, 0.11, 0.55, m.trim, o.x, o.y + o.h + 0.14, z + 0.27);
  };

  box(world, 11.3, 0.45, 7.4, m.stone, 0, 0.225, -0.05);
  box(world, 11.5, 0.24, 7.9, m.trim, 0, G + 0.45, 0.15);
  box(world, 11.5, 0.24, 7.9, m.trim, 0, F + 0.45, 0.15);

  const living = { x: -3.1, y: 1.15, w: 2.9, h: 1.75 }, door = { x: 0.35, y: 0.45, w: 1.45, h: 2.5 }, study = { x: 3.55, y: 1.3, w: 1.9, h: 1.55 };
  wall(m.wall, -5.5, 5.5, 0.45, G + 0.45, FRONT - 0.6, [living, door, study]);
  windowWithShade(living, FRONT - 0.6, 4);
  windowWithShade(study, FRONT - 0.6, 3);
  box(world, door.w, door.h, 0.08, m.teak, door.x, door.y + door.h / 2, FRONT - 0.76);
  for (let i = 0; i < 7; i++) box(world, 0.03, door.h - 0.16, 0.03, m.teak, door.x - 0.6 + i * 0.16, door.y + door.h / 2, FRONT - 0.71);
  box(world, 0.05, 0.7, 0.05, m.steel, door.x + 0.55, door.y + 1.15, FRONT - 0.66);
  box(world, 0.14, 0.34, 0.12, m.lamp, door.x - 1.05, 2.45, FRONT - 0.54);
  for (let i = 0; i < 3; i++) box(world, 2.6 - i * 0.3, 0.15, 1.5 - i * 0.4, m.stone, door.x, 0.075 + i * 0.15, FRONT + 0.15 - i * 0.2);

  const balconyDoor = { x: -2.55, y: G + 0.58, w: 2.9, h: 2.4 }, bedroom = { x: 3.35, y: G + 1.45, w: 2.3, h: 1.4 };
  wall(m.wall, -5.5, 5.5, G + 0.57, F + 0.33, FRONT - 0.6, [balconyDoor, bedroom]);
  glazing(balconyDoor, FRONT - 0.6, 4, false);
  windowWithShade(bedroom, FRONT - 0.6, 3);

  // Balcony: projecting slab, glass and a steel rail.
  box(world, 6.1, 0.2, 1.55, m.trim, -2.45, G + 0.47, FRONT + 0.2);
  box(world, 6.0, 0.9, 0.035, m.railGlass, -2.45, G + 1.04, FRONT + 0.92).castShadow = false;
  for (const x of [-5.45, 0.55]) box(world, 0.035, 0.9, 1.45, m.railGlass, x, G + 1.04, FRONT + 0.2).castShadow = false;
  box(world, 6.08, 0.055, 0.075, m.steel, -2.45, G + 1.52, FRONT + 0.92);
  for (let i = 0; i <= 5; i++) box(world, 0.05, 0.95, 0.05, m.steel, -5.43 + i * 1.19, G + 1.05, FRONT + 0.92);

  // Teak louvre screen tying the two floors together beside the entrance.
  box(world, 1.35, F - 0.12, 0.12, m.dark, 1.55, (F + 0.45) / 2 + 0.2, FRONT - 0.55);
  for (let i = 0; i < 9; i++) box(world, 0.065, F - 0.12, 0.2, m.teak, 0.94 + i * 0.152, (F + 0.45) / 2 + 0.2, FRONT - 0.4);

  for (const side of [-1, 1]) {
    box(world, 0.24, F, 6.2, m.wall, side * 5.38, F / 2 + 0.45, -0.45);
    for (const y of [1.3, G + 1.4]) {
      box(world, 0.06, 1.45, 1.5, m.frame, side * 5.51, y + 0.7, -0.3);
      box(world, 0.07, 1.3, 1.34, m.farGlass, side * 5.52, y + 0.7, -0.3);
      box(world, 0.5, 0.1, 1.9, m.trim, side * 5.7, y + 1.55, -0.3);
      for (let i = 0; i < 5; i++) box(world, 0.03, 1.3, 0.03, m.frame, side * 5.58, y + 0.7, -0.84 + i * 0.27);
    }
    // Split-AC outdoor units and rainwater pipes: small things every real home has.
    box(world, 0.35, 0.55, 0.85, m.white, side * 5.7, side < 0 ? G + 0.95 : 2.4, 1.6);
    part(world, new THREE.TorusGeometry(0.2, 0.02, 6, 24), m.frame, side * 5.88, side < 0 ? G + 0.95 : 2.4, 1.6).rotation.y = Math.PI / 2;
    part(world, new THREE.CylinderGeometry(0.055, 0.055, F + 0.3, 10), m.trim, side * 5.56, F / 2 + 0.45, 2.55);
  }
  box(world, 11, F, 0.24, m.wall, 0, F / 2 + 0.45, -3.55);

  // Terrace parapet, stair-head room (mumty), water tank and clothes line.
  const T = F + 0.57;
  for (const [w, d, x, z] of [[11.5, 0.2, 0, 4.0], [11.5, 0.2, 0, -3.7], [0.2, 7.9, -5.65, 0.15], [0.2, 7.9, 5.65, 0.15]]) {
    box(world, w, 0.78, d, m.wall, x, T + 0.39, z);
    box(world, w + 0.1, 0.09, d + 0.1, m.stone, x, T + 0.82, z);
  }
  box(world, 3, 2.1, 3, m.accent, 3.4, T + 1.05, -1.8);
  box(world, 3.35, 0.16, 3.35, m.trim, 3.4, T + 2.18, -1.8);
  part(world, new THREE.CylinderGeometry(0.72, 0.72, 1.15, 28), m.tank, 3.4, T + 2.85, -1.8);
  part(world, new THREE.SphereGeometry(0.72, 28, 8, 0, Math.PI * 2, 0, Math.PI / 2), m.tank, 3.4, T + 3.42, -1.8).scale.y = 0.3;
  for (const y of [2.55, 2.85, 3.15]) part(world, new THREE.TorusGeometry(0.725, 0.02, 6, 32), m.tank, 3.4, T + y, -1.8).rotation.x = Math.PI / 2;
  for (const x of [-4.4, -1.2]) box(world, 0.06, 1.7, 0.06, m.steel, x, T + 0.85, -2);
  box(world, 3.2, 0.012, 0.012, m.frame, -2.8, T + 1.68, -2);

  /* ---- Boundary wall, pillars, open gate, meter box and name plate ---- */
  const Z = 9.2;
  for (const [x0, x1] of [[-10.5, -1.9], [4.3, 10.5]]) {
    const w = x1 - x0, x = (x0 + x1) / 2;
    box(world, w, 0.95, 0.22, m.wall, x, 0.475, Z);
    box(world, w, 0.09, 0.3, m.stone, x, 0.99, Z);
    const bars = Math.floor(w / 0.16);
    for (let i = 0; i <= bars; i++) box(world, 0.035, 0.45, 0.035, m.frame, x0 + (i * w) / bars, 1.25, Z);
    box(world, w, 0.05, 0.05, m.frame, x, 1.49, Z);
    contactShadow(world, w, 0.5, x, 0.03, Z + 0.1, 0.5);
  }
  for (const x of [-10.5, -1.9, 4.3, 10.5]) {
    box(world, 0.5, 1.65, 0.42, m.accent, x, 0.825, Z);
    box(world, 0.62, 0.1, 0.54, m.stone, x, 1.7, Z);
    box(world, 0.18, 0.18, 0.18, m.lamp, x, 1.84, Z);
  }
  box(world, 0.34, 0.2, 0.03, m.stone, -1.9, 1.25, Z + 0.23);
  box(world, 0.28, 0.4, 0.12, m.white, 4.3, 1.1, Z + 0.26);
  const gate = new THREE.Group();
  for (let i = 0; i < 9; i++) box(gate, 3, 0.09, 0.05, m.teak, 1.5, 0.22 + i * 0.15, 0);
  for (const x of [0.04, 2.96]) box(gate, 0.08, 1.4, 0.07, m.frame, x, 0.82, 0);
  gate.position.set(-1.65, 0, Z);
  gate.rotation.y = 0.55;
  world.add(gate);

  /* ---- Ground, drive and road ---- */
  const slab = (w, d, material, x, y, z) => { box(world, w, 0.1, d, material, x, y - 0.05, z).castShadow = false; };
  slab(140, 140, m.lawn, 0, -0.01, 0);
  slab(4.8, 6.4, m.paving, 1.25, 0.025, 6);
  slab(140, 4.4, m.road, 0, 0.02, 12);
  box(world, 140, 0.14, 0.25, m.stone, 0, 0.05, 9.65);
  contactShadow(world, 11.4, 7.6, 0, 0.04, 0, 0.6);

  // Tulsi vrindavan beside the steps.
  box(world, 0.5, 0.7, 0.5, m.clay, -1.9, 0.35, 4.6);
  box(world, 0.64, 0.1, 0.64, m.trim, -1.9, 0.74, 4.6);

  // Street lamp.
  part(world, new THREE.CylinderGeometry(0.07, 0.1, 6, 10), m.frame, -13, 3, 10);
  box(world, 0.7, 0.1, 0.25, m.frame, -12.7, 6, 10);
  box(world, 0.32, 0.06, 0.18, m.lamp, -12.45, 5.93, 10);

  /* ---- Neighbouring homes, so the house stands in a street and not on a table ---- */
  const neighbour = (x, z, w, h, d, paintwork) => {
    box(world, w, h, d, paintwork, x, h / 2, z);
    box(world, w + 0.35, 0.18, d + 0.35, m.trim, x, h, z);
    box(world, w, 0.7, 0.18, paintwork, x, h + 0.42, z + d / 2);
    box(world, 2, 1.4, 2, paintwork, x + w * 0.2, h + 0.78, z - d * 0.2);
    part(world, new THREE.CylinderGeometry(0.55, 0.55, 0.9, 16), m.tank, x + w * 0.2, h + 1.95, z - d * 0.2);
    for (let floor = 0; floor < Math.floor(h / 3); floor++) {
      for (let i = 0; i < Math.floor(w / 2.6); i++) {
        const wx = x - w / 2 + 1.5 + i * 2.6, wy = 1.2 + floor * 3.05;
        box(world, 1.5, 1.35, 0.08, m.frame, wx, wy + 0.65, z + d / 2 + 0.02);
        box(world, 1.34, 1.2, 0.1, rand() > 0.55 ? rooms[i % 4] : m.farGlass, wx, wy + 0.65, z + d / 2 + 0.03);
        box(world, 1.9, 0.1, 0.5, m.trim, wx, wy + 1.45, z + d / 2 + 0.22);
      }
    }
  };
  neighbour(-24, -13, 8.5, 6.3, 7, m.peach);
  neighbour(25, -14, 8.5, 6.3, 7, m.sage);
  neighbour(-31, -11, 11, 9.4, 8, m.cream);
  neighbour(30, -14, 11, 6.3, 8, m.peach);
  neighbour(-9, -27, 10, 6.3, 8, m.sage);
  neighbour(7, -30, 12, 9.4, 8, m.cream);

  scene.add(bake(world));

  /* ---- Planting ---- */
  const spray = sprayTexture(rand);
  const leaves = new THREE.MeshStandardMaterial({ map: spray, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.75 });
  const cards = [];
  const dummy = new THREE.Object3D();
  const foliage = (count, size, place, hue = [0.22, 0.32]) => {
    for (let i = 0; i < count; i++) {
      place(dummy.position);
      dummy.rotation.set(rand(-0.9, 0.9), rand(0, 6.28), rand(-0.9, 0.9));
      dummy.scale.setScalar(size * rand(0.7, 1.3));
      dummy.updateMatrix();
      cards.push({ matrix: dummy.matrix.clone(), colour: new THREE.Color().setHSL(rand(...hue), rand(0.45, 0.68), rand(0.18, 0.38)) });
    }
  };
  const clump = (centre, rx, ry) => (p) => {
    const d = V(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize().multiplyScalar(Math.pow(rand(), 0.4));
    p.set(centre.x + d.x * rx, centre.y + d.y * ry, centre.z + d.z * rx);
  };
  const trunks = new THREE.Group();
  /** Broad shade tree: trunk, forking branches and leaf clumps. */
  const tree = (x, z, s) => {
    const at = V(x, 0, z), p = (px, py, pz) => V(px, py, pz).multiplyScalar(s).add(at);
    part(trunks, tube([p(0, 0, 0), p(0.1, 1.6, 0), p(-0.05, 3.2, 0.05)], (t) => (0.28 - t * 0.12) * s, 10, 8), m.bark);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * 6.28 + rand(-0.3, 0.3), r = rand(1.0, 2.2);
      const tip = [Math.cos(a) * r, rand(3.9, 5.9), Math.sin(a) * r];
      part(trunks, tube([p(0, 2.7, 0), p(tip[0] * 0.45, (2.7 + tip[1]) / 2 + 0.3, tip[2] * 0.45), p(...tip)], (t) => (0.12 - t * 0.09) * s, 8, 6), m.bark);
      foliage(55, 0.75 * s, clump(p(...tip), 1.15 * s, 0.85 * s));
    }
    foliage(90, 0.8 * s, clump(p(0, 5.9, 0), 1.4 * s, 1.1 * s));
  };
  /** The tall narrow Ashoka tree found along Indian boundary walls. */
  const ashoka = (x, z, height) => {
    part(trunks, new THREE.CylinderGeometry(0.05, 0.1, height * 0.9, 8), m.bark, x, height * 0.45, z);
    foliage(190, 0.5, (p) => {
      const t = rand(), r = 0.55 * Math.sin(Math.PI * Math.min(1, 0.16 + t * 0.84)) * Math.pow(rand(), 0.25), a = rand(0, 6.28);
      p.set(x + Math.cos(a) * r, 0.6 + t * (height - 0.6), z + Math.sin(a) * r);
    });
  };
  tree(-10.5, 0.5, 1.15);
  tree(10.8, -2.5, 1.2);
  for (let x = -44; x <= 44; x += 5.6) tree(x + rand(-1.5, 1.5), rand(-44, -34), rand(0.85, 1.25));
  for (const [x, z, h] of [[-7, -2.5, 6.4], [7.1, -0.5, 5.6], [8, -2.6, 6.6], [13.5, 4, 5], [-13.5, 2, 5.8]]) ashoka(x, z, h);

  // Garden trees either side of the plot and behind the house, all clear of the house itself.
  for (const [x, z, s] of [[-14.5, 3, 1], [15.5, 1.5, 1.05], [-20, 7, 0.9], [21, 6.5, 0.95], [-13, -9, 1.25], [13.5, -9.5, 1.3], [-7, -13, 1.35], [6.5, -14, 1.4], [-30, -2, 1.1], [31, -3, 1.15]]) tree(x, z, s);
  for (let x = -52; x <= 52; x += 6.5) tree(x + rand(-2, 2), rand(-60, -50), rand(1.1, 1.6));

  // Shrubs along the walls and the front of the house, and potted plants.
  const shrub = (x, y, z, r) => foliage(34, r * 1.1, clump(V(x, y + r * 0.7, z), r, r * 0.7));
  for (let x = -10; x <= -2.6; x += 0.55) shrub(x, 0, 8.65, rand(0.22, 0.38));
  for (let x = 4.9; x <= 10; x += 0.55) shrub(x, 0, 8.65, rand(0.22, 0.38));
  for (let x = -5.4; x <= -1.6; x += 0.45) shrub(x, 0, 3.75, rand(0.2, 0.34));
  for (let x = 4.0; x <= 5.6; x += 0.45) shrub(x, 0, 3.75, rand(0.2, 0.34));
  shrub(-1.9, 0.75, 4.6, 0.26);
  for (const [x, y, z] of [[-0.75, 0.45, 3.25], [1.45, 0.45, 3.2], [2.8, 0, 3.95], [-4.8, 3.77, 3.95], [0, 3.77, 3.95]]) {
    part(trunks, new THREE.CylinderGeometry(0.17, 0.12, 0.32, 14), m.clay, x, y + 0.16, z);
    shrub(x, y + 0.25, z, 0.22);
  }
  // Hedge and flower border outside the wall, and planting along the far verge.
  for (const [from, to] of [[-16, -2.2], [4.6, 16]]) for (let x = from; x <= to; x += 0.5) shrub(x, 0, 9.5, rand(0.16, 0.26));
  for (let x = -26; x <= 26; x += rand(1.6, 3.4)) shrub(x, 0, rand(15.2, 17), rand(0.2, 0.42));
  const blooms = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.05, 0), new THREE.MeshStandardMaterial({ roughness: 0.7 }), 260);
  const petals = [0xf6f1e2, 0xf2c14e, 0xe9806e];
  for (let i = 0; i < blooms.count; i++) {
    const outside = i % 3 === 0;
    const x = outside ? rand(-22, 22) : i % 2 ? rand(-15, -2.4) : rand(4.8, 15);
    dummy.position.set(x, rand(0.14, 0.34), outside ? rand(14.8, 16.6) : rand(9.6, 9.95));
    dummy.rotation.set(rand(0, 6), rand(0, 6), 0);
    dummy.scale.setScalar(rand(0.6, 1.2));
    dummy.updateMatrix();
    blooms.setMatrixAt(i, dummy.matrix);
    blooms.setColorAt(i, new THREE.Color(petals[Math.floor(rand(0, 3))]));
  }
  scene.add(blooms);
  scene.add(bake(trunks));
  const canopy = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), leaves, cards.length);
  cards.forEach((card, i) => {
    canopy.setMatrixAt(i, card.matrix);
    canopy.setColorAt(i, card.colour);
  });
  canopy.castShadow = canopy.receiveShadow = true;
  canopy.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: spray, alphaTest: 0.45 });
  scene.add(canopy);

  const blades = new THREE.InstancedMesh(new THREE.ConeGeometry(0.014, 0.13, 3, 1, true).translate(0, 0.065, 0), new THREE.MeshStandardMaterial({ roughness: 0.85 }), 12000);
  const colour = new THREE.Color();
  for (let i = 0; i < blades.count;) {
    const verge = i % 4 === 0;
    const x = verge ? rand(-22, 22) : rand(-15, 15), z = verge ? rand(14.4, 19) : rand(-1, 9);
    if (!verge && ((x > -1.2 && x < 3.7 && z > 2) || (Math.abs(x) < 5.8 && z < 3.9))) continue;
    dummy.position.set(x, 0.02, z);
    dummy.rotation.set(rand(-0.35, 0.35), rand(0, 6.28), rand(-0.35, 0.35));
    dummy.scale.setScalar(rand(0.5, 1.3));
    dummy.updateMatrix();
    blades.setMatrixAt(i, dummy.matrix);
    blades.setColorAt(i++, colour.setHSL(rand(0.23, 0.31), rand(0.5, 0.7), rand(0.2, 0.36)));
  }
  blades.receiveShadow = true;
  scene.add(blades);

  const sun = sunLight(scene, { position: [-18, 15, 22], intensity: 3.6, colour: 0xffe6c6, size: 22, softness: 2 });
  // Nothing that casts a shadow here ever moves, so the shadows are worked out once and kept.
  sun.shadow.autoUpdate = false;
  sun.shadow.needsUpdate = true;
  for (const [x, y] of [[0.35, 2.6], [-3.1, 2.4]]) {
    const warm = new THREE.PointLight(0xffb866, 2.5, 6, 2);
    warm.position.set(x, y, 3.6);
    scene.add(warm);
  }

  const shield = createShield();
  scene.add(shield.group);

  const pos = V(), target = V();
  const near = V(-11, 3.3, 27), nearTarget = V(0, 3.6, 0.5);
  const far = V(-9.5, 3.4, 28.5), push = V(-5, 2.5, 13), pushTarget = V(-2.9, 2.2, 3);
  const END = TURNS.out[1];
  return {
    scene,
    /**
     * `u` is seconds since the finale began; from END onwards the same continuous shot opens the next loop.
     * `narrow` is the stacked layout, where the dome needs room on both sides for the pest circles.
     */
    view(u, narrow) {
      const arrive = span(u, 0, 1.4), back = span(u, END, END + 2.2);
      // Finale: pulled back so there is space around the dome. Opening: closer in, then towards the wall.
      pos.copy(near).lerp(far, arrive).lerp(push, back);
      target.copy(nearTarget).lerp(V(0, narrow ? 5.2 : 4.5, 0.5), arrive).lerp(pushTarget, back);
      pos.x += Math.sin((u - END) * 0.3) * 0.35 * arrive * (1 - back);
      const fw = lerp(lerp(18, narrow ? 29 : 23.5, arrive), 7, back);
      const fh = lerp(lerp(16, narrow ? 22 : 19.5, arrive), 5, back);
      return { pos, target, fw, fh };
    },
    update(u) {
      // A ring lights on the ground and the dome climbs from it; it flashes at every touch, then fades before the loop.
      const on = span(u, 0.35, 0.65) * (1 - span(u, ...TURNS.out));
      let pulse = Math.exp(-(((u - 1.6) / 0.2) ** 2));
      for (let i = 0; i < 4; i++) pulse += 0.7 * Math.exp(-(((u - TURNS.first - i * TURNS.each - TURNS.hit - 0.08) / 0.14) ** 2));
      shield.update(u, { ring: span(u, 0.35, 0.9), reveal: span(u, 0.6, 1.55), opacity: on, pulse });
    },
  };
}

/** Lime-green protective dome: a hex lattice that rises from the ground around the whole home. */
function createShield() {
  const group = new THREE.Group();
  const uniforms = { uReveal: { value: 0 }, uOpacity: { value: 0 }, uTime: { value: 0 }, uPulse: { value: 0 } };
  const material = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `
      varying vec3 vLocal; varying vec3 vNormalView; varying vec3 vView;
      void main() {
        vLocal = position;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNormalView = normalize(normalMatrix * normal);
        vView = -mv.xyz;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform float uReveal, uOpacity, uTime, uPulse;
      varying vec3 vLocal; varying vec3 vNormalView; varying vec3 vView;
      float hex(vec2 p) {
        vec2 r = vec2(1.0, 1.732), h = r * 0.5;
        vec2 a = mod(p, r) - h, b = mod(p - h, r) - h;
        vec2 g = dot(a, a) < dot(b, b) ? a : b;
        g = abs(g);
        return 0.5 - max(dot(g, normalize(r)), g.x);
      }
      void main() {
        float height = vLocal.y;
        float front = uReveal * 1.12;
        if (height > front) discard;
        float fresnel = pow(1.0 - abs(dot(normalize(vNormalView), normalize(vView))), 3.2);
        vec2 uv = vec2(atan(vLocal.z, vLocal.x) * 11.0, asin(clamp(vLocal.y, -1.0, 1.0)) * 11.0);
        float lattice = 1.0 - smoothstep(0.0, 0.07, hex(uv));
        float edge = smoothstep(front - 0.14, front, height) * (1.0 - step(1.0, uReveal));
        float wave = smoothstep(0.08, 0.0, abs(fract(height * 0.9 - uTime * 0.28) - 0.5));
        float glow = fresnel * 0.85 + lattice * (0.16 + 0.42 * fresnel + wave * 0.2) + edge * 1.1 + uPulse * (0.12 + lattice * 0.5);
        vec3 colour = mix(vec3(0.22, 0.44, 0.015), vec3(0.58, 0.8, 0.07), clamp(fresnel + edge + wave * lattice + uPulse, 0.0, 1.0));
        gl_FragColor = vec4(colour, clamp(glow, 0.0, 0.92) * uOpacity);
        #include <colorspace_fragment>
      }`,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 40, 0, Math.PI * 2, 0, Math.PI / 2), material);
  dome.scale.set(8.6, 10.5, 7.4);
  dome.position.set(0, 0.02, 0.4);
  dome.renderOrder = 5;
  const ringMaterial = new THREE.MeshBasicMaterial({ color: 0x8fc31f, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.985, 1.012, 128), ringMaterial);
  ring.rotation.x = -Math.PI / 2;
  ring.scale.set(8.6, 7.4, 1);
  ring.position.set(0, 0.07, 0.4);
  const rand = random(5);
  const seeds = Array.from({ length: 150 }, () => [rand(0, 6.28), rand(0, 1), rand(0.4, 1)]);
  const sparkGeometry = new THREE.BufferGeometry();
  sparkGeometry.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(seeds.length * 3), 3));
  const sparkMaterial = new THREE.PointsMaterial({ color: 0xd8f58a, size: 0.11, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const sparks = new THREE.Points(sparkGeometry, sparkMaterial);
  sparks.frustumCulled = false;
  group.add(dome, ring, sparks);
  return {
    group,
    update(time, { ring: spread, reveal, opacity, pulse }) {
      group.visible = opacity > 0.001;
      uniforms.uPulse.value = pulse;
      ring.scale.set(8.6 * (0.25 + 0.75 * spread) * (1 + pulse * 0.07), 7.4 * (0.25 + 0.75 * spread) * (1 + pulse * 0.07), 1);
      uniforms.uReveal.value = reveal;
      uniforms.uOpacity.value = opacity;
      uniforms.uTime.value = time;
      ringMaterial.opacity = opacity * 0.85;
      sparkMaterial.opacity = opacity * reveal * 0.75;
      const p = sparkGeometry.attributes.position;
      seeds.forEach(([a, h, speed], i) => {
        const y = ((h + time * speed * 0.12) % 1) * reveal;
        const r = Math.sqrt(Math.max(0, 1 - y * y)) * 1.015;
        p.setXYZ(i, Math.cos(a) * r * 8.6, y * 10.5, 0.4 + Math.sin(a) * r * 7.4);
      });
      p.needsUpdate = true;
    },
  };
}
