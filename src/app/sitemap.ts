import type { MetadataRoute } from "next";
import { company } from "@/data/company";
import { categories, categoryPath, servicePath, services } from "@/data/services";
import { mainServicePath, mainServices } from "@/data/service-pages";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [...new Set(["/", "/about/", "/services/", "/contact/", ...mainServices.map(mainServicePath), ...categories.map((c) => categoryPath(c.id)), ...services.map(servicePath), "/image-credits/"])];
  return paths.map((path) => ({ url: `${company.siteUrl}${path}` }));
}
