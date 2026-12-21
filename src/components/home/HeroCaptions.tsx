import { ShieldCheck } from "lucide-react";
import { AntIcon, CockroachIcon, MosquitoIcon, TermiteIcon } from "@/components/home/PestIcons";

const PESTS = [
  { id: "ants", Icon: AntIcon, title: "Ant Infestation", text: "Ants entering through wall cracks and gaps." },
  { id: "kitchen", Icon: CockroachIcon, title: "Cockroach Infestation", text: "Cockroaches hiding in kitchens and dark corners." },
  { id: "wardrobe", Icon: TermiteIcon, title: "Termite Damage", text: "Termites damaging wooden furniture and structures." },
  { id: "mosquitoes", Icon: MosquitoIcon, title: "Mosquito Infestation", text: "Mosquitoes breeding and entering living spaces." },
];

const SHIELD = {
  id: "shield",
  title: "Why the Protective Shield?",
  text: "Professional pest treatment and appropriate preventive measures help reduce pest entry and reinfestation, keeping your space protected.",
  note: "The shield is an illustration, not a physical barrier.",
};

/** The explanation that belongs to the scene on screen; `active` is its id, or empty between them. */
export function HeroCaptions({ active }: { active: string }) {
  return (
    <>
      <div className="hero-captions" aria-hidden="true">
        {PESTS.map((pest, i) => (
          <div key={pest.id} className={active === pest.id ? "hero-caption is-on" : "hero-caption"}>
            <span className="hero-caption-icon"><pest.Icon /></span>
            <div>
              <p className="hero-caption-step">Problem {i + 1} of {PESTS.length}</p>
              <p className="hero-caption-title">{pest.title}</p>
              <p className="hero-caption-text">{pest.text}</p>
            </div>
          </div>
        ))}
        <div className={active === SHIELD.id ? "hero-caption hero-caption-shield is-on" : "hero-caption hero-caption-shield"}>
          <span className="hero-caption-icon"><ShieldCheck size={24} /></span>
          <div>
            <p className="hero-caption-title">{SHIELD.title}</p>
            <p className="hero-caption-text">{SHIELD.text}</p>
            <p className="hero-caption-note">{SHIELD.note}</p>
          </div>
        </div>
      </div>
      {/* The same information, all at once, for screen readers: the timed cards above are decorative to them. */}
      <div className="sr-only">
        <ul>{PESTS.map((pest) => <li key={pest.id}>{pest.title}: {pest.text}</li>)}</ul>
        <p>{SHIELD.title} {SHIELD.text}</p>
      </div>
    </>
  );
}
