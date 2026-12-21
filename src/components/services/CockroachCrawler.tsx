"use client";

import { useEffect, useRef } from "react";
import { startCrawlers, type Cast } from "./crawler-engine";

/**
 * A few cockroaches that cross the Cockroach Control page now and then (three or four, never more).
 * A real photograph, cut into body + legs + antennae (scripts/make-roach-body.mjs); the parts are animated
 * with CSS transforms. The movement itself is the shared crawler engine. With reduced motion none of it runs.
 */

const PIVOT = { x: 150, y: 170 }; // body centre in the 274 x 280 cutout
const PARTS = ["ant-long", "ant-low", "ant-short", "leg-fl", "leg-ml", "leg-hl", "leg-fr", "leg-mr"] as const;
/** Each insect: how it travels, how fast, how big, how quick its legs, and when it first shows up. */
const CAST: Cast[] = [
  { kind: "across", base: 170, size: 0.34, gait: 0.2, first: 1200 },
  { kind: "down", base: 125, size: 0.3, gait: 0.24, first: 4500 },
  { kind: "diagonal", base: 205, size: 0.37, gait: 0.17, first: 8500 },
  { kind: "across", base: 105, size: 0.28, gait: 0.27, first: 12500 },
];

export function CockroachCrawler() {
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = layer.current;
    if (!host || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    return startCrawlers(host, {
      cast: CAST,
      forward: (-139.5 * Math.PI) / 180, // the way the photographed insect faces
      limit: [3, 4], // phones show three, wider screens four
      away: [9, 24],
      pause: [0.5, 1.3],
      between: [1.8, 3.6],
    });
  }, []);

  // The cut-out parts all draw the same photograph; clip-paths in pages.css pick out each one.
  return (
    <div ref={layer} aria-hidden="true">
      {CAST.map((c, i) => (
        <div key={i} className="rc" hidden>
          <div className="rc-rig" style={{ left: -PIVOT.x, top: -PIVOT.y }}>
            {/* eslint-disable @next/next/no-img-element */}
            <img className="rc-body" src="/images/pests/cockroach-body.webp" alt="" width={274} height={280} decoding="async" />
            {PARTS.map((p) => (
              <img key={p} className={`rc-part rc-${p}`} src="/images/pests/cockroach.webp" alt="" width={274} height={280} decoding="async" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
