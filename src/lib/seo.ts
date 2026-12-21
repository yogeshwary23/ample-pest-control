import type { Metadata } from "next";
import { company } from "@/data/company";

export function pageMeta({ title, description, path }: { title: string; description: string; path: string }): Metadata {
  const fullTitle = path === "/" ? title : `${title} | ${company.name}`;
  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: path },
    openGraph: {
      title: fullTitle,
      description,
      url: path,
      siteName: company.name,
      locale: "en_IN",
      type: "website",
      images: [{ url: "/images/og-image.jpg", width: 1200, height: 630, alt: "Representative image of a technician spraying outside a home" }],
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: ["/images/og-image.jpg"] },
  };
}
