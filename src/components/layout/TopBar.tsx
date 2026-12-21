import { Mail, MapPin, PhoneCall, ShieldCheck } from "lucide-react";
import { company, contact } from "@/data/company";
import { mailHref, telHref } from "@/lib/contact";

/** Slim utility bar above the main header. It scrolls away; the main header stays sticky. */
export function TopBar() {
  return (
    <div className="topbar">
      <div className="container-wide topbar-inner">
        <ul>
          <li className="topbar-email"><a href={mailHref}><Mail aria-hidden size={14} />{contact.email}</a></li>
        </ul>
        <ul>
          <li className="topbar-place"><MapPin aria-hidden size={14} />{company.city}, {company.region}</li>
          <li className="topbar-scope"><ShieldCheck aria-hidden size={14} />Residential &amp; Commercial Pest Control</li>
          <li><a href={telHref()} className="topbar-cta"><PhoneCall aria-hidden size={13} /> Call Now</a></li>
        </ul>
      </div>
    </div>
  );
}
