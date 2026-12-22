/**
 * All editable service content.
 * Content rules: no chemical names or concentrations, no guarantees, no "completely safe" claims,
 * no invented durations and no medical claims. Only add process steps the client has confirmed.
 */
import type { ImageName } from "@/components/ui/Photo";
import { mainServices } from "@/data/service-pages";

export type CategoryId = "pest-control" | "residential" | "commercial" | "sanitization";
export type PestKind = "cockroach" | "mosquito" | "ant" | "fly" | "mouse";

export interface Category {
  id: CategoryId;
  title: string;
  summary: string;
  intro: string;
  image: ImageName;
  alt: string;
  bookAs: string;
}

export interface Service {
  slug: string;
  category: CategoryId;
  title: string;
  short: string;
  intro: string;
  overview: string[];
  properties: string[];
  process?: { title: string; text: string }[];
  faqs?: { q: string; a: string }[];
  image: ImageName;
  alt: string;
  extraImage?: { image: ImageName; alt: string };
  pest?: PestKind;
  bookAs: string;
}

export const categories: Category[] = [
  {
    id: "pest-control",
    title: "Pest Control Services",
    summary: "Targeted control for cockroaches, bed bugs, termites, mosquitoes, rodents and more.",
    intro: "Choose the pest that is troubling you. Each service page explains the approach and how to book.",
    image: "residential/technician-treating-home",
    alt: "Technician in protective clothing treating the floor of a living room (representative image)",
    bookAs: "other",
  },
  {
    id: "residential",
    title: "Residential Services",
    summary: "Pest control for houses, apartments and residential societies.",
    intro: "Solutions planned around families, daily routines and shared spaces.",
    image: "residential/living-room-with-plants",
    alt: "Living room with indoor plants and natural light",
    bookAs: "residential-pest-control",
  },
  {
    id: "commercial",
    title: "Commercial Services",
    summary: "For hotels, offices, hospitals, schools, godowns and food processing plants.",
    intro: "Pest management for workplaces and public-facing premises, planned around how you operate.",
    image: "commercial/open-plan-office",
    alt: "Bright open-plan office",
    bookAs: "commercial-pest-control",
  },
  {
    id: "sanitization",
    title: "Sanitization Services",
    summary: "Surface spraying, ULV fogging and thermal fogging for shared and commercial spaces.",
    intro: "Sanitization methods for societies, hospitality, healthcare, education and corporate premises.",
    image: "sanitization/surface-spraying",
    alt: "Worker in a protective suit with spraying equipment (representative image)",
    bookAs: "sanitization",
  },
];

const everywhere = ["Houses", "Apartments", "Residential societies", "Offices", "Restaurants and hotels", "Other commercial premises"];

const pestOverview = (pest: string) =>
  `Tell us where you have noticed ${pest}, the type of property and how long it has been a concern. We use this to confirm a suitable approach before the visit.`;

