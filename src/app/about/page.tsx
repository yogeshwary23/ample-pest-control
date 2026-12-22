import { BadgeCheck, Building2, CalendarCheck, Check, ClipboardList, Eye, HeartHandshake, Home, IndianRupee, Leaf, Search, Sparkles, SprayCan, Target, ShieldCheck, UserCheck } from "lucide-react";
import { company, verifiedClaims, whyChooseUs } from "@/data/company";
import { pageMeta } from "@/lib/seo";
import { Reveal } from "@/components/animations/Reveal";
import { LeafCorner } from "@/components/services/LeafCorner";

export const metadata = pageMeta({
  title: "About Us",
  description: "Ample Pest Control Services provides pest-control and sanitization solutions for residential and commercial properties in Pune.",
  path: "/about/",
});

const focus = [
  "Controlling unwanted pests",
  "Residential and commercial pest-control solutions",
  "Trained professionals",
  "Modern pest-control methods",
  "Affordable service options",
  "Customer satisfaction",
  "A healthier environment",
];

const approach = [
  { icon: Search, title: "Inspect & Listen", text: "We understand your concern and inspect the premises to identify the problem." },
  { icon: ClipboardList, title: "Plan & Prepare", text: "We choose the right method and safe, effective products for your space." },
  { icon: SprayCan, title: "Treat", text: "We carry out the treatment using a proven and appropriate process." },
  { icon: CalendarCheck, title: "Follow Up", text: "We ensure effective results with a follow-up and continued support if needed." },
];

const whyIcons = [UserCheck, Sparkles, Building2, IndianRupee, HeartHandshake];

export default function AboutPage() {
  return (
    <div className="ab-page">
      <section className="ab-hero">
        <LeafCorner />
        <LeafCorner flip />
        <div className="container ab-duo">
          <Reveal className="ab-col ab-hero-copy">
            <p className="sv-label"><span /><Leaf aria-hidden size={18} />About Us<span /></p>
            <h1>About {company.name}</h1>
            <p className="ab-lead">
              Pest-control and sanitization solutions for residential and commercial properties in {company.city}, delivered with a professional, customer-focused approach.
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
            <h2>Pest control that starts with your space</h2>
            <p className="ab-text">{company.name} provides pest-control and sanitization solutions for residential and commercial properties in {company.city}.</p>
            <p className="ab-text">Our work is about controlling unwanted pests so that homes and workplaces can be healthier, more comfortable places to be. We are based in Kharadi, Pune, and serve customers who want a clear, practical answer to a pest problem.</p>
            <ul className="ab-ticks" aria-label="Company focus">
              {focus.map((f) => <li key={f}><Check aria-hidden size={16} />{f}</li>)}
            </ul>
          </Reveal>
        </div>
      </section>

      <section className="ab-section ab-trust" aria-labelledby="ab-trust-title">
        <div className="container">
          <Reveal className="ab-trust-card">
            <span className="ab-trust-badge" aria-hidden="true">
              <ShieldCheck size={38} strokeWidth={1.7} />
              <BadgeCheck className="ab-trust-tick" size={22} strokeWidth={2.2} />
            </span>
            <div>
              <p className="ab-eyebrow">Trust &amp; credibility</p>
              <h2 id="ab-trust-title">Government Registered Pest Control Service Provider</h2>
              <p>{company.name} is a government registered pest control service provider in {company.city}, serving homes, offices and commercial properties with trained professionals and a clear, honest approach.</p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="ab-section ab-vm" aria-label="Vision and mission">
        <div className="container ab-vm-grid">
          <Reveal className="ab-card ab-card-dark">
            <span className="ab-icon"><Eye aria-hidden size={26} /></span>
            <h2>Our Vision</h2>
            <blockquote>&ldquo;{company.vision}&rdquo;</blockquote>
          </Reveal>
          <Reveal className="ab-card ab-card-dark" delay={100}>
            <span className="ab-icon"><Target aria-hidden size={26} /></span>
            <h2>Our Mission</h2>
            <p>{company.mission}</p>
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
    </div>
  );
}
