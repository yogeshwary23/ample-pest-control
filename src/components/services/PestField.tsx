"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { startCrawlers, type Cast, type CrawlerOptions } from "./crawler-engine";

/**
 * The ambient pests for the other service pages: mosquito, ant, fly, rodent, termite and spider. Each page gets
 * its own species, drawn for that page, and moved by the same engine as the cockroaches and bed bugs
 * (crawler-engine.ts). The ants are a real photograph; the others are original vector drawings whose legs, wings
 * and tails are animated with CSS transforms. Nothing runs with reduced motion, and the layer ignores the pointer.
 */

export type Species = "mosquito" | "ant" | "fly" | "rodent" | "termite" | "spider";

type Art = (id: string) => ReactNode;
type Spec = {
  w: number; h: number; pivot: { x: number; y: number };
  forward: number; // direction the artwork faces, in radians
  cast: Cast[];
  options: Omit<CrawlerOptions, "cast" | "forward">;
  art: Art;
  vars?: CSSProperties; // stroke colours for the limbs
};

const UP = -Math.PI / 2;
const mirror = (x: number, w: number) => w - x;

/** One limb: an outline stroke under a lighter core stroke, swinging about its joint. */
function Limb({ from, via, to, group, amp = 8, cls = "" }: { from: [number, number]; via: [number, number]; to: [number, number]; group: "a" | "b"; amp?: number; cls?: string }) {
  const d = `M${from[0]} ${from[1]} L${via[0]} ${via[1]} L${to[0]} ${to[1]}`;
  return (
    <g className={`pa-limb pa-${group} ${cls}`} style={{ transformOrigin: `${from[0]}px ${from[1]}px`, ["--amp" as string]: `${amp}deg` }}>
      <path d={d} className="pa-edge" /><path d={d} className="pa-core" />
    </g>
  );
}
/** A left leg and its mirror image on the right, stepping in the opposite phase. */
const Pair = ({ w, from, via, to, group, amp, cls }: { w: number; from: [number, number]; via: [number, number]; to: [number, number]; group: "a" | "b"; amp?: number; cls?: string }) => (
  <>
    <Limb from={from} via={via} to={to} group={group} amp={amp} cls={cls} />
    <Limb from={[mirror(from[0], w), from[1]]} via={[mirror(via[0], w), via[1]]} to={[mirror(to[0], w), to[1]]} group={group === "a" ? "b" : "a"} amp={amp} cls={cls} />
  </>
);
const Wing = ({ d, ox, oy, amp, flip = false }: { d: string; ox: number; oy: number; amp: number; flip?: boolean }) => (
  <g className="pa-wing" style={{ transformOrigin: `${ox}px ${oy}px`, ["--amp" as string]: `${flip ? -amp : amp}deg` }}>
    <path d={d} className="pa-wing-fill" />
  </g>
);

