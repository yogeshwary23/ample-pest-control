import { THREE, V, random, clamp, lerp, tube, blob, merge, canvasTexture, part } from "./kit.js";
import { legGeometry, walker } from "./rig.js";

const C = (hex) => new THREE.Color(hex);
const flat = (c) => () => c;
const rand = random(17);

/** Waxy insect shell: sheen, a thin clear coat and, for pale insects, a warm translucent rim. */
function cuticle(options, glow = 0) {
  const material = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.3, ...options });
  if (glow) {
    material.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        float rimLight = pow(1.0 - abs(dot(normalize(vViewPosition), normal)), 2.2);
        totalEmissiveRadiance += diffuseColor.rgb * (rimLight * ${glow.toFixed(2)} + 0.03) * vec3(1.0, 0.72, 0.45);`);
    };
    material.customProgramCacheKey = () => `rim${glow}`;
  }
  return material;
}

/** Uneven blotches and pores, so shells never look like smooth plastic. */
function speckle(colour, count, size, alpha) {
  return canvasTexture(256, 256, (c, w, h) => {
    c.fillStyle = "#fff";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < count; i++) {
      const x = rand(0, w), y = rand(0, h), r = rand(size * 0.2, size);
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(${colour},${rand(0.05, alpha)})`);
      g.addColorStop(1, `rgba(${colour},0)`);
      c.fillStyle = g;
      c.fillRect(x - r, y - r, r * 2, r * 2);
    }
  }, { repeat: [2, 2] });
}

/** Short hairs scattered over a geometry, added as one instanced mesh. */
export function hairs(mesh, count, length, thickness, colour) {
  const geometry = new THREE.ConeGeometry(thickness, length, 3, 1, true).translate(0, length / 2, 0);
  const instanced = new THREE.InstancedMesh(geometry, new THREE.MeshStandardMaterial({ color: colour, roughness: 0.6 }), count);
  const position = mesh.geometry.attributes.position, normal = mesh.geometry.attributes.normal;
  const dummy = new THREE.Object3D(), up = V(0, 1, 0), n = V();
  for (let i = 0; i < count; i++) {
    const v = Math.floor(rand(0, position.count));
    dummy.position.fromBufferAttribute(position, v);
    n.fromBufferAttribute(normal, v).add(V(rand(-0.5, 0.5), rand(-0.3, 0.5), rand(-0.5, 0.5))).normalize();
    dummy.quaternion.setFromUnitVectors(up, n);
    dummy.scale.setScalar(rand(0.5, 1.2));
    dummy.updateMatrix();
    instanced.setMatrixAt(i, dummy.matrix);
  }
  mesh.add(instanced);
  return instanced;
}

