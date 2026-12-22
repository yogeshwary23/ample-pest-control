export const bookingOptions = [
  { id: "cockroach-control", label: "Cockroach Control" },
  { id: "bed-bug-control", label: "Bed Bug Control" },
  { id: "termite-control", label: "Termite Control" },
  { id: "mosquito-control", label: "Mosquito Control" },
  { id: "rodent-control", label: "Rodent Control" },
  { id: "ant-control", label: "Ant Control" },
  { id: "fly-control", label: "Fly Control" },
  { id: "spider-control", label: "Spider Control" },
  { id: "lizard-control", label: "Lizard Control" },
  { id: "wood-borer-control", label: "Wood Borer Control" },
  { id: "silverfish-control", label: "Silverfish Control" },
  { id: "residential-pest-control", label: "Residential Pest Control" },
  { id: "commercial-pest-control", label: "Commercial Pest Control" },
  { id: "sanitization", label: "Sanitization" },
  { id: "other", label: "Other" },
] as const;

export const propertyTypes = ["Home", "Office", "Commercial", "Society"] as const;

export const serviceLabel = (id: string) => bookingOptions.find((o) => o.id === id)?.label ?? "";
/** Names of the chosen services, in the order the form lists them. */
export const serviceLabels = (ids: readonly string[]) => bookingOptions.filter((o) => ids.includes(o.id)).map((o) => o.label);

/** Service detail pages by URL slug: the name used in enquiries and the matching booking option. Kept small so client code need not load the full page content. */
export const servicePageNames: Record<string, { name: string; option: string }> = {
  "cockroach-control": { name: "Cockroach Control", option: "cockroach-control" },
  "bed-bug-control": { name: "Bed Bugs Control", option: "bed-bug-control" },
  "mosquito-control": { name: "Mosquito Control", option: "mosquito-control" },
  "ant-control": { name: "Ants Control", option: "ant-control" },
  "fly-control": { name: "Fly Control", option: "fly-control" },
  "rodent-control": { name: "Rodent Control Management", option: "rodent-control" },
  "termite-control": { name: "Termites Control", option: "termite-control" },
  "spider-control": { name: "Spider Control", option: "spider-control" },
  "lizard-control": { name: "Lizard Control", option: "lizard-control" },
  "wood-borer-control": { name: "Wood Borer Control", option: "wood-borer-control" },
  "silverfish-control": { name: "Silverfish Control", option: "silverfish-control" },
  "residential-pest-control": { name: "Residential Pest Control", option: "residential-pest-control" },
  "commercial-pest-control": { name: "Commercial Pest Control", option: "commercial-pest-control" },
  "disinfection-sanitization": { name: "Disinfection & Sanitization", option: "sanitization" },
};
