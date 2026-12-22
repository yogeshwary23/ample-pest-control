import type { Metadata, Viewport } from "next";
import "@fontsource-variable/manrope";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/plus-jakarta-sans";
import "@/styles/tokens.css";
import "@/styles/base.css";
import "@/styles/components.css";
import "@/styles/pages.css";
import { company, contact } from "@/data/company";
import { Header } from "@/components/layout/Header";
import { TopBar } from "@/components/layout/TopBar";
import { Logo } from "@/components/layout/Logo";
import { Footer } from "@/components/layout/Footer";
import { TaglineBand } from "@/components/layout/TaglineBand";
import { LogoIntro } from "@/components/layout/LogoIntro";
import { FloatingActions } from "@/components/layout/FloatingActions";

export const metadata: Metadata = {
  metadataBase: new URL(company.siteUrl),
  title: `Pest Control Services in Pune | ${company.name}`,
  description: company.description,
};

export const viewport: Viewport = { themeColor: "#0f2f21" };

const localBusiness = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: company.name,
  description: company.description,
  url: company.siteUrl,
  telephone: contact.phones.map((p) => `+91${p}`),
  email: contact.email,
  image: `${company.siteUrl}/images/og-image.jpg`,
  logo: `${company.siteUrl}${company.logoPath}`,
  address: {
    "@type": "PostalAddress",
    streetAddress: contact.addressLines.slice(0, 4).join(" ").replace(/,$/, ""),
    addressLocality: `${contact.locality}, ${company.city}`,
    addressRegion: company.region,
    postalCode: contact.postalCode,
    addressCountry: "IN",
  },
  areaServed: [
    { "@type": "City", name: company.city },
    { "@type": "City", name: "Pimpri-Chinchwad" },
    { "@type": "AdministrativeArea", name: "Pune District" },
  ],
};

/* First entry of a session on the Home page only (never on other pages or with reduced motion). Plain script so the intro does not wait for React. */
const INTRO_SCRIPT = `(function(){try{
var d=document.documentElement;
if(!/^\\/(index\\.html)?$/.test(location.pathname)||sessionStorage.getItem("apcs-intro")||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
sessionStorage.setItem("apcs-intro","1");d.setAttribute("data-intro","");
var over=false;
function end(){if(over)return;over=true;d.removeAttribute("data-intro");dispatchEvent(new Event("apcs:intro-done"))}
setTimeout(end,5000);
function go(){
var s=document.querySelector(".intro"),m=document.querySelector(".intro-logo"),t=document.querySelector(".header .logo img");
if(!m||!t){return setTimeout(go,40)}
if(!m.animate)return end();
var a=m.getBoundingClientRect(),b=t.getBoundingClientRect();
if(!a.width||!b.width)return end();
var dx=b.left+b.width/2-(a.left+a.width/2),dy=b.top+b.height/2-(a.top+a.height/2),k=b.width/a.width,D=900;
var g=m.animate([{transform:"translate3d(0,0,0) scale(1)"},{transform:"translate3d("+dx+"px,"+dy+"px,0) scale("+k+")"}],{duration:D,easing:"cubic-bezier(0.65,0,0.35,1)",fill:"forwards"});
s.animate([{opacity:1},{opacity:0}],{duration:D*0.6,delay:D*0.4,easing:"ease-out",fill:"forwards"});
g.finished.then(end,end)}
setTimeout(go,Math.max(0,1150-performance.now()));
}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>
        {/* Runs before the first paint: show the intro on the first entry of a session, never with reduced motion. */}
        <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
        <LogoIntro />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusiness) }} />
        <a href="#main" className="skip-link">Skip to content</a>
        <div className="site-header">
          <TopBar />
          <Header logo={<Logo />} />
        </div>
        <main id="main">{children}</main>
        <TaglineBand />
        <Footer />
        <FloatingActions />
      </body>
    </html>
  );
}
