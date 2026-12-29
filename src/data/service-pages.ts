/**
 * The eleven main service pages, written from the client's own service text.
 * Spelling, grammar and layout are tidied; the content is not shortened.
 * A line wrapped in `claim()` is a statement that needs proof (approval, recommendation, warranty,
 * guarantee, ranking, efficacy or safety claim). It stays here but is hidden until its flag in
 * `contentClaims` (company.ts) is set to true.
 */
import { contentClaims, type ClaimId } from "@/data/company";
import type { ImageName } from "@/components/ui/Photo";

export type Text = string | { text: string; claim: ClaimId; fallback?: string };
const claim = (id: ClaimId, text: string, fallback?: string): Text => ({ text, claim: id, fallback });

/** Resolve a line: plain text, or claim text only when its flag is on (else the fallback, if any). */
export function resolve(t: Text): string | null {
  if (typeof t === "string") return t;
  return contentClaims[t.claim] ? t.text : t.fallback ?? null;
}
export const visible = (items: Text[]) => items.map(resolve).filter((x): x is string => !!x);

export type Block =
  | { kind: "p"; items: Text[] }
  | { kind: "list"; heading?: string; items: Text[] }
  | { kind: "steps"; heading?: string; items: Text[] }
  | { kind: "defs"; heading?: string; items: { title: string; text: Text[]; image?: ImageName; alt?: string }[] };

/** `left` sections form the "About" card on a service page, `right` sections the treatment card beside it. */
export interface Section {
  id: string; heading: string; col: "left" | "right"; blocks: Block[];
  /** Stacked layout only. "steps": numbered process grid; "tiles": each definition as a compact tile. */
  view?: "steps" | "tiles";
  /** Stacked layout only: show this section inside the previous card, under its own sub-heading. */
  joinPrev?: boolean;
}

/** "Who we serve" card: a short line for the card, the client's full paragraph behind "Read more". */
export interface AudienceItem {
  icon: "restaurant" | "office" | "hospital" | "school" | "warehouse" | "factory";
  title: string;
  short: string;
  text: Text[];
}

/** A fully designed page for one service (its own sections), used instead of the generic cards. */
export interface RichPage {
  title: string;
  subtitle: string;
  intro: string[];
  signs: { heading: string; items: { icon: "stain" | "bite" | "bug" | "egg" | "smell" | "crack"; text: string }[] };
  process: { heading: string; steps: { title: string; text: string }[] };
  benefits: { heading: string; items: string[] };
  areas: { heading: string; items: string[] };
  precautions: { heading: string; before: { heading: string; items: string[] }; after: { heading: string; items: string[] } };
  why: { heading: string; text: string; licensed: string; items: string[] };
  locations: { heading: string; items: string[] };
  cta: { heading: string; text: string; brand: string; tagline: string; closing: string };
}

/** Anti-Termite page: its own sections (treatment types, reticulation piping system, signs, who we serve). */
export interface TermitePage {
  title: string; subtitle: string; tagline: string;
  intro: string[];
  standard: { code: string; text: string; note: string };
  types: { heading: string; items: { title: string; text: string; procedureHeading: string; procedure: string[]; benefitsHeading: string; benefits: string[] }[] };
  reticulation: { heading: string; subheading: string; tagline: string; text: string[]; whatHeading: string; whatItems: string[]; caption: string };
  signs: { heading: string; items: { icon: "tube" | "hollow" | "frame" | "paint" | "wings" | "activity"; text: string }[]; note: string };
  residential: { heading: string; lead: string; items: string[] };
  commercial: { heading: string; lead: string; items: string[] };
  benefits: { heading: string; items: string[] };
  why: { heading: string; text: string; licensed: string; items: string[] };
  locations: { heading: string; lead: string; items: string[] };
  cta: { heading: string; text: string[]; book: string; whatsapp: string; brand: string; tagline: string; values: string };
}

export interface MainService {
  slug: string;
  title: string;
  /** Card text and page subtitle. */
  short: string;
  /** Meta description. */
  description: string;
  image: ImageName;
  alt: string;
  bookAs: string;
  sections: Section[];
  /** When present the page uses a single-column layout with a "Who we serve" card grid. */
  /** Single-column layout: every section is its own full-width card, one under the other. */
  /** A tiny ambient animation for this page only (see CockroachCrawler). */
  ambient?: "cockroach" | "bedbug" | "mosquito" | "ant" | "fly" | "rodent" | "termite" | "spider" | "lizard" | "woodborer" | "silverfish";
  stacked?: boolean;
  /** A bespoke page layout (see RichServiceDetail); the sections below are then only a fallback. */
  rich?: RichPage;
  /** The Anti-Termite page layout (see TermiteServiceDetail). */
  termite?: TermitePage;
  /** Page title (before the site name) and keywords, when they differ from the defaults. */
  metaTitle?: string;
  keywords?: string[];
  /** Name-only cards linking to the matching service page (the client text gives no per-pest description). */
  pests?: { heading: string; items: { icon: "bug" | "bed" | "worm" | "rat" | "web"; title: string; href: string }[] };
  audience?: { heading: string; items: AudienceItem[] };
}

export const sanitizationCoverage = [
  "Residential Society",
  "Restaurants and Hotels",
  "Hospitals",
  "Schools and Colleges",
  "Corporate Offices and Business Parks",
];

/** The client wrote one paragraph for "Godowns and Food Processing Plants"; both cards show it. */
const godownText: Text[] = [
  "Pests can damage products, services and your brand name. Pest management provides several benefits. People often have no idea how to deal with unwanted pests. Ample Pest Control Services provides several services with benefits and a quick response.",
  claim("guarantee", "Immediate results are guaranteed."),
];

