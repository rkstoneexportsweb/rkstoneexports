// The outer mask and its contents share the same timeline. Measure the source
// again on return so scrolling, resizes and different card sizes stay aligned.
export function animateCard(
  surface: HTMLElement,
  source: Element | null,
  leaving: boolean,
  done: () => void,
  photo?: HTMLElement | null,
) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    if (leaving) done();
    return;
  }
  const bounds = surface.getBoundingClientRect();
  const card = source?.getBoundingClientRect();
  const duration = leaving ? 410 : 490;
  const easing = leaving ? "cubic-bezier(.32,.02,.16,1)" : "cubic-bezier(.18,.83,.22,1)";
  const animations: Animation[] = [];
  let caption: HTMLElement | undefined;

  function move(element: HTMLElement, small: Keyframe, large: Keyframe) {
    const from = leaving ? large : small;
    const to = leaving ? small : large;
    const style = getComputedStyle(element);
    // On a rapid reversal, cleanup preserved the live values on the element.
    for (const prop of ["transform", "clipPath", "opacity"] as const) {
      if (prop in from && element.style[prop]) from[prop] = style[prop];
    }
    const frames = [from, to];
    // Clear the detail sheet before the returning caption crosses it on short screens.
    if (caption && to.opacity === 0) frames.splice(1, 0, { opacity: 0, offset: .72 });
    animations.push(element.animate(frames, { duration, easing, fill: "both" }));
  }

  if (source && card && card.width && card.bottom > 0 && card.top < innerHeight) {
    const radius = getComputedStyle(source).borderTopLeftRadius;
    const inset = [
      card.top - bounds.top, bounds.right - card.right,
      bounds.bottom - card.bottom, card.left - bounds.left,
    ].map((n) => n + "px").join(" ");
    move(surface,
      { clipPath: `inset(${inset} round ${radius})` },
      { clipPath: "inset(0px 0px 0px 0px round 0px)" },
    );

    // Crossfade to the live card once its image and caption have lined up.
    if (photo) {
      const alpha = surface.style.opacity ? getComputedStyle(surface).opacity : leaving ? 1 : 0;
      animations.push(surface.animate(
        leaving
          ? [{ opacity: alpha }, { opacity: alpha, offset: .72 }, { opacity: 0 }]
          : [{ opacity: alpha }, { opacity: 1, offset: .14 }, { opacity: 1 }],
        { duration, fill: "both" },
      ));
      const thumb = source.querySelector(".sample-frame")?.getBoundingClientRect() ?? card;
      const frame = photo.querySelector<HTMLElement>(".sample-frame");
      const side = frame?.offsetWidth ?? photo.clientWidth;
      const scale = Math.min(thumb.width, thumb.height) / Math.max(1, side);
      const x = thumb.left + thumb.width / 2 - photo.clientWidth / 2;
      const y = thumb.top + thumb.height / 2 - photo.clientHeight / 2;
      // The fullscreen mask also covers the underlying caption. Carry a
      // non-interactive copy at the photo's lower edge until the mask lifts.
      const label = source.querySelector<HTMLElement>(".card-name");
      if (leaving && label) {
        const rect = label.getBoundingClientRect();
        caption = document.createElement("div");
        caption.inert = true;
        caption.setAttribute("aria-hidden", "true");
        caption.className = "return-caption";
        caption.append(label.cloneNode(true));
        const indicator = source.querySelector<HTMLElement>(".slide-indicator");
        if (indicator) {
          const copy = indicator.cloneNode(true) as HTMLElement;
          // Cloning omits the paused carousel's Web Animation.
          const fill = indicator.querySelector("b");
          const bar = copy.querySelector("b");
          if (fill && bar) bar.style.transform = getComputedStyle(fill).transform;
          caption.append(copy);
        }
        Object.assign(caption.style, {
          left: rect.left + "px",
          top: rect.top + "px",
          width: rect.width + "px",
          height: rect.height + "px",
        });
        const start = frame?.getBoundingClientRect() ?? photo.getBoundingClientRect();
        const dx = start.left - thumb.left;
        const dy = start.bottom - thumb.bottom;
        surface.append(caption);
        // During the crossfade the original card shows through the viewer.
        // Match both sets of text down to the last pixel to avoid ghosting.
        const offset = `translate3d(${dx}px,${dy}px,0)`;
        for (const part of [caption, label, indicator]) {
          if (part) move(part, { transform: "none" }, { transform: offset });
        }
        const shift = `translateX(${start.width - thumb.width}px)`;
        for (const parent of [caption, source]) {
          const dots = parent.querySelector<HTMLElement>(".slide-indicator div");
          if (dots) move(dots, { transform: "none" }, { transform: shift });
        }
        animations.push(caption.animate(
          [{ opacity: 0 }, { opacity: 1, offset: .36 }, { opacity: 1 }],
          { duration, fill: "both" },
        ));
      }
      move(photo,
        { transform: `translate3d(${x}px,${y}px,0) scale(${scale})` },
        { transform: "translate3d(0,0,0) scale(1)" },
      );
    }
    const map = surface.querySelector("iframe");
    if (map) {
      const x = card.left + card.width / 2 - map.clientWidth / 2;
      const y = card.top + card.height / 2 - map.offsetTop - map.clientHeight / 2;
      move(map, { transform: `translate3d(${x}px,${y}px,0)` }, { transform: "translate3d(0,0,0)" });
    }
    surface.querySelectorAll<HTMLElement>(
      ".return,.show-details,.slide-tools,.gallery .slide-indicator,.stone-panel,.map-toolbar"
    ).forEach((el) => {
      if (getComputedStyle(el).visibility === "hidden") return;
      const y = el.classList.contains("stone-panel") ? 36 : 0;
      move(el, { transform: `translateY(${y}px)`, opacity: 0 }, { transform: "translateY(0px)", opacity: 1 });
    });
  } else {
    move(surface, { opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" });
  }

  function clean(interrupted: boolean) {
    caption?.remove();
    for (const animation of animations) {
      animation.onfinish = null;
      const effect = animation.effect as KeyframeEffect;
      const target = effect.target;
      if (target instanceof HTMLElement) {
        if (interrupted && surface.contains(target) && animation.playState === "running") {
          animation.commitStyles();
        } else {
          const last = effect.getKeyframes().at(-1)!;
          for (const prop of ["transform", "clipPath", "opacity"] as const) {
            if (prop in last) target.style[prop] = "";
          }
        }
      }
      animation.cancel();
    }
  }

  // Release the detail view even if a suspended compositor misses the finish event.
  const fallback = window.setTimeout(complete, duration + 160);
  function complete() {
    clearTimeout(fallback);
    animations[0].onfinish = null;
    if (leaving) done();
    else clean(false);
  }
  animations[0].onfinish = complete;
  return () => {
    clearTimeout(fallback);
    clean(surface.isConnected);
  };
}
