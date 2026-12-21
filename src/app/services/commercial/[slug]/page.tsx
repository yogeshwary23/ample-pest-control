import { ServiceDetail, serviceMetadata, serviceParams, type SlugProps } from "@/components/services/ServiceDetail";

export const dynamicParams = false;
export const generateStaticParams = serviceParams("commercial");
export const generateMetadata = serviceMetadata("commercial");

export default function CommercialServicePage(props: SlugProps) {
  return <ServiceDetail category="commercial" {...props} />;
}
