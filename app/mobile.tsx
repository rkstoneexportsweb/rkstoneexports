import { CatalogueDownload, StoneStack } from "./hero";
import { StoneCard } from "./gallery";
import { Services } from "./workshop";
import { ArrowRight } from "lucide-react";
import { Count, reduced } from "./motion";
import Image from "next/image";
import { useLayoutEffect, useRef, useState } from "react";
import {
  House,
  LayoutGrid,
  Layers3,
  Calculator,
  MessageSquare,
  Plus,
  ChevronDown,
  ClipboardList,
  X,
} from "lucide-react";
import {
  stones,
  photo,
  finishNames,
  finishes,
  specials,
  type Finish,
  type QuoteItem,
} from "@/lib/catalogue";

const tabs = [
  ["home", "Home", House],
  ["collection", "Stones", LayoutGrid],
  ["finishes", "Finishes", Layers3],
  ["planner", "Estimate", Calculator],
  ["quote", "Quote", MessageSquare],
] as const;
export type View = (typeof tabs)[number][0] | "contact";
export type Receipt = {
  item: QuoteItem;
  action: "Added" | "Updated" | "In quote";
};
export function currentView(): View {
  if (location.hash === "#contact") return "contact";
  return tabs.find(([id]) => location.hash === "#" + id)?.[0] ?? "home";
}
type Navigate = (v: View) => void;
export function Dock({ view, go }: { view: View; go: Navigate }) {
  return (
    <nav className="dock" aria-label="Main">
      <span
        aria-hidden="true"
        style={{
          transform:
            "translateX(" + tabs.findIndex(([id]) => id === view) * 100 + "%)",
        }}
      />
      {tabs.map(([id, label, Icon]) => (
        <button
          key={id}
          data-tab={id}
          onClick={() => go(id)}
          aria-current={view === id ? "page" : undefined}
        >
          <Icon aria-hidden="true" />
          {label}
        </button>
      ))}
    </nav>
  );
}

