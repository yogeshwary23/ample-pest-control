import { THREE, V, random, span, lerp, solid, canvasTexture, part, box, bake, environmentMap, sunLight, dust } from "../kit.js";
import { route } from "../rig.js";
import { ant } from "../insects.js";

/** The foot of an outside wall at macro scale (1 unit is about 5 mm), cut open to show what hides behind it. */
export async function ants({ renderer, tex }) {
  const rand = random(23);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x241a12);
  scene.environment = environmentMap(renderer, { sky: "#dce8ee", ground: "#66743f", glow: "#ffe2b4" });
  scene.environmentIntensity = 0.38;

  const relief = await tex("plaster-n", 22, false);
  const plaster = solid(0xdccdae, 0.92, { normalMap: relief, normalScale: new THREE.Vector2(1.1, 1.1) });
  const core = solid(0xa99a82, 1, { normalMap: relief, normalScale: new THREE.Vector2(2.5, 2.5) });
  const world = new THREE.Group();

  // Wall with a ragged section removed, plus the small opening at the end of the crack.
  const cut = [[6, -8], [11, -9.5], [18, -8.5], [27, -9.5], [29, -3], [28, 4], [29.5, 11], [23, 12.5], [15, 11], [9, 12], [7.5, 5], [8.8, 0], [6.5, -4]];
  const shape = new THREE.Shape().moveTo(-60, -22).lineTo(60, -22).lineTo(60, 45).lineTo(-60, 45);
  shape.holes.push(new THREE.Path(cut.map(([x, y]) => new THREE.Vector2(x, y))));
  shape.holes.push(new THREE.Path().absellipse(-4, 3, 1.7, 1.25, 0, Math.PI * 2, true));
  const wallGeometry = new THREE.ExtrudeGeometry(shape, { depth: 3, bevelEnabled: false, curveSegments: 16 });
  const wallMesh = new THREE.Mesh(wallGeometry, [plaster, core]);
  wallMesh.position.z = -3;
  wallMesh.castShadow = wallMesh.receiveShadow = true;
  wallMesh.userData.live = true;
  scene.add(wallMesh);

  // Behind the cut: brick courses, mortar and the dark gaps ants nest in.
  const brick = [0x6f3a26, 0x7c442d, 0x633222].map((c) => solid(c, 0.95, { normalMap: relief, normalScale: new THREE.Vector2(3, 3) }));
  const mortar = solid(0x8d8270, 1, { normalMap: relief });
  box(world, 40, 30, 1, solid(0x140d09, 1), 14, 1, -12);
  for (let row = 0; row < 6; row++) {
    const y = -11 + row * 4.6;
    for (let x = -2 + (row % 2) * 4.5; x < 34; x += 9.2) {
      if (rand() < 0.1) continue;
      box(world, 8.4, 3.8, 3.4, brick[Math.floor(rand(0, 3))], x, y, -8 + rand(-0.5, 0.5));
    }
    box(world, 36, 0.8, 2.6, mortar, 15, y + 2.3, -8.4);
  }
  for (let i = 0; i < 260; i++) {
    const crumb = part(world, new THREE.DodecahedronGeometry(rand(0.12, 0.5), 0), rand() > 0.5 ? mortar : core, rand(7, 28), rand(-9.4, -8), rand(-6, -0.5));
    crumb.rotation.set(rand(0, 6), rand(0, 6), 0);
  }
  // Torn edge of the opening.
  cut.forEach(([x, y], i) => {
    const [nx, ny] = cut[(i + 1) % cut.length];
    for (let k = 0; k < 7; k++) {
      const t = k / 7;
      part(world, new THREE.DodecahedronGeometry(rand(0.2, 0.65), 0), rand() > 0.4 ? plaster : core, lerp(x, nx, t) + rand(-0.3, 0.3), lerp(y, ny, t) + rand(-0.3, 0.3), rand(-0.8, -0.1));
    }
  });

  // Outside, at the foot of the house: a cement plinth, garden soil, grass and a few weeds.
  const cement = solid(0x9b968a, 0.95, { normalMap: relief, normalScale: new THREE.Vector2(2, 2) });
  box(world, 120, 2.4, 1.6, cement, 0, -10.8, 0.5);
  box(world, 120, 4, 40, solid(0x5a432d, 1, { normalMap: relief, normalScale: new THREE.Vector2(3, 3) }), 0, -13.9, 17);
  for (let i = 0; i < 420; i++) part(world, new THREE.DodecahedronGeometry(rand(0.15, 0.6), 0), rand() > 0.5 ? cement : core, rand(-45, 45), -11.9, rand(1.5, 14));
  const greens = [0x4f7d2c, 0x6a9a38, 0x3f6a26].map((c) => solid(c, 0.8, { side: THREE.DoubleSide }));
  const blade = new THREE.ConeGeometry(0.22, 1, 4);
  const tuft = (x, z, height, count) => {
    for (let k = 0; k < count; k++) {
      const h = height * rand(0.55, 1.15);
      const leaf = part(world, blade, greens[Math.floor(rand(0, 3))], x + rand(-1.1, 1.1), -11.9 + h / 2, z + rand(-0.7, 0.7));
      leaf.scale.set(1, h, 0.35);
      leaf.rotation.set(rand(-0.25, 0.25), rand(0, 3), rand(-0.45, 0.45));
    }
  };
  // Tall at the sides, short in front of the crack and the opening so nothing is hidden.
  for (let i = 0; i < 70; i++) {
    const x = rand(-45, 45);
    tuft(x, rand(2, 11), x < -17 || x > 30 ? rand(3.5, 8.5) : rand(1, 2.6), 14);
  }
  scene.add(bake(world));

  // Hairline crack running to the opening, drawn on the plaster.
  const crack = canvasTexture(1024, 1024, (c) => {
    const branch = (x, y, angle, length, width) => {
      c.lineWidth = width;
      c.beginPath();
      c.moveTo(x, y);
      for (let d = 0; d < length; d += 22) {
        x += Math.cos(angle) * 22 + rand(-9, 9);
        y += Math.sin(angle) * 22 + rand(-9, 9);
        c.lineTo(x, y);
        if (rand() < 0.09 && width > 3) {
          c.stroke();
          branch(x, y, angle + rand(-1.1, 1.1), length * 0.3, width * 0.5);
          c.lineWidth = width;
          c.beginPath();
          c.moveTo(x, y);
        }
      }
      c.stroke();
    };
    c.strokeStyle = "rgba(60,44,30,0.85)";
    branch(512, 512, -1.9, 470, 9);
    branch(512, 512, 2.7, 400, 6);
    branch(512, 512, 0.25, 220, 7);
  });
  const decal = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ map: crack, transparent: true, depthWrite: false, roughness: 1 }));
  decal.position.set(-4, 3, 0.02);
  decal.receiveShadow = true;
  scene.add(decal);

  // Trails: up from the floor and along the wall into the crack; more come and go inside the cavity.
  const face = V(0, 0, 1);
  const p = (list, z = 0.05) => list.map(([x, y]) => V(x, y, z));
  const trails = [
    { path: route([...p([[-34, -8.5], [-26, -6], [-20, -7.5], [-13, -3], [-9, 1], [-5.5, 2.6]]), V(-4, 3, -1.5), V(-2, 4, -6)], face), count: 9, speed: 5.2 },
    { path: route([...p([[-30, 18], [-21, 13], [-15, 14], [-10, 8], [-5.5, 3.8]]), V(-4, 3, -1.5), V(-3, 1, -6)], face), count: 5, speed: 4.6 },
    { path: route(p([[8, -6.2], [13, -5.8], [18, -6.5], [22, -1.5], [27, -1.9], [32, 2]], -6.1), face), count: 4, speed: 4 },
    { path: route(p([[31, 7.5], [25, 7.2], [19, 8], [15, 3.5], [9, 2.8], [3, 0]], -6.1), face), count: 4, speed: 4.4 },
  ];
  const colony = trails.flatMap((trail) => Array.from({ length: trail.count }, (_, i) => {
    const body = ant();
    body.scale.setScalar(rand(0.6, 0.85));
    scene.add(body);
    return { body, trail, offset: ((i + rand(-0.4, 0.4)) / trail.count) * trail.path.length, phase: rand(0, 6), drift: rand(-1.3, 1.3) };
  }));

  sunLight(scene, { position: [-22, 30, 40], intensity: 3.2, size: 36, softness: 3 });
  const inside = new THREE.PointLight(0xffc88a, 260, 30, 2);
  inside.position.set(13, 4, -0.5);
  scene.add(inside);
  const motes = dust(scene, 120, V(0, 0, 12), V(28, 16, 8), 0.12);

  const pos = V(), target = V();
  return {
    scene,
    view(t) {
      const k = span(t, -0.4, 3.2);
      pos.set(lerp(-22, 0, k), lerp(8, 4, k), lerp(62, 38, k));
      target.set(lerp(1, 4, k), lerp(0, 1.5, k), 0);
      return { pos, target, fw: lerp(50, 31, k), fh: lerp(32, 21, k) };
    },
    update(t) {
      for (const { body, trail, offset, phase, drift } of colony) {
        const distance = (offset + trail.speed * 0.75 * (t + 4)) % trail.path.length;
        trail.path.place(body, distance);
        // Each ant weaves a little to its own side of the scent trail.
        body.position.y += drift * (0.6 + 0.4 * Math.sin(distance * 0.35 + phase));
        body.userData.walk(distance / body.scale.x);
        body.userData.feel(t + phase);
      }
      motes(t);
    },
  };
}
