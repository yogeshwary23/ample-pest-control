import { ServiceDetail, serviceMetadata, serviceParams, type SlugProps } from "@/components/services/ServiceDetail";

export const dynamicParams = false;
export const generateStaticParams = serviceParams("pest-control");
export const generateMetadata = serviceMetadata("pest-control");

export default function PestControlServicePage(props: SlugProps) {
  return <ServiceDetail category="pest-control" {...props} />;
}
