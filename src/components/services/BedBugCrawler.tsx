"use client";

import { useEffect, useRef } from "react";
import { startCrawlers, type Cast } from "./crawler-engine";

/**
 * Four or five bed bugs that cross the Bed Bugs Control page now and then. Same engine as the cockroaches
 * (crawler-engine.ts): independent speeds, routes, pauses and edges, steering around text, no pointer events,
 * nothing at all with reduced motion. The body is an original drawing (scripts/make-bedbug.mjs); the legs and
 * feelers are vector shapes moved with CSS transforms in a tripod gait.
 */

const W = 200, H = 260;
const PIVOT = { x: 100, y: 140 }; // body centre of the drawing
/** Bed bugs are slower and smaller than cockroaches, and stop more often. */
const CAST: Cast[] = [
  { kind: "across", base: 95, size: 0.3, gait: 0.24, first: 1000 },
  { kind: "down", base: 70, size: 0.26, gait: 0.3, first: 3200 },
  { kind: "diagonal", base: 115, size: 0.34, gait: 0.21, first: 5600 },
  { kind: "across", base: 62, size: 0.27, gait: 0.32, first: 8200 },
  { kind: "down", base: 88, size: 0.31, gait: 0.26, first: 10800 },
];

export function BedBugCrawler() {
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = layer.current;
    if (!host || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    return startCrawlers(host, {
      cast: CAST,
      forward: -Math.PI / 2, // the drawing faces up
      limit: [4, 5], // phones show four, wider screens five
      away: [4, 11], // they come back after short intervals
      pause: [0.4, 1.4],
      between: [1.4, 3],
    });
  }, []);

  return (
    <div ref={layer} aria-hidden="true">
      {CAST.map((c, i) => (
        <div key={i} className="rc bb" hidden>
          <div className="rc-rig" style={{ left: -PIVOT.x, top: -PIVOT.y, width: W, height: H }}>
            <svg className="bb-limbs" viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
              {/* Legs sit under the body; two sets of three step in turn. */}
        <g className="bb-leg bb-a" style={{ transformOrigin: "78px 94px" }}>
          <path d="M78 94 L52 72 L32 56" className="bb-leg-edge" />
          <path d="M78 94 L52 72 L32 56" className="bb-leg-core" />
        </g>
        <g className="bb-leg bb-b" style={{ transformOrigin: "122px 94px" }}>
          <path d="M122 94 L148 72 L168 56" className="bb-leg-edge" />
          <path d="M122 94 L148 72 L168 56" className="bb-leg-core" />
        </g>
        <g className="bb-leg bb-b" style={{ transformOrigin: "66px 112px" }}>
          <path d="M66 112 L40 108 L18 128" className="bb-leg-edge" />
          <path d="M66 112 L40 108 L18 128" className="bb-leg-core" />
        </g>
        <g className="bb-leg bb-a" style={{ transformOrigin: "134px 112px" }}>
          <path d="M134 112 L160 108 L182 128" className="bb-leg-edge" />
          <path d="M134 112 L160 108 L182 128" className="bb-leg-core" />
        </g>
        <g className="bb-leg bb-a" style={{ transformOrigin: "70px 132px" }}>
          <path d="M70 132 L44 150 L28 186" className="bb-leg-edge" />
          <path d="M70 132 L44 150 L28 186" className="bb-leg-core" />
        </g>
        <g className="bb-leg bb-b" style={{ transformOrigin: "130px 132px" }}>
          <path d="M130 132 L156 150 L172 186" className="bb-leg-edge" />
          <path d="M130 132 L156 150 L172 186" className="bb-leg-core" />
        </g>
              {/* Feelers */}
              <g className="bb-ant" style={{ transformOrigin: "89px 46px", ["--amp" as string]: "5deg" }}>
                <path d="M89 46 L77 27 L67 9" className="bb-leg-edge bb-thin" /><path d="M89 46 L77 27 L67 9" className="bb-leg-core bb-thin" />
              </g>
              <g className="bb-ant bb-ant-r" style={{ transformOrigin: "111px 46px", ["--amp" as string]: "6deg" }}>
                <path d="M111 46 L123 27 L133 9" className="bb-leg-edge bb-thin" /><path d="M111 46 L123 27 L133 9" className="bb-leg-core bb-thin" />
              </g>
            </svg>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="bb-body" src="/images/pests/bedbug-body.webp" alt="" width={W} height={H} decoding="async" />
          </div>
        </div>
      ))}
    </div>
  );
}
