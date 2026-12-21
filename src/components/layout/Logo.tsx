import fs from "node:fs";
import path from "node:path";
import Link from "next/link";
import { company } from "@/data/company";

/**
 * Server component. At build time it checks for the real logo file:
 * present: rendered untouched at its original proportions; absent: a labelled placeholder.
 */
function imageSize(data: Buffer) {
  // PNG: width and height sit in the IHDR chunk.
  if (data.subarray(1, 4).toString() === "PNG") return { width: data.readUInt32BE(16), height: data.readUInt32BE(20) };
  // JPEG (even if named .png): walk the segments to the start-of-frame marker.
  for (let i = 2; i + 9 < data.length && data[i] === 0xff; i += 2 + data.readUInt16BE(i + 2)) {
    const marker = data[i + 1];
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker))
      return { width: data.readUInt16BE(i + 7), height: data.readUInt16BE(i + 5) };
  }
  throw new Error(`${company.logoPath} must be a PNG or JPEG image.`);
}

function readLogo() {
  const file = path.join(process.cwd(), "public", company.logoPath);
  return fs.existsSync(file) ? imageSize(fs.readFileSync(file)) : null;
}

export function Logo({ onDark = false }: { onDark?: boolean }) {
  const size = readLogo();
  // The mark reads "Apcs", so the full company name sits beside it.
  const name = <span className="logo-name">Ample Pest Control<small>Services</small></span>;
  return (
    <Link href="/" className={`logo${onDark ? " logo-on-dark" : ""}`} aria-label={`${company.name} - home`}>
      {size ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={company.logoPath} width={size.width} height={size.height} alt="" />
          {name}
        </>
      ) : (
        <span className="logo-placeholder">
          <span className="logo-box" aria-hidden="true">LOGO</span>
          {name}
        </span>
      )}
    </Link>
  );
}