const pestServices: Service[] = [
  {
    slug: "cockroach-control", category: "pest-control", title: "Cockroach Control", pest: "cockroach",
    short: "Gel and spray treatment for homes and businesses, with AMC options.",
    intro: "Cockroaches favour kitchens, drains and warm, hidden gaps. We offer gel and spray treatment for residential and commercial properties.",
    overview: [pestOverview("cockroaches"), "Annual Maintenance Contract (AMC) options are available for ongoing cockroach management."],
    properties: everywhere,
    process: [
      { title: "Gel treatment", text: "Gel is applied for cockroach control where it suits the area." },
      { title: "Spray treatment", text: "Spray treatment is used as part of the cockroach-control service." },
      { title: "Ongoing care (optional)", text: "Choose an AMC if you want continuing service for your home or business." },
    ],
    faqs: [
      { q: "What treatment is used for cockroaches?", a: "We offer gel and spray treatment." },
      { q: "Do you offer an AMC?", a: "Yes, AMC options are available. Contact us to discuss what fits your property." },
      { q: "Is this available for businesses?", a: "Yes, for both residential and commercial properties." },
    ],
    image: "services/cockroach/cockroach-close-up", alt: "Close-up of a cockroach on a textured surface", bookAs: "cockroach-control",
  },
  {
    slug: "bed-bug-control", category: "pest-control", title: "Bed Bug Control",
    short: "Spray treatment with a follow-up service about 15 days later.",
    intro: "Bed bugs hide in seams, joints and crevices near where people rest. Our service uses spray treatment followed by a second visit.",
    overview: [pestOverview("bed bugs"), "The service includes a follow-up approximately 15 days after the first treatment."],
    properties: ["Houses", "Apartments", "Hotels", "Other places with beds and soft furnishings"],
    process: [
      { title: "Spray treatment", text: "The first spray treatment is carried out in the affected areas." },
      { title: "Follow-up service", text: "A follow-up service takes place approximately 15 days later." },
    ],
    faqs: [
      { q: "Is there a follow-up visit?", a: "Yes, a follow-up service is provided approximately 15 days after the first treatment." },
      { q: "What method is used?", a: "Spray treatment." },
    ],
    image: "services/bed-bug/bed-bug-on-fibres", alt: "Magnified bed bug resting on fibres", bookAs: "bed-bug-control",
  },
  {
    slug: "termite-control", category: "pest-control", title: "Termite Control",
    short: "Pre- and post-construction treatment, drill-fill-seal and wood treatment.",
    intro: "Termites can work unnoticed inside wood and structures. We provide treatment both before and after construction.",
    overview: [
      "Pre-construction treatment is planned for buildings that are being built. Post-construction treatment is for existing properties.",
      "Drill-fill-seal methods and treatment of wooden fixtures are used where applicable.",
    ],
    properties: ["New construction", "Houses", "Apartments", "Societies", "Offices and commercial buildings"],
    process: [
      { title: "Identify the stage", text: "We confirm whether you need pre-construction or post-construction treatment." },
      { title: "Drill, fill and seal", text: "Where applicable, holes are drilled, treated and sealed." },
      { title: "Wood fixtures", text: "Wooden fixtures are treated where applicable." },
    ],
    faqs: [
      { q: "Can termite treatment be done in an existing home?", a: "Yes. Post-construction treatment is available." },
      { q: "Do you treat new construction?", a: "Yes. Pre-construction treatment is available." },
      { q: "What is drill-fill-seal?", a: "A post-construction method in which holes are drilled, filled with treatment and then sealed." },
    ],
    image: "services/termite/termite-workers", alt: "Termite workers and soldiers on their nest material",
    extraImage: { image: "services/termite/termite-damaged-wood", alt: "Painted timber wall eaten away by termites" },
    bookAs: "termite-control",
  },
  {
    slug: "mosquito-control", category: "pest-control", title: "Mosquito Control", pest: "mosquito",
    short: "Spraying, fogging and breeding-source control.",
    intro: "Our mosquito service combines spraying and fogging with attention to the places where mosquitoes breed.",
    overview: [pestOverview("mosquitoes"), "Controlling breeding sources, such as places where water collects, is part of the approach."],
    properties: ["Houses", "Residential societies", "Hotels and restaurants", "Schools", "Business premises"],
    process: [
      { title: "Breeding-source control", text: "Breeding sources are identified and addressed." },
      { title: "Spraying", text: "Spraying is carried out in relevant areas." },
      { title: "Fogging", text: "Fogging is used where it suits the site." },
    ],
    faqs: [{ q: "Which methods do you use?", a: "Spraying, fogging and breeding-source control." }],
    image: "services/mosquito/mosquito-close-up", alt: "Close-up of a mosquito resting on a leaf edge", bookAs: "mosquito-control",
  },
  {
    slug: "ant-control", category: "pest-control", title: "Ant Control", pest: "ant",
    short: "Professional ant-control service for homes and businesses.",
    intro: "Ant trails in kitchens, pantries and along walls are a common nuisance. We provide a professional ant-control service.",
    overview: [pestOverview("ants")], properties: everywhere,
    image: "services/ant/ants-on-stone-surface", alt: "Two ants walking across a stone surface", bookAs: "ant-control",
  },
  {
    slug: "fly-control", category: "pest-control", title: "Fly Control", pest: "fly",
    short: "Professional fly control for kitchens, premises and homes.",
    intro: "Flies are especially unwelcome around food and dining areas. We provide a professional fly-control service.",
    overview: [pestOverview("flies")], properties: everywhere,
    image: "services/fly/housefly-close-up", alt: "Close-up of a fly on a rough surface", bookAs: "fly-control",
  },
  {
    slug: "rodent-control", category: "pest-control", title: "Rodent Control", pest: "mouse",
    short: "Proofing, traps, baiting and bait stations.",
    intro: "Rats and mice can enter through small openings and damage stored goods and fittings. Our service covers prevention and control.",
    overview: [
      pestOverview("rodents"),
      "Keep children and pets away from traps and bait stations, and do not move or open them. Ask our team about precautions for your property.",
    ],
    properties: ["Houses", "Societies", "Offices", "Godowns", "Food businesses"],
    process: [
      { title: "Proofing", text: "Likely entry points are addressed through proofing." },
      { title: "Traps", text: "Traps are used where suitable." },
      { title: "Baiting and bait stations", text: "Baiting is carried out with bait stations where appropriate." },
    ],
    faqs: [{ q: "What does rodent control include?", a: "Proofing, traps, baiting and bait stations, chosen to suit the site." }],
    image: "services/rodent/rat-at-entry-gap", alt: "Rat looking out from a gap beneath timber", bookAs: "rodent-control",
  },
  {
    slug: "spider-control", category: "pest-control", title: "Spider Control",
    short: "Professional spider-control service.",
    intro: "Webs in corners, ceilings and storage areas spoil the look of a space. We provide a professional spider-control service.",
    overview: [pestOverview("spiders or webs")], properties: everywhere,
    image: "services/spider/spider-on-web", alt: "Spider sitting at the centre of its web", bookAs: "spider-control",
  },
  {
    slug: "lizard-control", category: "pest-control", title: "Lizard Control",
    short: "Professional lizard-control service.",
    intro: "House lizards on walls and ceilings are a frequent concern in homes. We provide a professional lizard-control service.",
    overview: [pestOverview("lizards")], properties: everywhere,
    image: "services/lizard/house-gecko-on-wall", alt: "House gecko climbing an interior wall", bookAs: "lizard-control",
  },
  {
    slug: "wood-borer-control", category: "pest-control", title: "Wood Borer Control",
    short: "Inspection and treatment for wood borers in furniture, doors and wooden structures.",
    intro: "Wood borers tunnel through furniture, doors and beams, often unseen. We inspect, treat the wood and advise on prevention.",
    overview: [pestOverview("wood borers")], properties: everywhere,
    image: "services/wood-borer/furniture-beetle", alt: "Furniture beetle, a common wood borer", bookAs: "wood-borer-control",
  },
  {
    slug: "silverfish-control", category: "pest-control", title: "Silverfish Control",
    short: "Inspection, treatment and prevention for silverfish in books, clothes and stored items.",
    intro: "Silverfish damage paper, books, clothes and cardboard in damp, dark places. We inspect, treat and advise on prevention.",
    overview: [pestOverview("silverfish")], properties: everywhere,
    image: "services/silverfish/silverfish-insect", alt: "Silverfish, a small silvery wingless insect", bookAs: "silverfish-control",
  },
];

