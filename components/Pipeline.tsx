"use client";

import { Fragment, useRef, type CSSProperties } from "react";
import { useRunWhenSeen } from "./useRunWhenSeen";

// An illustration of the pipeline, not a capture of it: three instructions
// going through the five stages, each a clock cycle behind the one before.
// The two after add both read $t0 before add has written it back, so the
// forwarding unit hands it over from a pipeline register (the orange lines)
// and neither stalls. It steps through the cycles once when it scrolls into view.

const STAGES = ["IF", "ID", "EX", "MEM", "WB"];
const CYCLES = 7;
const PROGRAM = [
  ["add", "$t0", "$t1", "$t2"],
  ["sub", "$t3", "$t0", "$t4"],
  ["or", "$t5", "$t0", "$t6"],
];
const SHARED = "$t0";
// add's result reaches sub's EX stage from the EX/MEM register in cycle 4, and
// or's from the MEM/WB register in cycle 5
const FORWARDS = [
  { to: 1, cycle: 4 },
  { to: 2, cycle: 5 },
];

// the clock cycle something turns up in, counted from 0, for the CSS to stagger by
const inCycle = (cycle: number) => ({ "--c": cycle }) as CSSProperties;

export function Pipeline({ caption }: { caption: string }) {
  const ref = useRef<HTMLElement>(null);
  useRunWhenSeen(ref);

  return (
    <figure ref={ref} className="pipe">
      <div className="pipe__plot" aria-hidden="true">
        {PROGRAM.map(([op, ...regs], row) => (
          <Fragment key={op}>
            <span className="pipe__ins" style={{ gridRow: row + 1 }}>
              {op.padEnd(4)}
              {regs.map((reg, i) => (
                <Fragment key={i}>
                  {i > 0 ? "," : null}
                  {reg === SHARED ? <b>{reg}</b> : reg}
                </Fragment>
              ))}
            </span>
            {STAGES.map((stage, s) => (
              <span
                key={stage}
                className="pipe__stage"
                style={{ gridRow: row + 1, gridColumn: row + s + 2, ...inCycle(row + s) }}
              >
                {stage}
              </span>
            ))}
          </Fragment>
        ))}
        {FORWARDS.map(({ to, cycle }) => (
          <span
            key={to}
            className="pipe__fwd"
            style={{ gridRow: `1 / ${to + 2}`, gridColumn: cycle + 1, ...inCycle(cycle - 1) }}
          >
            <i />
          </span>
        ))}
        <span className="pipe__unit">cycle</span>
        {Array.from({ length: CYCLES }, (_, i) => (
          <span key={i} className="pipe__tick" style={{ gridColumn: i + 2 }}>
            {i + 1}
          </span>
        ))}
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
