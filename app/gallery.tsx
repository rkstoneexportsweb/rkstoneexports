import Image from "next/image";
import { useNearViewport } from "./near-viewport";
import { useCarouselSwipe } from "./carousel-swipe";
import { createPortal } from "react-dom";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Calculator,
  X,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Pause,
  Play,
  Plus,
  ZoomIn,
  ZoomOut,
  Maximize2,
} from "lucide-react";
import { projectLabel, projects, type Project } from "@/lib/projects";
import { stones, finishes, photo, isIllustration, type Finish } from "@/lib/catalogue";

// Owner photos are square. The detail slides show two regions of the same finish.
const samples = [
  { label: "Full sample", transform: "translate(0, 0) scale(1)" },
  { label: "Surface detail", transform: "translate(16%, 14%) scale(1.65)" },
  { label: "Texture detail", transform: "translate(-17%, -16%) scale(1.85)" },
];

type Point = { x: number; y: number };
const center = (a: Point, b: Point) => ({
  x: (a.x + b.x) / 2,
  y: (a.y + b.y) / 2,
});
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const limit = (n: number, r: number) => Math.min(r, Math.max(-r, n));
const reset = { x: 0, y: 0, zoom: 1 };

function Gallery({
  index,
  finish: selected,
  photos,
  initial = 0,
  expand,
  onOpen,
  full = false,
  collapse,
}: {
  index: number;
  finish: Finish | Finish[];
  photos?: Project[];
  initial?: number;
  expand?: (slide: number) => void;
  onOpen?: (el: HTMLElement, finish: Finish) => void;
  full?: boolean;
  collapse?: () => void;
}) {
  const colour = stones[index].colour;
  // Keep neighbouring image keys stable across the last-to-first wrap.
  const [cursor, setCursor] = useState(initial);
  const [direction, setDirection] = useState(0);
  const [missing, setMissing] = useState(false);
  const [paused, setPaused] = useState(!!photos && full);
  const [visible, setVisible] = useState(false);
  const [position, setPosition] = useState(reset);
  const stage = useRef<HTMLDivElement>(null);
  const showPhoto = useNearViewport(stage, !!onOpen && !full);
  const pan = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const points = useRef(new Map<number, Point>());
  const start = useRef<Point>({ x: 0, y: 0 });
  const moved = useRef(false);
  const progress = useRef<HTMLElement>(null);
  const clock = useRef<Animation | null>(null);
  const previews = Array.isArray(selected) ? selected : [selected];
  const labels = photos?.map(p => p.title) ?? (full ? samples.map(s => s.label) : previews);
  const count = labels.length;
  const slide = ((cursor % count) + count) % count;
  const project = photos?.[slide];
  const finish = project?.finish ?? previews[slide] ?? previews[0];
  const multiple = !missing && count > 1;
  const cycleFinishes = !!onOpen && multiple;

  // Move both photos on one track. Keep the old one in place until the new one decodes.
  useLayoutEffect(() => {
    const track = strip.current;
    if (!direction || !track) return;
    const next = track.querySelector<HTMLImageElement>(`[data-offset="${direction}"]`);
    if (!next) return;
    let cancelled = false;
    let motion: Animation | undefined;
    function commit() {
      setCursor(current => current + direction);
      setDirection(0);
    }
    next.decode().then(() => {
      if (cancelled) return;
      next.classList.add("ready");
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return commit();
      motion = track.animate(
        [{ transform: "translateX(0)" }, { transform: `translateX(${-direction * 100}%)` }],
        { duration: 600, easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards" },
      );
      motion.onfinish = commit;
    }, () => {
      if (cancelled) return;
      setMissing(true);
      commit();
    });
    return () => {
      cancelled = true;
      if (motion) {
        motion.onfinish = null;
        motion.cancel();
      }
    };
  }, [direction, showPhoto]);

  useEffect(() => {
    const el = stage.current;
    if (!el || !multiple) return;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    function motion() {
      if (media.matches) setPaused(true);
    }
    motion();
    media.addEventListener("change", motion);
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.2 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", motion);
    };
  }, [multiple]);
  // One timeline fills the active dot and advances the slide. Pausing freezes both.
  const obscured = !!collapse;
  useEffect(() => {
    if (!multiple || !progress.current) return;
    const animation = progress.current.animate(
      [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }],
      { duration: full ? 4200 : 4500 + index * 360, fill: "both" },
    );
    animation.pause();
    clock.current = animation;
    animation.onfinish = () => {
      if (cycleFinishes) setDirection(1);
      else setCursor(current => current + 1);
    };
    return () => {
      animation.onfinish = null;
      animation.cancel();
      clock.current = null;
    };
  }, [slide, multiple, count, full, index, cycleFinishes]);

  useEffect(() => {
    const animation = clock.current;
    if (!animation) return;
    if (paused || obscured || !visible) {
      animation.pause();
      return;
    }
    const sync = () => {
      const covered = !full && document.querySelector(photos ? "dialog[open]" : ".stone-view,dialog[open],.map-expanded");
      if (document.hidden || covered) animation.pause();
      else animation.play();
    };
    sync();
    document.addEventListener("visibilitychange", sync);
    const observer = new MutationObserver(sync);
    if (!full) observer.observe(document.body, {
      attributes: true, subtree: true, attributeFilter: ["inert", "open", "aria-modal"],
    });
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [slide, multiple, count, index, full, paused, obscured, visible, photos]);
  const swipe = useCarouselSwipe(direction => manual(slide + direction), () => setPaused(true));
  function manual(n: number) {
    setPaused(true);
    setPosition(reset);
    if (cycleFinishes) {
      setDirection(n - slide);
      return;
    }
    if (pan.current && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      pan.current.getAnimations().forEach(animation => animation.cancel());
      pan.current.animate(
        [{ translate: (n > slide ? 32 : -32) + "px", opacity: .72 }, { translate: "0px", opacity: 1 }],
        { duration: 320, easing: "cubic-bezier(.16,1,.3,1)" },
      );
    }
    setCursor(n);
  }
  function zoom() {
    setPaused(true);
    setPosition((p) => (p.zoom > 1 ? reset : { ...reset, zoom: 2.2 }));
  }

  function activate(source: HTMLElement) {
    if (collapse) collapse();
    else if (expand) {
      setPaused(true);
      expand(slide);
    } else if (onOpen) onOpen(source, finish);
    else zoom();
  }

  const label = project ? projectLabel(project) : colour + " limestone · " + finish;
  if (missing)
    return (
      <div className="no-photo">
        <span>{label}</span>
        <small>Photo unavailable</small>
        <button onClick={() => setMissing(false)}>Retry</button>
        {(photos || onOpen) && count > 1 && <button onClick={() => { setMissing(false); manual(slide + 1); }}>Next photo</button>}
        {onOpen && (
          <button onClick={(e) => onOpen(e.currentTarget, finish)}>
            View details
          </button>
        )}
      </div>
    );
  return (
    <>
      <div
        className={project ? "project-photos" : "gallery" + (full ? " immersive" : "")}
        ref={stage}
        aria-label={label}
        role="region"
        aria-roledescription={multiple ? "carousel" : undefined}
      >
        {!project && isIllustration(finish) && !full && <small className="sample-tag">Illustration</small>}
        <div
          className="gesture"
          role="button"
          tabIndex={0}
          aria-label={collapse ? "Collapse stone details" : expand ? "Enlarge " + label : onOpen ? "View " + label : "Zoom " + label}
          onKeyDown={(e) => {
            if (multiple && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
              manual(slide + (e.key === "ArrowRight" ? 1 : -1));
              e.preventDefault();
            }
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              activate(e.currentTarget);
            }
          }}
          onPointerDown={(e) => {
            if (e.button !== 0) return;
            const point = { x: e.clientX, y: e.clientY };
            if (!points.current.size) {
              start.current = point;
              moved.current = false;
              if (multiple && !collapse && position.zoom === 1) swipe.start(e, pan.current);
            }
            points.current.set(e.pointerId, point);
            e.currentTarget.setPointerCapture(e.pointerId);
            if (points.current.size > 1) {
              swipe.cancel();
              moved.current = true;
              setPaused(true);
            }
          }}
          onPointerMove={(e) => {
            const all = points.current,
              old = all.get(e.pointerId);
            if (!old) return;
            const current = { x: e.clientX, y: e.clientY },
              before = [...all.values()];
            all.set(e.pointerId, current);
            if (distance(start.current, current) > 7) {
              moved.current = true;
              setPaused(true);
            }
            swipe.move(e);
            if (!full || collapse || (all.size === 1 && position.zoom === 1)) return;
            const bounds = e.currentTarget.getBoundingClientRect();
            const [a, b] = [...all.values()];
            if (b) {
              const ratio =
                distance(a, b) / Math.max(1, distance(before[0], before[1]));
              const mid = center(a, b),
                prev = center(before[0], before[1]);
              setPosition((p) => {
                const zoom = Math.max(1, Math.min(5, p.zoom * ratio));
                const x = mid.x - bounds.left - bounds.width / 2,
                  y = mid.y - bounds.top - bounds.height / 2;
                return {
                  zoom,
                  x: limit(
                    x - ((x + prev.x - mid.x - p.x) * zoom) / p.zoom,
                    (bounds.width * (zoom - 1)) / 2,
                  ),
                  y: limit(
                    y - ((y + prev.y - mid.y - p.y) * zoom) / p.zoom,
                    (bounds.height * (zoom - 1)) / 2,
                  ),
                };
              });
            } else if (position.zoom > 1) {
              setPosition((p) => ({
                ...p,
                x: limit(
                  p.x + current.x - old.x,
                  (bounds.width * (p.zoom - 1)) / 2,
                ),
                y: limit(
                  p.y + current.y - old.y,
                  (bounds.height * (p.zoom - 1)) / 2,
                ),
              }));
            }
          }}
          onLostPointerCapture={(e) => {
            if (points.current.delete(e.pointerId)) swipe.cancel();
          }}
          onPointerCancel={(e) => {
            swipe.cancel();
            points.current.delete(e.pointerId);
            moved.current = true;
          }}
          onPointerUp={(e) => {
            if (!points.current.delete(e.pointerId)) return;
            if (swipe.end(e)) moved.current = true;
          }}
          onClick={(e) => {
            if (!moved.current) activate(e.currentTarget);
          }}
        >
          <div
            ref={pan}
            className="pan"
            style={{
              transform:
                "translate3d(" +
                position.x +
                "px," +
                position.y +
                "px,0) scale(" +
                position.zoom +
                ")",
            }}
          >
            <div className="sample-frame">
              {showPhoto && (cycleFinishes ? (
                <div className="finish-track" ref={strip}>
                  {[-1, 0, 1].map(offset => {
                    const surface = previews[(slide + offset + count) % count];
                    return (
                      <Image
                        key={cursor + offset}
                        data-offset={offset}
                        style={{ left: offset * 100 + "%" }}
                        src={photo(colour, surface)}
                        alt={offset === 0 ? label : ""}
                        loading="eager"
                        fetchPriority={offset === 0 ? "auto" : "low"}
                        onLoad={e => e.currentTarget.classList.add("ready")}
                        onError={offset === 0 ? () => setMissing(true) : undefined}
                        width={600}
                        height={600}
                        draggable={false}
                      />
                    );
                  })}
                </div>
              ) : <Image
                onLoad={(e) => e.currentTarget.classList.add("ready")}
                key={project?.src ?? finish}
                loading={full ? "eager" : "lazy"}
                onError={() => setMissing(true)}
                src={project?.src ?? photo(colour, finish)}
                alt={full && !project ? label + ", " + labels[slide] : label}
                style={full && !project ? { transform: samples[slide].transform } : undefined}
                width={600}
                height={600}
                draggable={false}
              />)}
            </div>
          </div>
        </div>
        <div className="slide-tools">
          {expand && <button aria-label="Full screen project" onClick={() => { setPaused(true); expand(slide); }}><Maximize2 /></button>}
          {multiple && (
            <button
              aria-label={paused ? "Play carousel" : "Pause carousel"}
              onClick={() => {
                setPosition(reset);
                setPaused(!paused);
              }}
            >
              {paused ? <Play /> : <Pause />}
            </button>
          )}
          {full && (
            <button
              aria-label={position.zoom > 1 ? "Reset zoom" : "Zoom in"}
              onClick={zoom}
            >
              {position.zoom > 1 ? <ZoomOut /> : <ZoomIn />}
            </button>
          )}
        </div>
        {multiple && (
          <div className="slide-indicator" data-paused={paused}>
            {(full || project) && (
              <button aria-label="Previous photo" onClick={() => manual(slide - 1)}>
                <ChevronLeft />
              </button>
            )}
            <span aria-live={paused ? "polite" : "off"}>{project ? (slide + 1) + " / " + count : labels[slide] ?? finish}</span>
            <div aria-hidden="true">
              {labels.map((name, i) => (
                <i key={photos?.[i].src ?? name} className={i === slide ? "current" : ""}>
                  {i === slide && <b ref={progress} />}
                </i>
              ))}
            </div>
            {(full || project) && (
              <button aria-label="Next photo" onClick={() => manual(slide + 1)}>
                <ChevronRight />
              </button>
            )}
          </div>
        )}
      </div>
      {project && (
        <div className="project-credit" aria-live={paused ? "polite" : "off"}>
          <strong>{project.colour} limestone · {finish}</strong>
          <small>{project.title}{project.illustrative && " · Illustration"}</small>
        </div>
      )}
      {onOpen && (
        <button
          className="card-name"
          onClick={(e) => onOpen(e.currentTarget, finish)}
        >
          <span>
            {colour} <span className="material">limestone</span>
            <small>{count > 1 ? count + " finishes" : finish}</small>
          </span>
        </button>
      )}
    </>
  );
}

