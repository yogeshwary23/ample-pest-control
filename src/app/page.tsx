import { BadgeCheck, Check, HeartHandshake, Leaf, SlidersHorizontal, ShieldCheck, Target, UserCheck } from "lucide-react";
import { company, verifiedClaims, whyChooseUs } from "@/data/company";
import { pageMeta } from "@/lib/seo";
import { Photo } from "@/components/ui/Photo";
import { SectionHead } from "@/components/ui/Sections";
import { Reveal } from "@/components/animations/Reveal";
import { HeroVisual } from "@/components/home/HeroVisual";
import { FeatureCards } from "@/components/home/FeatureCards";
import { ScrollCue } from "@/components/home/ScrollCue";
import { ServicesSplit } from "@/components/home/ServicesSplit";
import { TrustBanner } from "@/components/ui/TrustBanner";

export const metadata = pageMeta({
  title: "Pest Control Services in Pune | Government Licensed \u2013 Ample Pest Control",
  description: "Government licensed pest control services in Pune and PCMC: residential and commercial pest control, cockroach control, termite treatment, bed bug treatment and rodent control.",
  path: "/",
});

const whyIcons = [BadgeCheck, UserCheck, Leaf, ShieldCheck, Target, SlidersHorizontal, HeartHandshake];

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <h1 className="hero-title"><span>{company.tagline[0]}</span> <em>{company.tagline[1]}</em></h1>
        <HeroVisual />
        <ScrollCue target="about" />
      </section>

      <TrustBanner
        title="Government Licensed Pest Control Service Provider"
        text="Professional pest management for homes and businesses."
        note={company.supportingTagline}
      />

      <section className="section about" id="about">
        <div className="container about-grid">
          <Reveal className="about-copy">
            <p className="eyebrow">About {company.shortName}</p>
            <h2>Pest control and sanitization for homes and businesses in {company.city}</h2>
            <p className="about-text">{company.name} provides pest-control and sanitization solutions for residential and commercial properties.</p>
            <ul className="about-points">
              {["Trained professionals", "Modern pest-control methods", "Affordable service options", "Customer satisfaction"].map((point) => (
                <li key={point}><Check aria-hidden size={14} strokeWidth={3} />{point}</li>
              ))}
            </ul>
            <blockquote className="about-vision">
              <span>Our vision</span>
              {company.vision}
            </blockquote>
          </Reveal>
          <FeatureCards />
        </div>
      </section>

      <section className="section section-dark">
        <div className="container why">
          <div>
            <SectionHead eyebrow="Why choose us" title="Care for your space, from first call to follow-up" />
            <Reveal className="why-photo">
              <Photo name="about/a_realistic_high_quality_photo_of_a_pest_control" sizes="(max-width: 900px) 100vw, 640px"
                alt="Illustration of a technician in Ample Pest Control uniform spraying along the foot of a house wall (AI-generated image)" />
            </Reveal>
          </div>
          <ul className="why-list">
            {whyChooseUs.map((item, i) => {
              const Icon = whyIcons[i];
              return (
                <li key={item.title}>
                  <Reveal delay={i * 60} className="why-item">
                    <Icon aria-hidden />
                    <div><h3>{item.title}</h3><p>{item.text}</p></div>
                  </Reveal>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <ServicesSplit />

      {/* Appears only after claims are verified in src/data/company.ts */}
      {verifiedClaims.length > 0 && (
        <section className="section section-sage">
          <div className="container">
            <SectionHead eyebrow="Trust" title="Why you can rely on us" center />
            <div className="grid grid-3">
              {verifiedClaims.map((c) => (
                <div key={c.id} className="panel"><h3>{c.title}</h3><p>{c.text}</p></div>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
