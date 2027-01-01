import { useLayoutEffect, useRef, useState } from "react";
import { GripVertical, Trash2, ArrowUpDown, Undo2 } from "lucide-react";
import type { QuoteItem } from "@/lib/catalogue";
import { reduced } from "./motion";

type ListProps = { items: QuoteItem[]; update: (next: QuoteItem[]) => void };
export function QuoteItems({ items, update }: ListProps) {
  const list = useRef<HTMLDivElement>(null);
  const [undo, setUndo] = useState<{ item: QuoteItem; i: number } | null>(null);
  const moving = useRef<QuoteItem | null>(null);
  const pending = useRef<DOMRect[]>([]);
  const hold = useRef(0);
  const swipe = useRef<{ x: number; y: number; left: number } | null>(null);
  const [open, setOpen] = useState(-1);
  function arrange(next: QuoteItem[]) {
    const rows = list.current?.querySelectorAll(".swipe-row");
    if (rows && !reduced())
      pending.current = next.map((item) =>
        rows[items.indexOf(item)]?.getBoundingClientRect(),
      );
    update(next);
    setOpen(-1);
  }
  useLayoutEffect(() => {
    if (!pending.current.length) return;
    list.current
      ?.querySelectorAll<HTMLElement>(".swipe-row")
      .forEach((row, i) => {
        row.getAnimations().forEach((a) => a.cancel());
        const before = pending.current[i];
        const delta = before ? before.top - row.getBoundingClientRect().top : 0;
        if (!before || delta)
          row.animate(
            [
              {
                transform: "translateY(" + delta + "px)",
                opacity: before ? 1 : 0,
              },
              { transform: "none", opacity: 1 },
            ],
            { duration: 240, easing: "cubic-bezier(.2,.8,.3,1)" },
          );
      });
    pending.current = [];
  }, [items]);
  useLayoutEffect(() => () => clearTimeout(hold.current), []);
  async function remove(i: number) {
    const row = list.current?.querySelectorAll(".swipe-row")[i];
    if (row && !reduced())
      await row
        .animate(
          [{ opacity: 1 }, { opacity: 0, transform: "translateX(-32px)" }],
          { duration: 140, fill: "forwards" },
        )
        .finished.catch(() => {});
    setUndo({ i, item: items[i] });
    arrange(items.filter((_, j) => j !== i));
  }
  function cancel(el: HTMLElement) {
    clearTimeout(hold.current);
    el.classList.remove("holding");
  }
  const edit = (i: number, patch: Partial<QuoteItem>) =>
    update(items.map((it, n) => (n === i ? { ...it, ...patch } : it)));
  function move(from: number, to: number) {
    if (from === to || from < 0 || to < 0 || to >= items.length) return;
    const next = items.slice();
    next.splice(to, 0, ...next.splice(from, 1));
    arrange(next);
  }
  return (
    <div ref={list} className="quote-lines">
      {items.length > 1 && (
        <button
          className="sort-items"
          type="button"
          onClick={() =>
            arrange(items.slice().sort((a, b) => a.name.localeCompare(b.name)))
          }
        >
          <ArrowUpDown />
          Sort by stone
        </button>
      )}
      {items.map((item, i) => (
        <div key={i} className="swipe-row">
          <button
            className="hold-remove"
            type="button"
            tabIndex={open === i ? 0 : -1}
            aria-label={"Hold to remove " + item.name}
            onPointerDown={(e) => {
              const el = e.currentTarget;
              cancel(el);
              el.classList.add("holding");
              hold.current = window.setTimeout(() => {
                cancel(el);
                void remove(i);
              }, 650);
            }}
            onPointerUp={(e) => cancel(e.currentTarget)}
            onPointerLeave={(e) => cancel(e.currentTarget)}
            onPointerCancel={(e) => cancel(e.currentTarget)}
            onClick={(e) => {
              if (e.detail === 0) void remove(i);
            }}
          >
            <Trash2 />
            Hold to remove
          </button>
          <fieldset
            className="line-item"
            style={{ transform: open === i ? "translateX(-102px)" : "none" }}
            onPointerDown={(e) => {
              if ((e.target as Element).closest("button,input")) return;
              swipe.current = {
                x: e.clientX,
                y: e.clientY,
                left: open === i ? -102 : 0,
              };
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              const s = swipe.current;
              if (!s) return;
              const dx = e.clientX - s.x;
              if (Math.abs(dx) < Math.abs(e.clientY - s.y)) return;
              e.currentTarget.style.transition = "none";
              e.currentTarget.style.transform =
                "translateX(" +
                Math.min(0, Math.max(-108, s.left + dx)) +
                "px)";
            }}
            onLostPointerCapture={(e) => {
              if (e.target !== e.currentTarget || !swipe.current) return;
              const el = e.currentTarget;
              const reveal =
                new DOMMatrix(getComputedStyle(el).transform).m41 < -45;
              swipe.current = null;
              el.style.transition = "";
              el.style.transform = reveal ? "translateX(-102px)" : "none";
              setOpen(reveal ? i : -1);
            }}
          >
            <div className="row">
              {items.length > 1 && (
                <button
                  className="drag-item"
                  type="button"
                  aria-label="Move item using arrow keys or drag"
                  onKeyDown={(e) => {
                    if (["ArrowUp", "ArrowDown"].includes(e.key)) {
                      e.preventDefault();
                      move(i, i + (e.key === "ArrowUp" ? -1 : 1));
                    }
                  }}
                  onPointerDown={(e) => {
                    moving.current = item;
                    e.currentTarget.setPointerCapture(e.pointerId);
                  }}
                  onPointerMove={(e) => {
                    if (
                      !moving.current ||
                      !e.currentTarget.hasPointerCapture(e.pointerId)
                    )
                      return;
                    const rows = Array.from(
                      list.current!.querySelectorAll<HTMLElement>(".swipe-row"),
                    );
                    const top = list.current!.getBoundingClientRect().top;
                    const to = rows.findIndex(
                      (el) =>
                        e.clientY >= el.offsetTop + top &&
                        e.clientY < el.offsetTop + top + el.offsetHeight,
                    );
                    move(items.indexOf(moving.current), to);
                  }}
                  onLostPointerCapture={() => (moving.current = null)}
                >
                  <GripVertical />
                </button>
              )}
              <strong>{item.name}</strong>
              <button
                type="button"
                aria-label={"Remove " + item.name}
                onClick={() => void remove(i)}
              >
                <Trash2 />
              </button>
            </div>
            <div className="pair">
              <label>
                Size
                <input
                  value={item.size}
                  placeholder="Custom or standard"
                  onChange={(e) =>
                    edit(i, { size: e.target.value, quantity: "" })
                  }
                />
              </label>
              <label>
                Quantity and area (sq.ft)
                <input
                  placeholder="e.g. 40 sqft"
                  value={item.quantity}
                  onChange={(e) => edit(i, { quantity: e.target.value })}
                />
              </label>
            </div>
          </fieldset>
        </div>
      ))}
      {undo && (
        <button
          type="button"
          className="undo"
          onClick={() => {
            const next = items.slice();
            next.splice(undo.i, 0, undo.item);
            arrange(next);
            setUndo(null);
          }}
        >
          <Undo2 />
          Undo removal
        </button>
      )}
    </div>
  );
}
