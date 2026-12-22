import { featuredServices, servicePath } from "@/data/services";
import { company } from "@/data/company";
import Link from "next/link";
import { Photo } from "@/components/ui/Photo";
import { Reveal } from "@/components/animations/Reveal";

const LEAF = "M0 0C28-42 92-42 124 0 92 42 28 42 0 0Z";

/** Transparent cut-outs, where we have them, sit on the pale disc; the other services use their own photograph. */
const CUTOUTS: Record<string, string> = {
  "services/cockroach/cockroach-close-up": "cockroach",
  "services/mosquito/mosquito-close-up": "mosquito",
  "services/ant/ants-on-stone-surface": "ant",
  "services/fly/housefly-close-up": "fly",
  "services/rodent/rat-at-entry-gap": "mouse",
};

/** Home-card wording for the newer services (their own pages keep their existing text). */
const HOME_TEXT: Record<string, string> = {
  "lizard-control": "Professional lizard control in Pune, with humane handling wherever possible.",
  "wood-borer-control": "Inspection and treatment for wood borers that damage furniture, doors and wooden structures.",
  "silverfish-control": "Inspection, treatment and prevention for silverfish that damage books, clothes and paper.",
};

/** A loose cluster of leaves in three greens: [x, y, rotation, scale, shade]. */
function Leaves({ className, leaves }: { className: string; leaves: [number, number, number, number, 0 | 1 | 2][] }) {
  const fills = ["url(#leaf-light)", "url(#leaf-mid)", "url(#leaf-deep)"];
  return (
    <svg className={className} viewBox="0 0 320 220" aria-hidden="true">
      <defs>
        <linearGradient id="leaf-light" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#d8ecb0" /><stop offset="1" stopColor="#9fcb55" /></linearGradient>
        <linearGradient id="leaf-mid" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#9fcb55" /><stop offset="1" stopColor="#5f9e1f" /></linearGradient>
        <linearGradient id="leaf-deep" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#5f9e1f" /><stop offset="1" stopColor="#2f6b1c" /></linearGradient>
      </defs>
      {leaves.map(([x, y, angle, scale, shade], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
          <path d={LEAF} fill={fills[shade]} />
          <path d="M4 0H116" stroke="#fff" strokeOpacity="0.35" strokeWidth="2" />
        </g>
      ))}
    </svg>
  );
}

/** Home "Our services": introduction and photograph on one half of the screen, the pest-control services on the other. */
export function ServicesSplit() {
  return (
    <section className="section services-split" id="services">
      <Leaves className="svc-leaves svc-leaves-a" leaves={[[-20, 20, 62, 1.1, 1], [20, -6, 38, 1.25, 0], [60, 10, 74, 0.9, 2], [-10, 90, 30, 0.9, 0], [90, -20, 56, 0.8, 1]]} />
      <Leaves className="svc-leaves svc-leaves-b" leaves={[[10, 0, 110, 1, 0], [50, 20, 130, 1.2, 1], [100, 0, 98, 0.9, 2], [150, 16, 140, 0.8, 0]]} />
      <div className="container svc-grid">
        <div className="svc-intro">
          <Reveal className="svc-head">
            <p className="eyebrow">Our services</p>
            <h2>Complete Pest Control Solutions for <span className="svc-mark">Every Space<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M4 56C6 24 28 6 56 4 54 34 34 56 4 56Z" fill="#8fc43a" /><path d="M8 52C20 34 34 20 50 10" stroke="#fff" strokeOpacity=".6" strokeWidth="2" fill="none" /></svg></span></h2>
            <p className="svc-text">
              {company.name} provides pest-control and sanitization solutions for homes, societies and businesses across {company.city}.
            </p>
          </Reveal>
        </div>
        <ul className="svc-list">
          {featuredServices.map((service, i) => (
            <li key={service.slug}>
              <Reveal delay={80 + i * 60} className="svc-cell">
                <Link href={servicePath(service)} className="svc">
                  <span className="svc-disc">
                    {CUTOUTS[service.image] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={`/images/pests/${CUTOUTS[service.image]}.webp`} alt="" width={140} height={100} className="svc-cut" loading="lazy" decoding="async" />
                    ) : (
                      <Photo name={service.image} alt="" sizes="120px" className={`svc-thumb${service.slug === "lizard-control" ? " svc-thumb-lizard" : ""}`} />
                    )}
                  </span>
                  <span className="svc-body">
                    <h3>{service.title}</h3>
                    <span>{HOME_TEXT[service.slug] ?? service.short}</span>
                  </span>
                  <svg className="svc-wave" viewBox="0 0 160 40" preserveAspectRatio="none" aria-hidden="true">
                    <path d="M0 40C70 38 128 24 160 0v40z" fill="#a6ce39" /><path d="M50 40c50-2 86-12 110-28v28z" fill="#5f9e1f" />
                  </svg>
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
