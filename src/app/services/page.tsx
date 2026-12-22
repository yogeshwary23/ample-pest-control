import { Leaf } from "lucide-react";
import { company } from "@/data/company";
import { mainServices } from "@/data/service-pages";
import { pageMeta } from "@/lib/seo";
import { LeafCorner } from "@/components/services/LeafCorner";
import { ServiceTileList } from "@/components/services/MainServiceCard";
import { Reveal } from "@/components/animations/Reveal";

export const metadata = pageMeta({
  title: "Pest Control and Sanitization Services in Pune",
  description: "Pest-control, residential, commercial and sanitization services in Pune from Ample Pest Control Services.",
  path: "/services/",
});

export default function ServicesPage() {
  return (
    <div className="sv-page">
      <LeafCorner />
      <LeafCorner flip />
      <header className="sv-hero container">
        <p className="sv-label"><span /><Leaf aria-hidden size={18} />Our Services<span /></p>
        <h1>Our Services</h1>
        <p className="sv-sub">Pest control and sanitization for homes, businesses and institutions across {company.city}.</p>
      </header>

      <div className="container sv-body">
        <section aria-labelledby="sv-pest">
          <Reveal><h2 id="sv-pest" className="sv-head">Pest Control Services</h2></Reveal>
          <ServiceTileList services={mainServices.slice(0, 11)} />
        </section>
        <section aria-labelledby="sv-other">
          <Reveal><h2 id="sv-other" className="sv-head">Other Services</h2></Reveal>
          <ServiceTileList services={mainServices.slice(11)} round columns={3} />
        </section>
      </div>
    </div>
  );
}
