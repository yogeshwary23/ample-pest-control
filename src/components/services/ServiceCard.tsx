import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { servicePath, type Service } from "@/data/services";
import { bookingHref } from "@/lib/contact";
import { Photo } from "@/components/ui/Photo";
import { PestMotion } from "@/components/animations/PestMotion";

/** `plain` leaves out the two actions: just the photograph, name and summary. The photograph stays a link. */
export function ServiceCard({ service, headingLevel = 3, plain = false }: { service: Service; headingLevel?: 2 | 3; plain?: boolean }) {
  const Heading = `h${headingLevel}` as "h2" | "h3";
  return (
    <article className={plain ? "card card-plain" : "card"} data-pest-card={service.pest}>
      <div className="card-media">
        {/* Without "Learn More" this is the only way into the service, so it must be reachable by keyboard. */}
        <Link href={servicePath(service)} {...(plain ? { "aria-label": `About ${service.title}` } : { tabIndex: -1, "aria-hidden": true })}>
          <Photo name={service.image} alt="" sizes="(max-width: 640px) 100vw, (max-width: 1000px) 50vw, 300px" />
        </Link>
        {service.pest && <PestMotion kind={service.pest} />}
      </div>
      <div className="card-body">
        <Heading className="card-title">{service.title}</Heading>
        <p>{service.short}</p>
        {!plain && (
          <div className="card-actions">
            <Link href={servicePath(service)} className="text-link">
              Learn More<span className="sr-only"> about {service.title}</span> <ArrowRight aria-hidden size={16} />
            </Link>
            <Link href={bookingHref(service.bookAs)} className="btn btn-primary btn-sm">
              Book This Service<span className="sr-only">: {service.title}</span>
            </Link>
          </div>
        )}
      </div>
    </article>
  );
}

export function ServiceGrid({ services, columns = 3, headingLevel, plain }: { services: Service[]; columns?: 3 | 4; headingLevel?: 2 | 3; plain?: boolean }) {
  return (
    <div className={`grid grid-${columns}`}>
      {services.map((s) => <ServiceCard key={`${s.category}/${s.slug}`} service={s} headingLevel={headingLevel} plain={plain} />)}
    </div>
  );
}