const SPECIES: Record<Species, Spec> = {
  /* ---------------------------------------------------------------- mosquitoes */
  mosquito: {
    w: 120, h: 200, pivot: { x: 60, y: 100 }, forward: UP,
    vars: { ["--edge" as string]: "#1c1a18", ["--core" as string]: "#4a4540", ["--ew" as string]: "2.2", ["--cw" as string]: "1.1" },
    cast: [
      { kind: "across", base: 105, size: 0.3, gait: 0.06, first: 800 },
      { kind: "diagonal", base: 135, size: 0.27, gait: 0.055, first: 2800 },
      { kind: "down", base: 90, size: 0.32, gait: 0.065, first: 5200 },
      { kind: "across", base: 150, size: 0.26, gait: 0.05, first: 7600 },
      { kind: "diagonal", base: 112, size: 0.29, gait: 0.06, first: 10200 },
    ],
    options: { limit: [4, 5], away: [3, 9], pause: [0.7, 2.4], between: [2.6, 5], wander: { amp: 1.3, freq: 2.6, turn: 5, land: 0.25 } },
    art: (id) => (
      <>
        <defs>
          <linearGradient id={`${id}ab`} x1="0" x2="1"><stop offset="0" stopColor="#2a221c" /><stop offset=".5" stopColor="#4b3c30" /><stop offset="1" stopColor="#241d18" /></linearGradient>
          <radialGradient id={`${id}th`} cx="45%" cy="35%" r="75%"><stop offset="0" stopColor="#6b5744" /><stop offset="1" stopColor="#2b211a" /></radialGradient>
        </defs>
        <Wing d="M55 86 C36 92 14 122 12 156 C32 148 50 122 58 94Z" ox={55} oy={86} amp={11} />
        <Wing d="M65 86 C84 92 106 122 108 156 C88 148 70 122 62 94Z" ox={65} oy={86} amp={11} flip />
        <Limb from={[55, 88]} via={[30, 100]} to={[14, 150]} group="a" amp={4} cls="pa-dangle" />
        <Limb from={[55, 92]} via={[36, 120]} to={[28, 176]} group="b" amp={4} cls="pa-dangle" />
        <Limb from={[57, 95]} via={[46, 130]} to={[44, 192]} group="a" amp={4} cls="pa-dangle" />
        <Limb from={[65, 88]} via={[90, 100]} to={[106, 150]} group="b" amp={4} cls="pa-dangle" />
        <Limb from={[65, 92]} via={[84, 120]} to={[92, 176]} group="a" amp={4} cls="pa-dangle" />
        <Limb from={[63, 95]} via={[74, 130]} to={[76, 192]} group="b" amp={4} cls="pa-dangle" />
        <path d="M60 100 C70 108 68 150 60 166 C52 150 50 108 60 100Z" fill={`url(#${id}ab)`} stroke="#150f0b" strokeWidth="1.2" />
        {[116, 130, 144].map((y) => <path key={y} d={`M${52 + (y - 116) * 0.12} ${y} Q60 ${y + 3} ${68 - (y - 116) * 0.12} ${y}`} stroke="#ece6d6" strokeWidth="2.4" fill="none" />)}
        <ellipse cx="60" cy="88" rx="13" ry="16" fill={`url(#${id}th)`} stroke="#150f0b" strokeWidth="1.2" />
        <path d="M60 74 L60 100" stroke="#d9cfb8" strokeWidth="1.6" opacity=".6" />
        <circle cx="60" cy="62" r="8" fill="#2a211a" stroke="#150f0b" strokeWidth="1" />
        <ellipse cx="55" cy="61" rx="3" ry="4" fill="#0e0907" /><ellipse cx="65" cy="61" rx="3" ry="4" fill="#0e0907" />
        <path d="M60 55 L60 14" stroke="#15100c" strokeWidth="2" strokeLinecap="round" />
        <path d="M56 56 L46 28 M64 56 L74 28" stroke="#3a312a" strokeWidth="1.2" fill="none" />
        <path d="M52 40 l-6 2 M50 34 l-6 1 M68 40 l6 2 M70 34 l6 1" stroke="#6b5f55" strokeWidth=".8" />
      </>
    ),
  },
  /* ---------------------------------------------------------------- ants (photograph) */
  ant: {
    w: 272, h: 212, pivot: { x: 150, y: 104 }, forward: Math.PI,
    cast: [
      // Two small trails (a leader and followers) and a loner.
      { kind: "across", base: 70, size: 0.14, gait: 0.12, first: 700 },
      { kind: "across", base: 70, size: 0.13, gait: 0.12, first: 1500, group: 0 },
      { kind: "across", base: 68, size: 0.12, gait: 0.11, first: 2300, group: 0 },
      { kind: "across", base: 72, size: 0.13, gait: 0.12, first: 3100, group: 0 },
      { kind: "diagonal", base: 58, size: 0.14, gait: 0.13, first: 4200 },
      { kind: "diagonal", base: 58, size: 0.12, gait: 0.12, first: 5000, group: 4 },
      { kind: "diagonal", base: 56, size: 0.13, gait: 0.12, first: 5800, group: 4 },
      { kind: "down", base: 80, size: 0.13, gait: 0.1, first: 7600 },
    ],
    options: { limit: [6, 8], away: [5, 14], pause: [0.3, 0.9], between: [2, 4.5], wander: { amp: 0.6, freq: 2, turn: 3.5, land: 0 } },
    art: () => (
      // eslint-disable-next-line @next/next/no-img-element
      <img className="pa-photo" src="/images/pests/ant.webp" alt="" width={272} height={212} decoding="async" />
    ),
  },
  /* ---------------------------------------------------------------- houseflies */
  fly: {
    w: 140, h: 190, pivot: { x: 70, y: 95 }, forward: UP,
    vars: { ["--edge" as string]: "#0e0d0b", ["--core" as string]: "#2c2a26", ["--ew" as string]: "3", ["--cw" as string]: "1.5" },
    cast: [
      { kind: "across", base: 175, size: 0.27, gait: 0.05, first: 700 },
      { kind: "diagonal", base: 210, size: 0.25, gait: 0.045, first: 2600 },
      { kind: "down", base: 150, size: 0.28, gait: 0.05, first: 4800 },
      { kind: "across", base: 230, size: 0.24, gait: 0.045, first: 7200 },
      { kind: "diagonal", base: 165, size: 0.27, gait: 0.05, first: 9600 },
    ],
    options: { limit: [4, 5], away: [4, 10], pause: [0.6, 2], between: [1.8, 4], wander: { amp: 2.1, freq: 5, turn: 9, land: 0.55 } },
    art: (id) => (
      <>
        <defs>
          <radialGradient id={`${id}ey`} cx="40%" cy="35%" r="70%"><stop offset="0" stopColor="#e9533b" /><stop offset=".6" stopColor="#a5281b" /><stop offset="1" stopColor="#5c120b" /></radialGradient>
          <linearGradient id={`${id}ab`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7a6f58" /><stop offset=".55" stopColor="#4b4434" /><stop offset="1" stopColor="#2f2a20" /></linearGradient>
          <radialGradient id={`${id}th`} cx="40%" cy="30%" r="80%"><stop offset="0" stopColor="#8b8878" /><stop offset="1" stopColor="#46433a" /></radialGradient>
        </defs>
        <Wing d="M60 76 C30 80 16 128 22 172 C48 158 64 120 68 84Z" ox={60} oy={76} amp={9} />
        <Wing d="M80 76 C110 80 124 128 118 172 C92 158 76 120 72 84Z" ox={80} oy={76} amp={9} flip />
        <Pair w={140} from={[58, 72]} via={[38, 56]} to={[28, 36]} group="a" amp={7} cls="pa-dangle" />
        <Pair w={140} from={[56, 82]} via={[30, 84]} to={[16, 106]} group="b" amp={7} cls="pa-dangle" />
        <Pair w={140} from={[58, 94]} via={[38, 112]} to={[30, 140]} group="a" amp={7} cls="pa-dangle" />
        <ellipse cx="70" cy="126" rx="20" ry="36" fill={`url(#${id}ab)`} stroke="#12100c" strokeWidth="1.4" />
        {[112, 124, 136, 148].map((y) => <path key={y} d={`M52 ${y} Q70 ${y + 5} 88 ${y}`} stroke="#d2c79a" strokeWidth="2" fill="none" opacity=".35" />)}
        <ellipse cx="70" cy="80" rx="21" ry="24" fill={`url(#${id}th)`} stroke="#12100c" strokeWidth="1.4" />
        {[58, 65, 75, 82].map((x) => <path key={x} d={`M${x} 62 L${x + (x < 70 ? -2 : 2)} 98`} stroke="#1d1b16" strokeWidth="3" opacity=".85" />)}
        <ellipse cx="70" cy="50" rx="14" ry="12" fill="#a89b78" stroke="#12100c" strokeWidth="1.2" />
        <circle cx="58" cy="48" r="9" fill={`url(#${id}ey)`} stroke="#2d0906" strokeWidth=".8" /><circle cx="82" cy="48" r="9" fill={`url(#${id}ey)`} stroke="#2d0906" strokeWidth=".8" />
        <circle cx="55" cy="44" r="2.4" fill="#fff" opacity=".5" /><circle cx="79" cy="44" r="2.4" fill="#fff" opacity=".5" />
        <path d="M66 40 L64 28 M74 40 L76 28" stroke="#1d1b16" strokeWidth="1.6" />
      </>
    ),
  },
  /* ---------------------------------------------------------------- rodents */
  rodent: {
    w: 120, h: 230, pivot: { x: 60, y: 105 }, forward: UP,
    vars: { ["--edge" as string]: "#5a4a44", ["--core" as string]: "#c2a29a", ["--ew" as string]: "7", ["--cw" as string]: "4.4" },
    cast: [
      { kind: "across", base: 190, size: 0.3, gait: 0.1, first: 1500 },
      { kind: "diagonal", base: 150, size: 0.27, gait: 0.12, first: 6500 },
      { kind: "down", base: 225, size: 0.25, gait: 0.09, first: 11500 },
    ],
    options: { limit: [2, 3], away: [10, 24], pause: [0.5, 1.6], between: [1.6, 3.4], wander: { amp: 0.35, freq: 1.6, turn: 3.2, land: 0 } },
    art: (id) => (
      <>
        <defs>
          <radialGradient id={`${id}fur`} cx="46%" cy="34%" r="78%"><stop offset="0" stopColor="#aaa39a" /><stop offset=".6" stopColor="#7b756c" /><stop offset="1" stopColor="#4d4842" /></radialGradient>
        </defs>
        <g className="pa-tail" style={{ transformOrigin: "60px 150px", ["--amp" as string]: "13deg" }}>
          <path d="M60 150 C48 176 80 196 66 224" className="pa-tail-edge" /><path d="M60 150 C48 176 80 196 66 224" className="pa-tail-core" />
        </g>
        <Pair w={120} from={[40, 84]} via={[28, 80]} to={[22, 92]} group="a" amp={14} />
        <Pair w={120} from={[38, 128]} via={[24, 136]} to={[22, 152]} group="b" amp={14} />
        <ellipse cx="60" cy="112" rx="28" ry="48" fill={`url(#${id}fur)`} stroke="#3a3530" strokeWidth="1.6" />
        <path d="M60 70 L60 160" stroke="#5c564e" strokeWidth="2" opacity=".35" />
        <ellipse cx="60" cy="56" rx="17" ry="25" fill={`url(#${id}fur)`} stroke="#3a3530" strokeWidth="1.6" />
        <circle cx="44" cy="58" r="9.5" fill="#8d877e" stroke="#3a3530" strokeWidth="1.2" /><circle cx="76" cy="58" r="9.5" fill="#8d877e" stroke="#3a3530" strokeWidth="1.2" />
        <circle cx="44" cy="58" r="5.4" fill="#d8a29f" /><circle cx="76" cy="58" r="5.4" fill="#d8a29f" />
        <circle cx="60" cy="32" r="3.4" fill="#d79a98" />
        <circle cx="52" cy="46" r="2.3" fill="#0d0b0a" /><circle cx="68" cy="46" r="2.3" fill="#0d0b0a" />
        <path d="M54 36 L36 30 M54 38 L34 38 M54 40 L36 47 M66 36 L84 30 M66 38 L86 38 M66 40 L84 47" stroke="#e8e2da" strokeWidth=".8" opacity=".75" />
      </>
    ),
  },
  /* ---------------------------------------------------------------- termites */
  termite: {
    w: 80, h: 150, pivot: { x: 40, y: 80 }, forward: UP,
    vars: { ["--edge" as string]: "#8a6a34", ["--core" as string]: "#d9bd84", ["--ew" as string]: "3.2", ["--cw" as string]: "1.6" },
    cast: [
      { kind: "across", base: 58, size: 0.3, gait: 0.2, first: 900 },
      { kind: "down", base: 44, size: 0.27, gait: 0.24, first: 3300 },
      { kind: "diagonal", base: 70, size: 0.31, gait: 0.18, first: 5800 },
      { kind: "across", base: 38, size: 0.26, gait: 0.26, first: 8400 },
      { kind: "diagonal", base: 52, size: 0.29, gait: 0.21, first: 11000 },
    ],
    options: { limit: [4, 5], away: [5, 14], pause: [0.5, 1.6], between: [1.6, 3.4], wander: { amp: 0.4, freq: 1.8, turn: 3, land: 0 } },
    art: (id) => (
      <>
        <defs>
          <radialGradient id={`${id}ab`} cx="45%" cy="32%" r="80%"><stop offset="0" stopColor="#fbf1d2" /><stop offset=".65" stopColor="#e6d19b" /><stop offset="1" stopColor="#c6a965" /></radialGradient>
          <radialGradient id={`${id}hd`} cx="42%" cy="30%" r="80%"><stop offset="0" stopColor="#e3b36a" /><stop offset="1" stopColor="#a06c2c" /></radialGradient>
        </defs>
        <Pair w={80} from={[31, 50]} via={[14, 42]} to={[6, 54]} group="a" amp={9} />
        <Pair w={80} from={[28, 57]} via={[10, 60]} to={[4, 76]} group="b" amp={9} />
        <Pair w={80} from={[30, 63]} via={[15, 78]} to={[9, 100]} group="a" amp={9} />
        <ellipse cx="40" cy="100" rx="21" ry="38" fill={`url(#${id}ab)`} stroke="#8a6a34" strokeWidth="1.5" />
        {[78, 88, 98, 108, 118, 128].map((y) => <path key={y} d={`M21 ${y} Q40 ${y + 5} 59 ${y}`} stroke="#b89955" strokeWidth="1.2" fill="none" opacity=".7" />)}
        <ellipse cx="40" cy="57" rx="13" ry="10" fill="#efdca8" stroke="#8a6a34" strokeWidth="1.4" />
        <path d="M30 56 L50 56" stroke="#b89955" strokeWidth="1" opacity=".7" />
        <ellipse cx="40" cy="35" rx="11.5" ry="13.5" fill={`url(#${id}hd)`} stroke="#6b4a1e" strokeWidth="1.4" />
        <path d="M34 24 L31 16 M46 24 L49 16" stroke="#4d3212" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M35 27 Q27 17 21 8 Q17 3 14 0 M45 27 Q53 17 59 8 Q63 3 66 0" stroke="#8a6a34" strokeWidth="1.3" fill="none" />
        {[[28, 15], [24, 10], [20, 5], [52, 15], [56, 10], [60, 5]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.7" fill="#d9bd84" stroke="#8a6a34" strokeWidth=".6" />)}
      </>
    ),
  },
  /* ---------------------------------------------------------------- spiders */
  spider: {
    w: 160, h: 190, pivot: { x: 80, y: 92 }, forward: UP,
    vars: { ["--edge" as string]: "#150e08", ["--core" as string]: "#4a3320", ["--ew" as string]: "4", ["--cw" as string]: "2" },
    cast: [
      { kind: "across", base: 105, size: 0.3, gait: 0.16, first: 1200 },
      { kind: "down", base: 64, size: 0.27, gait: 0.22, first: 4000, mode: "drop" },
      { kind: "diagonal", base: 135, size: 0.32, gait: 0.14, first: 7000 },
      { kind: "across", base: 82, size: 0.26, gait: 0.19, first: 10800 },
    ],
    options: { limit: [3, 4], away: [8, 20], pause: [0.5, 1.6], between: [1.8, 3.6], wander: { amp: 0.3, freq: 1.5, turn: 3, land: 0 } },
    art: (id) => (
      <>
        <defs>
          <radialGradient id={`${id}ab`} cx="45%" cy="32%" r="80%"><stop offset="0" stopColor="#7a5a3a" /><stop offset=".55" stopColor="#4b3422" /><stop offset="1" stopColor="#241810" /></radialGradient>
          <radialGradient id={`${id}ce`} cx="45%" cy="30%" r="80%"><stop offset="0" stopColor="#5e4430" /><stop offset="1" stopColor="#2a1c12" /></radialGradient>
        </defs>
        <line className="pa-thread" x1="80" y1="140" x2="80" y2="5000" />
        <Pair w={160} from={[69, 56]} via={[44, 34]} to={[26, 10]} group="a" amp={10} />
        <Pair w={160} from={[67, 63]} via={[36, 56]} to={[12, 42]} group="b" amp={10} />
        <Pair w={160} from={[67, 70]} via={[34, 84]} to={[12, 102]} group="a" amp={10} />
        <Pair w={160} from={[69, 77]} via={[42, 108]} to={[28, 144]} group="b" amp={10} />
        <ellipse cx="80" cy="112" rx="25" ry="36" fill={`url(#${id}ab)`} stroke="#150e08" strokeWidth="1.6" />
        <path d="M80 86 L74 100 M80 86 L86 100 M80 100 L72 114 M80 100 L88 114 M80 114 L71 128 M80 114 L89 128" stroke="#b08d5e" strokeWidth="2" opacity=".55" fill="none" strokeLinecap="round" />
        <ellipse cx="80" cy="63" rx="16" ry="19" fill={`url(#${id}ce)`} stroke="#150e08" strokeWidth="1.6" />
        {[[74, 50], [86, 50], [71, 55], [89, 55], [77, 47], [83, 47]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.9" fill="#0a0604" />)}
        <path d="M76 45 L74 36 M84 45 L86 36" stroke="#150e08" strokeWidth="2.6" strokeLinecap="round" />
      </>
    ),
  },
};

export function PestField({ species }: { species: Species }) {
  const layer = useRef<HTMLDivElement>(null);
  const spec = SPECIES[species];

  useEffect(() => {
    const host = layer.current;
    if (!host || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    return startCrawlers(host, { cast: spec.cast, forward: spec.forward, ...spec.options });
  }, [spec]);

  const { w, h, pivot } = spec;
  return (
    <div ref={layer} aria-hidden="true">
      {spec.cast.map((c, i) => (
        <div key={i} className={`rc pa pa-${species}`} hidden>
          <div className="rc-rig" style={{ left: -pivot.x, top: -pivot.y, width: w, height: h }}>
            {species === "ant" ? spec.art(`${species}${i}`) : (
              <svg className="pa-svg" viewBox={`0 0 ${w} ${h}`} width={w} height={h} style={spec.vars}>{spec.art(`${species}${i}`)}</svg>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
