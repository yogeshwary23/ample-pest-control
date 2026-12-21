import { HeroAnimation } from "@/components/home/HeroAnimation";

/**
 * Hero artwork composed from licensed photographs (scripts/render-hero): a home inside a
 * protective shield, pests outside it. The flying insects are a separate layer so they can hover.
 * It is shown while the 3D film (src/hero3d) loads, and instead of it where 3D is not suitable.
 */
const LAYERS = ["scene", "flyers"] as const;

export function HeroVisual() {
  return (
    <HeroAnimation label="A home and garden inside a glowing protective shield, with mosquitoes, cockroaches, termites and ants kept outside it">
      {LAYERS.map((layer) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={layer} className={`hero-layer hero-layer-${layer}`} alt="" width={2400} height={1200}
          src={`/images/hero/hero-${layer}.webp`}
          srcSet={`/images/hero/hero-${layer}-sm.webp 1200w, /images/hero/hero-${layer}.webp 2400w`}
          sizes="(max-width: 899px) 160vw, 100vw"
          loading="eager" decoding="async" />
      ))}
    </HeroAnimation>
  );
}
