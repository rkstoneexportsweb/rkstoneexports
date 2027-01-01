import { useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronUp } from "lucide-react";

export function ChoiceField({ label, options, value, change }: {
  label: string;
  options: readonly string[];
  value: number;
  change: (i: number) => void;
}) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const open = active !== null;
  const [mounted, setMounted] = useState(false);

  // Leave the inert list in its last measured position during the exit.
  useLayoutEffect(() => {
    if (open || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setMounted(open);
      return;
    }
    if (!mounted) return;
    const timer = window.setTimeout(() => setMounted(false), 180);
    return () => clearTimeout(timer);
  }, [open, mounted]);

  useLayoutEffect(() => {
    if (!open) return;
    const button = trigger.current!;
    const list = menu.current!;
    function place() {
      // Anchor to the field rather than the animated press target.
      const rect = button.parentElement!.getBoundingClientRect();
      const top = rect.bottom - button.offsetHeight;
      list.style.width = rect.width + "px";
      const above = top - 16;
      const below = innerHeight - rect.bottom - 16;
      const up = above >= list.scrollHeight || above >= below;
      list.dataset.side = up ? "top" : "bottom";
      Object.assign(list.style, {
        left: rect.left + "px",
        maxHeight: Math.max(0, up ? above : below) + "px",
        top: up ? "auto" : rect.bottom + 8 + "px",
        bottom: up ? innerHeight - top + 8 + "px" : "auto",
      });
    }
    function dismiss(e: Event) {
      if (!list.contains(e.target as Node) && !button.contains(e.target as Node)) setActive(null);
    }
    place();
    window.addEventListener("resize", place);
    document.addEventListener("pointerdown", dismiss, true);
    document.addEventListener("scroll", dismiss, true);
    return () => {
      window.removeEventListener("resize", place);
      document.removeEventListener("pointerdown", dismiss, true);
      document.removeEventListener("scroll", dismiss, true);
    };
  }, [open]);

  useLayoutEffect(() => {
    if (active === null || !menu.current) return;
    const box = menu.current;
    const option = box.children[active] as HTMLElement;
    if (option.offsetTop < box.scrollTop) box.scrollTop = option.offsetTop;
    else if (option.offsetTop + option.offsetHeight > box.scrollTop + box.clientHeight)
      box.scrollTop = option.offsetTop + option.offsetHeight - box.clientHeight;
  }, [active]);

  function choose(index: number) {
    change(index);
    setActive(null);
    trigger.current?.focus({ preventScroll: true });
  }

  return (
    <div className="choice-field">
      <span id={id}>{label}</span>
      <button
        ref={trigger}
        type="button"
        role="combobox"
        aria-labelledby={id}
        aria-expanded={open}
        aria-controls={open ? id + "-options" : undefined}
        aria-activedescendant={open ? id + "-" + active : undefined}
        onBlur={() => setActive(null)}
        onClick={() => setActive(open ? null : value)}
        onKeyDown={(e) => {
          if (e.key === "Escape" && open) {
            e.stopPropagation();
            setActive(null);
          } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
            const step = e.key === "ArrowUp" ? -1 : 1;
            setActive(active === null ? value : Math.max(0, Math.min(options.length - 1, active + step)));
          } else if (open && (e.key === "Home" || e.key === "End")) {
            setActive(e.key === "Home" ? 0 : options.length - 1);
          } else if (active !== null && (e.key === "Enter" || e.key === " ")) {
            choose(active);
          } else if (/^[a-z0-9]$/i.test(e.key) && !e.altKey && !e.ctrlKey && !e.metaKey) {
            const match = options.findIndex((name) => name.toLowerCase().startsWith(e.key.toLowerCase()));
            if (match >= 0) setActive(match);
          } else return;
          e.preventDefault();
        }}
      >
        {options[value]}
        <ChevronUp aria-hidden="true" />
      </button>
      {(open || mounted) && createPortal(
        <div className="choice-options" ref={menu} id={id + "-options"}
          role="listbox" aria-labelledby={id} inert={!open} aria-hidden={!open} data-lenis-prevent>
          {options.map((name, i) => (
            <div key={name} id={id + "-" + i}
              role="option" aria-selected={i === value} data-active={i === active}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose(i)}
            >
              {name}
              {i === value && <Check aria-hidden="true" />}
            </div>
          ))}
        </div>,
        document.body,
      )}
    </div>
  );
}
