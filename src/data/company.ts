/**
 * Single source of truth for business information.
 * Edit here and every page, the footer, SEO tags and WhatsApp links update.
 */
export const company = {
  name: "Ample Pest Control Services",
  shortName: "Ample Pest Control",
  city: "Pune",
  region: "Maharashtra",
  description:
    "Pest-control and sanitization solutions for residential and commercial properties in Pune, Maharashtra.",
  vision: "To create a healthy and happy environment by controlling unwanted pests.",
  // Derived from the client's stated company focus. Ask the client to confirm the wording.
  mission:
    "To help homes and businesses in Pune control unwanted pests through trained professionals, modern methods and affordable service options, with customer satisfaction at the centre.",
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL || "https://www.example.com").replace(/\/$/, ""),
  /** The header and footer switch to this file automatically once it exists in /public. */
  logoPath: "/images/ample-logo.png",
  /** Set to e.g. "/images/about/team.webp" once the client supplies a real team photograph. */
  teamPhoto: null as string | null,
} as const;

/**
 * Website developer credit shown in the footer. Set `url` to null to show the name as plain text.
 */
export const developer = { name: "YODYNIX", url: "https://yodynix.com/" as string | null };

export const contact = {
  phones: ["9657972121", "9657952121"],
  whatsapp: "919657972121", // India country code + Phone 1 (the default for every WhatsApp link)
  /** Every WhatsApp contact; the floating button lets visitors choose between them. */
  whatsappNumbers: [
    { number: "919657972121", label: "WhatsApp 1" },
    { number: "919657952121", label: "WhatsApp 2" },
  ],
  email: "amplepestcontrolservices@gmail.com",
  addressLines: [
    "Sr.No41/2A Plot No-37,",
    "Shantinagar Soc,",
    "Choudhari Wasti,",
    "Behind Rakshak Nagar ph-2,",
    "Kharadi, Pune 411014.",
  ],
  locality: "Kharadi",
  postalCode: "411014",
} as const;

/**
 * UNVERIFIED client claims. Nothing here is shown publicly until `verified` is true.
 * Flip a flag only after the client has provided proof (licence copy, approval letter etc.).
 */
export const claims = [
  { id: "experience", verified: false, title: "20+ years of team experience", text: "Our team brings more than 20 years of experience to pest-control work." },
  { id: "approval", verified: false, title: "Government-approved", text: "A government-approved pest-control company." },
  { id: "licence", verified: false, title: "Licensed since 2000", text: "Holding a valid pest-control licence since 2000." },
];

export const verifiedClaims = claims.filter((c) => c.verified);

export const whyChooseUs = [
  { title: "Experienced Professionals", text: "Trained people who treat your property with care and attention." },
  { title: "Modern Pest-Control Methods", text: "Gel, spray, fogging, baiting and proofing methods matched to the pest." },
  { title: "Residential and Commercial Solutions", text: "Support for homes, societies, offices, kitchens, godowns and more." },
  { title: "Affordable Service Options", text: "Practical options for one-off needs, with AMC available for cockroach control." },
  { title: "Customer-Focused Approach", text: "We listen first, then recommend what suits your space and schedule." },
];

/**
 * Statements taken from the client's own service text that need proof before publication
 * (approvals, recommendations, warranties, guarantees, rankings, efficacy and safety claims).
 * The wording stays in /src/data/service-pages.ts; each line is hidden until its flag here is true.
 * Flip a flag only once the client has supplied evidence for it.
 */
export const contentClaims = {
  ranking: false, // "leading", "top", "best", "most trusted" wording
  clientPraise: false, // "appreciated by clients" wording
  cibApproval: false, // chemicals "approved by Central Insecticide Board"
  whoRecommendation: false, // "Recommended by the World Health Organization"
  efficacy: false, // "highly effective against malaria and dengue mosquitoes", residual period, IRS performance
  warranty: false, // any warranty on mosquito or termite work
  guarantee: false, // "guaranteed" or "eliminate in no time" wording
  reentry: false, // "no need to vacate premises"
  residueFree: false, // "no residues remain" wording
  documents: false, // offers of MSDS or an attached FAQ note, which do not exist yet
} as const;
export type ClaimId = keyof typeof contentClaims;
