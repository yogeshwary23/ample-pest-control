"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CalendarCheck, ChevronRight, Menu, MessageCircle, Phone, X } from "lucide-react";
import { contact } from "@/data/company";
import { formatPhone, pageBookingHref, pageWhatsappHref, telHref } from "@/lib/contact";

const nav = [
  { href: "/", label: "Home" },
  { href: "/about/", label: "About Us" },
  { href: "/services/", label: "Services" },
  { href: "/contact/", label: "Contact" },
];

/** The slide-out menu on phones. Services use the same URLs as the service pages. */
const quickLinks = [
  { href: "/", label: "Home" },
  { href: "/about/", label: "About Us" },
  { href: "/contact/", label: "Contact Us" },
  { href: "/services/", label: "Services" },
];
const serviceLinks = [
  { slug: "cockroach-control", label: "Cockroach Control" },
  { slug: "bed-bug-control", label: "Bed Bugs Control" },
  { slug: "mosquito-control", label: "Mosquito Control" },
  { slug: "ant-control", label: "Ant Control" },
  { slug: "fly-control", label: "Fly Control" },
  { slug: "rodent-control", label: "Rodent Control Management" },
  { slug: "termite-control", label: "Termites Control" },
  { slug: "spider-control", label: "Spider Control" },
  { slug: "lizard-control", label: "Lizard Control" },
  { slug: "wood-borer-control", label: "Wood Borer Control" },
  { slug: "silverfish-control", label: "Silverfish Control" },
  { slug: "residential-pest-control", label: "Residential Pest Control" },
  { slug: "commercial-pest-control", label: "Commercial Pest Control" },
  { slug: "disinfection-sanitization", label: "Disinfection & Sanitization" },
];

export function Header({ logo }: { logo: React.ReactNode }) {
  const pathname = usePathname();
  // Menu state is remembered per path, so navigating closes it without an effect.
  const [menu, setMenu] = useState<{ path: string; open: boolean }>({ path: pathname, open: false });
  const mobileOpen = menu.path === pathname && menu.open;
  const setOpen = (open: boolean) => setMenu({ path: pathname, open });
  const toggleRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMenu((m) => ({ ...m, open: false }));
      toggleRef.current?.focus();
    };
    const wide = window.matchMedia("(min-width: 900px)");
    const onWide = () => wide.matches && setMenu((m) => ({ ...m, open: false }));
    document.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    document.body.classList.add("menu-open");
    document.documentElement.classList.add("menu-open");
    closeRef.current?.focus({ preventScroll: true });
    return () => {
      document.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
      document.body.classList.remove("menu-open");
      document.documentElement.classList.remove("menu-open");
    };
  }, [mobileOpen]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const close = () => setOpen(false);

  return (
    <header className="header">
      <div className="container-wide header-inner">
        {logo}

        <nav aria-label="Main" className="nav-desktop">
          <ul>
            {nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="nav-link" aria-current={isActive(item.href) ? "page" : undefined}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <Link href={pageBookingHref(pathname)} className="btn btn-lime header-book" aria-label="Book a Service" onClick={close}>
          <CalendarCheck aria-hidden size={17} /> <span>Book a Service</span>
        </Link>

        <button ref={toggleRef} type="button" className="menu-toggle" aria-expanded={mobileOpen} aria-controls="mobile-menu"
          aria-label={mobileOpen ? "Close menu" : "Open menu"} onClick={() => setOpen(!mobileOpen)}>
          {mobileOpen ? <X aria-hidden /> : <Menu aria-hidden />}
        </button>
      </div>

      <div id="mobile-menu" className="mobile-menu" data-open={mobileOpen} inert={!mobileOpen}>
        <div className="mm-backdrop" onClick={close} aria-hidden="true" />
        <aside className="mm-panel" aria-label="Mobile menu">
          <div className="mm-top">
            <span>Menu</span>
            <button ref={closeRef} type="button" className="mm-close" onClick={() => { close(); toggleRef.current?.focus(); }} aria-label="Close menu"><X aria-hidden size={22} /></button>
          </div>
          <div className="mm-scroll">
            <nav aria-labelledby="mm-quick">
              <h2 id="mm-quick" className="mm-h">Quick Links</h2>
              <ul>
                {quickLinks.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} aria-current={isActive(item.href) ? "page" : undefined} onClick={close}><ChevronRight aria-hidden size={18} />{item.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
            <nav aria-labelledby="mm-services">
              <h2 id="mm-services" className="mm-h">Services</h2>
              <ul>
                {serviceLinks.map((item) => (
                  <li key={item.slug}>
                    <Link href={`/services/${item.slug}/`} aria-current={pathname === `/services/${item.slug}/` ? "page" : undefined} onClick={close}><ChevronRight aria-hidden size={18} />{item.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
            <section aria-labelledby="mm-contact" className="mm-contact">
              <h2 id="mm-contact" className="mm-h">Contact</h2>
              <ul>
                {contact.phones.map((ph, i) => (
                  <li key={ph}>
                    <a href={telHref(ph)}><Phone aria-hidden size={18} />{formatPhone(ph)}</a>
                    <a className="mm-wa-mini" href={pageWhatsappHref(pathname, contact.whatsappNumbers[i]?.number)} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${formatPhone(ph)}`}><MessageCircle aria-hidden size={18} /></a>
                  </li>
                ))}
              </ul>
            </section>
          </div>
          <div className="mm-actions">
            <a href={telHref()} className="btn btn-lime" onClick={close}><Phone aria-hidden size={18} /> Call Now</a>
            <a href={pageWhatsappHref(pathname)} className="btn mm-wa" target="_blank" rel="noopener noreferrer" onClick={close}><MessageCircle aria-hidden size={18} /> WhatsApp</a>
          </div>
        </aside>
      </div>
    </header>
  );
}
