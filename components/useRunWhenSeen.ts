import { useEffect, type RefObject } from "react";

// Adds "is-run" to a display the first time enough of it scrolls into view,
// so its one-off animation plays where someone can actually see it.
export function useRunWhenSeen(ref: RefObject<HTMLElement | null>, threshold = 0.35) {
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
      { threshold },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, threshold]);
}
