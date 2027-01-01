import { Thumbnail as Image } from "./skeletons";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, SlidersHorizontal } from "lucide-react";
import { photo, specials, standardNames, stones, type Finish } from "@/lib/catalogue";
import { scrollToTop } from "./scroll";

export const order = ["Grey", "Green", "Yellow", "Chocolate", "Black"].map(c =>
  stones.findIndex(s => s.colour === c),
);
export const emptyFilters = { colour: "", finish: "", special: "" };
export type Filters = typeof emptyFilters;
type Props = { filters: Filters; filter: (next: Filters) => void };

export function matchesFor(filters: Filters) {
  const selected = filters.finish || filters.special;
  return order.flatMap(index => {
    const stone = stones[index];
    if (filters.colour && stone.colour !== filters.colour) return [];
    const finishes = stone.available.filter(f => selected === "all"
      ? specials.some(name => name === f)
      : !selected || f === selected);
    return finishes.length ? [{ index, finishes }] : [];
  });
}

function Capsules({ filters, filter }: Props) {
  const selected = filters.finish || filters.special;
  const compatible = (f: Finish) => !filters.colour || stones.some(s =>
    s.colour === filters.colour && s.available.includes(f));
  const rows = [
    ["colour", "All colours", order.map(i => stones[i].colour)],
    ["finish", "All finishes", standardNames.filter(f => compatible(f) || f === filters.finish)],
    ["special", "All special finishes", ["all", ...specials.filter(f => compatible(f) || f === filters.special)]],
  ] as const;

  function select(field: keyof Filters, value: string) {
    if (field !== "colour") {
      filter({ ...emptyFilters, colour: filters.colour, [field]: value });
      return;
    }
    const available = stones.find(s => s.colour === value)?.available;
    const incompatible = available && selected && selected !== "all" && !available.some(f => f === selected);
    filter({ ...(incompatible ? emptyFilters : filters), colour: value });
  }

  return (
    <div className="stone-filters">
      {rows.map(([field, label, values]) => (
        <div key={field} className="chip-row" role="group" aria-label={label.slice(4)}>
          {["", ...values].map(value => (
            <button key={value} type="button"
              aria-pressed={filters[field] === value && (field !== "finish" || !filters.special)}
              onClick={e => {
                const chip = e.currentTarget;
                const row = chip.parentElement!;
                if (row.scrollWidth > row.clientWidth) {
                  row.scrollBy({
                    left: chip.getBoundingClientRect().left - row.getBoundingClientRect().left
                      - (row.clientWidth - chip.offsetWidth) / 2,
                    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
                  });
                }
                select(field, value);
              }}>
              {field === "colour" && value &&
                <Image src={photo(value, "Satin")} width={16} height={16} alt="" />}
              {value === "all" ? "Special only" : value || label}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}

export function StoneFilters({ filters, filter, count }: Props & { count: number }) {
  const inline = useRef<HTMLDivElement>(null);
  const floating = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [floatingHost, setFloatingHost] = useState<HTMLElement | null>(null);
  const [offscreen, setOffscreen] = useState(false);
  const [draft, setDraft] = useState<Filters | null>(null);
  const compact = offscreen && count > 1;

  useLayoutEffect(() => {
    const header = document.querySelector("header")!;
    const target = inline.current!;
    const heading = document.querySelector<HTMLElement>(".section-heading")!;
    let threshold = 0;
    let previous: boolean | undefined;
    function sync() {
      const hidden = window.scrollY >= threshold;
      if (hidden === previous) return;
      previous = hidden;
      setOffscreen(hidden);
      if (hidden) setFloatingHost(document.querySelector<HTMLElement>(".section-tools"));
      else setDraft(null);
    }
    // The header and filter stack move together when the header shrinks.
    // Only remeasure on layout changes, never for every scroll event.
    function measure() {
      threshold = target.getBoundingClientRect().bottom + window.scrollY - header.offsetHeight - heading.offsetHeight;
      sync();
    }
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(target);
    resize.observe(header);
    resize.observe(heading);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", sync, { passive: true });
    return () => {
      resize.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", sync);
    };
  }, []);

  useEffect(() => {
    if (!draft) return;
    function dismiss(e: Event) {
      if (!floating.current?.contains(e.target as Node)) setDraft(null);
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setDraft(null);
        trigger.current?.focus({ preventScroll: true });
      }
    }
    document.addEventListener("pointerdown", dismiss, true);
    document.addEventListener("focusin", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss, true);
      document.removeEventListener("focusin", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [draft]);

  const results = draft ? matchesFor(draft).length : count;
  return (
    <>
      <div ref={inline}><Capsules filters={filters} filter={filter} /></div>
      <div className="result-summary">
        <small role="status">{count} {count === 1 ? "matching stone" : "matching stones"}</small>
        {(filters.finish || filters.special || filters.colour) &&
          <button onClick={() => filter(emptyFilters)}>Clear filters</button>}
      </div>
      {floatingHost && count > 1 && createPortal(
        <div className="quick-filters" ref={floating} inert={!compact} aria-hidden={!compact}>
          <button ref={trigger} className="glass-live" aria-expanded={!!draft}
            aria-controls="filter-options" onClick={() => setDraft(draft ? null : filters)}>
            <SlidersHorizontal /> Filters <ChevronDown />
          </button>
          <div className="filter-options glass-live" id="filter-options" inert={!draft} data-lenis-prevent>
            <Capsules filters={draft ?? filters} filter={setDraft} />
            <div className="row">
              <button onClick={() => setDraft(emptyFilters)}>Clear filters</button>
              <button className="primary" onClick={() => {
                if (!draft) return;
                setDraft(null);
                scrollToTop(true);
                filter(draft);
                inline.current?.querySelector<HTMLButtonElement>("button")?.focus({ preventScroll: true });
              }}>Show {results} {results === 1 ? "result" : "results"}</button>
            </div>
          </div>
        </div>, floatingHost,
      )}
    </>
  );
}
