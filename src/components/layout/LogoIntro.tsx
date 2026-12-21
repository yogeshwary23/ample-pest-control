import { company } from "@/data/company";

/**
 * First-visit intro screen: the logo fades in on a soft green/cream backdrop (pure CSS), holds briefly, then glides
 * into the header while the backdrop dissolves. The glide is started by the small script in the layout, not by
 * React, so it begins on time even while the page is still hydrating. Only transform and opacity animate.
 * The markup is hidden unless that script sets `data-intro` on <html> (first entry of a session, no reduced motion).
 */
export function LogoIntro() {
  return (
    <div className="intro" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="intro-logo" src={company.logoPath} alt="" fetchPriority="high" decoding="async" />
    </div>
  );
}
