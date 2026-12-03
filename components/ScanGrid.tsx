"use client";

import { useEffect, useRef } from "react";

// One square per extension the CLI audited, filled in once when it scrolls
// into view, with the confirmed malicious ones marked.

export function ScanGrid({
  total,
  flagged,
  caption,
}: {
  total: number;
  flagged: number[];
  caption: string;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("is-run");
          observer.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const hits = new Set(flagged);

  return (
    <figure ref={ref} className="scan">
      <div className="scan__grid" aria-hidden="true">
        {Array.from({ length: total }, (_, i) => (
          <span
            key={i}
            className={hits.has(i) ? "scan__cell is-hit" : "scan__cell"}
            style={{ ["--i" as string]: i }}
          />
        ))}
      </div>
      <figcaption>
        <span className="scan__legend">
          <span className="scan__key" /> Audited
          <span className="scan__key is-hit" /> Confirmed malicious
        </span>
        {caption}
      </figcaption>
    </figure>
  );
}
