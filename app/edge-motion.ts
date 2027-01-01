// Keep native scrolling until the document runs out of scrollable content.
export function installEdgeMotion() {
  const content = document.querySelector<HTMLElement>(".page-content");
  const blur = document.querySelector<HTMLElement>(".edge-blur");
  if (!content || !blur) return () => {};
  const pageStyle = content.style;
  const blurStyle = blur.style;
  const motion = matchMedia("(prefers-reduced-motion: no-preference)");
  const controller = new AbortController();
  const options = { passive: true, signal: controller.signal };
  let touch: { x: number; y: number } | undefined;
  let distance = 0;
  let offset = 0;
  let frame = 0;
  let timer = 0;

  function canPull(e: Event) {
    return motion.matches && !document.documentElement.hasAttribute("data-intro") &&
      e.target instanceof Element &&
      !e.target.closest("dialog,.stone-view,.tray,.dock,.quick-filters,[role=listbox]") &&
      !(e.target instanceof HTMLTextAreaElement && e.target.scrollHeight > e.target.clientHeight) &&
      !document.querySelector("dialog[open],.map-expanded,.stone-view,.tray[data-open=true]") &&
      (window.visualViewport?.scale ?? 1) === 1;
  }

  function paint(y: number) {
    offset = y;
    pageStyle.transform = y ? `translate3d(0,${y}px,0)` : "";
    blurStyle.setProperty("--pull-blur", String(Math.min(1, Math.max(0, -y / 40))));
  }

  function reset() {
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    touch = undefined;
    distance = 0;
    paint(0);
  }

  function release() {
    touch = undefined;
    distance = 0;
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    if (!offset || !motion.matches) return paint(0);
    const initial = offset;
    const start = performance.now();
    // Damped return with zero initial velocity and a small overshoot.
    function spring(now: number) {
      const t = Math.max(0, now - start) / 1000;
      if (t >= .56) return paint(0);
      paint(initial * Math.exp(-12 * t) * (Math.cos(16 * t) + .75 * Math.sin(16 * t)));
      frame = requestAnimationFrame(spring);
    }
    frame = requestAnimationFrame(spring);
  }

  function pull(delta: number) {
    const root = document.documentElement;
    const top = scrollY <= 1;
    const bottom = scrollY + root.clientHeight >= root.scrollHeight - 1;
    if ((!top || delta <= 0) && (!bottom || delta >= 0)) {
      if (distance) release();
      return;
    }
    cancelAnimationFrame(frame);
    if (!distance && offset) distance = 144 * Math.atanh(offset / 64);
    distance = Math.max(-360, Math.min(360, distance + delta));
    paint(64 * Math.tanh(distance / 144));
  }

  document.addEventListener("touchstart", (e) => {
    if (e.touches.length !== 1 || !canPull(e)) return reset();
    const finger = e.touches[0];
    touch = { x: finger.clientX, y: finger.clientY };
  }, options);
  document.addEventListener("touchmove", (e) => {
    if (!touch || e.touches.length !== 1) return;
    const finger = e.touches[0];
    const dy = finger.clientY - touch.y;
    const dx = finger.clientX - touch.x;
    touch = { x: finger.clientX, y: finger.clientY };
    if (Math.abs(dy) > Math.abs(dx)) pull(dy);
  }, options);
  document.addEventListener("touchend", release, options);
  document.addEventListener("touchcancel", release, options);
  window.addEventListener("wheel", (e) => {
    if (e.ctrlKey || !canPull(e) || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
    const units = e.deltaMode === 0 ? 1 : e.deltaMode === 1 ? 16 : innerHeight;
    pull(-e.deltaY * units);
    if (distance) {
      clearTimeout(timer);
      timer = window.setTimeout(release, 90);
    }
  }, options);
  motion.addEventListener("change", reset, options);
  window.addEventListener("blur", reset, options);
  return () => {
    reset();
    controller.abort();
  };
}