const bookAsByCategory = {
  residential: "residential-pest-control",
  commercial: "commercial-pest-control",
  sanitization: "sanitization",
} as const;

/** Shorthand for property-type and sanitization pages. */
function place(
  category: keyof typeof bookAsByCategory,
  slug: string, title: string, image: ImageName, alt: string,
  short: string, intro: string, overview: string, properties: string[],
): Service {
  return { slug, category, title, short, intro, overview: [overview], properties, image, alt, bookAs: bookAsByCategory[category] };
}

const residentialServices: Service[] = [
  place("residential", "houses", "Houses", "residential/house-with-garden", "Two-storey house with a lawn",
    "Pest control for independent houses and bungalows.",
    "Independent houses have kitchens, gardens, drains and storage that can each attract different pests.",
    "Tell us which pests you are seeing and which rooms or outdoor areas are affected, so the treatment can be planned around your home.",
    ["Independent houses", "Bungalows", "Row houses"]),
  place("residential", "apartments", "Apartments", "residential/apartment-building", "High-rise apartment building",
    "Pest control for flats of all layouts.",
    "In apartments, pests can move through shared ducts, pipes and walls.",
    "Share your flat layout, the affected areas and your preferred time so we can plan the visit with minimal disruption.",
    ["Flats", "Studio apartments", "Multi-bedroom apartments"]),
  place("residential", "residential-societies", "Residential Societies", "residential/society-courtyard-gardens", "Residential blocks with landscaped rooftop gardens",
    "Pest management for common areas and societies.",
    "Societies have shared spaces such as parking, gardens, garbage areas and drains that benefit from coordinated attention.",
    "Committee members and facility managers can tell us which common areas need service, along with any resident concerns.",
    ["Housing societies", "Gated communities", "Common areas and amenities"]),
];