export function Counter({
  items,
  update,
  go,
  note,
}: {
  items: QuoteItem[];
  update: (items: QuoteItem[]) => void;
  go: Navigate;
  note: Receipt | null;
}) {
  const [open, setOpen] = useState(false);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [showing, setShowing] = useState(false);
  // Keep the last item mounted until the mask has returned to the cart.
  // A second addition replaces it and restarts the reading time.
  useLayoutEffect(() => {
    if (!note) {
      setShowing(false);
      return;
    }
    setReceipt(note);
    setShowing(true);
    const timeout = window.setTimeout(() => setShowing(false), 2400);
    return () => clearTimeout(timeout);
  }, [note]);
  const [title, finish] = receipt?.item.name.split(" · ") ?? [];
  const stone = stones.find((s) => title === s.colour + " limestone");
  const surface = stone?.available.find((f) => f === finish);
  const detail = receipt?.item.quantity.split(" (")[0] || receipt?.item.size.split(" (")[0];
  const name = title === "Special finish" ? finish : title;
  const duplicate = receipt?.action === "In quote";
  const message = duplicate ? name : receipt?.action + " " + name;
  const summary = [surface, duplicate ? "Already in quote" : detail].filter(Boolean).join(" · ");
  const [removed, setRemoved] = useState<{ item: QuoteItem; i: number } | null>(
    null,
  );
  const wrap = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);
  useLayoutEffect(() => {
    if (wasOpen.current === open) return;
    wasOpen.current = open;
    const tray = wrap.current?.querySelector<HTMLElement>(".tray");
    if (!tray || reduced()) return;
    const scale = getComputedStyle(tray).scale;
    const spring = tray.animate(
      open
        ? [
            { scale: scale === "none" ? ".92" : scale },
            { scale: "1.022", offset: .53 },
            { scale: ".994", offset: .78 },
            { scale: "1" },
          ]
        : [
            { scale: scale === "none" ? "1" : scale },
            { scale: "1.012", offset: .22 },
            { scale: ".95", offset: .8 },
            { scale: "1" },
          ],
      { duration: open ? 490 : 320, easing: "ease-in-out" },
    );
    const icon = tray.querySelector(".row button svg")?.animate(
      open
        ? [{ scale: ".5", rotate: "-55deg" }, { scale: "1.16", rotate: "8deg" }, { scale: "1", rotate: "0deg" }]
        : [{ scale: "1" }, { scale: ".65", rotate: "35deg" }],
      { duration: open ? 350 : 170, delay: open ? 80 : 0, fill: "backwards" },
    );
    return () => {
      spring.cancel();
      icon?.cancel();
    };
  }, [open]);
  useLayoutEffect(() => {
    if (!open && !showing) return;
    function dismiss() {
      setShowing(false);
      setOpen(false);
    }
    function outside(e: PointerEvent) {
      if (!wrap.current?.contains(e.target as Node)) dismiss();
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        dismiss();
        if (open) wrap.current?.querySelector("button")?.focus();
      }
    }
    document.addEventListener("pointerdown", outside, true);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside, true);
      document.removeEventListener("keydown", escape);
    };
  }, [open, showing]);
  return (
    <div
      className="counter"
      data-notified={showing && !open}
      ref={wrap}
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))
          setOpen(false);
      }}
    >
      <button
        className="count-pill"
        onClick={() => {
          setShowing(false);
          setOpen(!open);
        }}
        aria-expanded={open}
        aria-label={"Quote list, " + items.length + " items"}
      >
        <span className="cart-receipt" aria-hidden="true">
          {receipt && (
            <span className="receipt-item" key={receipt.item.name + detail}>
              {stone && surface && surface !== "Tumbled" ? (
                <Image width={44} height={44} src={photo(stone.colour, surface)} alt="" />
              ) : <Layers3 />}
              <span>
                <strong>{message}</strong>
                {summary && <small>{summary}</small>}
              </span>
            </span>
          )}
        </span>
        <ClipboardList />
        <Count value={items.length} />
      </button>
      <span className="cart-status" role="status" aria-atomic="true">
        {showing && receipt ? [message, summary].filter(Boolean).join(", ") : ""}
      </span>
      <div className="tray" data-open={open} inert={!open} data-lenis-prevent>
        <div className="row">
          <h2>Quote list</h2>
          <button aria-label="Close quote list" onClick={() => setOpen(false)}>
            <X />
          </button>
        </div>
        <div className="tray-items">
          {!items.length ? (
            <p className="empty-state">Nothing yet. Add a stone.</p>
          ) : (
            items.map((item, i) => {
              const stone = stones.find((s) =>
                item.name.startsWith(s.colour + " limestone"),
              );
              const finish = stone?.available.find((f) =>
                item.name.endsWith(f),
              );
              return (
                <div key={item.name + i}>
                  {stone && finish && finish !== "Tumbled" ? (
                    <Image
                      width={48}
                      height={48}
                      src={photo(stone.colour, finish)}
                      alt=""
                    />
                  ) : (
                    <Layers3 />
                  )}
                  <div>
                    {item.name}
                    <small>{[item.size, item.quantity.split(" (")[0]].filter(Boolean).join(" \u00b7 ")}</small>
                  </div>
                  <button
                    aria-label={"Remove " + item.name}
                    onClick={() => {
                      setRemoved({ item, i });
                      update(items.filter((_, j) => i !== j));
                    }}
                  >
                    <X />
                  </button>
                </div>
              );
            })
          )}
        </div>
        {removed && (
          <button
            className="undo"
            onClick={() => {
              const next = items.slice();
              next.splice(removed.i, 0, removed.item);
              update(next);
              setRemoved(null);
            }}
          >
            Undo removal
          </button>
        )}
        <button
          className="primary full"
          onClick={() => {
            setOpen(false);
            go(items.length ? "quote" : "collection");
          }}
        >
          {items.length ? "Review and send" : "Browse stones"}
        </button>
      </div>
    </div>
  );
}

const order = ["Grey", "Green", "Yellow", "Chocolate", "Black"].map((c) =>
  stones.findIndex((s) => s.colour === c),
);
type Filters = { colour: string; finish: string };
type OpenStone = (i: number, f: Finish, source: HTMLElement) => void;

