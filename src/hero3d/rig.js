import { THREE, V, merge, tube } from "./kit.js";

/**
 * A jointed leg built from its hip (at the origin) to its foot, mirrored for either side.
 * `joints` are [knee, ankle, foot] relative to the hip, written for the +z side.
 */
export function legGeometry(side, joints, radii, colour, { sides = 7, claws = true, spines = 0 } = {}) {
  const [knee, ankle, foot] = joints.map((p) => V(p.x, p.y, p.z * side));
  const hip = V();
  const taper = (a, b) => (t) => (a + (b - a) * t) * (1 + 0.25 * Math.sin(Math.PI * t));
  const list = [
    tube([hip, hip.clone().lerp(knee, 0.5).add(V(0, radii[0], 0)), knee], taper(radii[0], radii[1]), 8, sides, colour(0)),
    tube([knee, knee.clone().lerp(ankle, 0.5), ankle], taper(radii[1], radii[2]), 8, sides, colour(1)),
    tube([ankle, ankle.clone().lerp(foot, 0.5).add(V(0, -radii[2], 0)), foot], taper(radii[2], radii[3]), 8, sides, colour(2)),
  ];
  if (claws) {
    for (const c of [-1, 1]) {
      const reach = radii[3] * 5;
      list.push(tube([foot, foot.clone().add(V(reach, radii[3], c * reach * 0.5)), foot.clone().add(V(reach * 1.7, -radii[3], c * reach * 0.8))], (t) => radii[3] * (1 - t * 0.8), 4, 4, colour(2)));
    }
  }
  for (let i = 1; i <= spines; i++) {
    const at = knee.clone().lerp(ankle, i / (spines + 1));
    for (const c of [-1, 1]) list.push(tube([at, at.clone().add(V(radii[1] * 1.6, radii[1] * 0.6, c * radii[1] * 2.6))], (t) => radii[1] * 0.28 * (1 - t) + 0.001, 2, 4, colour(1)));
  }
  return merge(list);
}

/**
 * Body plus six pivoting legs with an alternating tripod gait.
 * `walk(distance)` takes distance travelled in body units, so planted feet do not slide.
 */
export function walker({ body, legMaterial, legs, swing = 0.38, lift = 0.35 }) {
  const group = new THREE.Group();
  group.add(body);
  const pivots = legs.map(({ geometry, hip, side, row, reach }) => {
    const pivot = new THREE.Mesh(geometry, legMaterial);
    pivot.position.copy(hip);
    pivot.rotation.order = "YXZ";
    pivot.castShadow = true;
    group.add(pivot);
    return { pivot, side, offset: (row + (side > 0 ? 1 : 0)) % 2, reach };
  });
  const reach = legs.reduce((sum, leg) => sum + leg.reach, 0) / legs.length;
  const stride = 4 * reach * Math.sin(swing);
  group.userData.walk = (distance, activity = 1) => {
    for (const { pivot, side, offset } of pivots) {
      const angle = (distance / stride + offset * 0.5) * Math.PI * 2;
      pivot.rotation.y = side * swing * Math.cos(angle) * activity;
      pivot.rotation.x = -side * lift * Math.max(0, -Math.sin(angle)) * activity;
    }
  };
  group.userData.walk(0);
  return group;
}

/**
 * A route across a surface. `normal` is the way the surface faces; the walker keeps its
 * back to it and its head along the direction of travel.
 */
export function route(points, normal = V(0, 1, 0)) {
  const curve = new THREE.CatmullRomCurve3(points, false, "centripetal");
  const length = curve.getLength();
  const x = V(), y = V(), z = V(), matrix = new THREE.Matrix4();
  return {
    length,
    place(object, distance) {
      const u = Math.min(1, Math.max(0, distance / length));
      curve.getPointAt(u, object.position);
      curve.getTangentAt(u, x);
      y.copy(normal);
      x.addScaledVector(y, -x.dot(y)).normalize();
      z.crossVectors(x, y);
      object.quaternion.setFromRotationMatrix(matrix.makeBasis(x, y, z));
    },
  };
}
