import { BadgeCheck, Building2, CalendarCheck, Check, ClipboardList, Eye, HeartHandshake, Home, Landmark, Leaf, MapPin, Search, ShieldCheck, SlidersHorizontal, Sparkles, SprayCan, Target, UserCheck } from "lucide-react";
import { company, verifiedClaims, whyChooseUs } from "@/data/company";
import { pageMeta } from "@/lib/seo";
import { Reveal } from "@/components/animations/Reveal";
import { LeafCorner } from "@/components/services/LeafCorner";
import { TrustBanner } from "@/components/ui/TrustBanner";

export const metadata = pageMeta({
  title: "About Us \u2013 Government Licensed Pest Control Pune",
  description: "About Ample Pest Control Services, a government-licensed provider of residential and commercial pest control in Pune, PCMC and Pune District. Your Safety, Our Priority!",
  path: "/about/",
});

const approach = [
  { icon: Search, title: "Inspect & Listen", text: "We understand your concern and inspect the premises to identify the problem." },
  { icon: ClipboardList, title: "Plan & Prepare", text: "We choose the right method and safe, effective products for your space." },
  { icon: SprayCan, title: "Treat", text: "We carry out the treatment using a proven and appropriate process." },
  { icon: CalendarCheck, title: "Follow Up", text: "We ensure effective results with a follow-up and continued support if needed." },
];

const whyIcons = [BadgeCheck, UserCheck, Leaf, ShieldCheck, Target, SlidersHorizontal, HeartHandshake];
const areaIcons = [Landmark, Building2, MapPin];

export default function AboutPage() {
  return (
    <div className="ab-page">
      <TrustBanner prominent
        title="Government Licensed Pest Control Service Provider"
        text={`${company.name} is a government-licensed pest control service provider in ${company.city}, serving homes, offices and commercial properties with trained professionals and a clear, honest approach.`}
      />

      <section className="ab-hero">
        <LeafCorner />
        <LeafCorner flip />
        <div className="container ab-duo">
          <Reveal className="ab-col ab-hero-copy">
            <p className="sv-label"><span /><Leaf aria-hidden size={18} />About Us<span /></p>
            <h1>About {company.name}</h1>
            <p className="ab-lead">
              Reliable, effective and environment-conscious pest management for residential and commercial properties in {company.city}.
            </p>
            <ul className="ab-tags" aria-label="What we do">
              <li><Home aria-hidden size={16} />Residential pest control</li>
              <li><Building2 aria-hidden size={16} />Commercial pest control</li>
              <li><Sparkles aria-hidden size={16} />Sanitization services</li>
            </ul>
          </Reveal>
          <span className="ab-divider" aria-hidden="true" />
          <Reveal className="ab-col ab-copy" delay={100}>
            <p className="ab-eyebrow">About the company</p>
            <h2>{company.supportingTagline}</h2>
            <p className="ab-text">Welcome to {company.name}, a government-licensed pest control service provider committed to delivering reliable, effective and environment-conscious pest management solutions for residential and commercial properties.</p>
            <p className="ab-text">We understand that pests can create serious problems for your health, hygiene, property and peace of mind. Our goal is to provide professional pest control services using appropriate treatment methods and quality products, with a focus on safety, customer satisfaction and long-lasting results.</p>
            <p className="ab-text">Our experienced team provides customized pest management solutions to protect homes, offices, commercial establishments, societies, industries, warehouses, restaurants and other premises.</p>
          </Reveal>
        </div>
      </section>

      <section className="wa" aria-label="Why choose us and our working approach">
        <div className="container wa-grid">
          <div className="wa-why">
            <Reveal>
              <p className="ab-eyebrow">Why choose us</p>
              <h2>Why choose {company.shortName}</h2>
            </Reveal>
            <ul className="wa-list" role="list">
              {whyChooseUs.map((w, i) => {
                const Icon = whyIcons[i] ?? Sparkles;
                return (
                  <li key={w.title}>
                    <Reveal className="wa-row" delay={i * 60}>
                      <span className="wa-icon"><Icon aria-hidden size={20} strokeWidth={1.9} /></span>
                      <span>
                        <h3>{w.title}</h3>
                        <p>{w.text}</p>
                      </span>
                    </Reveal>
                  </li>
                );
              })}
            </ul>
            {verifiedClaims.length > 0 && (
              <ul className="ab-ticks ab-claims" role="list">
                {verifiedClaims.map((c) => <li key={c.id}><Check aria-hidden size={16} />{c.title}</li>)}
              </ul>
            )}
          </div>

          <span className="wa-divider" aria-hidden="true" />

          <div className="wa-process" aria-labelledby="ap-title">
            <Reveal delay={80}>
              <p className="ab-eyebrow">Our Working Approach</p>
              <h2 id="ap-title">A Simple &amp; Effective Process</h2>
              <p className="wa-sub">A systematic approach to deliver safe, effective and long-lasting pest control solutions.</p>
            </Reveal>
            <ol className="wa-steps" role="list">
              {approach.map((a, i) => (
                <li key={a.title}>
                  <Reveal className="wa-step" delay={140 + i * 70}>
                    <span className="wa-icon"><a.icon aria-hidden size={22} strokeWidth={1.9} /></span>
                    <h3>{a.title}</h3>
                    <p>{a.text}</p>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="ab-section ab-vm" aria-label="Vision and mission">
        <div className="container ab-vm-grid">
          <Reveal className="ab-card ab-card-dark">
            <span className="ab-icon"><Target aria-hidden size={26} /></span>
            <h2>Our Mission</h2>
            <p>{company.mission}</p>
          </Reveal>
          <Reveal className="ab-card ab-card-dark" delay={100}>
            <span className="ab-icon"><Eye aria-hidden size={26} /></span>
            <h2>Our Vision</h2>
            <blockquote>&ldquo;{company.vision}&rdquo;</blockquote>
          </Reveal>
        </div>
      </section>

      <section className="ab-section ab-areas" aria-labelledby="ab-areas-title">
        <div className="container">
          <Reveal className="ab-areas-head">
            <p className="ab-eyebrow">Where we work</p>
            <h2 id="ab-areas-title">Our Service Areas</h2>
            <p>We proudly provide pest control services across:</p>
          </Reveal>
          <ul className="ab-areas-list" role="list">
            {company.serviceAreas.map((area, i) => {
              const Icon = areaIcons[i] ?? MapPin;
              return (
                <li key={area}>
                  <Reveal className="ab-area" delay={i * 80}>
                    <span className="ab-area-icon"><Icon aria-hidden size={24} strokeWidth={1.8} /></span>
                    <h3>{area}</h3>
                  </Reveal>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="ab-closing" aria-label="Our promise">
        <div className="container">
          <Reveal>
            <Leaf className="ab-closing-leaf" aria-hidden size={26} />
            <p>{company.closing}</p>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
