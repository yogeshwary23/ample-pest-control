import Link from "next/link";
import { BadgeCheck, Bug, CalendarCheck, Check, DoorOpen, Feather, Factory, HardHat, Home, MapPin, MessageCircle, PaintRoller, Search, ShieldCheck, Volume2, Waypoints, type LucideIcon } from "lucide-react";
import type { MainService, TermitePage } from "@/data/service-pages";
import { company } from "@/data/company";
import { bookingHref, serviceWhatsappHref } from "@/lib/contact";
import { Photo } from "@/components/ui/Photo";
import { Reveal } from "@/components/animations/Reveal";

const signIcons: Record<TermitePage["signs"]["items"][number]["icon"], LucideIcon> = {
  tube: Waypoints, hollow: Volume2, frame: DoorOpen, paint: PaintRoller, wings: Feather, activity: Bug,
};

const Ticks = ({ items }: { items: string[] }) => (
  <ul className="rs-ticks">{items.map((t) => <li key={t}><Check aria-hidden size={16} strokeWidth={3} /><span>{t}</span></li>)}</ul>
);

function Actions({ service, page, light = false }: { service: MainService; page: TermitePage; light?: boolean }) {
  return (
    <div className="rs-actions">
      <Link href={bookingHref(service.bookAs)} className={`btn ${light ? "btn-lime" : "btn-primary"}`}><CalendarCheck aria-hidden size={18} />{light ? page.cta.book : "Book a Service"}</Link>
      <a href={serviceWhatsappHref("Anti-Termite Treatment")} className="btn btn-whatsapp" target="_blank" rel="noopener noreferrer"><MessageCircle aria-hidden size={18} />{light ? page.cta.whatsapp : "WhatsApp Enquiry"}</a>
    </div>
  );
}

