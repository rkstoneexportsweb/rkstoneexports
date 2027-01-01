import { useRef, type PointerEvent } from "react";

// Keep zoom and vertical page scrolling independent of horizontal slide gestures.
export function useCarouselSwipe(change: (direction: number) => void, pause: () => void) {
  const drag = useRef<{
    id: number; x: number; y: number; started: number;
    track: HTMLElement; moving: boolean; reduced: boolean;
  } | null>(null);

  function cancel() {
    const gesture = drag.current;
    drag.current = null;
    if (gesture) {
      delete gesture.track.dataset.swiping;
      gesture.track.style.translate = "";
    }
  }

  function start(e: PointerEvent<HTMLElement>, track: HTMLElement | null) {
    cancel();
    if (!track || !e.isPrimary || e.button !== 0) return;
    drag.current = {
      id: e.pointerId, x: e.clientX, y: e.clientY, started: e.timeStamp, track,
      moving: false, reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
    };
  }

  function move(e: PointerEvent<HTMLElement>) {
    const gesture = drag.current;
    if (!gesture || e.pointerId !== gesture.id) return;
    const x = e.clientX - gesture.x;
    const y = e.clientY - gesture.y;
    if (!gesture.moving) {
      if (Math.max(Math.abs(x), Math.abs(y)) < 6) return;
      if (Math.abs(y) >= Math.abs(x)) return cancel();
      gesture.moving = true;
      gesture.track.dataset.swiping = "true";
      pause();
    }
    if (!gesture.reduced) gesture.track.style.translate = 64 * Math.tanh(x / 96) + "px";
  }

  function end(e: PointerEvent<HTMLElement>) {
    const gesture = drag.current;
    if (!gesture || e.pointerId !== gesture.id) return false;
    const dx = e.clientX - gesture.x;
    const dy = e.clientY - gesture.y;
    const threshold = e.timeStamp - gesture.started < 240 ? 16 : 28;
    cancel();
    if (Math.abs(dx) < threshold || Math.abs(dx) <= Math.abs(dy)) return gesture.moving;
    pause();
    change(dx < 0 ? 1 : -1);
    return true;
  }

  return { start, move, end, cancel };
}
