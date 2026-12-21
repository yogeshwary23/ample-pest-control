"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CalendarCheck, Menu, MessageCircle, Phone, X } from "lucide-react";
import { pageBookingHref, pageWhatsappHref, telHref } from "@/lib/contact";

const nav = [
  { href: "/", label: "Home" },
  { href: "/about/", label: "About Us" },
  { href: "/services/", label: "Services" },
  { href: "/contact/", label: "Contact" },
];

export function Header({ logo }: { logo: React.ReactNode }) {
  const pathname = usePathname();
  // Menu state is remembered per path, so navigating closes it without an effect.
  const [menu, setMenu] = useState<{ path: string; open: boolean }>({ path: pathname, open: false });
  const mobileOpen = menu.path === pathname && menu.open;
  const setOpen = (open: boolean) => setMenu({ path: pathname, open });
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMenu((m) => ({ ...m, open: false }));
      toggleRef.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    document.body.classList.add("menu-open");
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.classList.remove("menu-open");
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
        <nav aria-label="Mobile">
          <ul>
            {nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} aria-current={isActive(item.href) ? "page" : undefined} onClick={close}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="btn-stack">
          <Link href={pageBookingHref(pathname)} className="btn btn-lime" onClick={close}><CalendarCheck aria-hidden size={18} /> Book a Service</Link>
          <a href={telHref()} className="btn btn-outline"><Phone aria-hidden size={18} /> Call Now</a>
          <a href={pageWhatsappHref(pathname)} className="btn btn-primary" target="_blank" rel="noopener noreferrer">
            <MessageCircle aria-hidden size={18} /> WhatsApp Enquiry
          </a>
        </div>
      </div>
    </header>
  );
}
