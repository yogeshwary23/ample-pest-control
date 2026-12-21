import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { mainServicePath, type MainService } from "@/data/service-pages";
import { Photo } from "@/components/ui/Photo";
import { Reveal } from "@/components/animations/Reveal";

/** Card for one of the eleven main services: picture, title, short introduction and an Explore Service link. */
export function MainServiceCard({ service, delay = 0, headingLevel = 3 }: { service: MainService; delay?: number; headingLevel?: 2 | 3 }) {
  const Heading = `h${headingLevel}` as "h2" | "h3";
  return (
    <Reveal delay={delay} className="msc-wrap">
      <article className="msc">
        <Link href={mainServicePath(service)} className="msc-media" tabIndex={-1} aria-hidden="true">
          <Photo name={service.image} alt="" sizes="(max-width: 640px) 100vw, (max-width: 1000px) 50vw, 380px" />
        </Link>
        <div className="msc-body">
          <Heading>{service.title}</Heading>
          <p>{service.short}</p>
          <Link href={mainServicePath(service)} className="text-link">
            Explore Service<span className="sr-only">: {service.title}</span> <ArrowRight aria-hidden size={16} />
          </Link>
        </div>
      </article>
    </Reveal>
  );
}

export function MainServiceGrid({ services, columns = 3 }: { services: MainService[]; columns?: 3 | 4 }) {
  return (
    <div className={`grid grid-${columns}`}>
      {services.map((s, i) => <MainServiceCard key={s.slug} service={s} delay={(i % 3) * 70} />)}
    </div>
  );
}

/** Transparent pest cut-outs, where we have them, sit on the pale disc; other services use their own photograph. */
const CUTOUTS: Record<string, string> = {
  "cockroach-control": "cockroach", "mosquito-control": "mosquito", "ant-control": "ant", "fly-control": "fly", "rodent-control": "mouse",
};

/** One service on the Services overview: round picture, serif title, description and an arrow, all one link. */
export function ServiceTile({ service, delay = 0, round = false }: { service: MainService; delay?: number; round?: boolean }) {
  const cut = CUTOUTS[service.slug];
  return (
    <Reveal delay={delay} className="sv-item">
      <Link href={mainServicePath(service)} className={`sv-card${round ? " sv-card-wide" : ""}`}>
        <span className="sv-disc">
          {cut && !round ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={`/images/pests/${cut}.webp`} alt="" width={140} height={100} className="sv-cut" loading="lazy" decoding="async" />
          ) : (
            <Photo name={service.image} alt="" sizes="120px" className="sv-photo" />
          )}
        </span>
        <span className="sv-text">
          <h3>{service.title}</h3>
          <span>{service.short}</span>
        </span>
        <span className="sv-go" aria-hidden="true"><ArrowRight size={16} /></span>
        <span className="sr-only">Explore Service: {service.title}</span>
        <svg className="sv-wave" viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 40C80 38 150 22 200 0v40z" fill="#a6ce39" /><path d="M70 40c60-2 100-12 130-30v30z" fill="#5f9e1f" />
        </svg>
      </Link>
    </Reveal>
  );
}

export function ServiceTileList({ services, round = false, columns }: { services: MainService[]; round?: boolean; columns?: number }) {
  return (
    <ul className={`sv-list${columns === 3 ? " sv-list-3" : ""}`} role="list">
      {services.map((s, i) => <li key={s.slug}><ServiceTile service={s} round={round} delay={(i % 3) * 70} /></li>)}
    </ul>
  );
}
