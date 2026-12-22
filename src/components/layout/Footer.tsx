import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { company, contact, developer } from "@/data/company";
import { categories, categoryPath } from "@/data/services";
import { formatPhone, mailHref, telHref } from "@/lib/contact";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <Logo onDark />
          <p>{company.description}</p>
        </div>
        <nav aria-label="Quick navigation">
          <h2>Quick Links</h2>
          <ul>
            <li><Link href="/">Home</Link></li>
            <li><Link href="/about/">About Us</Link></li>
            <li><Link href="/services/">Services</Link></li>
            <li><Link href="/contact/">Contact</Link></li>
          </ul>
        </nav>
        <nav aria-label="Services">
          <h2>Services</h2>
          <ul>
            {categories.map((c) => <li key={c.id}><Link href={categoryPath(c.id)}>{c.title}</Link></li>)}
          </ul>
        </nav>
        <div>
          <h2>Contact</h2>
          <ul className="footer-contact">
            {contact.phones.map((p) => (
              <li key={p}><Phone aria-hidden size={16} /><a href={telHref(p)}>{formatPhone(p)}</a></li>
            ))}
            <li><Mail aria-hidden size={16} /><a href={mailHref}>{contact.email}</a></li>
            <li><MapPin aria-hidden size={16} /><address>{contact.addressLines.join(" ")}</address></li>
          </ul>
        </div>
      </div>
      <div className="footer-bar">
        <div className="container footer-bottom">
          <p>© 2026 {company.name}. All Rights Reserved.</p>
          <p>
            Designed &amp; Developed by{" "}
            {developer.url ? (
              <a href={developer.url} className="dev-link" target="_blank" rel="noopener noreferrer">{developer.name}</a>
            ) : (
              <span className="dev-link">{developer.name}</span>
            )}
          </p>
        </div>
      </div>
    </footer>
  );
}
