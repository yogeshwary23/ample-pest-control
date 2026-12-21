/**
 * Downloads the free CC0 assets used by the hero test renders from Poly Haven (polyhaven.com)
 * into assets-incoming/polyhaven. Run with: node scripts/hero3d/fetch-assets.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const out = path.join(path.dirname(fileURLToPath(import.meta.url)), "../../assets-incoming/polyhaven");
const headers = { "User-Agent": "site-asset-research/1.0" };

const textures = ["white_plaster_02", "concrete_floor_02", "oak_veneer_01", "leafy_grass", "pavement_02", "granite_tile", "wood_table_worn"];
const hdris = [["belfast_sunset_puresky", "2k"], ["cayley_interior", "2k"], ["symmetrical_garden_02", "1k"]];
const models = ["potted_plant_01", "potted_plant_02", "potted_plant_04", "shrub_sorrel_01", "fern_02"];

const info = async (id) => (await fetch(`https://api.polyhaven.com/files/${id}`, { headers })).json();
async function save(url, file) {
  if (fs.existsSync(file)) return;
  const response = await fetch(url, { headers });
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, Buffer.from(await response.arrayBuffer()));
}

for (const id of textures) {
  const files = await info(id);
  for (const [map, name] of [["Diffuse", "diff"], ["nor_gl", "nor"], ["Rough", "rough"]]) await save(files[map]["1k"].jpg.url, path.join(out, "textures", `${id}_${name}.jpg`));
  console.log("texture", id);
}
for (const [id, size] of hdris) {
  await save((await info(id)).hdri[size].hdr.url, path.join(out, "hdri", `${id}.hdr`));
  console.log("hdri", id);
}
for (const id of models) {
  const gltf = (await info(id)).gltf["1k"].gltf;
  const dir = path.join(out, "models", id);
  await save(gltf.url, path.join(dir, "model.gltf"));
  for (const [name, file] of Object.entries(gltf.include ?? {})) await save(file.url, path.join(dir, name));
  console.log("model", id);
}
