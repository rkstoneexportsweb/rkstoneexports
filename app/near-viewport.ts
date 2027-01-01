import { useEffect, useState, type RefObject } from "react";

// A single observer for both grids. Native lazy loading can fetch several
// screens of full-resolution images on a slow connection.
const pending = new Map<Element, () => void>();
let observer: IntersectionObserver | undefined;

export function useNearViewport(ref: RefObject<HTMLElement | null>, defer: boolean) {
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (!defer || near) return;
    const element = ref.current;
    if (!element || !("IntersectionObserver" in window)) {
      setNear(true);
      return;
    }
    observer ??= new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) pending.get(entry.target)?.();
      }
    }, { rootMargin: "360px 0px" });
    pending.set(element, () => setNear(true));
    observer.observe(element);
    return () => {
      observer?.unobserve(element);
      pending.delete(element);
    };
  }, [ref, defer, near]);
  return !defer || near;
}
