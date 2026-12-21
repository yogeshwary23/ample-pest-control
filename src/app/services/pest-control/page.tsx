import { CategoryPage, categoryMetadata } from "@/components/services/CategoryPage";

export const metadata = categoryMetadata("pest-control");

export default function PestControlPage() {
  return <CategoryPage id="pest-control" />;
}