// Measure before React updates the grid. Only departing cards need a temporary layer.
export function captureCards() {
  const grid = Array.from(document.querySelectorAll<HTMLElement>("[data-stones]"))
    .find((el) => el.offsetWidth);
  if (!grid || matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
  const cards = () => Array.from(grid.querySelectorAll<HTMLElement>("[data-stone]"));
  const bounds = grid.getBoundingClientRect();
  const before = new Map(cards().map((card) => [card, card.getBoundingClientRect()]));
  return () => {
    if (!grid.isConnected) return;
    grid.querySelectorAll("[data-exiting]").forEach((el) => el.remove());
    const remaining = cards();
    remaining.forEach((card) => card.getAnimations().forEach((a) => a.cancel()));
    const next = remaining.map((card) => card.getBoundingClientRect());
    for (const [card, rect] of before) {
      if (card.isConnected) continue;
      // React has detached the old node. Reuse its loaded image during the exit.
      card.removeAttribute("data-stone");
      card.dataset.exiting = "";
      card.inert = true;
      Object.assign(card.style, {
        position: "absolute", width: rect.width + "px", height: rect.height + "px",
        left: rect.left - bounds.left + "px", top: rect.top - bounds.top + "px",
      });
      grid.appendChild(card);
      const exit = card.animate(
        [{ opacity: 1 }, { opacity: 0, transform: "scale(.94)" }],
        { duration: 160, easing: "ease-in", fill: "both" },
      );
      const fallback = window.setTimeout(() => card.remove(), 320);
      exit.onfinish = exit.oncancel = () => {
        clearTimeout(fallback);
        card.remove();
      };
    }
    remaining.forEach((card, i) => {
      const prev = before.get(card);
      const x = prev ? prev.left - next[i].left : 0;
      const y = prev ? prev.top - next[i].top : 0;
      if (prev && !x && !y) return;
      card.animate(
        [prev ? { transform: `translate(${x}px,${y}px)` } : { opacity: 0 },
         { transform: "none", opacity: 1 }],
        { duration: 320, delay: 100, easing: "cubic-bezier(.22,.8,.25,1)", fill: "backwards" },
      );
    });
  };
}

export function StoneCard({
  index,
  finishes,
  open,
}: {
  index: number;
  finishes: Finish[];
  open: (i: number, f: Finish, el: HTMLElement) => void;
}) {
  return (
    <article className="stone-card" data-stone={index}>
      <Gallery
        key={finishes.join("|")}
        index={index}
        finish={finishes}
        onOpen={(source, f) => open(index, f, source)}
      />
    </article>
  );
}

export function StoneView({
  leaving,
  index,
  finish,
  choose,
  back,
  add,
  estimate,
  sizeSelect,
}: {
  index: number;
  finish: Finish;
  choose: (value: Finish) => void;
  back: () => void;
  add: () => void;
  estimate: () => void;
  leaving: boolean;
  sizeSelect: React.ReactNode;
}) {
  const [mode, setMode] = useState<"peek" | "photo" | "info">("peek");
  const panel = useRef<HTMLDivElement>(null);
  const drag = useRef<{
    x: number;
    y: number;
    offset: number;
    moving: boolean;
    base: number;
  } | null>(null);
  const suppressClick = useRef(false);
  const lockedUntil = useRef(0);
  function snap(next: typeof mode) {
    const el = panel.current;
    if (el) {
      el.style.transition = "";
      el.style.top = "";
      if (next !== "info") el.scrollTop = 0;
    }
    setMode(next);
  }
  function settle(cancel = false) {
    const el = panel.current,
      point = drag.current;
    drag.current = null;
    if (!el || !point?.moving) return;
    suppressClick.current = true;
    const dy = point.offset;
    if (cancel || Math.abs(dy) < 32) snap(mode);
    else snap(dy < 0 ? "info" : mode === "info" ? "peek" : "photo");
  }
  const backButton = useRef<HTMLButtonElement>(null);
  const product = stones[index];
  const options = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const row = options.current;
    const active = row?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (row && active) row.scrollLeft += active.getBoundingClientRect().left -
      row.getBoundingClientRect().left - (row.clientWidth - active.offsetWidth) / 2;
  }, [finish]);
  useEffect(() => {
    const last = document.activeElement as HTMLElement | null;
    backButton.current?.focus({ preventScroll: true });
    return () => last?.focus({ preventScroll: true });
  }, []);
  function toggle() {
    snap(mode === "photo" ? "peek" : "photo");
  }
  return (
    <section
      className={"stone-view " + mode}
      data-leaving={leaving}
      aria-label={product.colour + " limestone"}
      data-lenis-prevent
      onKeyDown={(e) => {
        if (e.key === "Escape" && !document.querySelector("dialog[open]")) back();
      }}
    >
      <div className="stone-underlay" aria-hidden="true" />
      <Gallery
        index={index}
        finish={finish}
        key={finish}
        full
        collapse={mode === "info" ? () => snap("peek") : undefined}
      />
      <button ref={backButton} className="return" onClick={back}>
        <ArrowLeft /> Back
      </button>
      <div
        className="stone-panel"
        ref={panel}
        inert={mode === "photo"}
        onWheel={(e) => {
          if (
            Math.abs(e.deltaY) < 3 ||
            Math.abs(e.deltaX) > Math.abs(e.deltaY) ||
            performance.now() < lockedUntil.current
          )
            return;
          if (mode === "peek" && e.deltaY > 0) {
            snap("info");
            lockedUntil.current = performance.now() + 440;
          } else if (
            mode === "info" &&
            e.deltaY < 0 &&
            e.currentTarget.scrollTop <= 0
          ) {
            snap("peek");
            lockedUntil.current = performance.now() + 440;
          }
        }}
        onClickCapture={(e) => {
          if (suppressClick.current && e.detail) {
            e.preventDefault();
            e.stopPropagation();
          }
          suppressClick.current = false;
        }}
        onPointerDown={(e) => {
          suppressClick.current = false;
          if (
            !e.isPrimary ||
            e.button !== 0 ||
            mode === "photo" ||
            (e.target as Element).closest("select,input,textarea") ||
            (mode === "info" && !(e.target as Element).closest(".pull-zone"))
          )
            return;
          drag.current = {
            x: e.clientX,
            y: e.clientY,
            offset: 0,
            moving: false,
            base: e.currentTarget.getBoundingClientRect().top,
          };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d || !e.isPrimary) return;
          const dy = e.clientY - d.y,
            dx = e.clientX - d.x;
          if (!d.moving) {
            if (Math.abs(dx) > 7 && Math.abs(dx) > Math.abs(dy)) {
              drag.current = null;
              return;
            }
            if (Math.abs(dy) < 7) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            d.moving = true;
          }
          d.offset = dy;
          const el = e.currentTarget;
          el.style.transition = "none";
          const y = d.base + dy;
          el.style.top = Math.max(56, Math.min(innerHeight - 5, y)) + "px";
        }}
        onPointerUp={() => settle()}
        onPointerCancel={() => settle(true)}
        onLostPointerCapture={(e) => {
          if (e.target === e.currentTarget) settle();
        }}
      >
        <div className="pull-zone">
          <span className="handle" />
          <div className="stone-heading">
            <div>
              <small>{finish}{isIllustration(finish) ? " · Illustration" : " · Tandur"}</small>
              <h1>{product.colour} limestone</h1>
            </div>
            <button onClick={toggle} aria-label="Full screen photo">
              <Maximize2 />
            </button>
          </div>
        </div>
        <div className="stone-options" ref={options}>
          {product.available.map((f) => (
            <button
              key={f}
              aria-pressed={finish === f}
              onClick={() => choose(f)}
            >
              {f}
            </button>
          ))}
        </div>
        <div className="purchase">
          <button
            className="spec-toggle"
            onClick={() => snap(mode === "info" ? "peek" : "info")}
          >
            Size &amp; details <ChevronUp className="fold-icon" />
          </button>
          <button className="primary" onClick={add}>
            Add to quote <Plus />
          </button>
        </div>
        <div className="more-info" inert={mode !== "info"}>
          <p>
            {product.description} {finishes[finish]}
          </p>
          {sizeSelect}
          <p>20–30 mm thick · Custom sizes on request</p>
          <button onClick={estimate}>
            Estimate quantity <ChevronRight />
          </button>
          {mode === "info" && <StoneProjects key={finish} colour={product.colour} finish={finish} />}
        </div>
      </div>
      {mode === "photo" && (
        <button className="show-details" onClick={toggle}>
          <ChevronUp /> Show details
        </button>
      )}
    </section>
  );
}

