import { CategoryPage, categoryMetadata } from "@/components/services/CategoryPage";

export const metadata = categoryMetadata("commercial");

export default function CommercialPage() {
  return <CategoryPage id="commercial" />;
}
