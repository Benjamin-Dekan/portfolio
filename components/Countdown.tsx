"use client";

import { useEffect, useRef, useState } from "react";
import { useOnScreen } from "./useOnScreen";

// An illustration of the timer, not a recording of it: four seven-segment
// digits counting the seconds down while they're on screen, holding at zero
// for a moment, then starting over.

const FROM = 30; // seconds
const HOLD = 3; // extra seconds it stays at zero
const DIGITS = 4;

// one digit in SVG units, slanted like most LED displays
const W = 50;
const H = 88;
const T = 9; // segment thickness
const GAP = 1.6; // where two segments meet
const PITCH = 68; // from one digit to the next
const SLANT = -7; // degrees
const LEAN = Math.ceil(H * Math.tan((-SLANT * Math.PI) / 180)); // how far left the slant takes the bottom

const h = T / 2;
const mid = H / 2;

// a segment lying across, centred on y, or standing upright, centred on x
function across(y: number) {
  const l = h + GAP;
  const r = W - h - GAP;
  return `${l},${y} ${l + h},${y - h} ${r - h},${y - h} ${r},${y} ${r - h},${y + h} ${l + h},${y + h}`;
}

function upright(x: number, top: number, bottom: number) {
  return `${x},${top} ${x + h},${top + h} ${x + h},${bottom - h} ${x},${bottom} ${x - h},${bottom - h} ${x - h},${top + h}`;
}

const SEGMENTS = {
  a: across(h),
  b: upright(W - h, h + GAP, mid - GAP),
  c: upright(W - h, mid + GAP, H - h - GAP),
  d: across(H - h),
  e: upright(h, mid + GAP, H - h - GAP),
  f: upright(h, h + GAP, mid - GAP),
  g: across(mid),
};

// the segments lit for each of 0–9
const GLYPHS = ["abcdef", "bc", "abdeg", "abcdg", "bcfg", "acdfg", "acdefg", "abc", "abcdefg", "abcdfg"];

export function Countdown({ caption }: { caption: string }) {
  const ref = useRef<HTMLElement>(null);
  const onScreen = useOnScreen(ref);
  // seconds left; below zero while it holds at zero
  const [left, setLeft] = useState(FROM);

  useEffect(() => {
    if (!onScreen || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setLeft((s) => (s > -HOLD ? s - 1 : FROM)), 1000);
    return () => window.clearInterval(timer);
  }, [onScreen]);

  const digits = String(Math.max(left, 0)).padStart(DIGITS, "0");

  return (
    <figure ref={ref} className="count">
      <div className="count__panel" aria-hidden="true">
        <svg viewBox={`0 0 ${LEAN + (DIGITS - 1) * PITCH + W + 3} ${H}`}>
          {[...digits].map((digit, i) => (
            <g key={i} transform={`translate(${LEAN + i * PITCH} 0) skewX(${SLANT})`}>
              {Object.entries(SEGMENTS).map(([name, points]) => (
                <polygon
                  key={name}
                  points={points}
                  className={GLYPHS[Number(digit)].includes(name) ? "is-lit" : undefined}
                />
              ))}
              {/* the decimal point, never lit */}
              <circle cx={W + 8} cy={H - h} r={h} />
            </g>
          ))}
        </svg>
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
