import Link from "next/link";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import { company } from "@/data/company";
import { LeafCorner } from "./LeafCorner";

type Crumb = { label: string; href?: string };
type Neighbour = { title: string; href: string };

/** Previous / next control; the end of the list shows a disabled control, never a broken link. */
function Step({ dir, target }: { dir: "prev" | "next"; target?: Neighbour }) {
  const label = dir === "prev" ? "Previous" : "Next";
  const Icon = dir === "prev" ? ChevronLeft : ChevronRight;
  const inner = dir === "prev" ? <><Icon aria-hidden size={16} />{label}</> : <>{label}<Icon aria-hidden size={16} /></>;
  if (!target) return <span className="sd-step is-off" aria-disabled="true">{inner}</span>;
  return <Link href={target.href} className="sd-step" rel={dir} aria-label={`${label} service: ${target.title}`} title={target.title}>{inner}</Link>;
}

/** Cream / light-green hero with leaf corners, shared by every service detail page. */
export function ServiceHero({ title, text, tagline, crumbs, prev, next, steps = false }: {
  title: string; text: string; tagline?: string; crumbs: Crumb[]; prev?: Neighbour; next?: Neighbour; steps?: boolean;
}) {
  // The visible breadcrumb is gone; keep the same trail as structured data for search engines.
  const trail: Crumb[] = [{ label: "Home", href: "/" }, ...crumbs];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.label, ...(c.href && { item: `${company.siteUrl}${c.href}` }) })),
  };
  return (
    <>
      {/* One sticky row, a sibling of the hero (the hero clips its leaves, which would stop it sticking). */}
      <div className="sd-bar">
        <div className="container sd-hero-nav">
          <Link href="/services/" className="sd-step sd-back"><ArrowLeft aria-hidden size={16} />All Services</Link>
          {steps && (
            <nav className="sd-steps" aria-label="Service navigation">
              <Step dir="prev" target={prev} />
              <Step dir="next" target={next} />
            </nav>
          )}
        </div>
      </div>
      <section className="sd-hero">
        <LeafCorner />
        <LeafCorner flip />
        <div className="container sd-hero-inner">
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
          <h1>{title}</h1>
          <p className="lead">{text}</p>
          {tagline && <p className="sd-tagline">{tagline}</p>}
        </div>
      </section>
    </>
  );
}
