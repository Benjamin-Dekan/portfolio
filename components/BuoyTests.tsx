"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import { useRunWhenSeen } from "./useRunWhenSeen";

// An illustration of the tests the enclosure passed, then of it afloat at sea,
// with the enclosure itself traced from its CAD model. When the drawings scroll
// into view the tests play once, one after another. Each drawing is 120 × 100;
// the orange lines are what each test does to the enclosure.

// The enclosure from the side, at 0.2 units to the millimetre: a Ø145 mm
// housing with a 30 mm round over its top, on a Ø168 mm bolting flange, over a
// skirt that flares out to Ø213 mm. 183 mm tall in all. (0, 0) is the middle
// of the top.
const ENCLOSURE = (
  <>
    <path d="M-20.33 36.54L-21.33 35.01L-16.8 32H16.8L21.33 35.01L20.33 36.54Z" />
    <path d="M-16.8 32V30.8H-14.5V6A6 6 0 0 1 -8.5 0H8.5A6 6 0 0 1 14.5 6V30.8H16.8V32Z" />
    <path d="M-14.5 30.8H14.5" />
  </>
);

// solid ground, hatched underneath
const GROUND = (
  <>
    <path d="M8 86H112" />
    <path
      className="buoy__hatch"
      d={Array.from({ length: 10 }, (_, i) => `M${18 + i * 10} 86l-6 7`).join("")}
    />
  </>
);

// the sea's surface: a gentle swell
const WAVE = "M4 54q7 -3 14 0t14 0t14 0t14 0t14 0t14 0t14 0t14 0";

// the tests in the order the enclosure went through them, then its deployment
const TESTS: { name: string; drawing: ReactNode }[] = [
  {
    // falls from where the dashed outline is onto solid ground
    name: "Drop",
    drawing: (
      <>
        <g transform="translate(60 3)" className="buoy__enclosure buoy__ghost">
          {ENCLOSURE}
        </g>
        <g transform="translate(60 49.46)">
          <g className="buoy__enclosure buoy__fall">{ENCLOSURE}</g>
        </g>
        {GROUND}
        <path className="buoy__act" d="M100 9V80M96 74L100 80L104 74" />
      </>
    ),
  },
  {
    // a load spread across its top
    name: "Load",
    drawing: (
      <>
        <g transform="translate(60 49.46)" className="buoy__enclosure">
          {ENCLOSURE}
        </g>
        {GROUND}
        <path
          className="buoy__act buoy__press"
          d="M50 20H70M52 20V46M60 20V46M68 20V46M49 41L52 47L55 41M57 41L60 47L63 41M65 41L68 47L71 41"
        />
      </>
    ),
  },
  {
    // sinks from afloat to the bottom of a tank, with its depth marked
    name: "Submersion",
    drawing: (
      <>
        <g transform="translate(60 46)">
          <g className="buoy__enclosure buoy__sink">{ENCLOSURE}</g>
        </g>
        <path className="buoy__water" d="M4 20H116V96H4Z" />
        <path d="M4 20H116" />
        <path className="buoy__act buoy__after" d="M98 20V46M94 20H102M94 46H102" />
      </>
    ),
  },
  {
    // dropped in and bobbing, its flange and skirt under the surface
    name: "Deployment",
    drawing: (
      <>
        <g transform="translate(60 30)">
          <g className="buoy__enclosure buoy__float">{ENCLOSURE}</g>
        </g>
        <path className="buoy__water" d={`${WAVE}V96H4Z`} />
        <path d={WAVE} />
      </>
    ),
  },
];

export function BuoyTests({ caption }: { caption: string }) {
  const ref = useRef<HTMLElement>(null);
  useRunWhenSeen(ref);

  return (
    <figure ref={ref} className="buoy">
      <div className="buoy__panel" aria-hidden="true">
        {TESTS.map(({ name, drawing }, i) => (
          <div key={name} className="buoy__test" style={{ "--d": `${i * 0.45}s` } as CSSProperties}>
            <svg viewBox="0 0 120 100">{drawing}</svg>
            <span className="buoy__label">{name}</span>
          </div>
        ))}
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
