/**
 * Runs inside headless Chrome (see compose.mjs), so it must stay self-contained.
 * Returns two registered 2400x1200 layers: the scene, and the flying insects.
 */
export async function drawScene(sources) {
  const W = 2400;
  const H = 1200;
  /** Protective dome: arch above `y`, shallow front ellipse below it. */
  const DOME = { x: 1670, y: 900, rx: 560, ry: 660, base: 118 };

  const img = {};
  await Promise.all(Object.entries(sources).map(async ([name, src]) => {
    img[name] = new Image();
    img[name].src = src;
    await img[name].decode();
  }));

  let seed = 11;
  const rand = (a = 0, b = 1) => a + (b - a) * ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const canvas = (w = W, h = H) => Object.assign(document.createElement("canvas"), { width: w, height: h });
  const radial = (c, x, y, r0, r1, stops) => {
    const g = c.createRadialGradient(x, y, r0, x, y, r1);
    stops.forEach(([at, colour]) => g.addColorStop(at, colour));
    return g;
  };
  const linear = (c, x0, y0, x1, y1, stops) => {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    stops.forEach(([at, colour]) => g.addColorStop(at, colour));
    return g;
  };
  const ellipseGlow = (c, x, y, rx, ry, colour) => {
    c.save();
    c.translate(x, y);
    c.scale(1, ry / rx);
    c.fillStyle = radial(c, 0, 0, 0, rx, [[0, colour], [1, "rgba(0,0,0,0)"]]);
    c.fillRect(-rx, -rx, rx * 2, rx * 2);
    c.restore();
  };

  const scene = canvas();
  const s = scene.getContext("2d");

  // 1. Garden backdrop, softened for depth and graded towards forest green.
  const g = img.garden;
  const cover = Math.max(W / g.width, H / g.height) * 1.04;
  s.filter = "blur(5px) brightness(0.62) saturate(1.08) sepia(0.12)";
  s.drawImage(g, (W - g.width * cover) / 2, (H - g.height * cover) * 0.42, g.width * cover, g.height * cover);
  s.filter = "none";
  s.fillStyle = "rgba(10, 44, 28, 0.22)";
  s.fillRect(0, 0, W, H);
  ellipseGlow(s, 1900, 160, 900, 620, "rgba(255, 214, 130, 0.30)"); // low golden sun
  s.fillStyle = linear(s, 0, 0, W * 0.55, 0, [[0, "rgba(7,27,17,0.78)"], [1, "rgba(7,27,17,0)"]]);
  s.fillRect(0, 0, W, H);
  // Ground
  s.fillStyle = linear(s, 0, 760, 0, H, [[0, "rgba(18,52,26,0)"], [0.28, "rgba(24,62,28,0.86)"], [1, "rgba(7,27,17,0.97)"]]);
  s.fillRect(0, 760, W, H - 760);
  for (let i = 0; i < 9000; i++) {
    const y = rand(860, H);
    const x = rand(0, W);
    const len = 5 + (y - 860) * 0.05;
    s.strokeStyle = `hsla(${rand(80, 110)}, 55%, ${rand(14, 34)}%, 0.7)`;
    s.lineWidth = 2;
    s.beginPath();
    s.moveTo(x, y);
    s.quadraticCurveTo(x + rand(-4, 4), y - len * 0.6, x + rand(-9, 9), y - len);
    s.stroke();
  }
  ellipseGlow(s, DOME.x, DOME.y + 20, 760, 190, "rgba(214, 236, 120, 0.30)");

  // The foreground is drawn slightly inset so the page's highlight panel does not cover the ground pests.
  const inset = [0.9, 0, 0, 0.9, DOME.x * 0.1, 640 * 0.1];
  s.setTransform(...inset);

  // Dome geometry
  const domePath = (c, grow = 0) => {
    c.beginPath();
    c.ellipse(DOME.x, DOME.y, DOME.rx + grow, DOME.ry + grow, 0, Math.PI, Math.PI * 2);
    c.ellipse(DOME.x, DOME.y, DOME.rx + grow, DOME.base + grow * 0.4, 0, 0, Math.PI);
    c.closePath();
  };
  const neon = (c, path, width, strength = 1) => {
    const colour = linear(c, DOME.x - DOME.rx, 0, DOME.x + DOME.rx, 0, [[0, "#c9f25a"], [0.45, "#f4ffd2"], [1, "#ffd477"]]);
    c.save();
    c.lineCap = "round";
    for (const [w, alpha, blur] of [[width * 5, 0.12, 40], [width * 2.2, 0.35, 22], [width, 1, 12]]) {
      c.globalAlpha = alpha * strength;
      c.lineWidth = w;
      c.strokeStyle = colour;
      c.shadowColor = "#d9f77a";
      c.shadowBlur = blur;
      path();
      c.stroke();
    }
    c.restore();
  };
  const baseArc = (from, to) => () => {
    s.beginPath();
    s.ellipse(DOME.x, DOME.y, DOME.rx, DOME.base, 0, from, to);
  };

  // Rear half of the base ring sits behind the house.
  neon(s, baseArc(Math.PI, Math.PI * 2), 5, 0.65);

  // 2. House: cut from its sky and surroundings along the roofline.
  const crop = { x: 100, y: 300 };
  const k = 0.627;
  const place = { x: DOME.x - 949 * k, y: 452 };
  const outline = [[215, 560], [215, 338], [178, 324], [398, 174], [528, 114], [1093, 112], [1094, 106], [1106, 106], [1107, 112], [1420, 112], [1652, 208], [1656, 242], [1622, 248], [1622, 298], [1712, 346], [1710, 360], [1684, 362], [1684, 515], [1800, 535], [1800, 750], [0, 750], [0, 565]];
  const house = canvas(1800, 750);
  const h = house.getContext("2d");
  h.filter = "blur(1px)";
  h.beginPath();
  outline.forEach(([x, y], i) => (i ? h.lineTo(x, y) : h.moveTo(x, y)));
  h.fill();
  h.filter = "brightness(0.94) saturate(0.96) sepia(0.1)";
  h.globalCompositeOperation = "source-in";
  h.drawImage(img.house, crop.x, crop.y, 1800, 750, 0, 0, 1800, 750);
  h.filter = "none";
  // Dissolve the street, driveway and garden edges into the lawn.
  h.globalCompositeOperation = "destination-out";
  h.fillStyle = linear(h, 0, 590, 0, 735, [[0, "rgba(0,0,0,0)"], [1, "#000"]]);
  h.fillRect(0, 590, 1800, 160);
  const fadeSide = (x0, x1) => {
    h.fillStyle = linear(h, x0, 0, x1, 0, [[0, "#000"], [1, "rgba(0,0,0,0)"]]);
    h.fillRect(Math.min(x0, x1), 480, Math.abs(x1 - x0), 270);
  };
  fadeSide(0, 330);
  fadeSide(1800, 1400);
  s.drawImage(house, place.x, place.y, 1800 * k, 750 * k);

  // 3. Planting around the foot of the house, in front of the cut edges.
  const leaf = (c, x, y, len, angle, light) => {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.fillStyle = linear(c, 0, 0, len, 0, [[0, `hsl(104, 48%, ${light * 0.6}%)`], [1, `hsl(${rand(82, 108)}, 52%, ${light}%)`]]);
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(len * 0.45, -len * 0.3, len, 0);
    c.quadraticCurveTo(len * 0.45, len * 0.3, 0, 0);
    c.fill();
    c.restore();
  };
  const shrub = (x, y, r) => {
    ellipseGlow(s, x, y + r * 0.35, r * 1.5, r * 0.45, "rgba(0,0,0,0.55)");
    for (let i = 0; i < r * 13; i++) {
      const a = rand(0, Math.PI * 2);
      const d = Math.sqrt(rand()) * r;
      const px = x + Math.cos(a) * d;
      const py = y + Math.sin(a) * d * 0.62;
      leaf(s, px, py, rand(9, 19), rand(0, Math.PI * 2), 18 + (1 - (py - y + r * 0.62) / (r * 1.24)) * 26);
    }
  };
  [[1190, 872, 52], [1262, 905, 34], [1345, 930, 24], [2130, 868, 56], [2060, 915, 34], [1975, 945, 22], [1130, 842, 34], [2195, 838, 36]].forEach((b) => shrub(...b));

  // 4. Shield: glass body, hexagonal lattice, reflections and glowing rim.
  s.save();
  domePath(s);
  s.clip();
  s.fillStyle = radial(s, DOME.x, DOME.y - 190, 220, 700, [[0, "rgba(200,240,120,0)"], [0.7, "rgba(190,232,100,0.07)"], [1, "rgba(226,250,150,0.30)"]]);
  s.fillRect(0, 0, W, H);
  const lattice = canvas();
  const l = lattice.getContext("2d");
  l.strokeStyle = "#e6fcae";
  l.lineWidth = 2;
  const R = 34;
  for (let col = 0, x = DOME.x - DOME.rx; x < DOME.x + DOME.rx + R; col++, x += R * 1.5) {
    for (let y = 200 + (col % 2) * R * 0.866; y < DOME.y + DOME.base; y += R * 1.732) {
      l.beginPath();
      for (let i = 0; i < 6; i++) l.lineTo(x + R * Math.cos((i * Math.PI) / 3), y + R * Math.sin((i * Math.PI) / 3));
      l.closePath();
      l.stroke();
    }
  }
  l.globalCompositeOperation = "destination-in";
  l.fillStyle = radial(l, DOME.x, DOME.y - 160, 330, 720, [[0, "rgba(0,0,0,0)"], [1, "rgba(0,0,0,0.55)"]]);
  l.fillRect(0, 0, W, H);
  s.drawImage(lattice, 0, 0);
  s.filter = "blur(9px)";
  s.lineCap = "round";
  for (const [grow, from, to, width, alpha] of [[-48, 1.08, 1.36, 26, 0.26], [-94, 1.12, 1.27, 12, 0.2], [-40, 1.78, 1.9, 12, 0.16]]) {
    s.strokeStyle = `rgba(255,255,248,${alpha})`;
    s.lineWidth = width;
    s.beginPath();
    s.ellipse(DOME.x, DOME.y, DOME.rx + grow, DOME.ry + grow, 0, Math.PI * from, Math.PI * to);
    s.stroke();
  }
  s.restore();
  neon(s, () => { s.beginPath(); s.ellipse(DOME.x, DOME.y, DOME.rx, DOME.ry, 0, Math.PI, Math.PI * 2); }, 7);
  neon(s, baseArc(0, Math.PI), 7);

  // 5. Pests. Every one is checked to be wholly outside the shield.
  const inside = (x, y) => ((x - DOME.x) / DOME.rx) ** 2 + ((y - DOME.y) / (y <= DOME.y ? DOME.ry : DOME.base)) ** 2 < 1.03;

  // Termite photographed on grey paper: key the paper out.
  const t = canvas(img.termite.width, img.termite.height);
  const tc = t.getContext("2d", { willReadFrequently: true });
  tc.drawImage(img.termite, 0, 0);
  const pixels = tc.getImageData(0, 0, t.width, t.height);
  const d = pixels.data;
  const paper = (x, y) => { const i = (y * t.width + x) * 4; return [d[i], d[i + 1], d[i + 2]]; };
  const corners = [[20, 20], [t.width - 20, 20], [20, t.height - 20], [t.width - 20, t.height - 20]].map(([x, y]) => paper(x, y));
  const bg = [0, 1, 2].map((c) => corners.reduce((sum, p) => sum + p[c], 0) / 4);
  let box = [t.width, t.height, 0, 0];
  for (let i = 0; i < d.length; i += 4) {
    const sat = Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]);
    const dark = (bg[0] + bg[1] + bg[2] - d[i] - d[i + 1] - d[i + 2]) / 3;
    const alpha = Math.min(1, Math.max(0, Math.max((sat - 18) / 30, (dark - 34) / 40)));
    d[i + 3] = alpha * 255;
    if (alpha > 0.6) {
      const x = (i / 4) % t.width;
      const y = Math.floor(i / 4 / t.width);
      box = [Math.min(box[0], x), Math.min(box[1], y), Math.max(box[2], x), Math.max(box[3], y)];
    }
  }
  tc.putImageData(pixels, 0, 0);
  const termite = canvas(box[2] - box[0], box[3] - box[1]);
  termite.getContext("2d").drawImage(t, -box[0], -box[1]);
  img.termiteCut = termite;

  // The mosquito cut-out carries a pale reflection under its body: remove it.
  const m = canvas(img.mosquito.width, img.mosquito.height);
  const mc = m.getContext("2d", { willReadFrequently: true });
  mc.drawImage(img.mosquito, 0, 0);
  const mp = mc.getImageData(0, 0, m.width, m.height);
  for (let i = Math.floor(m.height * 0.62) * m.width * 4; i < mp.data.length; i += 4) {
    if (Math.min(mp.data[i], mp.data[i + 1], mp.data[i + 2]) > 120) mp.data[i + 3] = 0;
  }
  mc.putImageData(mp, 0, 0);
  img.mosquito = m;

  const flyers = canvas();
  const f = flyers.getContext("2d");
  f.setTransform(...inset);
  const pest = (c, name, x, y, width, { angle = 0, flip = false, shadow = false, light = 1.12 } = {}) => {
    const source = img[name];
    const height = (width * source.height) / source.width;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    for (const [cx, cy] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 1], [0, -1], [1, 0], [-1, 0]]) {
      // Sample a slightly inset box: legs and antennae never reach its corners.
      const px = (cx * width) / 2.3;
      const py = (cy * height) / 2.3;
      const point = [x + px * cos - py * sin, y + px * sin + py * cos];
      if (inside(...point)) throw new Error(`${name} at ${x},${y} would be inside the shield`);
    }
    if (shadow) ellipseGlow(c, x, y + Math.min(width, height) * 0.32, width * 0.5, width * 0.13, "rgba(0,0,0,0.6)");
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(flip ? -1 : 1, 1);
    // Pale halo keeps dark insects legible against the foliage.
    c.shadowColor = "rgba(255, 244, 205, 0.75)";
    c.shadowBlur = 16;
    c.filter = `brightness(${light}) contrast(1.08)`;
    c.drawImage(source, -width / 2, -height / 2, width, height);
    c.restore();
  };

  /** Where the barrier stops an insect: a flare on the rim with ripples spreading outwards. */
  const impact = (angle) => {
    const x = DOME.x + DOME.rx * Math.cos(angle);
    const y = DOME.y + (angle > Math.PI ? DOME.ry : DOME.base) * Math.sin(angle);
    const normal = Math.atan2(Math.sin(angle) / DOME.ry, Math.cos(angle) / DOME.rx);
    s.save();
    s.globalCompositeOperation = "screen";
    s.fillStyle = radial(s, x, y, 0, 78, [[0, "rgba(255,250,215,0.95)"], [0.25, "rgba(230,250,130,0.55)"], [1, "rgba(200,240,90,0)"]]);
    s.fillRect(x - 80, y - 80, 160, 160);
    s.restore();
    [34, 58, 84].forEach((r, i) => neon(s, () => { s.beginPath(); s.arc(x, y, r, normal - 0.85, normal + 0.85); }, 3, 0.85 - i * 0.25));
  };

  impact(Math.PI * 1.215);
  impact(Math.PI * 1.04);
  impact(Math.PI * 1.8);

  pest(f, "mosquito", 1075, 335, 255, { flip: true, angle: 0.28 });
  pest(f, "mosquito", 2268, 395, 215, { angle: 0.2 });
  pest(f, "mosquito", 1300, 275, 155, { flip: true, angle: 0.5 });
  pest(f, "termiteCut", 2205, 300, 105, { angle: -0.9 });
  pest(f, "termiteCut", 2045, 215, 72, { angle: -0.35 });
  pest(s, "termiteCut", 1040, 800, 84, { angle: 2.05, light: 1.2 });
  pest(s, "cockroach", 1085, 1050, 185, { angle: 0.75, flip: true, shadow: true, light: 1.05 });
  pest(s, "cockroach", 2268, 985, 150, { angle: -0.5, shadow: true, light: 1.05 });
  [[1450, 1075, 0.15], [1555, 1090, -0.1], [1668, 1084, 0.2], [1775, 1096, -0.05], [1882, 1074, 0.1], [1985, 1082, -0.2]]
    .forEach(([x, y, a]) => pest(s, "ant", x, y, rand(66, 82), { angle: a, flip: true, shadow: true, light: 1.6 }));

  return { scene: scene.toDataURL("image/png"), flyers: flyers.toDataURL("image/png") };
}
