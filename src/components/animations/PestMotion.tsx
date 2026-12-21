"use client";

import { useCallback, useEffect, useRef } from "react";
import type { gsap as GSAP } from "gsap";
import sizes from "@/data/image-sizes.json";
import type { PestKind } from "@/data/services";

type Gsap = typeof GSAP;

/** One brief, one-off escape per pest. `x` is negative because sprites rest near the right edge. */
const escapes: Record<PestKind, (gsap: Gsap, els: HTMLElement[], width: number) => gsap.core.Timeline> = {
  cockroach: (gsap, [el], w) =>
    gsap.timeline()
      .to(el, { rotation: -16, duration: 0.12 })
      .to(el, { x: -w * 0.35, y: -14, rotation: -4, duration: 0.45, ease: "power1.in" })
      .to(el, { x: -w * 0.9, y: 4, rotation: -20, opacity: 0, duration: 0.55, ease: "power2.in" }),
  mosquito: (gsap, [el], w) =>
    gsap.timeline()
      .to(el, { x: -w * 0.12, y: -38, rotation: 10, duration: 0.28, ease: "power2.out" })
      .to(el, { x: -w * 0.3, y: -14, rotation: -8, duration: 0.3, ease: "sine.inOut" })
      .to(el, { x: -w * 0.5, y: -80, opacity: 0, duration: 0.42, ease: "power2.in" }),
  fly: (gsap, [el], w) =>
    gsap.timeline()
      .to(el, { x: -w * 0.2, y: -60, rotation: -22, duration: 0.2, ease: "power3.out" })
      .to(el, { x: -w * 0.75, y: -110, rotation: -8, opacity: 0, duration: 0.5, ease: "power2.in" }),
  mouse: (gsap, [el], w) =>
    gsap.timeline()
      .to(el, { x: 6, scaleX: 0.94, duration: 0.14 })
      .to(el, { x: -w * 0.45, scaleX: 1.06, y: -5, duration: 0.32, ease: "power2.in" })
      .to(el, { x: -w * 0.95, scaleX: 1, y: 0, opacity: 0, duration: 0.4, ease: "none" }),
  ant: (gsap, els, w) =>
    gsap.timeline()
      .to(els, { x: -w * 0.55, duration: 1.4, ease: "none", stagger: 0.12 }, 0)
      .to(els, { y: (i: number) => (i % 2 ? 9 : -9), duration: 0.35, repeat: 3, yoyo: true, ease: "sine.inOut", stagger: 0.12 }, 0)
      .to(els, { opacity: 0, duration: 0.3, stagger: 0.12 }, 1.2),
};

export function PestMotion({ kind }: { kind: PestKind }) {
  const ref = useRef<HTMLSpanElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const busy = useRef(false);

  const run = useCallback(async () => {
    const host = ref.current;
    if (!host || busy.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    busy.current = true;
    try {
      const { gsap } = await import("gsap"); // loaded only when a visitor first interacts
      const els = Array.from(host.querySelectorAll<HTMLElement>("img"));
      const width = host.parentElement?.clientWidth ?? 300;
      timeline.current?.kill();
      timeline.current = escapes[kind](gsap, els, width)
        .set(els, { x: 0, y: 0, rotation: 0, scaleX: 1 }, "+=0.9")
        .to(els, { opacity: 1, duration: 0.5 })
        .eventCallback("onComplete", () => { busy.current = false; });
    } catch {
      busy.current = false;
    }
  }, [kind]);

  useEffect(() => {
    // The whole service card is the hover / tap / keyboard-focus target.
    const card = ref.current?.closest("[data-pest-card]");
    if (!card) return;
    const events = ["pointerenter", "pointerdown", "focusin"] as const;
    events.forEach((e) => card.addEventListener(e, run));
    return () => {
      events.forEach((e) => card.removeEventListener(e, run));
      timeline.current?.kill();
      busy.current = false;
    };
  }, [run]);

  const name = `pests/${kind}` as const;
  const [width, height] = sizes[name];
  return (
    <span ref={ref} className={`pest pest-${kind}`} aria-hidden="true">
      {Array.from({ length: kind === "ant" ? 3 : 1 }, (_, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={i} src={`/images/${name}.webp`} width={width} height={height} alt="" loading="lazy" draggable={false} />
      ))}
    </span>
  );
}
