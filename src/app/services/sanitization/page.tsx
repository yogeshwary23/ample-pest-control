import { CategoryPage, categoryMetadata } from "@/components/services/CategoryPage";

export const metadata = categoryMetadata("sanitization");

export default function SanitizationPage() {
  return <CategoryPage id="sanitization" />;
}
