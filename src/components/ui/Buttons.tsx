import Link from "next/link";
import { CalendarCheck, MessageCircle, Phone } from "lucide-react";
import { bookingHref, serviceWhatsappHref, telHref, whatsappHref } from "@/lib/contact";

export function BookButton({ serviceId, label = "Book a Service", variant = "primary" }: { serviceId?: string; label?: string; variant?: "primary" | "lime" }) {
  return (
    <Link href={bookingHref(serviceId)} className={`btn btn-${variant}`}>
      <CalendarCheck aria-hidden size={18} /> {label}
    </Link>
  );
}

export function CallButton({ variant = "outline", label = "Call Now" }: { variant?: "outline" | "ghost-light" | "primary"; label?: string }) {
  return (
    <a href={telHref()} className={`btn btn-${variant}`}>
      <Phone aria-hidden size={18} /> {label}
    </a>
  );
}

export function WhatsAppButton({ service, label = "WhatsApp Enquiry" }: { service?: string; label?: string }) {
  return (
    <a href={service ? serviceWhatsappHref(service) : whatsappHref()} className="btn btn-whatsapp" target="_blank" rel="noopener noreferrer">
      <MessageCircle aria-hidden size={18} /> {label}
    </a>
  );
}
