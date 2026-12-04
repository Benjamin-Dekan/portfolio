import { useEffect, useState, type RefObject } from "react";

// Whether a display is on screen right now, so one that keeps moving only
// moves while someone can see it.
export function useOnScreen(ref: RefObject<HTMLElement | null>, threshold = 0.1) {
  const [onScreen, setOnScreen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), {
      threshold,
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, threshold]);

  return onScreen;
}
