import { THREE, V, random, span, lerp, solid, canvasTexture, part, box, rounded, bake, environmentMap, sunLight, dust } from "../kit.js";
import { mosquito } from "../insects.js";

const SILL = 0.92;

/** An evening window and the room corner beside it, with mosquitoes drifting in (units are metres). */
export async function mosquitoes({ renderer, tex }) {
  const rand = random(73);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x17110c);
  scene.environment = environmentMap(renderer, { sky: "#e8dcc0", ground: "#6d583f", glow: "#ffd9a5" });
  scene.environmentIntensity = 0.5;

  // The garden outside, deliberately out of focus.
  const outside = canvasTexture(1024, 768, (c, w, h) => {
    const sky = c.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#8f9a8c");
    sky.addColorStop(0.45, "#e9c791");
    sky.addColorStop(0.7, "#f3d29a");
    sky.addColorStop(0.72, "#7d7a55");
    sky.addColorStop(1, "#3b3d28");
    c.fillStyle = sky;
    c.fillRect(0, 0, w, h);
    c.filter = "blur(5px)";
    for (let i = 0; i < 420; i++) {
      const x = rand(0, w), edge = Math.abs(x / w - 0.5) * 2;
      const y = h * (0.75 - rand(0, 0.12 + edge * 0.45));
      c.fillStyle = `hsla(${rand(70, 110)}, ${rand(22, 40)}%, ${rand(13, 30)}%, 0.8)`;
      c.beginPath();
      c.arc(x, y, rand(14, 55), 0, 7);
      c.fill();
    }
    for (let i = 0; i < 40; i++) {
      c.fillStyle = `rgba(255,224,160,${rand(0.1, 0.45)})`;
      c.beginPath();
      c.arc(rand(0, w), rand(h * 0.3, h * 0.85), rand(5, 18), 0, 7);
      c.fill();
    }
  });

  const relief = await tex("plaster-n", 0.9, false);
  const m = {
    wall: solid(0xcdbf9f, 0.92, { normalMap: relief }),
    side: solid(0x9fa88a, 0.92, { normalMap: relief }),
    frame: solid(0x6e4426, 0.38, { map: await tex("oak", 0.7) }),
    sill: solid(0xc9bba2, 0.2, { map: await tex("granite", 0.5) }),
    metal: solid(0x2b2620, 0.35, { metalness: 0.8 }),
    curtain: solid(0x8e9b6a, 0.95, { side: THREE.DoubleSide }),
    floor: solid(0x8a674a, 0.4, { map: await tex("oak", 2) }),
    pot: solid(0x9c5432, 0.8), leaf: solid(0x41612c, 0.6, { side: THREE.DoubleSide }),
    net: new THREE.MeshStandardMaterial({ color: 0xe9efe2, roughness: 0.1, transparent: true, opacity: 0.07, depthWrite: false }),
  };
  const world = new THREE.Group();

  const wall = new THREE.Shape().moveTo(-3, 0).lineTo(1.5, 0).lineTo(1.5, 3).lineTo(-3, 3);
  wall.holes.push(new THREE.Path().moveTo(-0.85, SILL).lineTo(-0.85, 2.15).lineTo(0.75, 2.15).lineTo(0.75, SILL));
  part(world, new THREE.ExtrudeGeometry(wall, { depth: 0.2, bevelEnabled: false }), m.wall, 0, 0, -0.2);
  box(world, 0.1, 3, 3, m.side, 1.55, 1.5, 1.3);
  box(world, 5, 0.1, 4, m.floor, 0, -0.05, 1.8);

  // Wooden frame, two shutters, grille and the stone sill.
  for (const x of [-0.82, -0.05, 0.72]) box(world, 0.055, 1.23, 0.08, m.frame, x, SILL + 0.615, -0.12);
  for (const y of [SILL + 0.03, 1.74, 2.12]) box(world, 1.6, 0.055, 0.08, m.frame, -0.05, y, -0.12);
  for (let i = 1; i < 9; i++) part(world, new THREE.CylinderGeometry(0.006, 0.006, 1.2, 8), m.metal, -0.85 + i * 0.178, SILL + 0.62, -0.17);
  part(world, new THREE.PlaneGeometry(1.6, 1.23), m.net, -0.05, SILL + 0.615, -0.1).castShadow = false;
  rounded(world, 1.82, 0.055, 0.34, 0.012, m.sill, -0.05, SILL - 0.028, 0.01);

  // Pleated curtain drawn to one side.
  const curtain = new THREE.PlaneGeometry(0.42, 1.9, 48, 12);
  const p = curtain.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 68) * 0.035 * (1 - p.getY(i) * 0.18));
  curtain.computeVertexNormals();
  part(world, curtain, m.curtain, -1.02, 1.42, 0.1);
  part(world, new THREE.CylinderGeometry(0.012, 0.012, 2.3, 10), m.metal, -0.1, 2.36, 0.1).rotation.z = Math.PI / 2;

  // Money plant in a clay pot on the sill.
  part(world, new THREE.CylinderGeometry(0.075, 0.055, 0.13, 24), m.pot, 0.58, SILL + 0.065, 0.02);
  const leafShape = new THREE.Shape().moveTo(0, 0).bezierCurveTo(0.04, 0.01, 0.045, 0.06, 0, 0.09).bezierCurveTo(-0.045, 0.06, -0.04, 0.01, 0, 0);
  const leaf = new THREE.ShapeGeometry(leafShape);
  for (let i = 0; i < 38; i++) {
    const l = part(world, leaf, m.leaf, 0.58 + rand(-0.09, 0.09), SILL + 0.14 + rand(0, 0.17), 0.02 + rand(-0.06, 0.07));
    l.rotation.set(rand(-1, 0.6), rand(-1.2, 1.2), rand(-2, 2));
  }
  scene.add(bake(world));

  const view = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 3.1), new THREE.MeshBasicMaterial({ map: outside }));
  view.position.set(-0.05, 1.55, -1.3);
  scene.add(view);

  // One mosquito comes in and settles on the sill in close-up; others circle by the window and corner.
  const landing = V(-0.14, SILL, 0.12);
  const lander = mosquito();
  lander.scale.setScalar(0.0105);
  scene.add(lander);
  const approach = new THREE.CatmullRomCurve3([V(-0.75, 1.5, -0.02), V(-0.45, 1.32, 0.28), V(0.02, 1.2, 0.3), V(-0.06, 1.05, 0.18), landing]);
  const flyers = [
    [V(-0.5, 1.45, 0.15), 0.2, 0.11, 1.9], [V(0.25, 1.62, 0.1), 0.24, 0.1, 1.5], [V(0.95, 1.35, 0.35), 0.17, 0.13, 2.2],
    [V(1.2, 1.9, 0.2), 0.13, 0.1, 2.6], [V(-0.1, 1.85, 0.3), 0.3, 0.09, 1.2], [V(0.55, 1.2, 0.3), 0.14, 0.07, 2.4],
    // Close enough to stay in shot once the camera has moved in.
    [V(-0.34, 1.12, 0.02), 0.07, 0.035, 2.1], [V(0.1, 1.15, 0.04), 0.09, 0.04, 1.7], [V(0.17, 1.0, 0.1), 0.05, 0.025, 2.8],
  ].map(([centre, rx, ry, speed], i) => {
    const bug = mosquito();
    bug.scale.setScalar(0.0125 + (i % 3) * 0.0016);
    scene.add(bug);
    return { bug, centre, rx, ry, speed, phase: i * 2.3 };
  });

  sunLight(scene, { position: [-1.6, 2.6, 2.2], intensity: 2.6, size: 1.6, softness: 5 });
  const rim = new THREE.DirectionalLight(0xffd59a, 2.2);
  rim.position.set(0.6, 1.6, -2);
  const fill = new THREE.PointLight(0xffe0b4, 0.35, 1.5, 2);
  fill.position.set(0.1, 1.15, 0.5);
  scene.add(rim, fill);
  const motes = dust(scene, 90, V(0, 1.3, 0.25), V(0.7, 0.45, 0.25), 0.0035);

  const pos = V(), target = V(), here = V(), next = V();
  return {
    scene,
    view(t) {
      const k = span(t, 0.2, 2.4);
      pos.set(lerp(-0.7, 0.2, k), lerp(1.55, SILL + 0.27, k), lerp(2.9, 1.15, k));
      target.set(lerp(0.05, landing.x, k), lerp(1.42, SILL + 0.11, k), lerp(0, landing.z, k));
      return { pos, target, fw: lerp(2.3, 0.46, k), fh: lerp(1.5, 0.3, k) };
    },
    update(t) {
      const u = span(t, -0.6, 2.2);
      approach.getPoint(u, lander.position);
      const flight = 1 - span(u, 0.9, 1);
      lander.position.y += Math.sin(t * 11) * 0.008 * flight;
      lander.rotation.set(0, lerp(0.1, -0.35, span(u, 0.4, 1)), flight * 0.12);
      lander.userData.pose(t, flight);
      for (const { bug, centre, rx, ry, speed, phase } of flyers) {
        const at = (time, out) => out.set(
          centre.x + Math.cos(time * speed + phase) * rx + Math.sin(time * speed * 2.7) * 0.03,
          centre.y + Math.sin(time * speed * 1.7 + phase) * ry,
          centre.z + Math.sin(time * speed + phase) * rx * 0.6);
        at(t, here);
        at(t + 0.05, next);
        bug.position.copy(here);
        bug.rotation.set(0, Math.atan2(here.z - next.z, next.x - here.x), 0.12);
        bug.userData.pose(t + phase, 1);
      }
      motes(t);
    },
  };
}