export const mainServices: MainService[] = [
  {
    slug: "cockroach-control",
    title: "Cockroach Control",
    short: "Gel and spray treatment for homes and businesses, with AMC options.",
    description: "Gel and spray cockroach control for homes, offices, hotels, hospitals, schools, colleges and theatres in Pune, with AMC options.",
    image: "services/cockroach/cockroach-close-up",
    alt: "Close-up of a cockroach on a textured surface",
    bookAs: "cockroach-control",
    ambient: "cockroach",
    sections: [
      {
        id: "about-cockroaches", col: "left", heading: "About cockroaches",
        blocks: [{ kind: "p", items: [
          "Cockroaches live in a wide range of environments around the world. Pest species of cockroaches adapt readily to a variety of environments, but prefer the warm conditions found within buildings. Many tropical species prefer even warmer environments and do not fare well in the average household.",
          "The spines on the legs were earlier considered to be sensory, but observations of their locomotion on sand and wire meshes have shown that they help in moving over difficult terrain. Cockroaches leave chemical trails in their faeces and also emit airborne pheromones for swarming and mating. Cockroaches are mainly nocturnal and will run away when exposed to light.",
          "Cockroaches are one of the most commonly noted household pest insects. They feed on human and pet food and can leave an offensive odour. They can also passively transport microbes on their body surfaces, including some that are potentially dangerous to humans, particularly in hygiene-sensitive environments. Cockroaches have been shown to be linked with allergic reactions in humans.",
        ] }],
      },
      {
        id: "our-treatment", col: "right", heading: "Our cockroach treatment",
        blocks: [
          { kind: "p", items: [
            "Gel treatment is a better method of controlling cockroaches, and it has revolutionised pest control. It is a non-smelly, non-messy way of controlling cockroaches. There is no need to remove anything from the kitchen.",
            "Being a pest control company in Pune, we have the skill set and knowledge base for pest control services. We offer effective and systematic pest control service across Pune. We offer cockroach control for homes, offices, hotels, hospitals, schools, colleges and theatres.",
          ] },
          { kind: "list", heading: "What the service includes", items: [
            "Special advanced gel and spray treatment to control cockroaches, which have become a common sight.",
            "The gel is applied beneath slabs and in cracks and splits where cockroaches hide. The gel attracts them to feed on it and die.",
            "Annual Maintenance Contract (AMC) for cockroach treatment, for both residential and commercial properties.",
            claim("reentry", "No need to vacate the premises during and after the treatment."),
            "Methods such as sprays and mists, and gel applications, are available to suit any requirement.",
          ] },
        ],
      },
    ],
  },
  {
    slug: "bed-bug-control",
    title: "Bed Bugs Control",
    short: "Inspection, spray treatment and a second service fifteen days later.",
    description: "Professional bed bug treatment in Pune, Pimpri-Chinchwad (PCMC) and Pune District for homes, hotels, hostels and offices: inspection, targeted crack and crevice treatment and follow-up.",
    image: "services/bed-bug/bed-bug-on-fibres",
    alt: "Magnified bed bug resting on fibres",
    bookAs: "bed-bug-control",
    ambient: "bedbug",
    rich: {
      title: "Bed Bug Treatment Services",
      subtitle: "Professional & Effective Bed Bug Control Solutions",
      intro: [
        "Bed bugs are small, blood-feeding insects that commonly hide in mattresses, beds, furniture, sofas, cracks, crevices, and other hidden areas. They usually become active at night and feed on human blood, causing itching, skin irritation, discomfort, and disturbed sleep.",
        "Ample Pest Control Services provides professional and effective Bed Bug Treatment Solutions for residential and commercial properties. Our treatment approach focuses on identifying bed bug hiding places, reducing infestation levels, and controlling bed bugs at different stages of their life cycle.",
      ],
      signs: {
        heading: "Common Signs of Bed Bug Infestation",
        items: [
          { icon: "stain", text: "Small reddish or brown stains on mattresses and bedsheets." },
          { icon: "bite", text: "Itchy red bite marks on exposed skin." },
          { icon: "bug", text: "Live bed bugs around mattress seams and bed frames." },
          { icon: "egg", text: "Tiny eggs, eggshells, or shed insect skins." },
          { icon: "smell", text: "Musty or unpleasant smell in heavily infested areas." },
          { icon: "crack", text: "Bed bugs hiding in furniture joints, cracks, and crevices." },
        ],
      },
      process: {
        heading: "Our Professional Bed Bug Treatment Process",
        steps: [
          { title: "Inspection & Identification", text: "Our trained pest control professionals inspect mattresses, bed frames, furniture, sofas, headboards, and other suspected hiding areas to identify the extent of infestation." },
          { title: "Treatment Planning", text: "Based on the inspection, we select a suitable treatment method and formulate a customized pest management plan." },
          { title: "Professional Treatment Application", text: "We apply approved pest control products using appropriate equipment and application techniques, focusing on identified bed bug hiding places and infested areas." },
          { title: "Targeted Crack & Crevice Treatment", text: "Special attention is given to bed joints, furniture gaps, wall cracks, skirting areas, and other potential hiding spots." },
          { title: "Follow-Up Inspection", text: "Where required, follow-up inspection and additional treatment are recommended to improve control and address newly emerged bed bugs." },
        ],
      },
      benefits: {
        heading: "Benefits of Our Bed Bug Treatment",
        items: [
          "Professional inspection and treatment.",
          "Targeted application for infested areas.",
          "Suitable solutions for residential and commercial properties.",
          "Trained and experienced pest control technicians.",
          "Environment-conscious treatment practices.",
          "Customized pest management solutions.",
          "Guidance on post-treatment precautions.",
        ],
      },
      areas: {
        heading: "Areas Covered Under Bed Bug Treatment",
        items: [
          "Bedrooms and sleeping areas.",
          "Mattresses and bed frames.",
          "Sofas and upholstered furniture.",
          "Headboards and wardrobes.",
          "Furniture joints and cracks.",
          "Hotels, hostels, and guest houses.",
          "Offices and commercial premises.",
        ],
      },
      precautions: {
        heading: "Precautions Before & After Treatment",
        before: {
          heading: "Before Treatment",
          items: [
            "Remove unnecessary items and clutter from the affected room.",
            "Wash bed linen, pillow covers, and washable fabrics as instructed.",
            "Keep personal belongings and food items protected.",
            "Follow the instructions provided by our pest control team.",
          ],
        },
        after: {
          heading: "After Treatment",
          items: [
            "Do not enter treated areas until the specified re-entry time has passed.",
            "Follow all safety instructions provided by the technician.",
            "Wash or clean treated items only as instructed.",
            "Avoid disturbing treated cracks and crevices.",
            "Maintain cleanliness and reduce clutter.",
            "Follow the recommended inspection and follow-up schedule.",
          ],
        },
      },
      why: {
        heading: "Why Choose Ample Pest Control Services?",
        text: "Ample Pest Control Services is committed to providing reliable and professional pest management solutions. We focus on customer satisfaction, responsible treatment practices, and effective pest control services.",
        licensed: "Government Licensed Pest Control Service Provider.",
        items: [
          "Residential & Commercial Pest Control.",
          "Professional Service Approach.",
          "Trained Technical Team.",
          "Customer-Focused Solutions.",
        ],
      },
      locations: { heading: "Our Service Locations", items: ["Pune City", "Pimpri-Chinchwad (PCMC)", "Pune District"] },
      cta: {
        heading: "Book Your Bed Bug Treatment Today!",
        text: "Don't let bed bugs disturb your sleep and comfort. Contact Ample Pest Control Services for professional bed bug inspection and treatment solutions.",
        brand: "AMPLE PEST CONTROL SERVICES",
        tagline: "Your Safety, Our Priority!",
        closing: "Contact Us Today for a Professional Bed Bug Treatment Service.",
      },
    },
    sections: [
      {
        id: "overview", col: "left", heading: "Bed bug treatment",
        blocks: [{ kind: "p", items: [
          "Bed bugs are very difficult to track and remove, and so call for expertise in detection and eradication.",
          claim("ranking", "Pune's top bed bug treatment company."),
        ] }],
      },
      {
        id: "inspection-and-treatment", col: "right", heading: "Inspection and treatment",
        blocks: [
          { kind: "list", items: [
            "We spray insecticides on all furniture, especially beds and mattresses, on cracks and crevices where bed bugs may hide, and throughout the room, using special pressure pumps to reach deep.",
            "An expert technician carries out a thorough inspection of the hiding spots of bed bugs and all affected areas. These are then sprayed with advanced bed bug treatment.",
            "The initial application and extermination is followed up by another maintenance service about a fortnight later.",
            "A second round of bed bug treatment is done after fifteen days to kill newly hatched bed bugs, as their eggs cannot be destroyed.",
            "In total, two services are carried out with a gap of fifteen days.",
            claim("cibApproval", "We use chemicals approved by the Central Insecticide Board for best results and safety."),
          ] },
        ],
      },
    ],
  },
  {
    slug: "mosquito-control",
    title: "Mosquito Control",
    short: "Spraying, fogging and breeding-source control.",
    description: "Mosquito control in Pune: indoor and outdoor spraying, fogging for public places and colonies, and treatment of breeding places.",
    image: "services/mosquito/mosquito-close-up",
    alt: "Close-up of a mosquito resting on a leaf edge",
    bookAs: "mosquito-control",
    ambient: "mosquito",
    sections: [
      {
        id: "about-mosquitoes", col: "left", heading: "About mosquitoes",
        blocks: [{ kind: "p", items: [
          "The mosquito is one of the most dangerous insects that humans encounter every day. Mosquitoes suck human blood for food and are well-known vectors that spread dangerous diseases. We aim to provide effective measures to control them, and we offer many ways of keeping them under control.",
        ] }],
      },
      {
        id: "our-methodology", col: "right", heading: "Our methodology",
        blocks: [
          { kind: "list", items: [
            "Spraying the outer and inner walls and surfaces of the house and surrounding areas with insecticides.",
            "Fogging techniques: used in public places and in colonies.",
            "Neutralising the breeding places.",
          ] },
          { kind: "p", items: [
            "Ample Pest Control Services offers mosquito pest control in Pune. Our mosquito treatment offers a quick-relief approach to mosquitoes.",
            claim("warranty", "Our mosquito pest control comes with a warranty."),
            "Mosquito treatment takes time, depending on the severity of the infestation.",
            "Book professional mosquito treatment in Pune by trained professionals. We are your pest management professional, taking every precaution to keep your home and business free of pests.",
          ] },
          { kind: "list", heading: "Performance points", items: [
            claim("efficacy", "Highly effective against malaria and dengue mosquitoes and other public-health pests."),
            claim("efficacy", "Long-lasting residual control for at least two months on many surfaces."),
            claim("efficacy", "Proven performance in IRS (Indoor Residual Spraying) programmes."),
            claim("whoRecommendation", "Recommended by the World Health Organization."),
          ] },
        ],
      },
      {
        id: "hassle-free-control", col: "right", heading: "Mosquito control services in Pune: hassle free",
        blocks: [
          { kind: "p", items: [
            claim("ranking", "We aim to be the best company in town offering mosquito services, and we are rated as the best company in the market for mosquito control measures that are effective and efficient."),
            "We use the latest technology to carry out pest-control measures in many cities.",
          ] },
          { kind: "list", items: [
            "The Musca domestica and Musca nebulo are among the most common house flies/mosquitoes, living as guests in our houses and shelters.",
            "House flies, like mosquitoes, are well-known pests and among the most dangerous vectors, spreading many contagious diseases.",
            "Mosquitoes can be effectively controlled by using integrated pest management services on a regular basis.",
            "Integrated pest management consists of disinfestation treatments, which are sprayed and used in fogging systems, and treatment of breeding stations, to give the best results.",
            "The treatment is applied to all the areas in a room where mosquitoes are breeding. Breeding sources can be a drainage opening, stagnant water, channels and other water sources near the area.",
          ] },
        ],
      },
    ],
  },
  {
    slug: "ant-control",
    title: "Ants Control",
    short: "Professional ant control for homes and businesses.",
    description: "Ant control in Pune from Ample Pest Control Services. Learn how ant colonies work and why some ants need prompt attention.",
    image: "services/ant/ants-on-stone-surface",
    alt: "Two ants walking across a stone surface",
    bookAs: "ant-control",
    ambient: "ant",
    sections: [
      {
        id: "about-ants", col: "left", heading: "About ants",
        blocks: [{ kind: "p", items: [
          "Ants are the most common nuisance pest. They come in huge numbers, can get in through the smallest spaces, and are sometimes hard to get rid of.",
          "Ants are social insects, which means they typically live in large groups or colonies. Depending on the species, ant colonies can consist of millions of ants. Their structured nest communities may be located underground, in ground-level mounds, or in trees. There are three kinds of ants in a colony: the queen (or queens), the female workers, and the males. Ant communities are headed by a queen whose function in life is to lay thousands of eggs that will ensure the survival of the colony.",
          "Depending on the species, a colony may have one queen or many queens. Workers are wingless females that never reproduce, but instead forage for food, care for the queen's offspring, work on the nest, protect the community, and perform many other duties. Male ants often have only one role: mating with the queen soon after which they may die.",
          "It can be challenging to identify which type of ant you are seeing in or around your home. Most small ants are simply a nuisance and not capable of harming us or causing damage, but there are some species, such as the carpenter ant, that can lead to extensive structural damage.",
        ] }],
      },
    ],
  },
  {
    slug: "fly-control",
    title: "Fly Control",
    short: "Integrated fly control by spray and baiting treatments.",
    description: "Fly control in Pune: integrated pest control for houseflies using spray and baiting treatments.",
    image: "services/fly/housefly-close-up",
    alt: "Close-up of a fly on a rough surface",
    bookAs: "fly-control",
    ambient: "fly",
    sections: [
      {
        id: "about-flies", col: "left", heading: "About house flies",
        blocks: [{ kind: "p", items: [
          "House flies can be a real nuisance when they are flying around, and they can also transmit diseases, so it is essential to get rid of them. Housefly control is not always as easy as it sounds.",
          "Flies prefer corners, edges or thin objects to rest on. Indoors, they rest on floors, walls and ceilings during the day. Outdoors, they rest on plants, the ground, fence wires, garbage cans and similar places. Night resting places are usually near sources of food and 5 to 15 feet off the ground.",
          "Ample Pest Control Services provides an integrated pest control service for flies by spray and baiting treatments.",
        ] }],
      },
    ],
  },
  {
    slug: "rodent-control",
    title: "Rodent Control Management",
    short: "Proofing, trapping, baiting and bait stations for rats and mice.",
    description: "Rodent control in Pune: proofing, snap and glue traps, baiting, bait stations and follow-up checks for roof rats, Norway rats, house mice and bandicoot rats.",
    image: "services/rodent/rat-at-entry-gap",
    alt: "Rat looking out from a gap beneath timber",
    bookAs: "rodent-control",
    ambient: "rodent",
    sections: [
      {
        id: "about-rodents", col: "left", heading: "About rats and mice",
        blocks: [{ kind: "p", items: [
          "Rats and mice are not just a nuisance; they also transmit diseases and cause property damage. They are among the most challenging enemies of humans in the animal kingdom. To get rid of them, we adopt measures such as pest control for rats to prevent infestation and the spread of disease.",
          "You will know about a rodent infestation when you see droppings near a food source, or shredded paper and fabric lying around your house or office. To stop them from destroying your valuable property and documents, you should get a rodent control treatment to get rid of them for a longer period of time.",
        ] }],
      },
      {
        id: "species", col: "left", heading: "Common rodent species",
        blocks: [{ kind: "defs", heading: "The most widely seen species of rodents", items: [
          { title: "Roof rats", text: ["You will usually see these rats on the roofs of structures, and they are good at climbing. They prefer to live in areas of the house such as ceilings and attics. You will also notice the nests of these rodents in dense vegetation, piles of debris and wood, and over trees. The nests are usually found in citrus and avocado trees. Their favourite foods are cat and dog kibble and snails."] },
          { title: "Norway rat pest control", text: ["These rats are not climbers and prefer to stay at the lower levels of structures. You will see them in crawl spaces, in wall voids, in storage rooms, or in any messy area that is not used. Outdoors, they make their nests in storm drains, sewers and burrows in the ground. Norway rats like protein- and carbohydrate-rich food, but they even eat items like soap."] },
          { title: "House mouse control services", text: ["These are the smallest of the rodent species and they are good at climbing. They are similar to Norway rats in their nesting patterns, and they usually stay close to the ground when making nests."] },
          { title: "Bandicoot rat control", text: ["Bandicoots are the most aggressive of the rat species and also the biggest in size. They are great at burrowing and can cause structural damage to buildings through their burrowing. They are known to burrow in floors and ground, and also spoil stored goods."] },
        ] }],
      },
      {
        id: "techniques", col: "right", heading: "Techniques and methods for rodent control",
        blocks: [{ kind: "defs", items: [
          { title: "Rodent proofing", text: ["Proofing means blocking the ways for rodents to enter, for example by putting guards on drainpipes. Access for rodents to the area is restricted through this rodent control technique."] },
          { title: "Rodent trapping", text: ["Snap traps or sticky boards are placed on the runways to catch rodents. This is a useful pest control method for rats when there is a small number of rats in the building. It is generally done indoors, but can also be carried out in sensitive outdoor areas."] },
          // The client's text for "Rodent Baiting Services" repeats the proofing paragraph word for word.
          // No separate baiting description has been supplied yet, so none is published. Add it here when received.
          { title: "Pest control check-up and inspection", text: ["The team from the company will check up the next day to assess the results of the rodent control service. They will dispose of the dead rats at the dumping grounds or bury them safely."] },
          { title: "Placement of rodent bait stations", text: ["This is a crucial aspect of the mechanical and chemical pest control for rats. A bait station is a rectangular metal box in which the sticky board or the bait for the rats is kept safely."] },
          { title: "Rat glue trap", text: ["A red glue trap is set in the rodent's path, in the direction of travel, to catch the rodents.", claim("guarantee", "Our rodent control treatment can quickly and effectively eliminate these pests from your space in no time.")] },
        ] }],
      },
    ],
  },
  {
    slug: "termite-control",
    title: "Termites Control",
    short: "Pre- and post-construction treatment, including drill-fill-seal.",
    description: "Looking for professional Anti-Termite Treatment in Pune? Ample Pest Control Services offers pre-construction, post-construction and reticulation piping system solutions for residential and commercial properties.",
    image: "services/termite/termite-workers",
    alt: "Termite workers and soldiers on their nest material",
    bookAs: "termite-control",
    ambient: "termite",
    metaTitle: "Anti-Termite Treatment in Pune",
    keywords: [
      "Anti Termite Treatment in Pune", "Termite Control Services Pune", "Pre Construction Anti Termite Treatment", "Post Construction Anti Termite Treatment",
      "Termite Treatment Company Pune", "Termite Control Near Me", "Residential Termite Treatment", "Commercial Termite Treatment", "Termite Inspection Pune",
      "Professional Pest Control Pune", "Anti-Termite Reticulation System Pune", "Termite Reticulation Piping System", "Underfloor Termite Treatment",
    ],
    termite: {
      title: "Anti-Termite Treatment Services",
      subtitle: "Effective & Reliable Termite Control Solutions",
      tagline: "Protect Your Property. Prevent Termite Damage. Ensure Long-Term Safety.",
      intro: [
        "At Ample Pest Control Services, we provide professional Anti-Termite Treatment solutions to protect residential, commercial and industrial properties from destructive termite infestations.",
        "Termites, commonly known as white ants, can cause serious damage to wooden furniture, doors, windows, flooring, documents and other structural components. Our scientifically planned termite management solutions help prevent termite entry, control existing infestations and protect your valuable property.",
        "We use approved, suitable termiticides and professional application methods, following applicable safety guidelines and recommended treatment procedures.",
      ],
      standard: {
        code: "IS 6313",
        text: "Code of Practice for Anti-Termite Measures in Buildings, published by the Bureau of Indian Standards (BIS).",
        note: "Mentioned for reference only; it is not a claim of certification.",
      },
      types: {
        heading: "Types of Anti-Termite Treatment",
        items: [
          {
            title: "Pre-Construction Anti-Termite Treatment",
            text: "Pre-Construction Anti-Termite Treatment is carried out during the building construction stage to create a protective chemical barrier in the soil and at designated foundation areas. This treatment helps prevent termites from entering the building through the soil and foundation.",
            procedureHeading: "Treatment Procedure",
            procedure: [
              "Treatment of bottom and sides of foundation trenches.",
              "Treatment of backfilled soil along foundation walls.",
              "Treatment of the plinth filling area.",
              "Treatment below the floor and at relevant construction joints.",
              "Treatment around service pipe entries and other vulnerable points.",
            ],
            benefitsHeading: "Benefits",
            benefits: [
              "Helps prevent termite entry from the ground.",
              "Protects the building foundation.",
              "Reduces the risk of future termite infestation.",
              "Provides long-term protection when properly applied and maintained.",
            ],
          },
          {
            title: "Post-Construction Anti-Termite Treatment",
            text: "Post-Construction Anti-Termite Treatment is designed for existing buildings where termite infestation is already present or preventive protection is required. Our trained technicians inspect affected areas and apply suitable treatment methods to control termite activity and establish a protective chemical barrier.",
            procedureHeading: "Treatment Procedure",
            procedure: [
              "Inspection and identification of termite-affected areas.",
              "Drilling of small holes at suitable locations, where required.",
              "Chemical injection into the soil beneath floors and along wall-floor junctions.",
              "Treatment of cracks, crevices and structural joints.",
              "Application around door frames, window frames and other vulnerable wooden structures, where appropriate.",
              "Sealing of drilled holes after treatment, where applicable.",
            ],
            benefitsHeading: "Benefits",
            benefits: [
              "Helps control existing termite infestation.",
              "Protects wooden structures and furniture.",
              "Helps prevent further termite activity.",
              "Suitable for residential and commercial properties.",
            ],
          },
        ],
      },
      reticulation: {
        heading: "Anti-Termite Reticulation Piping System",
        subheading: "Advanced Termite Protection for Buildings",
        tagline: "Smart Protection. Easy Maintenance. Long-Term Termite Management.",
        text: [
          "At Ample Pest Control Services, we provide professional Anti-Termite Reticulation Piping System installation and treatment solutions for residential, commercial and industrial buildings.",
          "An Anti-Termite Reticulation Piping System is an advanced termite management solution designed to distribute termiticide beneath floors and around selected building foundations through a specially designed network of perforated pipes and distribution points.",
          "This system allows suitable termite-control chemicals to be introduced into the installed piping network without repeatedly drilling floors or disturbing the finished flooring during subsequent treatment applications, subject to system design and accessibility.",
          "It is an ideal solution for new construction projects, residential buildings, commercial complexes, hotels, offices and other structures where convenient future termite treatment is desired.",
        ],
        whatHeading: "What is an Anti-Termite Reticulation System?",
        whatItems: [
          "The Anti-Termite Reticulation System is a concealed piping network installed during the construction stage, generally beneath the floor slab or in designated soil-treatment zones.",
          "The network consists of specially designed perforated pipes, connectors, distribution manifolds and accessible injection points.",
          "Termiticide is introduced through designated service points and distributed through the piping network to the intended treatment areas.",
          "The system helps create or replenish a chemical treatment zone in accordance with the approved product label and system design.",
        ],
        caption: "Simplified illustration, not to scale. The actual layout depends on the building and the system design.",
      },
      signs: {
        heading: "Common Signs of Termite Infestation",
        items: [
          { icon: "tube", text: "Mud tubes on walls and foundations." },
          { icon: "hollow", text: "Hollow-sounding wooden furniture." },
          { icon: "frame", text: "Damaged doors, windows and wooden frames." },
          { icon: "paint", text: "Peeling paint or damaged wooden surfaces." },
          { icon: "wings", text: "Discarded termite wings near windows and doors." },
          { icon: "activity", text: "Visible termite activity in wooden structures." },
        ],
        note: "Watch out for these common warning signs. Early identification and professional treatment can help reduce costly property damage.",
      },
      residential: {
        heading: "Termite Control for Residential Properties",
        lead: "We provide termite inspection and treatment for:",
        items: [
          "Residential apartments and flats.",
          "Independent houses and bungalows.",
          "Villas and row houses.",
          "Wooden doors and window frames.",
          "Kitchen cabinets and wardrobes.",
          "Wooden flooring and furniture.",
        ],
      },
      commercial: {
        heading: "Commercial & Industrial Termite Control",
        lead: "We offer professional termite management solutions for:",
        items: [
          "Factories and industrial sheds.",
          "Offices and commercial buildings.",
          "Hotels and restaurants.",
          "Warehouses and godowns.",
          "Factories and industrial premises.",
          "Shops and showrooms.",
          "Educational institutions and other commercial establishments.",
        ],
      },
      benefits: {
        heading: "Common Service Benefits",
        items: [
          "Professional termite inspection.",
          "Government-licensed pest control service provider.",
          "Professional and trained technicians.",
          "Residential and commercial pest control solutions.",
          "Scientifically recommended treatment procedures.",
          "Quality and approved pest-control products.",
          "Customized treatment plans.",
          "Customer-focused service approach.",
          "Service documentation and guidance.",
        ],
      },
      why: {
        heading: "Why Choose Ample Pest Control Services?",
        text: "A professional approach to termite management, from a government-licensed pest control service provider.",
        licensed: "Government-Licensed Pest Control Service Provider.",
        items: [
          "Professional and trained technicians.",
          "Residential and commercial pest control solutions.",
          "Scientifically recommended treatment procedures.",
          "Quality and approved pest-control products.",
          "Customized treatment plans.",
          "Customer-focused service approach.",
          "Service documentation and guidance.",
        ],
      },
      locations: { heading: "Our Service Locations", lead: "We provide professional Anti-Termite Treatment services across:", items: ["Pune City", "Pimpri-Chinchwad (PCMC)", "Pune District"] },
      cta: {
        heading: "Protect Your Property from Termites!",
        text: [
          "Don't wait until termites cause serious damage to your property. Choose professional termite inspection and treatment from Ample Pest Control Services.",
          "Contact us today to schedule an inspection and get a customized Anti-Termite Treatment solution for your property.",
        ],
        book: "Book Your Termite Inspection Today",
        whatsapp: "WhatsApp Us",
        brand: "AMPLE PEST CONTROL SERVICES",
        tagline: "Your Safety, Our Priority!",
        values: "Professional | Reliable | Customer-Focused",
      },
    },
    sections: [
      {
        id: "about-termites", col: "left", heading: "About termites",
        blocks: [
          { kind: "p", items: [
            "Termites cause damage to all kinds of woodwork, furniture, furnishings, clothing, stationery, rubber, plastic and even the lead coating of underground cables. Termites are medium-sized, soft-bodied social insects living in large colonies. They travel through a network of galleries made of mud to avoid light.",
            "Termites damage valuable human belongings such as wood, building material, stored grain, transmission poles, trees, paper and books, railway sleepers, ships and more.",
            "The movement of termites shows a particular pattern: termites do not reside in the building or wooden structure. After procuring food, they return to their nest in the ground. The principle of termite control is therefore based on placing a chemical barrier between the food and the nest.",
            "Subterranean termites are the most destructive and frequently encountered kind of termite found throughout India. Although they nest in soil, subterranean termites can attack structures by building tubes that connect their nest to wood in the structure. Termite food consists of cellulose obtained from wood.",
          ] },
          { kind: "list", heading: "There are two types of termite treatment", items: ["Pre-construction", "Post-construction"] },
        ],
      },
      {
        id: "pre-construction", col: "right", heading: "Pre-construction anti-termite treatment",
        blocks: [{ kind: "list", items: [
          "The first step in pre-construction termite treatment is to treat the slab with a termiticide barrier.",
          "The sides and bottom surface of the foundation trenches or column pits are treated with chemical emulsion. The plinth area is treated. Small holes are made at regular intervals in each wall, filled with chemical emulsion and finally closed.",
          "The earth around the external perimeter of the building is treated so as to prevent re-infestation by termites from outside.",
        ] }],
      },
      {
        id: "post-construction", col: "right", heading: "Post-construction anti-termite treatment",
        blocks: [
          { kind: "p", items: [claim("warranty", "Drill-fill-seal anti-termite treatment with warranty."), "A drill-fill-seal anti-termite treatment is carried out as follows."] },
          { kind: "defs", items: [
            { title: "Wall and floor treatment", text: ["Holes of 12 mm diameter, 24 to 30 inches apart, are drilled along the inner junction at a depth of 12 inches on the ground floor and 4 inches on the upper floors. Termiticide is injected under pressure to create a barrier against termites."] },
            { title: "Wooden fixtures treatment", text: ["Holes of 6 mm diameter are drilled at the base of wooden fixtures such as window frames and door frames, and termiticide is injected. This treatment is done on all floors. An oil-based termiticide is sprayed on all the electrical points infested by termites."] },
            { title: "Termite tubes treatment", text: ["Visible shelter mud tubes are first sprayed, to control the termites."] },
            { title: "External perimeter treatment", text: ["Trenching, or drilling holes of 12 mm diameter along the external walls of the building at a depth of 1 foot, is carried out to create a chemical barrier or killing field around the building."] },
          ] },
          { kind: "p", items: ["All the drilled holes are sealed. If the building is surrounded by a garden, the treatment is also carried out in the soil."] },
        ],
      },
    ],
  },
  {
    slug: "spider-control",
    title: "Spider Control",
    short: "Professional spider control, with background on how spiders live.",
    description: "Spider control in Pune from Ample Pest Control Services, with background on spider biology, eggs, growth and bites.",
    image: "services/spider/spider-on-web",
    alt: "Spider sitting at the centre of its web",
    bookAs: "spider-control",
    ambient: "spider",
    sections: [
      {
        id: "about-spiders", col: "left", heading: "About spiders",
        blocks: [{ kind: "p", items: [
          "Spiders are a group of arachnids. They use silk, which they spin, to fly or to catch insects. Most spiders are terrestrial, but some have adapted to fresh water by trapping air bubbles and carrying these bubbles with them. Spiders occur worldwide, and about 34,000 species have been identified. Most spiders have eight simple eyes located on the front of the cephalothorax, but some spiders have fewer eyes. The arrangement of these eyes is often used to distinguish between various species of spiders. Some spiders can only see the difference between light and shadow. Their eyes are considered \"simple\" as they do not have compound lenses as some insects do.",
          "Spiders have eight legs, anterior appendages bearing fangs and poison glands, and specialised reproductive organs on the second appendages of the male. Spiders lay eggs within a silken egg sac that is often ball-shaped and either hidden in a web, affixed to a surface, or carried by the female. Spiders may produce several egg sacs, each containing up to several hundred eggs. A spider grows by shedding its skin (moulting), usually four to twelve times before maturity. In many species, the mature male often wanders about in search of a mate. Some species of spiders may live for years, but most spiders only survive for one season.",
          "Most spiders have a body length of less than 1 cm, but the largest spider has a body length of about 9 cm. Spider leg length, however, can be much greater than that. Spiders are carnivorous and feed on living prey. The bite of a spider can be painful, but most are too small to break the human skin. Even fewer spiders are dangerous to humans.",
        ] }],
      },
    ],
  },
  {
    slug: "lizard-control",
    title: "Lizard Control",
    short: "Professional lizard control in Pune, with humane handling wherever possible.",
    description: "Lizard control in Pune from Ample Pest Control Services: inspection, humane capture and relocation where possible, and advice to keep lizards out of homes and offices.",
    image: "services/lizard/house-gecko-on-wall",
    alt: "House gecko climbing an interior wall",
    bookAs: "lizard-control",
    ambient: "lizard",
    sections: [
      {
        id: "lizard-control-in-pune", col: "left", heading: "Lizard control in Pune",
        blocks: [{ kind: "p", items: [
          "A lizard is a reptile that may be small in size, but it can make life in your home or office troublesome. Lizards can appear from almost anywhere and cause irritation, break your concentration and disturb your daily routine. Most of them are harmless to humans, but prevention is better than cure, and no one wants unwanted lizards inside their property.",
          "We have a professional team experienced in lizard control. We have dealt with these problems for many years and have good experience in managing lizard-related concerns.",
          "At Ample Pest Control Services, we use modern techniques to make the process faster and safer. Our approach focuses on humane handling wherever possible. Lizards found during treatment are safely captured and relocated to a suitable habitat, subject to local wildlife regulations and applicable permissions.",
        ] }],
      },
      {
        id: "our-lizard-approach", col: "right", heading: "Our approach",
        blocks: [
          { kind: "p", items: ["Every property is different, and so is every lizard species, so we do not treat all cases the same way. We first look at your space and then suggest what suits it."] },
          { kind: "steps", heading: "How we work", items: [
            "Inspection of walls, ceilings, windows, light fittings and storage areas to see where lizards enter, hide and feed.",
            "Humane capture and relocation wherever possible, within local wildlife regulations and applicable permissions.",
            "Practical advice to make the space less inviting, so that lizards are less likely to return.",
          ] },
          { kind: "list", heading: "Simple ways to discourage lizards", items: [
            "Seal gaps and cracks around windows, pipes, cables and vents.",
            "Reduce the insects that attract lizards, especially around lights.",
            "Keep food covered and kitchens and dining areas clean.",
            "Keep storage areas, behind furniture and the space around wall fittings tidy.",
          ] },
        ],
      },
    ],
  },
  {
    slug: "wood-borer-control",
    title: "Wood Borer Control",
    short: "Inspection and treatment for wood borers that damage furniture, doors and wooden structures.",
    description: "Wood borer control in Pune from Ample Pest Control Services: professional inspection, wood treatment and prevention for homes and commercial properties.",
    image: "services/wood-borer/furniture-beetle",
    alt: "Furniture beetle, a common wood borer",
    bookAs: "wood-borer-control",
    ambient: "woodborer",
    sections: [
      {
        id: "about-wood-borers", col: "left", heading: "About wood borers",
        blocks: [
          { kind: "p", items: [
            "Wood borers are beetles whose larvae, often called woodworms or grubs, tunnel through wood and feed on it. The adults lay their eggs in cracks and pores of wood, and the larvae can live and feed inside for months or even years, so the damage usually stays hidden for a long time. Several kinds of beetle are called wood borers, including furniture beetles and powderpost beetles.",
          ] },
          { kind: "list", heading: "Signs of wood borer infestation", items: [
            "Small round exit holes in wood, usually 1 to 2 mm across.",
            "Fine, flour-like wood dust, called frass, on or below the wood.",
            "Wood that sounds hollow when tapped, or that feels weak or crumbles.",
            "Fresh holes or dust appearing again after cleaning.",
            "Small beetles near windows or lights, especially in the warmer months.",
          ] },
          { kind: "list", heading: "Damage wood borers can cause", items: [
            "Furniture such as beds, tables, chairs, sofas and wardrobes.",
            "Wooden doors, door and window frames.",
            "Cupboards, shelves, panelling and wooden flooring.",
            "Beams, rafters and other wooden structures, which can be weakened over time.",
          ] },
        ],
      },
      {
        id: "wood-borer-treatment", col: "right", heading: "Inspection, treatment and prevention",
        blocks: [
          { kind: "p", items: ["Because the larvae live inside the wood, it is hard to judge an infestation by eye. A professional inspection shows whether the borers are still active and how far the damage has spread."] },
          { kind: "steps", heading: "How we work", items: [
            "Inspection: we check furniture, doors, frames, cupboards and any other wood, look for exit holes and frass, and tap the wood to find weak areas.",
            "Treatment: a suitable wood-treatment product is applied to the affected wood, by spray or by treating the holes, and nearby untreated wood is treated as well. The method depends on the type of wood and the extent of the problem.",
            "Advice: we explain which items can be saved and which may need repair or replacement, and how to protect the wood afterwards.",
          ] },
          { kind: "list", heading: "Preventive measures", items: [
            "Keep wood dry and well ventilated, and repair leaks and damp patches.",
            "Seal, polish or varnish wooden surfaces so that beetles cannot lay eggs in bare wood.",
            "Check new or second-hand furniture before bringing it indoors.",
            "Inspect wooden items regularly, especially those stored in store rooms or cupboards.",
          ] },
          { kind: "list", heading: "Residential and commercial wood borer control", items: [
            "Homes and apartments: furniture, doors, cupboards, flooring and wooden fittings.",
            "Offices, shops and showrooms with wooden furniture, panelling and partitions.",
            "Hotels, restaurants, godowns and other properties with wooden structures or stored timber.",
          ] },
        ],
      },
    ],
  },
  {
    slug: "silverfish-control",
    title: "Silverfish Control",
    short: "Inspection, treatment and prevention for silverfish that damage books, clothes and paper.",
    description: "Silverfish control in Pune from Ample Pest Control Services: professional inspection and treatment, with prevention advice for homes and offices.",
    image: "services/silverfish/silverfish-insect",
    alt: "Silverfish, a small silvery wingless insect",
    bookAs: "silverfish-control",
    ambient: "silverfish",
    sections: [
      {
        id: "about-silverfish", col: "left", heading: "About silverfish",
        blocks: [
          { kind: "p", items: [
            "Silverfish are small, wingless insects, usually about 1 cm long, with a silvery-grey, carrot-shaped body, two long antennae and three bristles at the tail. They move quickly with a wriggling, fish-like motion, which gives them their name. They prefer dark, damp, undisturbed places and are mostly active at night. They feed on starchy materials such as paper, glue, book bindings, cardboard, cotton and linen.",
          ] },
          { kind: "list", heading: "Common infestation areas", items: [
            "Bookshelves, cupboards, wardrobes and storage boxes.",
            "Bathrooms, kitchens and under sinks, where it is humid.",
            "Behind skirting boards, wallpaper and wall cracks.",
            "Store rooms, basements, attics, archives and file rooms.",
          ] },
          { kind: "list", heading: "Signs of silverfish infestation", items: [
            "Live silverfish seen at night, or when a cupboard or box is opened.",
            "Irregular holes, scrapes or thin patches on paper, book spines and wallpaper.",
            "Yellow stains and small black, pepper-like droppings.",
            "Shed, scale-like skins in storage areas.",
          ] },
          { kind: "list", heading: "Damage silverfish can cause", items: [
            "Books, documents, photographs and other paper.",
            "Clothes, especially cotton, linen, silk and starched fabrics.",
            "Cardboard boxes, wallpaper and the glue that holds them together.",
            "Other stored belongings kept in damp, undisturbed places.",
          ] },
        ],
      },
      {
        id: "silverfish-treatment", col: "right", heading: "Inspection, treatment and prevention",
        blocks: [
          { kind: "steps", heading: "How we work", items: [
            "Inspection: we check the damp, dark and undisturbed areas of your property, including storage, shelving, cracks and bathrooms, to find where silverfish hide and breed.",
            "Treatment: we treat cracks, crevices and hiding places with a suitable, targeted treatment, chosen for the area and the items stored there.",
            "Advice and follow-up: we tell you what to move or protect, and arrange a follow-up visit if one is needed.",
          ] },
          { kind: "list", heading: "Preventive measures for homes and offices", items: [
            "Reduce humidity: ventilate rooms, repair leaks and use a dehumidifier in damp areas.",
            "Store books, papers, clothes and documents in clean, dry, sealed containers.",
            "Keep stored items off the floor and away from damp walls.",
            "Declutter store rooms and clear cardboard boxes and old papers that are no longer needed.",
            "Clean shelves and cupboards regularly, and seal cracks and gaps in walls and around pipes.",
          ] },
        ],
      },
    ],
  },
  {
    slug: "residential-pest-control",
    title: "Residential Pest Control Services",
    short: "Pest control for homes, inside and out, planned around your needs.",
    description: "Residential pest control in Pune for homeowners and builders: termites, bed bugs, cockroaches, rodents, ants, lizards, spiders and mosquitoes.",
    image: "residential/house-with-garden",
    alt: "Two-storey house with a lawn",
    bookAs: "residential-pest-control",
    stacked: true,
    pests: {
      heading: "Pests we handle",
      items: [
        { icon: "worm", title: "Termites", href: "/services/termite-control/" },
        { icon: "bed", title: "Bed bugs", href: "/services/bed-bug-control/" },
        { icon: "bug", title: "Cockroaches", href: "/services/cockroach-control/" },
        { icon: "rat", title: "Rodents", href: "/services/rodent-control/" },
        { icon: "bug", title: "Ants", href: "/services/ant-control/" },
        { icon: "bug", title: "Lizards", href: "/services/lizard-control/" },
        { icon: "web", title: "Spiders", href: "/services/spider-control/" },
        { icon: "bug", title: "Mosquitoes", href: "/services/mosquito-control/" },
      ],
    },
    sections: [
      {
        id: "home-pest-control", col: "left", heading: "Home pest control treatment",
        blocks: [{ kind: "p", items: [
          "Looking for a home pest control treatment? We are here to help.",
          claim("ranking", "Ample Pest Control Services offers effective, safe and reliable home pest control solutions for homeowners and builders in India at affordable prices.", "Ample Pest Control Services offers home pest control solutions for homeowners and builders at affordable prices."),
          "We are committed to keeping you away from the hazards caused by infectious pests and to giving you a healthy and happy life. With a team of skilled exterminators, we take pride in providing swift and efficient home pest control services to safeguard your home from pest infestations. Whether it is termites, bed bugs, cockroaches, rodents, ants, lizards, spiders or mosquitoes, we help you deal with pests at your home and bring back your smile.",
        ] }],
      },
      {
        id: "protecting-your-family", col: "right", heading: "Protecting your family and home",
        blocks: [{ kind: "p", items: [
          "A home is where you live with your loved ones. It is very important to keep your family and home protected against unwanted pest problems to lead a healthy and peaceful life. At Ample we have a team in place to identify your pest problem and provide the necessary recommendations and solutions.",
          claim("ranking", "We are the most trusted home pest control service provider in the region."),
          "Pests are among the most irritating and harmful creatures, responsible for serious threats and hazards to your home, society and the environment. We understand the need of the situation. We believe in providing quality residential pest control services to help you get rid of severe pest problems in your living area and get a sense of relief and peace.",
          "Our solutions are customised to meet your individual needs and requirements. We offer residential pest control treatment throughout the inside and outside of your residence to protect you, your family and your property from unwanted damage.",
        ] }],
      },
    ],
  },
  {
    slug: "commercial-pest-control",
    title: "Commercial Pest Control Services",
    short: "Pest management for restaurants, hotels, offices, hospitals, schools, godowns and food plants.",
    description: "Commercial pest control in Pune for restaurants, hotels, offices, hospitals and nursing homes, schools, godowns and food processing plants.",
    image: "commercial/open-plan-office",
    alt: "Bright open-plan office",
    bookAs: "commercial-pest-control",
    sections: [
      {
        id: "for-all-businesses", col: "left", heading: "Pest control for all kinds of businesses",
        blocks: [{ kind: "p", items: [
          "Key benefits you get from commercial pest control services: pest control in commercial setups has several advantages over trying to deal with insects such as rodents, bugs or termites on your own. We are trained professionals who know where to treat and how to deal with termites, cockroaches and other insects.",
          "Below are a few reasons why you should opt for commercial pest control services.",
        ] }],
      },
    ],
    audience: {
      heading: "Who we serve",
      items: [
        { icon: "restaurant", title: "Restaurants & Hotels", short: "A hygienic environment keeps the food you serve safe and protects your brand's reputation.", text: [
          "A negative experience for customers during dining will directly affect your business. The presence of pests can damage your brand's reputation. Nowadays customers give more priority to neatness and health. A hygienic environment ensures that the food prepared for your customers is safe to eat. Our specialists can provide pest control for restaurants and hotels. We have the key to maintaining your reputation.",
        ] },
        { icon: "office", title: "Offices & Commercial Buildings", short: "Pests can spread diseases and damage property and equipment. Our services follow your business needs.", text: [
          "Pest infestation can interrupt your office time, and employees feel they are at risk. The reason behind the risk is that pests can spread diseases and damage property, equipment and buildings. Ample has expert pest management specialists. Our services are based on your business needs.",
        ] },
        { icon: "hospital", title: "Hospitals & Healthcare", short: "Patients, staff and visitors need a safe, hygienic space, kept as clean and sterile as possible.", text: [
          "We all know that pests cause serious health issues: they transmit pathogenic germs and spread diseases. Patients, staff and visitors need a safe and hygienic environment. Patient treatment and accommodation facilities should be as clean and sterile as possible to minimise the risk. Ample Pest Control Services has a team of pest management experts to solve pest problems quickly.",
        ] },
        { icon: "school", title: "Schools & Educational Institutions", short: "Keep students and staff safe, and protect your institution from unwanted pests.", text: [
          "Schools and educational institutions should be safe for students and staff. These surroundings have to be protected from unwanted pests. Pest infestation in a school will have a negative effect on the institution's reputation. Pest management by expert technicians will make you safer.",
        ] },
        { icon: "warehouse", title: "Godowns & Warehouses", short: "Pests can damage your products and your brand name. We offer expert management and a quick response.", text: godownText },
        { icon: "factory", title: "Food Processing Plants", short: "Protect products and your brand name, with expert pest management and a quick response.", text: godownText },
      ],
    },
  },
  {
    slug: "disinfection-sanitization",
    title: "Disinfection & Sanitization Services",
    short: "Surface spraying and ULV or thermal fogging to disinfect workplaces and shared spaces.",
    description: "Disinfection and sanitization in Pune: surface spraying and ULV or thermal fogging for societies, restaurants and hotels, hospitals, schools and colleges, and corporate offices.",
    image: "sanitization/surface-spraying",
    alt: "Worker in a protective suit with spraying equipment (representative image)",
    bookAs: "sanitization",
    stacked: true,
    sections: [
      {
        id: "why-disinfection", col: "left", heading: "Why disinfect",
        blocks: [{ kind: "p", items: [
          "Sensitive work environments like yours are continuously under threat of exposure to, and contamination by, microorganisms, more so with the current spread of various communicable diseases and conditions of crowding and atmospheric pollution. Maintaining a sterile atmosphere in the working areas has therefore become a serious problem, as a contaminated environment may prove hazardous to employees on the premises.",
          "Centrally air-conditioned working areas in particular need disinfection as early as possible, as disease-causing microorganisms can spread on a greater scale through central air-conditioning ducting.",
          claim("documents", "We are attaching a note on FAQs for corporate offices and for individuals on the current coronavirus pandemic."),
          "Chemical disinfectants and sterility play an important role in achieving a sterile atmosphere in working areas and other associated susceptible areas.",
        ] }],
      },
      {
        id: "disinfectant-treatment", col: "left", joinPrev: true, heading: "Disinfectant treatment",
        blocks: [{ kind: "p", items: [
          "Disinfectant treatment uses a highly effective chemical disinfectant that contains a high degree of anti-microbial properties.",
          claim("documents", "The MSDS (material safety data sheet) for the disinfectants to be used can be sent to you."),
          "The treatment comprises surface and air-space disinfection by surface spray and by misting or fogging through ULV or thermal fog equipment. The ULV fog or mist can reach all inaccessible places within the treated areas, so microbial contamination is treated there as well.",
        ] }],
      },
      {
        id: "steriguard-treatment", col: "right", view: "steps", heading: "Mode of Steriguard treatment",
        blocks: [{ kind: "steps", items: [
          "Aerial disinfection is carried out by ULV (Ultra Low Volume) misting of the disinfectant.",
          "Make sure that the area is thoroughly cleaned before this treatment.",
          "Close the area to be treated completely, without any exhaust vents or openings.",
          "Cover LCD panels of computer and TV monitors.",
          "The central AHU should be switched off and the air vents opened for treatment of the air-conditioning duct.",
          "All exposed surfaces, such as walls and floors, are disinfected by a spray.",
          "ULV misting or fogging of the air space is carried out as per the prescribed method, which reaches the most inaccessible places as well.",
          "Keep the treated area closed for a minimum of two to three hours.",
          "Switch on the AHU and allow the area to be reused.",
          "Continue mopping regularly with Virex solution diluted with water as a regular process.",
          "Equipment and workstations: allow for reuse after treatment.",
          "This treatment is a specialised service and is carried out by qualified technicians under the supervision of experienced managers.",
          "All staff involved in the treatment should continue using preventive masks during the treatment.",
        ] }],
      },
      {
        id: "treatment-details", col: "right", view: "tiles", heading: "Efficacy, time, residues and frequency",
        blocks: [{ kind: "defs", items: [
          { title: "Efficacy", text: ["For your satisfaction, you may record a microbial plate count before and after the treatment and assess the efficacy. Please note that the Steriguard treatment is a curative treatment and not a preventive one."] },
          { title: "Time required", text: ["The actual operation takes a time that depends on the size of the area to be treated. An area of 10,000 sq. ft. requires approximately 45 minutes."] },
          { title: "Residues", text: [claim("residueFree", "After the aeration is complete, no residues of the disinfectants used remain suspended in the treated area."), "The treatment is curative in nature and not preventive."] },
          { title: "Frequency", text: ["The treatment is recommended on a regular basis, such as fortnightly, and a suitable schedule can be made in consultation with your authorities to match working times and activities."] },
        ] }],
      },
      {
        id: "sanitization-coverage", col: "right", heading: "Sanitization services",
        blocks: [
          { kind: "p", items: ["We provide sanitization services for the following:"] },
          { kind: "list", items: sanitizationCoverage },
          { kind: "p", items: ["If you have any doubts or need clarification, please contact us. We assure you of our best service at all times."] },
        ],
      },
    ],
  },
];

export const mainServicePath = (s: { slug: string }) => `/services/${s.slug}/`;
export const getMainService = (slug: string) => mainServices.find((s) => s.slug === slug);
export const relatedMainServices = (service: MainService, count = 3) => {
  const i = mainServices.indexOf(service);
  return Array.from({ length: count }, (_, k) => mainServices[(i + k + 1) % mainServices.length]);
};
