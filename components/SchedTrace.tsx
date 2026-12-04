"use client";

import { useRef } from "react";
import { useRunWhenSeen } from "./useRunWhenSeen";

// An illustration of the threads library, not a recording of it: four threads
// sharing the CPU, drawn like a logic analyser trace. Each faint line is a
// SIGALRM, every 50 ms, which switches to the next thread in turn. T3 exits
// partway and the rest carry on. It sweeps in once when it scrolls into view.

const SLOT_MS = 50;
const SLOTS = 14;
const THREADS = ["T1", "T2", "T3", "T4"];
// the thread running in each slot; T3 has its last turn at 300–350 ms
const RUNS = [0, 1, 2, 3, 0, 1, 2, 3, 0, 1, 3, 0, 1, 3];
const EXITED: Record<number, number> = { 2: 7 }; // thread -> slot it is gone by
const AXIS_MS = [0, 100, 200, 300, 400, 500, 600, 700];

// heights inside a lane: up while running, down while waiting for a turn
const UP = 0.22;
const DOWN = 0.78;

const TICKS = Array.from({ length: SLOTS + 1 }, (_, i) => `M${i} 0V1`).join("");

function lane(thread: number) {
  const end = EXITED[thread] ?? SLOTS;
  let line = `M0 ${DOWN}`;
  let runs = "";
  for (let slot = 0; slot < end; slot++) {
    if (RUNS[slot] !== thread) continue;
    line += `H${slot}V${UP}H${slot + 1}V${DOWN}`;
    runs += `M${slot} ${UP}H${slot + 1}V${DOWN}H${slot}Z`;
  }
  return { line: `${line}H${end}`, runs, end };
}

export function SchedTrace({ caption }: { caption: string }) {
  const ref = useRef<HTMLElement>(null);
  useRunWhenSeen(ref);

  return (
    <figure ref={ref} className="sched">
      <div className="sched__plot" aria-hidden="true">
        <svg className="sched__ticks" viewBox={`0 0 ${SLOTS} 1`} preserveAspectRatio="none">
          <path d={TICKS} />
        </svg>
        {THREADS.map((name, thread) => (
          <span key={name} className="sched__name" style={{ gridRow: thread + 1 }}>
            {name}
          </span>
        ))}
        {THREADS.map((name, thread) => {
          const { line, runs, end } = lane(thread);
          return (
            <span key={name} className="sched__lane" style={{ gridRow: thread + 1 }}>
              <svg viewBox={`0 0 ${SLOTS} 1`} preserveAspectRatio="none">
                <path className="sched__run" d={runs} />
                <path className="sched__line" d={line} />
              </svg>
              {end < SLOTS ? (
                <span className="sched__exit" style={{ left: `${(end / SLOTS) * 100}%` }}>
                  pthread_exit
                </span>
              ) : null}
            </span>
          );
        })}
        <span className="sched__unit">ms</span>
        <span className="sched__axis">
          {AXIS_MS.map((ms) => (
            <span key={ms} style={{ left: `${(ms / (SLOTS * SLOT_MS)) * 100}%` }}>
              {ms}
            </span>
          ))}
        </span>
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