const commercialServices: Service[] = [
  place("commercial", "restaurants-hotels", "Restaurants and Hotels", "commercial/restaurant-dining-room", "Warmly lit restaurant dining room",
    "For kitchens, dining areas, rooms and stores.",
    "Hospitality businesses need pests managed in kitchens, dining spaces, guest rooms and storage.",
    "Tell us about your kitchen, service hours and problem areas so visits can be arranged around your operations.",
    ["Restaurants", "Cafés", "Hotels", "Commercial kitchens"]),
  place("commercial", "offices", "Offices", "commercial/open-plan-office", "Open-plan office with workstations",
    "Pest control for workspaces and pantries.",
    "Pantries, server rooms, record stores and workstations all need to stay free of pests.",
    "Share your office size, working hours and affected areas so we can plan a visit that suits your team.",
    ["Corporate offices", "Co-working spaces", "Small offices"]),
  place("commercial", "hospitals-nursing-homes", "Hospitals and Nursing Homes", "commercial/hospital-corridor", "Clean hospital corridor with seating",
    "Planned pest management for healthcare premises.",
    "Healthcare premises need pest control that is carefully coordinated with patient areas and staff routines.",
    "Discuss restricted zones, timings and your internal protocols with us before any treatment is scheduled.",
    ["Hospitals", "Nursing homes", "Clinics"]),
  place("commercial", "schools-educational-institutions", "Schools and Educational Institutions", "commercial/empty-classroom", "Empty classroom with rows of desks",
    "For classrooms, canteens, labs and hostels.",
    "Campuses combine classrooms, canteens, libraries and hostels, each with its own pest concerns.",
    "Let us know your holidays and non-teaching hours so service can be arranged around students and staff.",
    ["Schools", "Colleges", "Coaching institutes", "Hostels"]),
  place("commercial", "godowns", "Godowns", "commercial/warehouse-aisle", "Warehouse aisle with tall storage racks",
    "Protecting storage areas and stock.",
    "Stored goods and packaging can attract rodents and insects in godowns and warehouses.",
    "Tell us what you store, the size of the premises and where you have noticed activity.",
    ["Godowns", "Warehouses", "Storage units"]),
  place("commercial", "food-processing-plants", "Food Processing Plants", "commercial/food-processing-hall", "Clean food-processing hall with conveyor equipment",
    "Pest management for processing environments.",
    "Food processing sites need pest management that respects hygiene practices and production schedules.",
    "Share your site requirements, audit expectations and production timings so we can discuss a suitable plan.",
    ["Processing units", "Packaging areas", "Raw material and finished goods stores"]),
];

