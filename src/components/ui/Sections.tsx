import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { company } from "@/data/company";
import { Reveal } from "@/components/animations/Reveal";
import { Photo, type ImageName } from "./Photo";

export function SectionHead({ eyebrow, title, text, center = false }: { eyebrow?: string; title: string; text?: string; center?: boolean }) {
  return (
    <Reveal className={`section-head${center ? " center" : ""}`}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2>{title}</h2>
      {text && <p className="lead">{text}</p>}
    </Reveal>
  );
}

export interface Crumb {
  label: string;
  href?: string;
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const trail: Crumb[] = [{ label: "Home", href: "/" }, ...items];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.label,
      ...(c.href && { item: `${company.siteUrl}${c.href}` }),
    })),
  };
  return (
    <nav aria-label="Breadcrumb" className="breadcrumbs">
      <ol>
        {trail.map((c, i) => (
          <li key={c.label}>
            {i > 0 && <ChevronRight aria-hidden size={14} />}
            {c.href ? <Link href={c.href}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
          </li>
        ))}
      </ol>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </nav>
  );
}

export function PageHero({ title, text, image, alt, crumbs, note, children }: {
  title: string; text: string; image: ImageName; alt: string; crumbs: Crumb[]; note?: string; children?: React.ReactNode;
}) {
  return (
    <section className="page-hero">
      <Photo name={image} alt={alt} priority className="page-hero-bg" />
      <div className="container page-hero-inner">
        <Breadcrumbs items={crumbs} />
        <h1>{title}</h1>
        <p className="lead">{text}</p>
        {children && <div className="btn-row">{children}</div>}
        {note && <p className="image-note">{note}</p>}
      </div>
    </section>
  );
}
