import sizes from "@/data/image-sizes.json";

export type ImageName = keyof typeof sizes;

interface PhotoProps {
  name: ImageName;
  alt: string;
  /** CSS sizes attribute, so phones download the 720px variant. */
  sizes?: string;
  priority?: boolean;
  className?: string;
}

export function Photo({ name, alt, sizes: sizesAttr = "100vw", priority = false, className }: PhotoProps) {
  const [width, height] = sizes[name];
  return (
    // Images are pre-optimised for static export, so next/image is not needed.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/images/${name}.webp`}
      srcSet={`/images/${name}-sm.webp ${Math.min(720, width)}w, /images/${name}.webp ${width}w`}
      sizes={sizesAttr}
      width={width}
      height={height}
      alt={alt}
      className={className}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
    />
  );
}
