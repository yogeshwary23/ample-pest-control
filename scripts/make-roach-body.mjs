// Cuts the moving parts (legs, antennae) out of the cockroach cutout so they can be animated on their own.
// The same polygons are used as clip-paths in src/styles/pages.css (.rc-*). Run: node scripts/make-roach-body.mjs
import sharp from "sharp";

export const PARTS = {
  antLong: [[0, 0], [22, 0], [126, 118], [121, 130], [108, 127], [0, 12]],
  antLow: [[14, 128], [118, 126], [118, 142], [14, 140]],
  antShort: [[128, 96], [148, 96], [148, 124], [134, 124]],
  legFL: [[108, 152], [124, 152], [124, 170], [108, 170]],
  legML: [[128, 180], [146, 180], [154, 200], [150, 236], [128, 236]],
  legHL: [[158, 202], [178, 200], [196, 228], [222, 258], [224, 280], [206, 280], [176, 248], [158, 228]],
  legFR: [[188, 140], [250, 146], [250, 162], [212, 160], [194, 152]],
  legMR: [[206, 158], [222, 158], [250, 196], [274, 206], [274, 226], [250, 214], [232, 200], [214, 172]],
};

const source = "public/images/pests/cockroach.webp";
const { width, height } = await sharp(source).metadata();
const holes = Object.values(PARTS).map((p) => `<polygon points="${p.map((q) => q.join(",")).join(" ")}" fill="#000"/>`).join("");
await sharp(source)
  .composite([{ input: Buffer.from(`<svg width="${width}" height="${height}">${holes}</svg>`), blend: "dest-out" }])
  .webp({ quality: 88, alphaQuality: 100 })
  .toFile("public/images/pests/cockroach-body.webp");
console.log("wrote cockroach-body.webp", width, height);
