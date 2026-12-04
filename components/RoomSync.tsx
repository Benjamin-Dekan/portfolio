"use client";

import { Fragment, useRef } from "react";
import { useOnScreen } from "./useOnScreen";

// An illustration, not a recording: one song playing in three rooms, each
// player at its own volume but all at the same point in the song, which the
// orange line marks. It plays while it's on screen.

const ROOMS = [
  { name: "Room 1", volume: 1 },
  { name: "Room 2", volume: 0.72 },
  { name: "Room 3", volume: 0.86 },
];
const BARS = 72;

// a made-up song, louder in the middle, the same in every room
const LEVELS = Array.from({ length: BARS }, (_, i) => {
  const swell = 0.55 + 0.4 * Math.sin((i / (BARS - 1)) * Math.PI);
  const jitter = Math.abs((Math.sin(i * 12.9898) * 43758.5453) % 1);
  return swell * (0.4 + 0.6 * jitter);
});

// the song as bars centred on the middle of a lane BARS wide and 1 high
function wave(volume: number) {
  return LEVELS.map((level, i) => {
    const height = Math.max(0.06, level * volume);
    return `M${i + 0.2} ${((1 - height) / 2).toFixed(3)}h0.6v${height.toFixed(3)}h-0.6Z`;
  }).join("");
}

export function RoomSync({ caption }: { caption: string }) {
  const ref = useRef<HTMLElement>(null);
  const onScreen = useOnScreen(ref);

  return (
    <figure ref={ref} className={onScreen ? "rooms is-live" : "rooms"}>
      <div className="rooms__plot" aria-hidden="true">
        {ROOMS.map(({ name, volume }, row) => {
          const d = wave(volume);
          return (
            <Fragment key={name}>
              <span className="rooms__name" style={{ gridRow: row + 1 }}>
                {name}
              </span>
              <span className="rooms__lane" style={{ gridRow: row + 1 }}>
                <svg viewBox={`0 0 ${BARS} 1`} preserveAspectRatio="none">
                  <path d={d} />
                </svg>
                <svg className="rooms__played" viewBox={`0 0 ${BARS} 1`} preserveAspectRatio="none">
                  <path d={d} />
                </svg>
              </span>
            </Fragment>
          );
        })}
        <span className="rooms__track">
          <span className="rooms__head" />
        </span>
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
