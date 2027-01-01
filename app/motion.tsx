import { useEffect, useRef, useState, type MouseEvent } from "react";
import { installEdgeMotion } from "./edge-motion";
import { Copy, Check, Moon, Sun } from "lucide-react";
export function reduced() {
  return matchMedia("(prefers-reduced-motion: reduce)").matches;
}
export function ThemeSwitch() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const root = document.documentElement;
    const system = matchMedia("(prefers-color-scheme: dark)");
    function sync() {
      let saved: string | null = null;
      try {
        saved = localStorage.getItem("rk-theme");
      } catch {}
      const next = saved ? saved === "dark" : system.matches;
      root.classList.toggle("dark", next);
      setDark(next);
    }
    sync();
    system.addEventListener("change", sync);
    return () => system.removeEventListener("change", sync);
  }, []);

  return (
    <button
      type="button"
      className="theme"
      role="switch"
      aria-label="Dark mode"
      aria-checked={dark}
      onClick={(event) => themeAt(event, setDark)}
    >
      <span className="theme-track" aria-hidden="true">
        <Sun className="sun" />
        <Moon className="moon" />
      </span>
    </button>
  );
}

function themeAt(e: MouseEvent<HTMLButtonElement>, setDark: (value: boolean) => void) {
  const rect = e.currentTarget.getBoundingClientRect();
  const x = e.detail ? e.clientX : rect.left + rect.width / 2,
    y = e.detail ? e.clientY : rect.top + rect.height / 2;
  const root = document.documentElement;
  const next = !root.classList.contains("dark");
  const apply = () => {
    root.classList.toggle("dark", next);
    setDark(next);
    try {
      localStorage.setItem("rk-theme", next ? "dark" : "light");
    } catch {}
  };
  if (reduced() || !document.startViewTransition) {
    apply();
    return;
  }
  const compact = matchMedia("(max-width: 767px)").matches;
  const radius = Math.ceil(
    Math.hypot(Math.max(innerWidth - x, x), Math.max(innerHeight - y, y)),
  );
  const transition = document.startViewTransition(apply);
  transition.ready
    .then(() => {
      root.animate(
        compact ? { opacity: [0, 1] } : {
          clipPath: [
            "circle(0px at " + x + "px " + y + "px)",
            "circle(" + radius + "px at " + x + "px " + y + "px)",
          ],
        },
        {
          duration: compact ? 240 : 480,
          easing: "cubic-bezier(.22,.8,.25,1)",
          pseudoElement: "::view-transition-new(root)",
        },
      );
    })
    .catch(() => {});
}
export function Count({ value }: { value: number }) {
  const number = useRef<HTMLElement>(null);
  const last = useRef(value);
  useEffect(() => {
    const el = number.current;
    if (!el) return;
    const begin = last.current,
      t0 = performance.now();
    let id = 0;
    function tick(time: number) {
      const t = reduced() ? 1 : Math.min(1, Math.max(0, (time - t0) / 340));
      last.current = Math.round(begin + (value - begin) * (1 - (1 - t) ** 3));
      if (el) el.textContent = last.current.toLocaleString("en-IN");
      if (t < 1) id = requestAnimationFrame(tick);
    }
    tick(t0);
    return () => cancelAnimationFrame(id);
  }, [value]);
  return (
    <bdi ref={number} aria-label={String(value)}>
      {useRef(value).current.toLocaleString("en-IN")}
    </bdi>
  );
}
export function celebrate(el: Element) {
  if (reduced()) return;
  const rect = el.getBoundingClientRect();
  const container = el.closest("dialog") ?? document.body;
  for (let i = 0; i < 9; i++) {
    const dot = document.createElement("i");
    dot.className = "spark";
    dot.setAttribute("aria-hidden", "true");
    dot.style.left = rect.left + rect.width * 0.5 + "px";
    dot.style.top = rect.top + rect.height * 0.5 + "px";
    container.append(dot);
    const a = (i * Math.PI * 2) / 9;
    dot.animate(
      [
        { opacity: 1, transform: "scale(1)" },
        {
          opacity: 0,
          transform:
            "translate(" +
            Math.cos(a) * 49 +
            "px," +
            (Math.sin(a) * 43 - 16) +
            "px) scale(.3)",
        },
      ],
      { duration: 520, easing: "ease-out" },
    ).onfinish = () => dot.remove();
  }
}
export function Motion() {
  const [selection, setSelection] = useState<{
    x: number;
    y: number;
    text: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    const lite = document.documentElement.hasAttribute("data-lite");
    const removeEdgeMotion = lite ? () => {} : installEdgeMotion();
    let edge: { list: HTMLElement; start: number; axis: "x" | "y" } | undefined;
    function start(e: TouchEvent) {
      edge = undefined;
      if (reduced() || e.touches.length !== 1) return;
      const list = (e.target as Element).closest<HTMLElement>(
        ".chip-row,.tray-items,.stone-options",
      );
      if (!list) return;
      const axis = list.classList.contains("tray-items") ? "y" : "x";
      if (
        axis === "x"
          ? list.scrollWidth <= list.clientWidth
          : list.scrollHeight <= list.clientHeight
      )
        return;
      edge = {
        list,
        axis,
        start: axis === "x" ? e.touches[0].clientX : e.touches[0].clientY,
      };
    }
    function stretch(e: TouchEvent) {
      if (!edge || e.touches.length !== 1 || reduced()) return;
      const { list, axis, start } = edge;
      const x = axis === "x";
      const delta = (x ? e.touches[0].clientX : e.touches[0].clientY) - start;
      const scroll = x ? list.scrollLeft : list.scrollTop;
      const max = x
        ? list.scrollWidth - list.clientWidth
        : list.scrollHeight - list.clientHeight;
      const offset =
        (delta > 0 && scroll <= 0) || (delta < 0 && scroll >= max - 1)
          ? 12 * Math.tanh(delta / 100)
          : 0;
      list.style.transition = "none";
      list.style.translate = x ? offset + "px 0" : "0 " + offset + "px";
    }
    function release() {
      if (!edge) return;
      const list = edge.list;
      edge = undefined;
      list.style.transition = "translate .34s cubic-bezier(.18,1.3,.3,1)";
      list.style.translate = "";
    }
    document.addEventListener("touchstart", start, { passive: true });
    document.addEventListener("touchmove", stretch, { passive: true });
    document.addEventListener("touchend", release);
    document.addEventListener("touchcancel", release);
    function select() {
      const s = window.getSelection(),
        node = s?.anchorNode?.parentElement;
      if (
        !s?.rangeCount ||
        !s.toString().trim() ||
        !node?.closest("main,footer,.more-info") ||
        node.closest("button,input,textarea,select")
      ) {
        setSelection(null);
        return;
      }
      const r = s.getRangeAt(0).getBoundingClientRect();
      setCopied(false);
      setSelection({
        x: Math.max(64, Math.min(innerWidth - 64, r.left + r.width / 2)),
        y: r.top > 68 ? r.top - 54 : r.bottom + 6,
        text: s.toString(),
      });
    }
    let hovered: HTMLElement | null = null,
      frame = 0;
    function reset() {
      if (hovered) {
        hovered.style.removeProperty("translate");
        hovered = null;
      }
    }
    function move(e: PointerEvent) {
      if (e.pointerType !== "mouse" || reduced()) return;
      const el = (e.target as Element).closest<HTMLElement>(
        "button.primary,.stone-card,.spec-grid>div,.surface",
      );
      if (el !== hovered) reset();
      cancelAnimationFrame(frame);
      if (!el) return;
      hovered = el;
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect(),
          x = e.clientX - r.x,
          y = e.clientY - r.y;
        el.style.setProperty("--mx", x + "px");
        el.style.setProperty("--my", y + "px");
        if (el.matches("button.primary"))
          el.style.translate =
            (x / r.width - 0.5) * 5 + "px " + (y / r.height - 0.5) * 4 + "px";
      });
    }
    const clear = () => setSelection(null);
    if (!lite) document.addEventListener("pointermove", move);
    document.addEventListener("pointerleave", reset);
    document.addEventListener("selectionchange", select);
    window.addEventListener("scroll", clear, true);
    return () => {
      removeEdgeMotion();
      document.removeEventListener("touchstart", start);
      document.removeEventListener("touchmove", stretch);
      document.removeEventListener("touchend", release);
      document.removeEventListener("touchcancel", release);
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", reset);
      document.removeEventListener("selectionchange", select);
      window.removeEventListener("scroll", clear, true);
      cancelAnimationFrame(frame);
      reset();
    };
  }, []);
  return selection ? (
    <button
      className="selection-tool"
      style={{ left: selection.x, top: selection.y }}
      onPointerDown={(e) => e.preventDefault()}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(selection.text);
          setCopied(true);
        } catch {
          document.execCommand("copy");
          setCopied(true);
        }
      }}
    >
      {copied ? <Check /> : <Copy />}
      {copied ? "Copied" : "Copy"}
    </button>
  ) : null;
}
