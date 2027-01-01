import type Lenis from "lenis";

let scroller: Lenis | null = null;
let cancelTrip: (() => void) | undefined;

export function setScroller(instance: Lenis | null) {
  cancelTrip?.();
  scroller = instance;
}

export function scrollToTop(instant = false) {
  cancelTrip?.();
  const distance = window.scrollY;
  const duration = Math.min(960, 240 + distance * 0.16);
  const easing = (t: number) => 1 - (1 - t) ** 4;
  const immediate = instant || matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (scroller) {
    scroller.scrollTo(0, { immediate, duration: duration / 1000, easing });
    return;
  }
  if (immediate || !distance) {
    window.scrollTo({ top: 0, behavior: "instant" });
    return;
  }

  const start = performance.now();
  const controller = new AbortController();
  let frame = requestAnimationFrame(step);
  function step(now: number) {
    const progress = Math.min(1, Math.max(0, (now - start) / duration));
    window.scrollTo({ top: distance * (1 - easing(progress)), behavior: "instant" });
    if (progress < 1) frame = requestAnimationFrame(step);
    else cancelTrip?.();
  }
  cancelTrip = () => {
    cancelAnimationFrame(frame);
    controller.abort();
    cancelTrip = undefined;
  };
  for (const event of ["wheel", "touchstart", "pointerdown", "keydown"]) {
    window.addEventListener(event, cancelTrip, { passive: true, signal: controller.signal });
  }
}
