import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowUpRight, BedDouble, BookOpen, Bug, Building2, Rat, Webhook, Worm, ShieldCheck, Check, Factory, GraduationCap, ListChecks, Stethoscope, UtensilsCrossed, Warehouse, type LucideIcon } from "lucide-react";
import { getMainService, mainServicePath, mainServices, visible, resolve, type AudienceItem, type Block, type MainService, type Section } from "@/data/service-pages";
import { company } from "@/data/company";
import { pageMeta } from "@/lib/seo";
import { Photo } from "@/components/ui/Photo";
import { Reveal } from "@/components/animations/Reveal";
import { ServiceHero } from "./ServiceHero";
import { RichServiceDetail } from "./RichServiceDetail";
import { TermiteServiceDetail } from "./TermiteServiceDetail";
import { CockroachCrawler } from "./CockroachCrawler";
import { BedBugCrawler } from "./BedBugCrawler";
import { PestField } from "./PestField";

export type MainSlugProps = { params: Promise<{ slug: string }> };

export const mainServiceParams = () => mainServices.map((s) => ({ slug: s.slug }));

export const mainServiceMetadata = async ({ params }: MainSlugProps) => {
  const service = getMainService((await params).slug);
  if (!service) return {};
  const meta = pageMeta({ title: service.metaTitle ?? `${service.title} in ${company.city}`, description: service.description, path: mainServicePath(service) });
  return service.keywords ? { ...meta, keywords: service.keywords } : meta;
};

function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((b, i) => {
        if (b.kind === "p") return visible(b.items).map((t) => <p key={t}>{t}</p>);
        if (b.kind === "list") {
          const items = visible(b.items);
          return items.length ? (
            <div key={i}>
              {b.heading && <h4>{b.heading}</h4>}
              <ul className="ticks">{items.map((t) => <li key={t}><Check aria-hidden size={18} /><span>{t}</span></li>)}</ul>
            </div>
          ) : null;
        }
        if (b.kind === "steps") {
          return (
            <div key={i}>
              {b.heading && <h4>{b.heading}</h4>}
              <ol className="steps">{visible(b.items).map((t) => <li key={t}><p>{t}</p></li>)}</ol>
            </div>
          );
        }
        return (
          <div key={i} className="defs">
            {b.heading && <h4>{b.heading}</h4>}
            {b.items.map((d) => (
              <div key={d.title} className="def">
                {d.image && <Photo name={d.image} alt={d.alt ?? ""} sizes="(max-width: 900px) 100vw, 220px" className="def-img" />}
                <div>
                  <h4>{d.title}</h4>
                  {d.text.map(resolve).filter((x): x is string => !!x).map((t) => <p key={t}>{t}</p>)}
                </div>
              </div>
            ))}
          </div>
        );
      })}
    </>
  );
}

const audienceIcons: Record<AudienceItem["icon"], LucideIcon> = {
  restaurant: UtensilsCrossed, office: Building2, hospital: Stethoscope, school: GraduationCap, warehouse: Warehouse, factory: Factory,
};

const pestIcons = { bug: Bug, bed: BedDouble, worm: Worm, rat: Rat, web: Webhook };

