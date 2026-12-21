import { MainServiceDetail, mainServiceMetadata, mainServiceParams, type MainSlugProps } from "@/components/services/MainServiceDetail";

export const dynamicParams = false;
export const generateStaticParams = mainServiceParams;
export const generateMetadata = mainServiceMetadata;

export default function MainServicePage(props: MainSlugProps) {
  return <MainServiceDetail {...props} />;
}
