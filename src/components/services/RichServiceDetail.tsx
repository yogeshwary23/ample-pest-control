import Link from "next/link";
import { BedDouble, Bug, Check, CircleDot, Droplets, Egg, Layers, MapPin, MessageCircle, ShieldCheck, Wind, CalendarCheck, type LucideIcon } from "lucide-react";
import type { MainService, RichPage } from "@/data/service-pages";
import { company } from "@/data/company";
import { bookingHref, serviceWhatsappHref } from "@/lib/contact";
import { Photo } from "@/components/ui/Photo";
import { Reveal } from "@/components/animations/Reveal";

const signIcons: Record<RichPage["signs"]["items"][number]["icon"], LucideIcon> = {
  stain: Droplets, bite: CircleDot, bug: Bug, egg: Egg, smell: Wind, crack: Layers,
};

const Ticks = ({ items }: { items: string[] }) => (
  <ul className="rs-ticks">{items.map((t) => <li key={t}><Check aria-hidden size={16} strokeWidth={3} /><span>{t}</span></li>)}</ul>
);

function Actions({ service, light = false }: { service: MainService; light?: boolean }) {
  return (
    <div className="rs-actions">
      <Link href={bookingHref(service.bookAs)} className={`btn ${light ? "btn-lime" : "btn-primary"}`}><CalendarCheck aria-hidden size={18} />Book a Service</Link>
      <a href={serviceWhatsappHref(service.title)} className="btn btn-whatsapp" target="_blank" rel="noopener noreferrer"><MessageCircle aria-hidden size={18} />WhatsApp Enquiry</a>
    </div>
  );
}

/** A bespoke service page: intro with photograph, signs, numbered process, benefits, precautions, why us and a closing call to action. */
export function RichServiceDetail({ service, page }: { service: MainService; page: RichPage }) {
  return (
    <div className="rs">
      <div className="container">
        <section className="rs-intro" aria-label={`About ${page.title}`}>
          <Reveal className="rs-intro-copy">
            <p className="sd-eyebrow">{service.title} in {company.city}</p>
            {page.intro.map((t) => <p key={t}>{t}</p>)}
            <Actions service={service} />
          </Reveal>
          <Reveal className="rs-intro-photo" delay={100}>
            <Photo name={service.image} alt={service.alt} sizes="(max-width: 900px) 100vw, 480px" />
            <span className="rs-photo-tag"><BedDouble aria-hidden size={16} />Bed bug close-up</span>
          </Reveal>
        </section>

        <section className="rs-block" aria-labelledby="rs-signs">
          <Reveal><h2 id="rs-signs" className="rs-h">{page.signs.heading}</h2></Reveal>
          <ul className="rs-signs">
            {page.signs.items.map((s, i) => {
              const Icon = signIcons[s.icon];
              return (
                <li key={s.text}>
                  <Reveal delay={(i % 3) * 70} className="rs-sign">
                    <span className="rs-icon"><Icon aria-hidden size={22} strokeWidth={1.9} /></span>
                    <p>{s.text}</p>
                  </Reveal>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="rs-block" aria-labelledby="rs-process">
          <Reveal><h2 id="rs-process" className="rs-h">{page.process.heading}</h2></Reveal>
          <ol className="rs-steps">
            {page.process.steps.map((s, i) => (
              <li key={s.title}>
                <Reveal delay={(i % 3) * 70} className="rs-step">
                  <span className="rs-num" aria-hidden="true">{i + 1}</span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </section>

        <section className="rs-duo" aria-label="Benefits and areas covered">
          <Reveal className="rs-card">
            <h2>{page.benefits.heading}</h2>
            <Ticks items={page.benefits.items} />
          </Reveal>
          <Reveal className="rs-card" delay={100}>
            <h2>{page.areas.heading}</h2>
            <Ticks items={page.areas.items} />
          </Reveal>
        </section>

        <section className="rs-block" aria-labelledby="rs-prec">
          <Reveal><h2 id="rs-prec" className="rs-h">{page.precautions.heading}</h2></Reveal>
          <div className="rs-prec">
            <Reveal className="rs-prec-card rs-before">
              <h3><span className="rs-tag">1</span>{page.precautions.before.heading}</h3>
              <Ticks items={page.precautions.before.items} />
            </Reveal>
            <Reveal className="rs-prec-card rs-after" delay={100}>
              <h3><span className="rs-tag">2</span>{page.precautions.after.heading}</h3>
              <Ticks items={page.precautions.after.items} />
            </Reveal>
          </div>
        </section>

        <section className="rs-why" aria-labelledby="rs-why">
          <Reveal className="rs-why-main">
            <h2 id="rs-why">{page.why.heading}</h2>
            <p>{page.why.text}</p>
            <Ticks items={page.why.items} />
          </Reveal>
          <Reveal className="rs-licensed" delay={100}>
            <span className="rs-licensed-badge"><ShieldCheck aria-hidden size={34} strokeWidth={1.7} /></span>
            <p className="rs-licensed-label">Trusted &amp; Government Licensed</p>
            <p className="rs-licensed-text">{page.why.licensed}</p>
          </Reveal>
        </section>

        <section className="rs-locations" aria-labelledby="rs-loc">
          <Reveal>
            <h2 id="rs-loc" className="rs-h">{page.locations.heading}</h2>
            <ul>{page.locations.items.map((l) => <li key={l}><MapPin aria-hidden size={16} />{l}</li>)}</ul>
          </Reveal>
        </section>

        <Reveal className="rs-cta">
          <h2>{page.cta.heading}</h2>
          <p>{page.cta.text}</p>
          <p className="rs-cta-brand">{page.cta.brand}</p>
          <p className="rs-cta-tag">{page.cta.tagline}</p>
          <p className="rs-cta-close">{page.cta.closing}</p>
          <Actions service={service} light />
        </Reveal>
      </div>
    </div>
  );
}