/** Numbered process grid for a "steps" block. */
function StepsSection({ sec }: { sec: Section }) {
  const steps = sec.blocks.flatMap((b) => (b.kind === "steps" ? visible(b.items) : []));
  return (
    <section className="sd-serve" id={sec.id} aria-labelledby={`${sec.id}-h`}>
      <Reveal><h2 id={`${sec.id}-h`} className="sd-serve-h">{sec.heading}</h2></Reveal>
      <ol className="sd-flow">
        {steps.map((t, i) => (
          <li key={t}>
            <Reveal delay={(i % 3) * 70}>
              <div className="sd-flow-step"><span className="sd-num" aria-hidden="true">{i + 1}</span><p>{t}</p></div>
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Each definition (title + text) as a compact tile. */
function TilesSection({ sec }: { sec: Section }) {
  const defs = sec.blocks.flatMap((b) => (b.kind === "defs" ? b.items : []));
  return (
    <section className="sd-serve" id={sec.id} aria-labelledby={`${sec.id}-h`}>
      <Reveal><h2 id={`${sec.id}-h`} className="sd-serve-h">{sec.heading}</h2></Reveal>
      <div className="sd-tiles">
        {defs.map((d, i) => (
          <Reveal key={d.title} delay={(i % 4) * 70} className="sd-tile-wrap">
            <article className="sd-tile">
              <h3>{d.title}</h3>
              {d.text.map(resolve).filter((x): x is string => !!x).map((t) => <p key={t}>{t}</p>)}
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function PestGrid({ heading, items }: { heading: string; items: NonNullable<MainService["pests"]>["items"] }) {
  return (
    <section className="sd-serve" aria-labelledby="pests-h">
      <Reveal><h2 id="pests-h" className="sd-serve-h">{heading}</h2></Reveal>
      <ul className="sd-pest-grid">
        {items.map((p, i) => {
          const Icon = pestIcons[p.icon];
          return (
            <li key={p.title}>
              <Reveal delay={(i % 4) * 70}>
                <Link href={p.href} className="sd-pest">
                  <span className="sd-icon"><Icon aria-hidden size={22} strokeWidth={1.9} /></span>
                  <span className="sd-pest-name">{p.title}</span>
                  <ArrowUpRight aria-hidden size={16} className="sd-pest-go" />
                </Link>
              </Reveal>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Single-column layout: a compact intro card, then a "Who we serve" grid of equal cards. */
function AudienceLayout({ intro, heading, items, eyebrow }: { intro: Section; heading: string; items: AudienceItem[]; eyebrow: string }) {
  return (
    <div className="sd-stack">
      <Reveal className="sd-card sd-intro">
        <Card sections={[intro]} icon={BookOpen} eyebrow={eyebrow} />
      </Reveal>
      <section className="sd-serve" aria-labelledby="serve-h">
        <Reveal><h2 id="serve-h" className="sd-serve-h">{heading}</h2></Reveal>
        <div className="sd-serve-grid">
          {items.map((it, i) => {
            const Icon = audienceIcons[it.icon];
            const full = visible(it.text);
            return (
              <Reveal key={it.title} className="sd-serve-item" delay={(i % 3) * 80}>
                <article className="sd-serve-card">
                  <span className="sd-icon"><Icon aria-hidden size={22} strokeWidth={1.9} /></span>
                  <h3>{it.title}</h3>
                  <p>{it.short}</p>
                  {full.length > 0 && (
                    <details>
                      <summary>Read more</summary>
                      {full.map((t) => <p key={t}>{t}</p>)}
                    </details>
                  )}
                </article>
              </Reveal>
            );
          })}
        </div>
      </section>
    </div>
  );
}

/** One white card: the first section is its title, any further sections follow under sub-headings. */
function Card({ sections, icon: Icon, eyebrow }: { sections: Section[]; icon: LucideIcon; eyebrow?: string }) {
  const [first, ...rest] = sections;
  return (
    <article id={first.id} className="sd-card-inner">
      <header className="sd-card-head">
        <span className="sd-icon"><Icon aria-hidden size={22} strokeWidth={1.9} /></span>
        <div>
          {eyebrow && <p className="sd-eyebrow">{eyebrow}</p>}
          <h2>{first.heading}</h2>
        </div>
      </header>
      <div className="sd-body">
        <Blocks blocks={first.blocks} />
        {rest.map((sec) => (
          <section key={sec.id} id={sec.id} className="sd-sub">
            <h3>{sec.heading}</h3>
            <Blocks blocks={sec.blocks} />
          </section>
        ))}
      </div>
    </article>
  );
}

/** Group sections for the stacked layout: a `joinPrev` section rides inside the card before it. */
function stackedGroups(sections: Section[]) {
  const groups: { view?: Section["view"]; parts: Section[] }[] = [];
  for (const sec of sections) {
    if (sec.joinPrev && groups.length) groups[groups.length - 1].parts.push(sec);
    else groups.push({ view: sec.view, parts: [sec] });
  }
  return groups;
}

export async function MainServiceDetail({ params }: MainSlugProps) {
  const service = getMainService((await params).slug);
  if (!service) notFound();
  const at = mainServices.findIndex((x) => x.slug === service.slug);
  const nb = (i: number) => (mainServices[i] ? { title: mainServices[i].title, href: mainServicePath(mainServices[i]) } : undefined);
  const prev = nb(at - 1);
  const next = nb(at + 1);
  const left = service.sections.filter((x) => x.col === "left");
  const right = service.sections.filter((x) => x.col === "right");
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
      {service.ambient === "cockroach" && <CockroachCrawler />}
      {service.ambient === "bedbug" && <BedBugCrawler />}
      {service.ambient && service.ambient !== "cockroach" && service.ambient !== "bedbug" && <PestField key={service.ambient} species={service.ambient} />}
      <ServiceHero title={service.rich?.title ?? service.termite?.title ?? service.title} text={service.rich?.subtitle ?? service.termite?.subtitle ?? service.short} tagline={service.termite?.tagline} steps prev={prev} next={next}
        crumbs={[{ label: "Services", href: "/services/" }, { label: service.title }]} />

      {service.rich ? <RichServiceDetail service={service} page={service.rich} /> : service.termite ? <TermiteServiceDetail service={service} page={service.termite} /> : (
      <section className="sd">
        <div className="container">
          {service.audience ? (
            <AudienceLayout intro={left[0]} heading={service.audience.heading} items={service.audience.items} eyebrow={`${service.title} in ${company.city}`} />
          ) : service.stacked ? (
            <div className="sd-stack">
              {stackedGroups(service.sections).map((g, i) =>
                g.view === "steps" ? <StepsSection key={g.parts[0].id} sec={g.parts[0]} />
                : g.view === "tiles" ? <TilesSection key={g.parts[0].id} sec={g.parts[0]} />
                : (
                  <Reveal key={g.parts[0].id} className="sd-card sd-intro" delay={i * 80}>
                    <Card sections={g.parts} icon={i === 0 ? BookOpen : ShieldCheck} eyebrow={i === 0 ? `${service.title} in ${company.city}` : undefined} />
                  </Reveal>
                ))}
              {service.pests && <PestGrid heading={service.pests.heading} items={service.pests.items} />}
            </div>
          ) : (
            <div className={`sd-grid${right.length ? "" : " sd-solo"}`}>
              <Reveal className="sd-card">
                <Card sections={left} icon={BookOpen} eyebrow={`${service.title} in ${company.city}`} />
              </Reveal>
              {right.length > 0 && (
                <Reveal className="sd-card" delay={100}>
                  <Card sections={right} icon={ListChecks} />
                </Reveal>
              )}
            </div>
          )}
          <p className="note sd-note">Please ask our team about any preparation, ventilation or re-entry precautions that apply to your property.</p>
        </div>
      </section>
      )}
    </>
  );
}
