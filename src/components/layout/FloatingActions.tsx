"use client";

import { usePathname } from "next/navigation";
import { MessageCircle, Phone } from "lucide-react";
import { BackToTop } from "./BackToTop";
import { telHref, pageWhatsappHref } from "@/lib/contact";

export function FloatingActions() {
  const pathname = usePathname();
  return (
    <div className="floating">
      <BackToTop />
      <a href={telHref()} className="float float-call" aria-label="Call now"><Phone aria-hidden /></a>
      <a href={pageWhatsappHref(pathname)} className="float float-wa" target="_blank" rel="noopener noreferrer" aria-label="Enquire on WhatsApp">
        <MessageCircle aria-hidden />
      </a>
    </div>
  );
}