/** Body part lofted along x with an elliptical, creased cross-section. */
function shell(length, profile, { segments = 56, sides = 32, creases = 0, depth = 0.05, squash = 0.82, tint }) {
  const position = [], uv = [], colour = [], index = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const crease = creases && t > 0.06 && t < 0.94 ? 1 - depth * Math.exp(-((((t * creases) % 1) - 0.5) ** 2) / 0.006) : 1;
    const r = profile(t) * crease;
    for (let j = 0; j <= sides; j++) {
      const a = (j / sides) * Math.PI * 2;
      position.push((t - 0.5) * length, Math.sin(a) * r * squash, Math.cos(a) * r);
      uv.push(t, j / sides);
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

/** An antenna that can be swept about its base. */
function antenna(parent, material, base, points, radius, tip, colour) {
  const local = [base, ...points].map((p) => p.clone().sub(base));
  const mesh = new THREE.Mesh(tube(local, (t) => lerp(radius, tip, t), 20, 6, flat(colour)), material);
  mesh.position.copy(base);
  mesh.castShadow = true;
  mesh.userData.live = true;
  parent.add(mesh);
  return mesh;
}

const sweep = (feelers, t, amount) => feelers.forEach((a, i) => {
  a.rotation.y = Math.sin(t * 5.3 + i * 2.4) * amount;
  a.rotation.z = Math.sin(t * 3.7 + i * 1.3) * amount * 0.6;
});

const legSet = (rows, geometry) => rows.flatMap((row, r) => [-1, 1].map((side) => ({
  geometry: geometry(side, row, r), side, row: r, hip: V(row.hip[0], row.hip[1], row.hip[2] * side), reach: Math.hypot(row.foot[0], row.foot[2]),
})));

const joints = (row) => [V(...row.knee), V(...row.ankle), V(...row.foot)];

/* ---------------------------------------------------------------- Ant */

let antKit;
export function ant() {
  antKit ??= (() => {
    const dark = C(0x2a120a), red = C(0x5a2612), tan = C(0x7a3d1c);
    const material = cuticle({ bumpMap: speckle("90,90,90", 500, 6, 0.5), bumpScale: 0.4, roughness: 0.33 });
    const parts = [
      blob(1.15, 0.82, 0.88, (u) => (u.x > 0.55 && Math.sin(u.x * 20) > 0.6 ? red : dark), 28).translate(-2.1, 1.35, 0),
      blob(0.28, 0.42, 0.34, flat(red), 12).translate(-0.82, 1.2, 0),
      tube([V(-0.65, 1.15, 0), V(0, 1.45, 0), V(0.75, 1.42, 0), V(1.15, 1.35, 0)], (t) => 0.2 + 0.28 * Math.sin(Math.PI * Math.min(0.95, t * 0.9 + 0.1)), 16, 12, flat(red)),
      blob(0.72, 0.52, 0.66, (u) => (u.x > 0.4 ? red : dark), 24).translate(1.75, 1.42, 0),
    ];
    for (const side of [-1, 1]) {
      parts.push(blob(0.17, 0.19, 0.11, flat(C(0x050302)), 10).translate(1.88, 1.58, side * 0.6));
      parts.push(tube([V(2.3, 1.2, side * 0.28), V(2.75, 1.05, side * 0.3), V(2.95, 0.98, side * 0.05)], (t) => 0.13 * (1 - t) + 0.02, 8, 6, flat(tan)));
    }
    const rows = [
      { hip: [0.75, 1.15, 0.25], knee: [0.8, 0.65, 0.85], ankle: [1.35, -0.55, 1.35], foot: [1.85, -1.1, 1.6] },
      { hip: [0.25, 1.1, 0.28], knee: [0.05, 0.75, 1.05], ankle: [0.1, -0.5, 1.75], foot: [0.2, -1.05, 2.15] },
      { hip: [-0.25, 1.1, 0.26], knee: [-0.95, 0.85, 0.95], ankle: [-1.9, -0.45, 1.5], foot: [-2.65, -1.05, 1.9] },
    ];
    const tones = (i) => flat([red, dark, tan][i]);
    return { material, body: merge(parts), legs: legSet(rows, (side, row) => legGeometry(side, joints(row), [0.17, 0.11, 0.07, 0.04], tones, { sides: 6 })), red, dark };
  })();
  const { material, red, dark } = antKit;
  const body = new THREE.Group();
  part(body, antKit.body, material);
  const feelers = [-1, 1].map((side) => antenna(body, material, V(2.15, 1.7, side * 0.25), [V(2.55, 2.3, side * 0.62), V(2.85, 2.4, side * 0.8), V(3.45, 1.85, side * 1.05), V(3.9, 1.25, side * 1.15)], 0.075, 0.05, side > 0 ? red : dark));
  const group = walker({ body, legMaterial: material, legs: antKit.legs, swing: 0.34, lift: 0.3 });
  group.userData.feel = (t) => sweep(feelers, t, 0.16);
  return group;
}

/* ---------------------------------------------------------------- Termite */

let termiteKit;
export function termite() {
  termiteKit ??= (() => {
    const cream = C(0xe6d4ac), gut = C(0x7d6844), amber = C(0xc2843a), pale = C(0xf2e8cc), dark = C(0x4a240d);
    const mottle = speckle("150,108,60", 700, 22, 0.35);
    const material = cuticle({ map: mottle, bumpMap: speckle("80,80,80", 900, 5, 0.6), bumpScale: 0.7, roughness: 0.46, sheen: 0.5, sheenColor: C(0xffe6b8) }, 0.26);
    const parts = [
      shell(5.4, (t) => 1.38 * Math.pow(Math.sin(Math.PI * Math.min(0.985, 0.04 + t * 0.93)), 0.62) * (0.9 + 0.1 * Math.sin(Math.PI * t)), {
        creases: 8, depth: 0.075,
        tint: (t, a, crease) => {
          // The dark, coiled gut shows through the back and flanks of the abdomen.
          const coil = Math.max(0, Math.sin(t * 13 + Math.sin(a * 2 + t * 4) * 2.2)) * Math.max(0, Math.sin(Math.PI * (t * 1.15 - 0.05)));
          return cream.clone().lerp(gut, Math.min(1, coil * Math.max(0, Math.sin(a) * 0.8 + 0.35) * 1.25)).lerp(pale, crease < 0.97 ? 0.55 : 0);
        },
      }).translate(-2.9, 1.75, 0),
    ];
    for (const [x, r, len] of [[0.15, 0.86, 1.15], [1.0, 0.82, 1.05], [1.75, 0.74, 0.95]]) {
      parts.push(shell(len, (t) => r * Math.pow(Math.sin(Math.PI * (0.1 + t * 0.8)), 0.55), { segments: 12, sides: 24, squash: 0.78, tint: () => cream.clone().lerp(amber, 0.1) }).translate(x, 1.55, 0));
    }
    parts.push(shell(2.25, (t) => 1.06 * Math.pow(Math.sin(Math.PI * (0.06 + t * 0.86)), 0.5) * (1 - 0.18 * t * t), {
      segments: 32, tint: (t, a) => cream.clone().lerp(amber, Math.min(1, 0.35 + t * 0.75) * (Math.sin(a) > -0.2 ? 1 : 0.4)),
    }).rotateZ(-0.14).translate(3.1, 1.6, 0));
    const body = merge(parts);
    const jaws = [];
    for (const side of [-1, 1]) {
      jaws.push(tube([V(4.0, 1.28, side * 0.42), V(4.5, 1.1, side * 0.5), V(4.88, 0.98, side * 0.28), V(5.0, 0.93, side * 0.04)], (t) => 0.22 * (1 - t) + 0.025, 12, 8, (t) => amber.clone().lerp(dark, Math.min(1, t * 1.5))));
      for (const k of [0.45, 0.68]) jaws.push(tube([V(4.35 + k * 0.6, 1.1 - k * 0.15, side * (0.45 - k * 0.3)), V(4.4 + k * 0.62, 1.04 - k * 0.15, side * (0.2 - k * 0.15))], (t) => 0.07 * (1 - t) + 0.008, 3, 5, flat(dark)));
      jaws.push(tube([V(3.9, 1.0, side * 0.5), V(4.4, 0.72, side * 0.66), V(4.85, 0.55, side * 0.55)], () => 0.07, 8, 6, flat(cream)));
    }
    const rows = [
      { hip: [1.8, 1.1, 0.55], knee: [0.9, 1.1, 1.1], ankle: [1.8, -0.25, 1.65], foot: [2.1, -1.04, 1.9] },
      { hip: [0.9, 1.1, 0.55], knee: [0.05, 1.2, 1.3], ankle: [0.1, -0.2, 2.0], foot: [0.15, -1.04, 2.35] },
      { hip: [0.1, 1.1, 0.55], knee: [-1.1, 1.15, 1.15], ankle: [-2.0, -0.2, 1.9], foot: [-2.4, -1.04, 2.25] },
    ];
    const tones = (i) => (t) => cream.clone().lerp(amber, [0.15, 0.35, 0.5][i] + t * 0.2);
    return {
      material, body, jaw: cuticle({ roughness: 0.25, clearcoat: 1 }), jaws: merge(jaws), cream, amber,
      legs: legSet(rows, (side, row) => legGeometry(side, joints(row), [0.19, 0.13, 0.085, 0.045], tones, { sides: 8 })),
    };
  })();
  const kit = termiteKit;
  const body = new THREE.Group();
  const mesh = part(body, kit.body, kit.material);
  mesh.userData.live = true;
  hairs(mesh, 700, 0.17, 0.006, 0xe8cf9a);
  part(body, kit.jaws, kit.jaw);
  // Beaded antennae.
  const feelers = [-1, 1].map((side) => {
    const base = V(3.9, 2.0, side * 0.62);
    const curve = new THREE.CatmullRomCurve3([V(), V(0.8, 0.75, side * 0.43), V(1.8, 0.9, side * 0.93), V(2.7, 0.35, side * 1.38)]);
    const beads = Array.from({ length: 15 }, (_, i) => {
      const t = i / 14, p = curve.getPointAt(t), s = 0.115 - t * 0.025;
      return blob(s * 1.35, s, s, flat(kit.cream.clone().lerp(kit.amber, 0.45)), 8).translate(p.x, p.y, p.z);
    });
    const feeler = new THREE.Mesh(merge(beads), kit.material);
    feeler.position.copy(base);
    feeler.castShadow = true;
    body.add(feeler);
    return feeler;
  });
  const group = walker({ body, legMaterial: kit.material, legs: kit.legs, swing: 0.3, lift: 0.28 });
  group.userData.feel = (t) => sweep(feelers, t * 0.7, 0.13);
  return group;
}

/* ---------------------------------------------------------------- Cockroach */

let roachKit;
export function cockroach() {
  roachKit ??= (() => {
    const brown = C(0x5a230b), deep = C(0x2c0f05), amber = C(0xa65a1c), rim = C(0xc9954a);
    const shellMat = cuticle({ bumpMap: speckle("90,90,90", 700, 5, 0.5), bumpScale: 0.3, roughness: 0.3, clearcoat: 0.9, clearcoatRoughness: 0.18 }, 0.1);
    // Wing cases: glossy, overlapping, with fine branching veins.
    const veins = canvasTexture(512, 256, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0, "#6a2c0e");
      g.addColorStop(1, "#8c4716");
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      for (let i = -9; i <= 9; i++) {
        c.strokeStyle = "rgba(45,14,2,0.55)";
        c.lineWidth = Math.abs(i) < 3 ? 2.4 : 1.4;
        c.beginPath();
        c.moveTo(w, h / 2 + i * 3);
        c.bezierCurveTo(w * 0.65, h / 2 + i * 9, w * 0.4, h / 2 + i * 15, 0, h / 2 + i * 19);
        c.stroke();
      }
    });
    const wingMat = new THREE.MeshPhysicalMaterial({ map: veins, bumpMap: veins, bumpScale: 0.6, roughness: 0.26, clearcoat: 1, clearcoatRoughness: 0.15 });
    const parts = [
      // Flattened abdomen with segment bands.
      shell(4.4, (t) => 1.3 * Math.pow(Math.sin(Math.PI * (0.05 + t * 0.9)), 0.55), { squash: 0.34, creases: 9, depth: 0.05, tint: (t, a, crease) => (crease < 0.98 ? deep : brown) }).translate(-1.3, 0.95, 0),
      // Shield-like pronotum with the pale margin of the American cockroach.
      blob(1.0, 0.42, 1.18, (u) => {
        const edge = Math.hypot(u.x, u.z);
        if (u.y > 0 && edge > 0.72 && edge < 0.93) return rim;
        return u.y > 0.55 && Math.hypot(u.x + 0.1, u.z) < 0.5 ? deep : brown;
      }, 48).translate(1.35, 1.15, 0),
      blob(0.55, 0.42, 0.52, flat(deep), 20).rotateZ(-0.7).translate(2.2, 0.82, 0),
    ];
    for (const side of [-1, 1]) {
      parts.push(blob(0.16, 0.2, 0.14, flat(C(0x070302)), 10).translate(2.35, 0.98, side * 0.42));
      parts.push(tube([V(-3.2, 0.9, side * 0.4), V(-3.85, 0.85, side * 0.68), V(-4.35, 0.75, side * 0.85)], (t) => 0.1 * (1 - t) + 0.015, 6, 6, flat(amber)));
    }
    const wing = (side) => {
      const g = new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2);
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), taper = x < 0 ? 1 - 0.42 * x * x : 1;
        p.setXYZ(i, x * 2.65, p.getY(i) * 0.4 * taper, p.getZ(i) * 0.78 * taper);
      }
      g.computeVertexNormals();
      return g.rotateX(side * 0.16).rotateY(side * -0.07).translate(-1.55, 1.2 + (side > 0 ? 0.04 : 0), side * 0.42);
    };
    const rows = [
      { hip: [1.3, 0.8, 0.5], knee: [0.9, 0.35, 1.0], ankle: [1.9, -0.35, 1.45], foot: [2.4, -0.76, 1.65] },
      { hip: [0.6, 0.75, 0.6], knee: [-0.15, 0.55, 1.35], ankle: [-0.25, -0.35, 2.05], foot: [-0.5, -0.71, 2.55] },
      { hip: [-0.1, 0.7, 0.55], knee: [-1.1, 0.55, 1.2], ankle: [-2.55, -0.3, 1.7], foot: [-3.5, -0.66, 2.05] },
    ];
    const tones = (i) => flat([brown, amber, deep][i]);
    return {
      shellMat, wingMat, amber, body: merge(parts), wings: merge([wing(-1), wing(1)]),
      legs: legSet(rows, (side, row) => legGeometry(side, joints(row), [0.24, 0.16, 0.08, 0.04], tones, { sides: 7, spines: 5 })),
    };
  })();
  const kit = roachKit;
  const body = new THREE.Group();
  part(body, kit.body, kit.shellMat);
  part(body, kit.wings, kit.wingMat);
  const feelers = [-1, 1].map((side) => antenna(body, kit.shellMat, V(2.5, 1.05, side * 0.28), [V(4.2, 2.3, side * 0.9), V(6.2, 2.7, side * 2.0), V(8.0, 2.1, side * 3.1), V(9.2, 1.3, side * 3.6)], 0.07, 0.015, kit.amber));
  const group = walker({ body, legMaterial: kit.shellMat, legs: kit.legs, swing: 0.36, lift: 0.26 });
  group.userData.feel = (t) => sweep(feelers, t, 0.22);
  return group;
}