function ProjectViewer({ photos, initial, dismiss }: {
  photos: Project[];
  initial: number;
  dismiss: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const first = photos[initial];

  useLayoutEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => {
      clearTimeout(closeTimer.current);
      element.close();
    };
  }, []);

  function close() {
    const element = dialog.current!;
    if (closeTimer.current !== undefined) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return dismiss();
    element.setAttribute("data-closing", "");
    element.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 180, easing: "cubic-bezier(.4,0,1,1)", fill: "forwards",
    });
    // The compositor can be paused when a tab is in the background.
    closeTimer.current = window.setTimeout(dismiss, 180);
  }

  return createPortal(
    <dialog ref={dialog} className="project-viewer" aria-label="Project photographs"
      data-lenis-prevent onCancel={e => { e.preventDefault(); close(); }}
      onKeyDown={e => {
        e.stopPropagation();
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          if (e.defaultPrevented) return;
          e.preventDefault();
          dialog.current?.querySelector<HTMLButtonElement>(
            e.key === "ArrowLeft" ? '[aria-label="Previous photo"]' : '[aria-label="Next photo"]'
          )?.click();
        }
      }}>
      <button className="close glass-control" aria-label="Close project" onClick={close}><X /></button>
      <Gallery index={stones.findIndex(s => s.colour === first.colour)}
        finish={first.finish} photos={photos} initial={initial} full />
    </dialog>, document.body,
  );
}

