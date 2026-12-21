import { house } from "./house.js";
import { mosquito } from "./mosquito.js";
import { termite } from "./termite.js";

const scenes = { house, termite, mosquito };
window.renderTest = (name) => scenes[name]();