/* ---------------------------------------------------------------- Mosquito */

function wingTexture() {
  return canvasTexture(1024, 320, (x) => {
    const outline = new Path2D("M6 170 C140 96 420 52 760 66 C920 74 1018 120 1016 166 C1014 222 900 262 720 262 C520 262 300 232 150 208 C80 196 30 186 6 170Z");
    x.fillStyle = "rgba(205,190,165,0.2)";
    x.fill(outline);
    x.strokeStyle = "rgba(70,48,32,0.95)";
    x.lineCap = "round";
    x.lineWidth = 8;
    x.stroke(outline);
    for (const [d, width] of [["M8 170 C220 104 520 76 990 122", 8], ["M60 166 C300 120 600 112 1008 152", 5], ["M180 144 C420 140 560 150 700 146 C820 140 900 132 970 118", 4], ["M700 146 C820 164 920 178 1010 184", 4], ["M60 174 C320 168 520 176 660 188 C780 198 900 208 986 218", 4], ["M520 176 C640 204 760 236 860 252", 3], ["M40 180 C220 196 380 214 560 258", 4]]) {
      x.lineWidth = width;
      x.stroke(new Path2D(d));
    }
    // Fringe of scales along the trailing edge, then dusting over the membrane.
    x.lineWidth = 1.6;
    for (let i = 0; i < 1500; i++) {
      const t = i / 1500, px = 140 + t * 860 + rand(-6, 6);
      const py = t < 0.68 ? 205 + Math.sin(t * 1.5) * 66 : 262 - ((t - 0.68) / 0.32) ** 2 * 96;
      x.beginPath();
      x.moveTo(px, py - 4);
      x.lineTo(px - 8 + rand(-3, 3), py + rand(8, 20));
      x.stroke();
    }
    x.fillStyle = "rgba(60,44,30,0.45)";
    for (let i = 0; i < 3000; i++) {
      const px = rand(20, 1000), py = rand(60, 262);
      if (x.isPointInPath(outline, px, py)) x.fillRect(px, py, 3, 1.5);
    }
  });
}

