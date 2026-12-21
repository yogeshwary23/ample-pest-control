import { Reveal } from "@/components/animations/Reveal";

/** The one closing tagline, rendered by the root layout directly above the footer on every page. */
export function TaglineBand() {
  return (
    <div className="tagline-wrap">
    <section className="tagline-band" aria-labelledby="tagline-title">
      <svg className="tb-curve tb-curve-a" viewBox="0 0 600 200" aria-hidden="true" preserveAspectRatio="none">
        <path d="M0 200C120 80 340 20 600 36" fill="none" stroke="#a6ce39" strokeWidth="2" strokeOpacity=".55" />
        <path d="M0 170C140 70 360 10 600 8" fill="none" stroke="#a6ce39" strokeWidth="1.2" strokeOpacity=".3" />
      </svg>
      <svg className="tb-curve tb-curve-b" viewBox="0 0 600 200" aria-hidden="true" preserveAspectRatio="none">
        <path d="M600 0C480 120 260 180 0 164" fill="none" stroke="#a6ce39" strokeWidth="2" strokeOpacity=".55" />
        <path d="M600 28C470 140 250 192 0 190" fill="none" stroke="#a6ce39" strokeWidth="1.2" strokeOpacity=".3" />
      </svg>
      <svg className="tb-leaf tb-leaf-a" viewBox="0 0 120 60" aria-hidden="true"><path d="M2 30C30-6 90-6 118 30 90 66 30 66 2 30Z" fill="#a6ce39" /><path d="M6 30H112" stroke="#0f2f21" strokeOpacity=".35" strokeWidth="2" /></svg>
      <svg className="tb-leaf tb-leaf-b" viewBox="0 0 120 60" aria-hidden="true"><path d="M2 30C30-6 90-6 118 30 90 66 30 66 2 30Z" fill="#a6ce39" /><path d="M6 30H112" stroke="#0f2f21" strokeOpacity=".35" strokeWidth="2" /></svg>
      <Reveal className="tb-inner">
        <h2 id="tagline-title">Let&apos;s Make Your Space Pest-Free.</h2>
        <p>Tell us what is troubling you and where. We will take it from there.</p>
      </Reveal>
    </section>
    </div>
  );
}
