"use client";

import { ChevronDown } from "lucide-react";
import { useEffect, useState } from "react";

/** Tells the visitor there is more below the first screen; it steps aside once they start scrolling. */
export function ScrollCue({ target }: { target: string }) {
  const [gone, setGone] = useState(false);
  useEffect(() => {
    const check = () => setGone(window.scrollY > 24);
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, []);
  return (
    <a href={`#${target}`} className={gone ? "scroll-cue is-gone" : "scroll-cue"} tabIndex={gone ? -1 : undefined} aria-hidden={gone || undefined}>
      <span>Scroll to explore</span>
      <ChevronDown aria-hidden size={18} strokeWidth={2.5} />
    </a>
  );
}