let mosquitoKit;
/** A female Aedes mosquito. `userData.pose(time, flight)` blends from perched (0) to flying (1). */
export function mosquito() {
  mosquitoKit ??= (() => {
    const black = C(0x1c1612), brown = C(0x46321f), white = C(0xe4dfd0), grey = C(0x5a4a38);
    const material = cuticle({ roughness: 0.72, clearcoat: 0.12, clearcoatRoughness: 0.55, sheen: 0.8, sheenColor: C(0xa88a64), bumpMap: speckle("60,60,60", 1500, 4, 0.8), bumpScale: 1.1 });
    const band = (ranges, base) => (t) => (ranges.some(([a, b]) => t >= a && t <= b) ? white : base);

    // Thorax: long and humped, with the pale lyre-shaped stripes of Aedes aegypti.
    const thorax = blob(1.25, 0.82, 0.66, (u) => {
      if (u.y > 0.45 && (Math.abs(Math.abs(u.z) - (0.2 + 0.38 * Math.max(0, u.x) ** 2)) < 0.07 || (Math.abs(u.z) < 0.04 && u.x < 0.5))) return white;
      if (Math.abs(u.y + 0.1) < 0.13 && Math.sin(u.x * 13) > 0.7 && Math.abs(u.z) > 0.6) return white;
      return u.y < -0.3 ? grey : Math.sin(u.x * 31 + u.z * 17) * Math.sin(u.y * 29) > 0.4 ? brown : black;
    }, 64);
    const p = thorax.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i);
      if (y > 0) p.setY(i, y * (1 + 0.32 * Math.exp(-((x - 0.25) ** 2) * 1.6)));
      p.setZ(i, p.getZ(i) * (1 - 0.18 * Math.max(0, -x)));
    }
    thorax.computeVertexNormals();
    thorax.rotateZ(0.16).translate(0, 3.5, 0);

    const spine = new THREE.CatmullRomCurve3([V(-0.9, 3.35, 0), V(-2.3, 3.2, 0), V(-3.9, 2.85, 0), V(-5.4, 2.4, 0)]);
    const abdomen = tube(spine.getPoints(12), (t) => 0.58 * Math.pow(Math.sin(Math.PI * (0.12 + t * 0.85)), 0.7) * (1 - 0.1 * Math.exp(-((((t * 7) % 1) - 0.5) ** 2) / 0.01)), 84, 28,
      (t) => ((t * 7) % 1 < 0.2 ? white : t > 0.15 ? black : brown));
    const head = blob(0.52, 0.5, 0.52, (u) => (Math.abs(u.z) < 0.16 && u.y > 0.3 ? white : black), 32).translate(1.55, 3.38, 0);

    const front = [
      tube([V(1.95, 3.18, 0), V(2.9, 2.72, 0), V(3.9, 2.02, 0), V(4.55, 1.35, 0)], (t) => 0.1 - t * 0.06, 28, 8, band([[0.46, 0.55]], black)),
    ];
    for (const side of [-1, 1]) {
      front.push(tube([V(1.95, 3.23, side * 0.12), V(2.45, 3.0, side * 0.2), V(2.85, 2.72, side * 0.24)], () => 0.055, 8, 6, band([[0.82, 1]], black)));
      const curve = new THREE.CatmullRomCurve3([V(1.9, 3.7, side * 0.18), V(2.7, 4.25, side * 0.55), V(3.5, 4.55, side * 1.0), V(4.2, 4.45, side * 1.45)]);
      front.push(tube(curve.getPoints(8), (t) => 0.032 - t * 0.02, 20, 5, () => brown));
      for (let k = 1; k < 13; k++) {
        const at = curve.getPointAt(k / 13);
        for (let h = 0; h < 6; h++) {
          const dir = V(rand(-0.2, 0.7), Math.sin((h / 6) * 6.28), Math.cos((h / 6) * 6.28)).normalize().multiplyScalar(rand(0.2, 0.42));
          front.push(tube([at, at.clone().add(dir)], () => 0.005, 1, 3, () => brown));
        }
      }
    }
    const eyeMat = new THREE.MeshPhysicalMaterial({
      color: 0x24341f, roughness: 0.18, clearcoat: 1, iridescence: 0.6, bumpScale: 2.5,
      bumpMap: canvasTexture(512, 512, (f) => {
        f.fillStyle = "#222";
        f.fillRect(0, 0, 512, 512);
        for (let row = 0; row < 47; row++) {
          for (let col = 0; col < 40; col++) {
            const px = col * 13 + (row % 2) * 6.5, py = row * 11;
            const g = f.createRadialGradient(px, py, 0, px, py, 6.5);
            g.addColorStop(0, "#fff");
            g.addColorStop(1, "#222");
            f.fillStyle = g;
            f.beginPath();
            f.arc(px, py, 6.5, 0, 7);
            f.fill();
          }
        }
      }, { srgb: false }),
    });
    const eyes = merge([-1, 1].map((side) => new THREE.SphereGeometry(0.4, 40, 28).translate(1.7, 3.42, side * 0.34)));

    // Six long legs with white bands; the hind pair is held raised while perched.
    const rows = [
      { hip: [0.75, 2.95, 0.4], knee: [1.55, 1.05, 1.5], ankle: [2.25, -1.6, 2.3], foot: [3.15, -2.95, 2.8] },
      { hip: [0.15, 2.85, 0.45], knee: [-0.05, 1.55, 2.35], ankle: [0.35, -1.35, 3.45], foot: [1.05, -2.85, 4.45] },
      { hip: [-0.5, 2.9, 0.4], knee: [-2.2, 2.0, 1.8], ankle: [-4.4, 0.2, 2.5], foot: [-6.5, 1.0, 3.1] },
    ];
    const tones = (i) => [band([[0.9, 1]], brown), band([[0, 0.05]], black), band([[0, 0.12], [0.34, 0.46], [0.68, 0.8]], black)][i];
    const legs = rows.flatMap((row) => [-1, 1].map((side) => ({
      side, hip: V(row.hip[0], row.hip[1], row.hip[2] * side),
      geometry: legGeometry(side, joints(row), [0.11, 0.06, 0.04, 0.022], tones, { sides: 7 }),
    })));
    return {
      material, eyeMat, eyes, legs, body: merge([thorax, abdomen, head, ...front]),
      membrane: new THREE.MeshPhysicalMaterial({ map: wingTexture(), transparent: true, side: THREE.DoubleSide, depthWrite: false, roughness: 0.2, iridescence: 1, iridescenceIOR: 1.35, iridescenceThicknessRange: [180, 520], envMapIntensity: 1.3 }),
    };
  })();
  const kit = mosquitoKit;
  const group = new THREE.Group();
  const body = part(group, kit.body, kit.material);
  hairs(body, 2600, 0.16, 0.005, 0x4a3826);
  part(group, kit.eyes, kit.eyeMat);
  const legs = kit.legs.map(({ geometry, hip, side }) => ({ side, mesh: part(group, geometry, kit.material, hip.x, hip.y, hip.z) }));

  const ghost = kit.membrane.clone();
  ghost.opacity = 0.35;
  const wings = [-1, 1].flatMap((side) => [0, 1, -1].map((echo) => {
    const geometry = new THREE.PlaneGeometry(6.2, 2, 16, 2).translate(3.1, 0, 0).rotateX(-Math.PI / 2).scale(1, 1, side);
    const mesh = new THREE.Mesh(geometry, echo ? ghost : kit.membrane);
    mesh.position.set(-0.1, 4.18, side * 0.3);
    group.add(mesh);
    return { mesh, side, echo };
  }));

  const x = V(), y = V(), z = V(), matrix = new THREE.Matrix4();
  const folded = V(), spread = V();
  group.userData.pose = (time, flight = 0) => {
    const beat = Math.sin(time * 47);
    for (const { mesh, side, echo } of wings) {
      mesh.visible = !echo || flight > 0.4;
      folded.set(-1, 0.28 + (side < 0 ? 0.1 : 0), side * 0.5);
      spread.set(-0.32, 0.25 + (beat + echo * 0.55) * 0.75, side);
      x.lerpVectors(folded, spread, clamp(flight)).normalize();
      y.set(0, 1, side * lerp(0.35, 0, flight)).addScaledVector(x, -x.y).normalize();
      z.crossVectors(x, y);
      mesh.quaternion.setFromRotationMatrix(matrix.makeBasis(x, y, z));
    }
    legs.forEach(({ mesh, side }, i) => {
      const hang = flight * (0.22 + 0.06 * Math.sin(time * 4 + i));
      mesh.rotation.x = side * hang * 0.8;
      mesh.rotation.z = -hang * 0.5;
    });
  };
  group.userData.pose(0, 0);
  return group;
}