function StoneProjects({ colour, finish }: { colour: string; finish: Finish }) {
  const [active, setActive] = useState<number | null>(null);
  const photos = projects.filter(p => p.colour === colour)
    .sort((a, b) => Number(b.finish === finish) - Number(a.finish === finish));
  return (
    <section className="stone-projects">
      <h2>{colour} limestone in use</h2>
      {photos.length ? (
        <>
          {!photos.some(p => p.finish === finish) &&
            <p>No projects in {finish} yet. Shown below in other finishes.</p>}
          <Gallery index={photos[0].index} finish={finish} photos={photos} expand={setActive} />
          {active !== null && <ProjectViewer photos={photos} initial={active} dismiss={() => setActive(null)} />}
        </>
      ) : <p>No project photos for this stone yet.</p>}
    </section>
  );
}

function ProjectImage({ project, expand }: { project: Project; expand: () => void }) {
  const [failed, setFailed] = useState(false);
  const cover = useRef<HTMLButtonElement>(null);
  const showPhoto = useNearViewport(cover, true);
  if (failed) return (
    <div className="project-cover no-photo">
      <span>Photo unavailable</span>
      <button onClick={() => setFailed(false)}>Retry</button>
    </div>
  );
  return (
    <button ref={cover} className="project-cover" aria-label={"Enlarge " + projectLabel(project)} onClick={expand}>
      {showPhoto && <Image src={project.src} width={412} height={412} alt={projectLabel(project)}
        onLoad={e => e.currentTarget.classList.add("ready")} onError={() => setFailed(true)} />}
      <span><Maximize2 /></span>
    </button>
  );
}

