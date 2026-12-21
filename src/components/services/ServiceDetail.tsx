import { notFound } from "next/navigation";
import { Check, Plus } from "lucide-react";
import { categoryPath, getCategory, getService, relatedServices, servicePath, servicesIn, type CategoryId } from "@/data/services";
import { company } from "@/data/company";
import { getMainService } from "@/data/service-pages";
import { pageMeta } from "@/lib/seo";
import { Photo } from "@/components/ui/Photo";
import { SectionHead } from "@/components/ui/Sections";
import { Reveal } from "@/components/animations/Reveal";
import { ServiceGrid } from "./ServiceCard";
import { ServiceHero } from "./ServiceHero";

export type SlugProps = { params: Promise<{ slug: string }> };

// Pest services with a full page are built at /services/<slug>/ instead (see MainServiceDetail).
export const serviceParams = (category: CategoryId) => () =>
  servicesIn(category).filter((s) => !(category === "pest-control" && getMainService(s.slug))).map((s) => ({ slug: s.slug }));

export const serviceMetadata = (category: CategoryId) => async ({ params }: SlugProps) => {
  const service = getService(category, (await params).slug);
  if (!service) return {};
  return pageMeta({
    title: `${service.title} in ${company.city}`,
    description: `${service.short} Book ${service.title.toLowerCase()} in ${company.city} with ${company.shortName}.`,
    path: servicePath(service),
  });
};

export async function ServiceDetail({ category, params }: SlugProps & { category: CategoryId }) {
  const service = getService(category, (await params).slug);
  if (!service) notFound();
  const cat = getCategory(category);
  const related = relatedServices(service);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    description: service.short,
    areaServed: company.city,
    provider: { "@type": "LocalBusiness", name: company.name, url: company.siteUrl },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ServiceHero title={service.title} text={service.short}
        crumbs={[{ label: "Services", href: "/services/" }, { label: cat.title, href: categoryPath(category) }, { label: service.title }]} />

      <section className="section">
        <div className="container detail detail-single">
          <div className="detail-main">
            <Reveal>
              <p className="eyebrow">Introduction</p>
              <h2>{service.title} in {company.city}</h2>
              <p className="lead">{service.intro}</p>
            </Reveal>

            <Reveal>
              <h2>Treatment overview</h2>
              {service.overview.map((p) => <p key={p}>{p}</p>)}
              <p className="note">Please ask our team about any preparation, ventilation or re-entry precautions that apply to your property.</p>
            </Reveal>

            {service.process && (
              <Reveal>
                <h2>Treatment process</h2>
                <ol className="steps">
                  {service.process.map((step) => (
                    <li key={step.title}><h3>{step.title}</h3><p>{step.text}</p></li>
                  ))}
                </ol>
              </Reveal>
            )}

            {service.extraImage && (
              <Reveal className="detail-figure">
                <Photo name={service.extraImage.image} alt={service.extraImage.alt} sizes="(max-width: 900px) 100vw, 720px" />
              </Reveal>
            )}

            {service.faqs && (
              <Reveal>
                <h2>Frequently asked questions</h2>
                <div className="faqs">
                  {service.faqs.map((f) => (
                    <details key={f.q}>
                      <summary>{f.q}<Plus aria-hidden size={18} /></summary>
                      <p>{f.a}</p>
                    </details>
                  ))}
                </div>
              </Reveal>
            )}
            <Reveal>
              <h2>Applicable property types</h2>
              <ul className="ticks">
                {service.properties.map((p) => <li key={p}><Check aria-hidden size={18} />{p}</li>)}
              </ul>
            </Reveal>
          </div>

        </div>
      </section>

      <section className="section section-sage">
        <div className="container">
          <SectionHead eyebrow="Explore more" title="Related services" />
          <ServiceGrid services={related} />
        </div>
      </section>

    </>
  );
}
