import { ServiceDetail, serviceMetadata, serviceParams, type SlugProps } from "@/components/services/ServiceDetail";

export const dynamicParams = false;
export const generateStaticParams = serviceParams("sanitization");
export const generateMetadata = serviceMetadata("sanitization");

export default function SanitizationServicePage(props: SlugProps) {
  return <ServiceDetail category="sanitization" {...props} />;
}