const sanitizationServices: Service[] = [
  place("sanitization", "surface-spraying", "Surface Spraying", "sanitization/surface-spraying", "Worker in a protective suit with spraying equipment (representative image)",
    "Sanitizing spray for floors and surfaces.",
    "Surface spraying applies sanitizing solution directly to floors, walls and frequently used surfaces.",
    "Tell us the premises and surfaces to be covered so we can confirm the method and any preparation needed.",
    ["Homes", "Societies", "Offices", "Commercial premises"]),
  place("sanitization", "ulv-fogging", "ULV Fogging", "sanitization/ulv-mist-treatment", "Worker using a mist blower in a public concourse (representative image)",
    "Fine-mist fogging for indoor spaces.",
    "ULV (ultra-low volume) fogging disperses solution as a fine mist across a space.",
    "Share the size and use of the area so we can confirm whether ULV fogging is suitable and how to prepare.",
    ["Offices", "Institutions", "Commercial interiors"]),
  place("sanitization", "thermal-fogging", "Thermal Fogging", "sanitization/thermal-fogging", "Worker in protective clothing operating a fogging machine (representative image)",
    "Heat-generated fog for larger areas.",
    "Thermal fogging uses heat to produce a dense fog, typically used for open or larger areas.",
    "Tell us about the site and its surroundings. Our team will confirm suitability and the precautions to follow.",
    ["Society premises", "Open areas", "Large sites"]),
  place("sanitization", "residential-societies", "Residential Society Sanitization", "residential/society-courtyard-gardens", "Residential blocks with landscaped rooftop gardens",
    "Sanitization for society common areas.",
    "Lobbies, lifts, staircases, parking and clubhouses are used by many residents every day.",
    "Committees can share the list of common areas and preferred timings for the visit.",
    ["Housing societies", "Gated communities"]),
  place("sanitization", "restaurants-hotels", "Restaurant and Hotel Sanitization", "commercial/hotel-reception-desk", "Hotel reception desk with warm lighting",
    "Sanitization for hospitality premises.",
    "Guest-facing and back-of-house areas can be covered by a sanitization visit planned around your hours.",
    "Tell us which areas to include and when the premises are quietest.",
    ["Restaurants", "Hotels", "Banquet spaces"]),
  place("sanitization", "hospitals", "Hospital Sanitization", "commercial/hospital-corridor", "Clean hospital corridor with seating",
    "Coordinated sanitization for healthcare premises.",
    "Sanitization in healthcare settings has to fit around patient care and your own infection-control procedures.",
    "Our service does not replace your clinical disinfection protocols. Discuss areas, timings and requirements with us first.",
    ["Hospitals", "Nursing homes", "Clinics"]),
  place("sanitization", "schools-colleges", "School and College Sanitization", "commercial/empty-classroom", "Empty classroom with rows of desks",
    "Sanitization for classrooms and campuses.",
    "Classrooms, corridors, libraries and canteens can be covered during non-teaching hours.",
    "Share your academic calendar and the areas to be covered.",
    ["Schools", "Colleges", "Training institutes"]),
  place("sanitization", "corporate-offices-business-parks", "Corporate Offices and Business Parks", "commercial/office-park-building", "Glass office building beside trees",
    "Sanitization for offices and business parks.",
    "Reception areas, meeting rooms, workstations and common facilities can be included in one plan.",
    "Tell us the floor area, working hours and facility requirements.",
    ["Corporate offices", "Business parks", "Co-working spaces"]),
];

export const services: Service[] = [...pestServices, ...residentialServices, ...commercialServices, ...sanitizationServices];

/** Pest services that have a full page of their own live at /services/<slug>/; the rest keep their category path. */
const hasMainPage = (s: Service) => s.category === "pest-control" && mainServices.some((m) => m.slug === s.slug);
export const servicePath = (s: Service) => (hasMainPage(s) ? `/services/${s.slug}/` : `/services/${s.category}/${s.slug}/`);
export const categoryPath = (id: CategoryId) => `/services/${id}/`;
export const getCategory = (id: CategoryId) => categories.find((c) => c.id === id)!;
export const servicesIn = (id: CategoryId) => services.filter((s) => s.category === id);
export const getService = (category: CategoryId, slug: string) => services.find((s) => s.category === category && s.slug === slug);

export const featuredServices = [
  "cockroach-control", "bed-bug-control", "termite-control", "mosquito-control",
  "rodent-control", "ant-control", "fly-control", "spider-control",
  "lizard-control", "wood-borer-control", "silverfish-control",
].map((slug) => pestServices.find((s) => s.slug === slug)!);

export function relatedServices(service: Service, count = 3) {
  const siblings = servicesIn(service.category);
  const start = siblings.indexOf(service);
  return Array.from({ length: Math.min(count, siblings.length - 1) }, (_, i) => siblings[(start + i + 1) % siblings.length]);
}
