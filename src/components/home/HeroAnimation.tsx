"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { introDone } from "@/lib/intro";
import { HeroCaptions } from "@/components/home/HeroCaptions";

type Hero = NonNullable<Awaited<ReturnType<typeof import("@/hero3d/engine.js").createHero>>>;

const WIDE = "(min-width: 900px)";
/** Longest one attempt at building the film may take before it is abandoned and retried. */
const BUILD_TIMEOUT = 12000;
/** Beside the tagline on wide screens, centred where the art sits below it. */
const focusFor = (wide: boolean) => (wide ? { x: 0.66, y: 0.44, width: 0.6 } : { x: 0.5, y: 0.5, width: 1 });

/**
 * False only where the visitor asked for less motion or data, or the device is very small.
 * WebGL support itself is not probed here: a throw-away test context made a cold GPU look unsupported on the very
 * first visit (so the still artwork stayed until a refresh). The real renderer is the test: if it cannot be
 * created, `createHero` throws and the still artwork stays.
 */
function canRender() {
  const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  return !(nav.connection?.saveData || (nav.deviceMemory ?? 8) < 4);
}

/**
 * The hero art. A poster of the film's first frame (the cockroaches, already running) is in the page, and the film
 * takes over from it. `children` is the earlier still artwork, kept for visitors who cannot or should
 * not play the film.
 */
export function HeroAnimation({ children, label }: { children: ReactNode; label: string }) {
  const stage = useRef<HTMLDivElement>(null);
  const hero = useRef<Hero | null>(null);
  const paused = useRef(false);
  const visible = useRef(true);
  const [mode, setMode] = useState<"loading" | "live" | "still">("loading");
  const [caption, setCaption] = useState("");
  const [isPaused, setPaused] = useState(false);

  useEffect(() => {
    const container = stage.current;
    if (!container) return;
    let stopped = false;
    const wide = window.matchMedia(WIDE);

    const sync = () => {
      if (visible.current && !document.hidden && !paused.current) hero.current?.play();
      else hero.current?.pause();
    };
    let failed = false;
    const fail = () => {
      // A film that was already replaced or unmounted (React Strict Mode builds one in development) must never
      // switch the live page to the still artwork when its own WebGL context is released.
      if (stopped) return;
      failed = true;
      hero.current?.dispose();
      hero.current = null;
      setMode("still");
    };
    // One attempt at building the film. It gives up after `BUILD_TIMEOUT` (a first visit can hang on a chunk or
    // texture that never arrives, which used to leave the poster frozen until a refresh); a late result is disposed.
    const build = () => {
      let abandoned = false;
      const attempt = import("@/hero3d/engine.js").then(({ createHero }) =>
        createHero({ container, tier: wide.matches ? 0 : 1, focus: focusFor(wide.matches), onFail: fail, onCaption: setCaption, stopped: () => stopped || abandoned }));
      let timer: ReturnType<typeof setTimeout>;
      const timeout = new Promise<never>((_, reject) => {
        timer = setTimeout(() => { abandoned = true; reject(new Error("Hero animation timed out")); }, BUILD_TIMEOUT);
      });
      attempt.then((late) => { if (abandoned) late?.dispose(); }, () => {});
      return Promise.race([attempt, timeout]).finally(() => clearTimeout(timer));
    };
    const start = async () => {
      try {
        if (!canRender()) return setMode("still");
        let created: Hero | null | undefined;
        try {
          created = await build();
        } catch (first) {
          // A first visit can meet a transient failure (a texture request or the GPU still waking up). One clean retry.
          if (stopped) return;
          container.replaceChildren();
          console.warn("Hero animation retrying", first);
          created = await build();
        }
        if (!created) return;
        if (stopped) return created.dispose();
        // Everything is built while the logo intro plays; the film starts the moment the intro ends.
        // `hero.current` is only set afterwards so that visibility changes cannot start the film early.
        await introDone();
        if (stopped || failed) return created.dispose();
        hero.current = created;
        setMode("live");
        sync();
      } catch (error) {
        if (stopped) return;
        // The still artwork is already on screen, so a failure only needs to be noted.
        console.warn("Hero animation unavailable", error);
        container.replaceChildren();
        setMode("still");
      }
    };
    // Begin as soon as the component mounts: the poster is already on screen, so nothing waits for `load`.
    // Starting in a microtask lets React's development double-mount (mount, clean up, mount) settle first, so only
    // one film is ever built instead of two racing for the same container.
    queueMicrotask(() => { if (!stopped) start(); });

    const observer = new IntersectionObserver(([entry]) => {
      visible.current = entry.isIntersecting;
      sync();
    });
    observer.observe(container);
    const refocus = () => hero.current?.setFocus(focusFor(wide.matches));
    wide.addEventListener("change", refocus);
    document.addEventListener("visibilitychange", sync);

    return () => {
      stopped = true;
      observer.disconnect();
      wide.removeEventListener("change", refocus);
      document.removeEventListener("visibilitychange", sync);
      hero.current?.dispose();
      hero.current = null;
    };
  }, []);

  const toggle = () => {
    paused.current = !isPaused;
    setPaused(!isPaused);
    if (isPaused) hero.current?.play();
    else hero.current?.pause();
  };

  const live = mode === "live";
  return (
    <>
      <div className={`hero-art${live ? " is-live" : ""}${mode === "still" ? "" : " has-captions"}`} role="img" aria-label={mode === "still" ? label : "An animation of cockroaches, termites, mosquitoes and ants at work in a home, followed by a green protective shield forming around the house that stops each of them outside"}>
        {mode === "still" ? children : (
          <picture>
            {/* Visitors who ask for less motion get the still artwork straight away. */}
            <source media="(prefers-reduced-motion: reduce)" srcSet="/images/hero/hero-scene-sm.webp" />
            <source media={WIDE} srcSet="/hero3d/poster.webp" />
            <img className="hero-poster" alt="" src="/hero3d/poster-sm.webp" fetchPriority="high" />
          </picture>
        )}
        <div className="hero-stage" ref={stage} />
      </div>
      <div className="hero-controls">
        {live && (
          <button type="button" className="hero-motion" onClick={toggle} aria-label={isPaused ? "Play animation" : "Pause animation"}>
            {isPaused ? <Play aria-hidden size={18} /> : <Pause aria-hidden size={18} />}
          </button>
        )}
      </div>
      {/* Present before the film starts, so the space it needs on small screens never shifts the page. */}
      {mode !== "still" && <HeroCaptions active={live ? caption : ""} />}
    </>
  );
}
