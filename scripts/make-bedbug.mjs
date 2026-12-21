// Draws the bed bug's body (top view, head up) and renders it to public/images/pests/bedbug-body.webp.
// The legs and antennae are separate vector shapes in src/components/services/BedBugCrawler.tsx, so they can move.
// This is an original drawing, not a photograph or generated image.  Run: node scripts/make-bedbug.mjs
import sharp from "sharp";

const W = 200, H = 260;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W * 2}" height="${H * 2}" viewBox="0 0 ${W} ${H}">
<defs>
  <radialGradient id="abd" cx="46%" cy="34%" r="78%">
    <stop offset="0" stop-color="#c76a2a"/><stop offset=".4" stop-color="#9c4418"/><stop offset=".8" stop-color="#6e2c10"/><stop offset="1" stop-color="#43180a"/>
  </radialGradient>
  <radialGradient id="pro" cx="50%" cy="30%" r="80%">
    <stop offset="0" stop-color="#d27632"/><stop offset=".6" stop-color="#9c4519"/><stop offset="1" stop-color="#6a2b10"/>
  </radialGradient>
  <radialGradient id="head" cx="50%" cy="35%" r="75%">
    <stop offset="0" stop-color="#c8692a"/><stop offset="1" stop-color="#6f2d11"/>
  </radialGradient>
  <linearGradient id="gloss" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/>
  </linearGradient>
  <filter id="grain" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 .25  0 0 0 0 .1  0 0 0 0 .02  0 0 0 .9 -.28" result="speck"/>
    <feComposite in="speck" in2="SourceGraphic" operator="in" result="s2"/>
    <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="s2"/></feMerge>
  </filter>
  <filter id="soft"><feGaussianBlur stdDeviation="2.2"/></filter>
  <clipPath id="clipAbd"><path d="M100 82 C142 80 156 118 154 156 C152 200 128 226 100 228 C72 226 48 200 46 156 C44 118 58 80 100 82Z"/></clipPath>
</defs>
<!-- soft contact shadow -->
<ellipse cx="104" cy="158" rx="56" ry="76" fill="#000" opacity=".22" filter="url(#soft)"/>
<g filter="url(#grain)">
  <!-- abdomen: flat oval with rounded rear -->
  <path d="M100 82 C142 80 156 118 154 156 C152 200 128 226 100 228 C72 226 48 200 46 156 C44 118 58 80 100 82Z" fill="url(#abd)" stroke="#47190a" stroke-width="2.2"/>
  <g clip-path="url(#clipAbd)" fill="none" stroke-linecap="round">
    <!-- segment bands, darker on the hind edge of each plate -->
    <path d="M52 124 Q100 138 148 124" stroke="#43190a" stroke-width="2.4" opacity=".75"/>
    <path d="M47 144 Q100 160 153 144" stroke="#43190a" stroke-width="2.4" opacity=".75"/>
    <path d="M46 165 Q100 182 154 165" stroke="#43190a" stroke-width="2.4" opacity=".75"/>
    <path d="M50 187 Q100 204 150 187" stroke="#43190a" stroke-width="2.4" opacity=".7"/>
    <path d="M60 208 Q100 222 140 208" stroke="#43190a" stroke-width="2.2" opacity=".65"/>
    <path d="M52 130 Q100 144 148 130" stroke="#e59a52" stroke-width="1.3" opacity=".45"/>
    <path d="M47 150 Q100 166 153 150" stroke="#e59a52" stroke-width="1.3" opacity=".45"/>
    <path d="M46 171 Q100 188 154 171" stroke="#e59a52" stroke-width="1.3" opacity=".4"/>
    <!-- side rim (connexivum) with pale-and-dark stripes -->
    <path d="M47 130 C44 160 52 196 74 218" stroke="#e3a35e" stroke-width="3" opacity=".5"/>
    <path d="M153 130 C156 160 148 196 126 218" stroke="#e3a35e" stroke-width="3" opacity=".5"/>
  </g>
  <!-- gloss on the abdomen -->
  <path d="M70 100 C92 92 118 96 128 116 C112 112 88 112 70 100Z" fill="url(#gloss)"/>
    <!-- pronotum with the small wing pads -->
  <path d="M60 96 C62 78 78 70 88 68 Q100 76 112 68 C122 70 138 78 140 96 C128 104 114 108 100 108 C86 108 72 104 60 96Z" fill="url(#pro)" stroke="#47190a" stroke-width="2"/>
  <path d="M62 98 C54 104 52 116 58 124 C66 118 72 108 72 104Z" fill="#8e3d16" stroke="#47190a" stroke-width="1.6"/>
  <path d="M138 98 C146 104 148 116 142 124 C134 118 128 108 128 104Z" fill="#8e3d16" stroke="#47190a" stroke-width="1.6"/>
  <path d="M74 84 Q100 76 126 84" fill="none" stroke="#f0b277" stroke-width="2" opacity=".4" stroke-linecap="round"/>
  <path d="M100 70 L100 106" stroke="#5a2410" stroke-width="1.4" opacity=".5"/>
  <!-- head, eyes -->
  <path d="M84 70 C84 50 90 38 100 36 C110 38 116 50 116 70 Z" fill="url(#head)" stroke="#47190a" stroke-width="2"/>
  <ellipse cx="85" cy="56" rx="5.2" ry="6.4" fill="#2a0c06"/><ellipse cx="115" cy="56" rx="5.2" ry="6.4" fill="#2a0c06"/>
  <ellipse cx="83.6" cy="54" rx="1.7" ry="2" fill="#fff" opacity=".55"/><ellipse cx="113.6" cy="54" rx="1.7" ry="2" fill="#fff" opacity=".55"/>
  <path d="M95 44 Q100 40 105 44" fill="none" stroke="#f2b983" stroke-width="1.4" opacity=".5" stroke-linecap="round"/>
</g>
<!-- fine golden hairs along the edge -->
<g stroke="#e0a85d" stroke-width=".9" opacity=".55" stroke-linecap="round" fill="none">
  ${Array.from({ length: 46 }, (_, i) => {
    const a = (i / 46) * Math.PI * 2, cx = 100, cy = 156, rx = 54, ry = 73;
    const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
    if (y < 96) return "";
    return `<path d="M${x.toFixed(1)} ${y.toFixed(1)} l${(Math.cos(a) * 4.5).toFixed(1)} ${(Math.sin(a) * 4.5).toFixed(1)}"/>`;
  }).join("")}
</g>
</svg>`;
await sharp(Buffer.from(svg)).webp({ quality: 90, alphaQuality: 100 }).toFile("public/images/pests/bedbug-body.webp");
console.log("wrote bedbug-body.webp", W * 2, H * 2);
