import { BadgeCheck, ShieldCheck } from "lucide-react";
import { Reveal } from "@/components/animations/Reveal";

/**
 * The "Government Licensed" trust highlight, shared by the home and About pages so they match.
 * No registration number, certificate or government logo is shown: the claim is the wording only.
 */
export function TrustBanner({ title, text, note, headingLevel = 2, prominent = false }: { title: string; text: string; note?: string; headingLevel?: 2 | 3; prominent?: boolean }) {
  const Heading = `h${headingLevel}` as "h2" | "h3";
  return (
    <section className={`trust-wrap${prominent ? " trust-wrap-top" : ""}`} aria-labelledby="trust-title">
      <div className="container">
        <Reveal className="trust-banner">
          <span className="trust-badge" aria-hidden="true">
            <ShieldCheck size={36} strokeWidth={1.7} />
            <BadgeCheck className="trust-tick" size={22} strokeWidth={2.2} />
          </span>
          <div className="trust-copy">
            {prominent && <span className="trust-kicker">Trusted &amp; Government Licensed</span>}
            <Heading id="trust-title">{title}</Heading>
            <p>{text}</p>
          </div>
          {note && <p className="trust-note">{note}</p>}
        </Reveal>
      </div>
    </section>
  );
}