export function ProjectGallery({ open, estimate }: {
  open: (index: number, finish: Finish, source: HTMLElement) => void;
  estimate: (index: number, finish: Finish) => void;
}) {
  const [active, setActive] = useState<number | null>(null);
  return (
    <section className="phone-page project-page">
      {!projects.length && <p>No project photos yet. <a href="#collection">Explore stones</a></p>}
      <div className="project-grid" data-reveal="group">
        {projects.map(({ src, colour, finish, title, index, illustrative }, i) => (
          <article className="project-card glass-soft" key={src}>
            <ProjectImage project={projects[i]} expand={() => setActive(i)} />
            <div className="project-copy">
              <h2>{colour} limestone</h2>
              <p>{finish}</p>
              <small>{title}{illustrative && " · Illustration"}</small>
              <div className="project-actions">
                <button className="glass-control" aria-label={"Open stone · " + colour + " limestone · " + finish}
                  onClick={e => {
                    const cover = e.currentTarget.closest("article")?.querySelector<HTMLElement>(".project-cover");
                    open(index, finish, cover ?? e.currentTarget);
                  }}>
                  <span>Open<span className="stone-word"> stone</span></span>
                </button>
                <button aria-label={"Estimate " + colour + " limestone · " + finish} onClick={() => estimate(index, finish)}>
                  <Calculator /><span>Estimate</span>
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
      {active !== null && <ProjectViewer photos={projects} initial={active} dismiss={() => setActive(null)} />}
    </section>
  );
}
