"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

/** Small round button above the floating call/chat buttons; appears after scrolling down. */
export function BackToTop() {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const onScroll = () => setShown(window.scrollY > 600);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const toTop = () => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  return (
    <button type="button" className={`to-top${shown ? " is-on" : ""}`} onClick={toTop} aria-label="Back to top" tabIndex={shown ? 0 : -1} aria-hidden={!shown}>
      <ArrowUp aria-hidden size={20} strokeWidth={2.4} />
    </button>
  );
}