export function CataloguePages({
  view,
  go,
  filters,
  filter,
  openStone,
  add,
}: {
  view: View;
  go: Navigate;
  filters: Filters;
  filter: (values: Filters) => void;
  openStone: OpenStone;
  add: (name: string) => void;
}) {
  const [expanded, setExpanded] = useState<Finish | null>("Natural");
  const variants = order.filter(
      (i) =>
        (!filters.colour || filters.colour === stones[i].colour) &&
        (!filters.finish ||
          stones[i].available.includes(filters.finish as Finish)),
    );
  function strip(f: Finish) {
    return (
      <div className="samples">
        {order
          .filter((i) => stones[i].available.includes(f))
          .map((i) => (
            <button
              key={i}
              aria-label={stones[i].colour + " " + f}
              onClick={(e) => openStone(i, f, e.currentTarget)}
            >
              {f !== "Tumbled" && (
                <Image
                  width={120}
                  height={120}
                  src={photo(stones[i].colour, f)}
                  alt=""
                />
              )}
              <span>{stones[i].colour}</span>
            </button>
          ))}
      </div>
    );
  }
  if (view === "home")
    return (
      <div className="phone-page phone-home" key="home">
        <section className="mobile-hero">
          <h1>
            The Architect’s <em>Choice</em>
          </h1>
          <p>
            Natural limestone, precision cut in Tandur for projects in India and
            abroad.
          </p>
          <StoneStack />
          <div className="hero-tools">
            <button className="primary" onClick={() => go("collection")}>
              Explore stones <ArrowRight />
            </button>
            <button onClick={() => go("planner")}>
              <Calculator /> Estimate
            </button>
          </div>
          <CatalogueDownload />
        </section>
        <section className="swatch-section">
          <p className="kicker">The collection</p>
          <h2>Five shades of limestone</h2>
          {strip("Satin")}
        </section>
        <Services />
        <section>
          <p className="kicker">Specifications</p>
          <h2>Cut to your project</h2>
          <div className="spec-grid">
            {[
              ["5", "Colours: grey, green, yellow, chocolate, black"],
              ["20–30 mm", "Thickness options"],
              ["4", "Standard sizes, from 2′ × 1½′ to 2′ × 4′"],
              [
                "Custom",
                "Project dimensions, precision cutting and calibration",
              ],
            ].map(([value, title]) => (
              <div key={value}>
                <strong>{value}</strong>
                <p>{title}</p>
              </div>
            ))}
          </div>
        </section>
        <section>
          <p className="kicker">Outdoor</p>
          <h2>Cobbles &amp; pavers</h2>
          <p>Tumbled or natural finish, with hand-cut or machine-cut edges.</p>
          <button className="primary" onClick={() => add("Cobbles & pavers")}>
            Add to quote
          </button>
        </section>
      </div>
    );
  if (view === "collection")
    return (
      <section className="phone-page collection-page">
        <p className="kicker">Catalogue</p>
        <h2>Find your stone</h2>
        {(["colour", "finish"] as const).map((field) => (
          <div className="chip-row" key={field} role="group" aria-label={field}>
            {[
              "",
              ...(field === "colour"
                ? order.map((i) => stones[i].colour)
                : finishNames),
            ].map((value) => (
              <button
                key={value}
                aria-pressed={filters[field] === value}
                onClick={(e) => {
                  filter({ ...filters, [field]: value });
                  e.currentTarget.scrollIntoView({
                    behavior: matchMedia("(prefers-reduced-motion: reduce)")
                      .matches
                      ? "instant"
                      : "smooth",
                    inline: "center",
                    block: "nearest",
                  });
                }}
              >
                {field === "colour" && value && (
                  <Image
                    src={photo(value, "Satin")}
                    width={16}
                    height={16}
                    alt=""
                  />
                )}
                {value || (field === "colour" ? "All colours" : "All finishes")}
              </button>
            ))}
          </div>
        ))}
        <div className="stone-grid" data-stones>
          {variants.map((i) => (
            <StoneCard
              key={i}
              index={i}
              filter={filters.finish}
              open={openStone}
            />
          ))}
          {!filters.finish && !filters.colour && (
            <article className="outdoor glass-soft">
              <p className="eyebrow">Outdoor</p>
              <h3>Cobbles &amp; pavers</h3>
              <p>Natural or tumbled surfaces with hand-cut or machine-cut edges.</p>
              <button onClick={() => add("Cobbles & pavers")}>Add to quote <Plus /></button>
            </article>
          )}
        </div>
        <p className="hint wide-only">Natural stone varies by lot. Photos are indicative.</p>
        {!variants.length && (
          <>
            <p>
              {filters.finish} isn’t listed for {filters.colour} limestone.
            </p>
            <button onClick={() => filter({ finish: "", colour: "" })}>
              Clear filters
            </button>
          </>
        )}
      </section>
    );
  if (view === "finishes")
    return (
      <div className="phone-page finishes-page" key="finishes">
        <section>
          <p className="kicker">Surfaces</p>
          <h2>Finishes</h2>
          {finishNames.map((f) => (
            <div className="surface" key={f}>
              <button
                aria-expanded={expanded === f}
                aria-controls={"finish-" + f}
                onClick={() => setExpanded(expanded === f ? null : f)}
              >
                {f}
                <ChevronDown />
              </button>
              <div
                id={"finish-" + f}
                className="finish-panel"
                inert={expanded !== f}
                aria-hidden={expanded !== f}
              >
                <div>
                  <p>{finishes[f]}</p>
                  {strip(f)}
                  <button
                    className="plain wide-only"
                    onClick={() => {
                      filter({ finish: f, colour: "" });
                      go("collection");
                    }}
                  >
                    View {f.toLowerCase()} stones <ArrowRight />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </section>
        <section>
          <p className="kicker">On request</p>
          <h2>Special finishes</h2>
          <p>
            Photos are coming soon. Ask about colour availability when you
            request a quote.
          </p>
          {specials.map((s) => (
            <button
              className="special"
              key={s}
              onClick={() => add("Special finish · " + s)}
            >
              {s}
              <Plus />
            </button>
          ))}
        </section>
      </div>
    );
  return null;
}