/** A simplified cross-section: floor slab, a concealed network of perforated pipes in the soil and service (injection) points at the surface. */
function ReticulationDiagram({ caption }: { caption: string }) {
  return (
    <figure className="rt-fig">
      <svg viewBox="0 0 520 280" role="img" aria-label="Simplified cross-section of a floor slab with a concealed network of perforated pipes in the soil and injection points at the floor edge">
        <defs>
          <linearGradient id="rt-soil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8a5a34" /><stop offset="1" stopColor="#5a3a20" /></linearGradient>
          <linearGradient id="rt-zone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a6ce39" stopOpacity=".55" /><stop offset="1" stopColor="#a6ce39" stopOpacity=".12" /></linearGradient>
        </defs>
        <rect width="520" height="280" fill="#f3f7e6" />
        <rect x="0" y="110" width="520" height="170" fill="url(#rt-soil)" />
        <rect x="20" y="124" width="480" height="64" rx="10" fill="url(#rt-zone)" />
        <rect x="0" y="86" width="520" height="26" fill="#c9cdc4" /><rect x="0" y="86" width="520" height="5" fill="#e4e7df" />
        <text x="260" y="104" textAnchor="middle" fontSize="12" fontWeight="700" fill="#34443a">Floor slab</text>
        <rect x="30" y="20" width="14" height="68" fill="#d8d1bb" /><rect x="476" y="20" width="14" height="68" fill="#d8d1bb" />
        <path d="M44 156H476" stroke="#14452f" strokeWidth="7" strokeLinecap="round" />
        <path d="M120 156V132M200 156V132M280 156V132M360 156V132M440 156V132" stroke="#14452f" strokeWidth="5" strokeLinecap="round" />
        <path d="M120 156V184M200 156V184M280 156V184M360 156V184M440 156V184" stroke="#14452f" strokeWidth="5" strokeLinecap="round" />
        {[120, 200, 280, 360, 440].map((x) => <g key={x}><circle cx={x} cy="132" r="4" fill="#a6ce39" /><circle cx={x} cy="184" r="4" fill="#a6ce39" /></g>)}
        <path d="M44 156H26V60" stroke="#14452f" strokeWidth="7" strokeLinecap="round" fill="none" />
        <rect x="14" y="44" width="26" height="18" rx="4" fill="#a6ce39" stroke="#14452f" strokeWidth="2" />
        <text x="48" y="57" fontSize="11" fontWeight="700" fill="#14452f">Injection point</text>
        <text x="260" y="226" textAnchor="middle" fontSize="12" fontWeight="700" fill="#f6f3e4">Perforated pipe network in the soil treatment zone</text>
        <text x="260" y="248" textAnchor="middle" fontSize="11" fill="#e3d6bd">Termiticide is introduced at the service point and distributed through the network</text>
      </svg>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

export function TermiteServiceDetail({ service, page }: { service: MainService; page: TermitePage }) {
  const typeIcons = [HardHat, Search];
  return (
    <div className="rs rt">
      <div className="container">
        <section className="rs-intro" aria-label={`About ${page.title}`}>
          <Reveal className="rs-intro-copy">
            <p className="sd-eyebrow">Anti-Termite Treatment in {company.city}</p>
            {page.intro.map((t) => <p key={t}>{t}</p>)}
            <p className="rt-standard"><BadgeCheck aria-hidden size={20} /><span><strong>{page.standard.code}</strong> – {page.standard.text}<em>{page.standard.note}</em></span></p>
            <Actions service={service} page={page} />
          </Reveal>
          <Reveal className="rs-intro-photo" delay={100}>
            <Photo name={service.image} alt={service.alt} sizes="(max-width: 900px) 100vw, 480px" />
            <span className="rs-photo-tag"><Bug aria-hidden size={16} />Termite workers and soldiers</span>
          </Reveal>
        </section>

        <section className="rs-block" aria-labelledby="rt-types">
          <Reveal><h2 id="rt-types" className="rs-h">{page.types.heading}</h2></Reveal>
          <div className="rt-types">
            {page.types.items.map((t, i) => {
              const Icon = typeIcons[i];
              return (
                <Reveal key={t.title} delay={i * 100} className={`rt-type ${i === 0 ? "rt-pre" : "rt-post"}`}>
                  <header>
                    <span className="rs-icon"><Icon aria-hidden size={24} strokeWidth={1.9} /></span>
                    <div><p className="sd-eyebrow">{i === 0 ? "During construction" : "Existing buildings"}</p><h3>{t.title}</h3></div>
                  </header>
                  <p className="rt-type-text">{t.text}</p>
                  <h4>{t.procedureHeading}</h4>
                  <ol className="rt-proc">{t.procedure.map((p, n) => <li key={p}><span aria-hidden="true">{n + 1}</span>{p}</li>)}</ol>
                  <h4>{t.benefitsHeading}</h4>
                  <Ticks items={t.benefits} />
                </Reveal>
              );
            })}
          </div>
        </section>

        <section className="rt-ret" aria-labelledby="rt-ret-h">
          <div className="rt-ret-copy">
            <Reveal>
              <p className="rt-ret-kicker">Specialised service</p>
              <h2 id="rt-ret-h">{page.reticulation.heading}</h2>
              <p className="rt-ret-sub">{page.reticulation.subheading}</p>
              <p className="rt-ret-tag">{page.reticulation.tagline}</p>
              {page.reticulation.text.map((t) => <p key={t}>{t}</p>)}
              <div className="rs-actions"><Link href={bookingHref(service.bookAs)} className="btn btn-lime"><CalendarCheck aria-hidden size={18} />Book a Service</Link></div>
            </Reveal>
          </div>
          <Reveal className="rt-ret-what" delay={100}>
            <h3>{page.reticulation.whatHeading}</h3>
            <ReticulationDiagram caption={page.reticulation.caption} />
            <ul>{page.reticulation.whatItems.map((t) => <li key={t}><Check aria-hidden size={16} strokeWidth={3} /><span>{t}</span></li>)}</ul>
          </Reveal>
        </section>

        <section className="rs-block" aria-labelledby="rt-signs">
          <Reveal><h2 id="rt-signs" className="rs-h">{page.signs.heading}</h2></Reveal>
          <div className="rt-signs-wrap">
            <Reveal className="rt-signs-photo">
              <Photo name="services/termite/termite-damaged-wood" alt="Painted timber wall eaten away by termites" sizes="(max-width: 900px) 100vw, 420px" />
            </Reveal>
            <ul className="rs-signs rt-signs">
              {page.signs.items.map((s, i) => {
                const Icon = signIcons[s.icon];
                return (
                  <li key={s.text}>
                    <Reveal delay={(i % 2) * 70} className="rs-sign">
                      <span className="rs-icon"><Icon aria-hidden size={22} strokeWidth={1.9} /></span>
                      <p>{s.text}</p>
                    </Reveal>
                  </li>
                );
              })}
            </ul>
          </div>
          <p className="rt-note">{page.signs.note}</p>
        </section>

        <section className="rs-duo" aria-label="Who we serve">
          {[{ d: page.residential, Icon: Home }, { d: page.commercial, Icon: Factory }].map(({ d, Icon }, i) => (
            <Reveal key={d.heading} className="rs-card" delay={i * 100}>
              <h2 className="rt-card-h"><span className="rs-icon"><Icon aria-hidden size={22} strokeWidth={1.9} /></span>{d.heading}</h2>
              <p className="rt-lead">{d.lead}</p>
              <Ticks items={d.items} />
            </Reveal>
          ))}
        </section>

        <section className="rs-block" aria-labelledby="rt-ben">
          <Reveal><h2 id="rt-ben" className="rs-h">{page.benefits.heading}</h2></Reveal>
          <ul className="rt-benefits">
            {page.benefits.items.map((b, i) => (
              <li key={b}><Reveal delay={(i % 3) * 60} className="rt-benefit"><span className="rs-icon"><Check aria-hidden size={18} strokeWidth={3} /></span><p>{b}</p></Reveal></li>
            ))}
          </ul>
        </section>

        <section className="rs-why" aria-labelledby="rt-why">
          <Reveal className="rs-why-main">
            <h2 id="rt-why">{page.why.heading}</h2>
            <p>{page.why.text}</p>
            <Ticks items={page.why.items} />
          </Reveal>
          <Reveal className="rs-licensed" delay={100}>
            <span className="rs-licensed-badge"><ShieldCheck aria-hidden size={34} strokeWidth={1.7} /></span>
            <p className="rs-licensed-label">Trusted &amp; Government Licensed</p>
            <p className="rs-licensed-text">{page.why.licensed}</p>
          </Reveal>
        </section>

        <section className="rs-locations" aria-labelledby="rt-loc">
          <Reveal>
            <h2 id="rt-loc" className="rs-h">{page.locations.heading}</h2>
            <p className="rt-lead">{page.locations.lead}</p>
            <ul>{page.locations.items.map((l) => <li key={l}><MapPin aria-hidden size={16} />{l}</li>)}</ul>
          </Reveal>
        </section>

        <Reveal className="rs-cta">
          <h2>{page.cta.heading}</h2>
          {page.cta.text.map((t) => <p key={t}>{t}</p>)}
          <p className="rs-cta-brand">{page.cta.brand}</p>
          <p className="rs-cta-tag">{page.cta.tagline}</p>
          <p className="rs-cta-close">{page.cta.values}</p>
          <Actions service={service} page={page} light />
        </Reveal>
      </div>
    </div>
  );
}
