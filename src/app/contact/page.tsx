import { Suspense } from "react";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { company, contact } from "@/data/company";
import { formatPhone, formatWhatsapp, mailHref, telHref, whatsappHref } from "@/lib/contact";
import { pageMeta } from "@/lib/seo";
import { BookingForm } from "@/components/contact/BookingForm";
import { Breadcrumbs } from "@/components/ui/Sections";

export const metadata = pageMeta({
  title: "Contact and Book a Service",
  description: "Book pest control or sanitization in Pune. Call 9657972121 or 9657952121, send a WhatsApp enquiry, or use the online booking form.",
  path: "/contact/",
});

export default function ContactPage() {
  const mapQuery = encodeURIComponent(`${company.name}, ${contact.addressLines.join(" ")}`);
  return (
    <>
      <section className="contact-hero">
        <div className="container">
          <Breadcrumbs items={[{ label: "Contact" }]} />
          <h1>Book a Service</h1>
          <p className="lead">Three short steps. Or call or message us directly.</p>
        </div>
      </section>

      <section className="section section-sage contact-section">
        <div className="container contact-layout">
          <Suspense fallback={<div className="booking"><p>Loading the booking form… You can also call us on {contact.phones.map(formatPhone).join(" or ")}.</p></div>}>
            <BookingForm />
          </Suspense>

          <aside className="panel panel-dark contact-card" id="details">
            <h2>Contact details</h2>
            <ul className="footer-contact">
              {contact.phones.map((p) => <li key={p}><Phone aria-hidden size={18} /><a href={telHref(p)}>{formatPhone(p)}</a></li>)}
              {contact.whatsappNumbers.map((w) => (
                <li key={w.number}><MessageCircle aria-hidden size={18} /><a href={whatsappHref(undefined, w.number)} target="_blank" rel="noopener noreferrer">WhatsApp {formatWhatsapp(w.number)}</a></li>
              ))}
              <li><Mail aria-hidden size={18} /><a href={mailHref}>{contact.email}</a></li>
              <li>
                <MapPin aria-hidden size={18} />
                <address>{contact.addressLines.map((l) => <span key={l}>{l}<br /></span>)}</address>
              </li>
            </ul>
            <a className="btn btn-ghost-light" href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`} target="_blank" rel="noopener noreferrer">
              <MapPin aria-hidden size={18} /> Open in Google Maps
            </a>
          </aside>
        </div>
      </section>
    </>
  );
}
