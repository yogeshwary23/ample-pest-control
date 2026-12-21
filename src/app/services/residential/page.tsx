import { CategoryPage, categoryMetadata } from "@/components/services/CategoryPage";

export const metadata = categoryMetadata("residential");

export default function ResidentialPage() {
  return <CategoryPage id="residential" />;
}
