import { ServiceDetail, serviceMetadata, serviceParams, type SlugProps } from "@/components/services/ServiceDetail";

export const dynamicParams = false;
export const generateStaticParams = serviceParams("residential");
export const generateMetadata = serviceMetadata("residential");

export default function ResidentialServicePage(props: SlugProps) {
  return <ServiceDetail category="residential" {...props} />;
}
