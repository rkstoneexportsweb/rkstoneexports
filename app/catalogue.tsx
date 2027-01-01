"use client";

import { scrollToTop } from "./scroll";
import { Motion, Count, ThemeSwitch, celebrate } from "./motion";
import { animateCard } from "./card-transition";
import { captureCards, StoneView } from "./gallery";
import { FactoryGallery, Services, Visit, Workshop } from "./workshop";
import { Counter, Dock, CataloguePages, currentView, type View, type Receipt } from "./mobile";
import { CatalogueDownload, StoneStack } from "./hero";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ArrowUp,
  Grid2X2,
  Rows2,
  ArrowRight,
  ArrowUpRight,
  Calculator,
  ChevronDown,
  Layers3,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Palette,
  Plus,
  Ruler,
  X,
} from "lucide-react";
import {
  company,
  estimate,
  finishNames,
  standardNames,
  specials,
  photo,
  sizes,
  stones,
  type Finish,
  type QuoteItem,
} from "@/lib/catalogue";
import { emptyFilters } from "./stone-filters";
import { ChoiceField } from "./choice-field";
import { QuoteSkeleton } from "./skeletons";
import Effects from "./effects";

const Quote = dynamic(() => import("./quote").then(m => m.Quote), { loading: QuoteSkeleton });
const links = [
  ["home", "Home"], ["collection", "Stones"], ["gallery", "Gallery"], ["finishes", "Finishes"],
  ["planner", "Estimate"], ["contact", "Contact"],
] as const;
const descriptions: Record<Exclude<View, "home">, string> = {
  collection: "Browse limestone by colour and finish.",
  gallery: "See limestone indoors and out.",
  finishes: "Compare each finish’s texture and sheen.",
  planner: "Calculate how many pieces you need.",
  quote: "Request pricing and delivery details.",
  contact: "Call, message us or plan a visit.",
};
const storage = "rk-items-v1";

function Brand() {
  return (
    <a href="#home" className="brand">
      <Image className="lion" src="/stone/rk-lion-small.webp" width={160} height={160} alt="" loading="eager" />
      <span>RK <span className="brand-name">Stone Exports</span></span>
    </a>
  );
}

function SectionHeading({ view, pieces, title, compactGrid, switchGrid }: {
  view: Exclude<View, "home">;
  pieces: number;
  title: string;
  compactGrid: boolean;
  switchGrid: (compact: boolean) => void;
}) {
  const bar = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const element = bar.current!;
    // The slot stays the same height so shrinking the lettering cannot shift the scroll position.
    function sync() {
      if (scrollY > 32) element.classList.add("pinned");
      else if (scrollY < 12) element.classList.remove("pinned");
    }
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    return () => window.removeEventListener("scroll", sync);
  }, []);

  return (
    <div ref={bar} className="section-heading">
      <div className="section-line">
        <h1 aria-describedby="section-description">{title}</h1>
        <p id="section-description">{descriptions[view]}</p>
        <div className="section-tools">
          {view === "planner" && (
            <div className="piece-summary" aria-hidden="true">
              <span>Estimated pieces</span>
              <strong><Count value={pieces} /></strong>
            </div>
          )}
          {view === "gallery" && (
            <div className="view-switch glass-soft" role="group" aria-label="Gallery layout">
              <button aria-label="Large photos" title="Large photos" aria-pressed={!compactGrid}
                onClick={() => switchGrid(false)}><Rows2 /></button>
              <button aria-label="Compact grid" title="Compact grid" aria-pressed={compactGrid}
                onClick={() => switchGrid(true)}><Grid2X2 /></button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Catalogue() {
  const [compactGrid, setCompactGrid] = useState(false);
  function switchGrid(next: boolean) {
    setCompactGrid(next);
    try { localStorage.setItem("rk-gallery-view", next ? "compact" : "large"); } catch {}
  }
  const [phone, setPhone] = useState(false);
  const [route, setRoute] = useState<View>("home");
  const view = phone && route === "contact" ? "home" : route;
  const [note, setNote] = useState<Receipt | null>(null);
  const pendingReceipt = useRef<Receipt | null>(null);
  const [viewing, setViewing] = useState(false);
  const origin = useRef<Element | null>(null);
  const oldView = useRef<View>("home");
  const title = links.find(([id]) => id === view)?.[1] ?? "Request a quote";
  useLayoutEffect(() => {
    const order = ["home", "collection", "gallery", "finishes", "planner", "contact", "quote"];
    const direction = order.indexOf(view) - order.indexOf(oldView.current);
    oldView.current = view;
    if (
      !direction || document.documentElement.hasAttribute("data-intro") ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const el = document.querySelector(
      !phone ? "main" : view === "planner"
        ? "#planner"
        : view === "quote"
          ? ".phone-quote"
          : ".phone-pages",
    );
    if (el) {
      el.getAnimations().forEach((a) => a.cancel());
      el.animate(
        [
          {
            opacity: 0.45,
            transform: "translate3d(" + Math.sign(direction) * (phone ? 14 : 24) + "px,0,0)",
          },
          { opacity: 1, transform: "none" },
        ],
        { duration: phone ? 260 : 300, easing: "cubic-bezier(.22,.8,.32,1)" },
      );
    }
  }, [view, phone]);
  const [leaving, setLeaving] = useState(false);
  useLayoutEffect(() => {
    const el = document.querySelector<HTMLElement>(".stone-view");
    if (!viewing || !el) return;
    function finishExit() {
      origin.current = null;
      setLeaving(false);
      setViewing(false);
      if (pendingReceipt.current) {
        setNote(pendingReceipt.current);
        pendingReceipt.current = null;
      }
    }
    return animateCard(el, origin.current, leaving, finishExit, el.querySelector<HTMLElement>(".gesture"));
  }, [viewing, leaving]);
  function go(next: View, replace = false) {
    setMenu(false);
    setNote(null);
    if (replace) history.replaceState(null, "", "#" + next);
    else if (currentView() !== next) history.pushState(null, "", "#" + next);
    setRoute(next);
    scrollToTop(view !== next);
  }
  function showNotice(receipt: Receipt) {
    // Show the confirmation after the stone has landed and the header is visible.
    if (viewing) pendingReceipt.current = receipt;
    else setNote(receipt);
    const { name } = receipt.item;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const pill = document.querySelector(".count-pill");
    if (pill) celebrate(pill);
    const source =
      origin.current?.getBoundingClientRect() ?? document.activeElement?.getBoundingClientRect();
    const stone = stones.find((s) => name.startsWith(s.colour + " limestone"));
    const surface = stone?.available.find((f) => name.endsWith(" · " + f));
    if (!pill || !source || !stone || !surface) return;
    const target = pill.getBoundingClientRect();
    const img = document.createElement("img");
    img.src =
      document.querySelector<HTMLImageElement>(".stone-view .sample-frame img")
        ?.src || photo(stone.colour, surface);

    img.className = "flying-stone";
    img.alt = "";
    document.body.append(img);
    const x = source.x + source.width / 2 - 32,
      y = source.y + source.height / 2 - 32;
    img.animate(
      [
        { transform: "translate(" + x + "px," + y + "px)" },
        {
          transform:
            "translate(" +
            (target.right - 52) +
            "px," +
            (target.top - 10) +
            "px) scale(.25)",
          opacity: 0.3,
        },
      ],
      { duration: 530, easing: "cubic-bezier(.22,.72,.32,1)" },
    ).onfinish = () => img.remove();
  }
  const [menu, setMenu] = useState(false);
  const [filters, setFilters] = useState(emptyFilters);
  const [index, setIndex] = useState(0);
  const [finish, setFinish] = useState<Finish>("Natural");
  const [size, setSize] = useState(0);
  const [area, setArea] = useState("");
  const [metric, setMetric] = useState(true);
  const [waste, setWaste] = useState("10");

  // Keep a started draft mounted when browsing other sections.
  const [startedQuote, setStartedQuote] = useState(false);
  useEffect(() => { if (view === "quote") setStartedQuote(true); }, [view]);
  const [items, setItems] = useState<QuoteItem[]>([]);

  const product = stones[index];
  const pieces =
    waste === "" ? 0 : estimate(Number(area), metric, Number(waste), size);
  const label = product.colour + " limestone · " + finish;

  useEffect(() => {
    try {
      setCompactGrid(localStorage.getItem("rk-gallery-view") === "compact");
      const saved = JSON.parse(localStorage.getItem(storage) || "[]");
      if (
        Array.isArray(saved) &&
        saved.every(
          (item) =>
            item &&
            ["name", "quantity", "size"].every(
              (k) => typeof item[k] === "string",
            ),
        )
      )
        setItems(saved);
    } catch {}
    const media = matchMedia("(max-width: 767px)");
    const fullNav = matchMedia("(min-width: 1024px)");
    function resize() {
      setPhone(media.matches);
      setMenu(false);
    }
    resize();
    media.addEventListener("change", resize);
    fullNav.addEventListener("change", resize);
    function sync() {
      setRoute(currentView());
      setNote(null);
      const params = new URLSearchParams(location.search);
      setMenu(false);
      const colour = params.get("colour") || "",
        finish = params.get("finish") || "";
      setFilters({
        colour: stones.some((s) => s.colour === colour) ? colour : "",
        finish: standardNames.find(f => f === finish) ?? "",
        special: standardNames.some(f => f === finish) ? "" :
          params.get("special") === "all" ? "all" :
          specials.find(f => f === params.get("special") || f === finish) ?? "",
      });
      const selected = stones.findIndex(
        (s) => s.colour === params.get("stone"),
      );
      if (selected >= 0) {
        const surface = params.get("surface") as Finish;
        setIndex(selected);
        setFinish(
          stones[selected].available.includes(surface) ? surface : "Natural",
        );
        setLeaving(false);
        setViewing(true);
      } else if (document.querySelector(".stone-view")) {
        setLeaving(true);
      }
    }
    sync();
    function dismiss(event: PointerEvent) {
      if (!(event.target as Element).closest("header")) setMenu(false);
    }
    window.addEventListener("pointerdown", dismiss);
    window.addEventListener("popstate", sync);
    return () => {
      media.removeEventListener("change", resize);
      fullNav.removeEventListener("change", resize);
      window.removeEventListener("pointerdown", dismiss);
      window.removeEventListener("popstate", sync);
    };
  }, []);
  const animateFilters = useRef<(() => void) | null>(null);
  useLayoutEffect(() => {
    animateFilters.current?.();
    animateFilters.current = null;
  }, [filters]);
  function filter(next: typeof filters) {
    if (next.colour === filters.colour && next.finish === filters.finish && next.special === filters.special) return;
    animateFilters.current = captureCards();
    setFilters(next);
    const url = new URL(location.href);
    for (const [k, v] of Object.entries(next))
      v ? url.searchParams.set(k, v) : url.searchParams.delete(k);
    history.replaceState(null, "", url);
  }
  function detailUrl(i?: number, f?: Finish) {
    const url = new URL(location.href);
    url.searchParams.delete("stone");
    url.searchParams.delete("surface");
    if (i !== undefined && f) {
      url.searchParams.set("stone", stones[i].colour);
      url.searchParams.set("surface", f);
    }
    return url;
  }
  function openStone(i: number, f: Finish, source?: HTMLElement) {
    origin.current = source?.closest(".stone-card") ?? source ?? null;
    setNote(null);
    setLeaving(false);
    history.pushState({ detail: true }, "", detailUrl(i, f));
    setIndex(i);
    setFinish(f);
    setViewing(true);
  }
  function closeDetail() {
    setLeaving(true);
    history.replaceState(null, "", detailUrl());
  }
  function back() {
    if (leaving) return;
    if (history.state?.detail) history.back();
    else closeDetail();
  }
  function update(next: QuoteItem[]) {
    setItems(next);
    try {
      localStorage.setItem(storage, JSON.stringify(next));
    } catch {}
  }
  function add(name: string, dimensions = "", quantity = "") {
    const existing = items.findIndex(
      (i) => i.name === name && i.size === dimensions,
    );
    const item = { name, size: dimensions, quantity };
    if (existing < 0) update([...items, item]);
    else if (quantity) update(items.map((old, i) => i === existing ? item : old));
    showNotice({
      item: existing >= 0 && !quantity ? items[existing] : item,
      action: existing < 0 ? "Added" : quantity ? "Updated" : "In quote",
    });
    if (viewing) back();
  }
  const sizeSelect = (
    <ChoiceField label="Piece size" options={sizes.map((s) => s.name)} value={size} change={setSize} />
  );
  return (
    <>
      <title>{view === "home" ? "RK Stone Exports | Tandur Limestone" : title + " | RK Stone Exports"}</title>
      <Effects />
      <Motion />
      <div
        className="site-root"
        data-compact={compactGrid}
        inert={viewing}
        onClick={(e) => {
          // Preserve native links for new tabs, modified clicks and copying a URL.
          if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
          const hash = (e.target as Element).closest("a")?.getAttribute("href");
          const destination = hash === "#quote" ? "quote" : links.find(([id]) => hash === "#" + id)?.[0];
          if (!destination) return;
          e.preventDefault();
          go(destination);
        }}
      >
        <a className="skip" href="#collection">
          Skip to collection
        </a>
        <header
          tabIndex={-1}
          className="glass-live"
          onKeyDown={(e) => {
            if (e.key === "Escape") setMenu(false);
          }}
        >
          <div className="wrap row">
            <Brand />
            <nav id="links" aria-label="Main" className={menu ? "visible" : ""}>
              {links.map(([id, title]) => (
                <a key={id} href={"#" + id} aria-current={view === id ? "page" : undefined}>
                  {title}
                </a>
              ))}
            </nav>
            <div className="actions">
              <ThemeSwitch />
              <a
                href="#quote"
                className="button primary quote-trigger"
                aria-current={view === "quote" ? "page" : undefined}
              >
                Request a quote
              </a>
              <Counter items={items} update={update} go={go} note={note} />
              <button
                className="mobile"
                aria-label="Menu"
                aria-expanded={menu}
                aria-controls="links"
                onClick={() => setMenu(!menu)}
              >
                {menu ? <X /> : <Menu />}
              </button>
            </div>
          </div>
        </header>
        {view !== "home" && (
          <SectionHeading key={view} view={view} title={view === "quote" ? "Quote" : title}
            pieces={pieces} compactGrid={compactGrid} switchGrid={switchGrid} />
        )}
        <div className="page-viewport">
          <div className="page-content">
            <main data-view={view}>
              <div className="phone-pages">
                <CataloguePages
                  view={view}
                  go={go}
                  filters={filters}
                  filter={filter}
                  add={add}
                  openStone={openStone}
                  estimateProject={(i, f) => {
                    setIndex(i);
                    setFinish(f);
                    go("planner");
                  }}
                />
                <section className="phone-page phone-quote" hidden={view !== "quote"}>
                  {(view === "quote" || startedQuote) && <Quote items={items} update={update} />}
                </section>
              </div>
              {!phone && view === "home" && (
                <section id="home" className="hero">
                  <div className="wrap hero-grid">
                    <div className="intro">
                      <p className="eyebrow">Tandur limestone</p>
                      <h1>
                        The Architect’s
                        <br />
                        <em>Choice</em>
                      </h1>
                      <p className="lead">
                        Natural limestone from Tandur, India. Five colours, precision
                        cut for projects at home and abroad.
                      </p>
                      <div className="actions">
                        <a href="#collection" className="button glass-control">
                          Explore stones <ArrowRight />
                        </a>
                        <a href="#planner" className="button plain">
                          <Calculator />
                          Estimate quantity
                        </a>
                      </div>
                      <CatalogueDownload />
                    </div>
                    <div className="art">
                      <StoneStack />
                    </div>
                  </div>
                  <div className="facts">
                    <div className="wrap">
                      {[
                        [Palette, "5 colours", "Natural limestone"],
                        [Layers3, finishNames.length + " finishes", "Standard and special"],
                        [Ruler, "20–30 mm", "Thickness range"],
                        [Calculator, "4 sizes", "Custom cuts available"],
                      ].map(([Icon, title, caption]) => (
                        <div key={String(title)}>
                          <Icon />
                          <div>
                            <strong>{String(title)}</strong>
                            <small>{String(caption)}</small>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              )}
              {view === "planner" && <section id="planner" className="wrap block split">
                <div>
                  <h2>How many pieces?</h2>
                  <p>
                    Enter the area to cover and allow extra for cutting and
                    breakage. Estimates exclude joint gaps.
                  </p>
                  <p>
                    Need custom dimensions or calibration? Add your requirements to
                    the enquiry.
                  </p>
                </div>
                <form
                  className="glass-soft planner"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (pieces)
                      add(
                        label,
                        sizes[size].name,
                        pieces +
                          " pieces (estimate for " +
                          area +
                          (metric ? " m²" : " ft²") +
                          ", " +
                          waste +
                          "% extra)",
                      );
                  }}
                >
                  <div className="pair">
                    <label>
                      Area to cover
                      <input
                        type="number"
                        required
                        min=".001"
                        step="any"
                        placeholder="100"
                        value={area}
                        onChange={(e) => setArea(e.target.value)}
                      />
                    </label>
                    <ChoiceField
                      label="Unit"
                      options={["Square metres", "Square feet"]}
                      value={metric ? 0 : 1}
                      change={(i) => setMetric(i === 0)}
                    />
                    <ChoiceField
                      label="Stone"
                      options={stones.map((stone) => stone.colour)}
                      value={index}
                      change={(i) => {
                        setIndex(i);
                        if (!stones[i].available.includes(finish)) setFinish("Natural");
                      }}
                    />
                    <ChoiceField
                      label="Finish"
                      options={product.available}
                      value={product.available.indexOf(finish)}
                      change={(i) => setFinish(product.available[i])}
                    />
                  </div>
                  {sizeSelect}
                  <label>
                    Extra for cutting and breakage (%)
                    <input
                      required
                      type="number"
                      min="0"
                      max="50"
                      step="any"
                      value={waste}
                      onChange={(e) => setWaste(e.target.value)}
                    />
                  </label>
                  <div className="row">
                    Estimated pieces
                    <output>
                      <Count value={pieces} />
                    </output>
                  </div>
                  <button className="primary full" disabled={!pieces}>
                    Add to quote <Plus />
                  </button>
                </form>
              </section>}
              {view === "home" && (
                <div className="wrap business">
                  {phone ? <Workshop /> : (
                    <>
                      <Services />
                      <FactoryGallery />
                    </>
                  )}
                </div>
              )}
              {view === "contact" && (
                <section className="wrap block split contact-page">
                  <div>
                    <h2>Discuss your project</h2>
                    <p>Share the finish, dimensions and delivery location for your project.</p>
                    <a href={"https://wa.me/" + company.phone}>
                      <MessageCircle /> WhatsApp +91 98481 28577
                    </a>
                    <a href={"mailto:" + company.email}><Mail /> {company.email}</a>
                    <button onClick={() => go("quote")} className="primary">
                      Request a quote <ArrowUpRight />
                    </button>
                  </div>
                  <Visit />
                </section>
              )}
            </main>
            <footer className="band site-footer" id={phone ? "contact" : undefined}>
              <div className="wrap footer-inner">
                <div className="footer-brand">
                  <Brand />
                  <p>Natural limestone, precision cut in Tandur for projects in India and abroad.</p>
                </div>
                <button className="footer-top glass-control" aria-label="Back to top" onClick={() => {
                  document.querySelector("header")?.focus({ preventScroll: true });
                  scrollToTop();
                }}>
                  <span>Back to top</span><ArrowUp />
                </button>
                <nav className="foot-nav" aria-label="Explore">
                  <p className="foot-label">Explore</p>
                  {links.map(([id, title]) => (
                    <a key={id} href={"#" + id} aria-current={view === id ? "page" : undefined}>
                      {title}
                    </a>
                  ))}
                </nav>
                <div className="footer-contact">
                  <p className="foot-label">Contact</p>
                  <a href={"https://wa.me/" + company.phone}>
                    <MessageCircle /> +91 98481 28577
                  </a>
                  <a href={"mailto:" + company.email}>
                    <Mail />{company.email}
                  </a>
                  <span><MapPin />{company.location}</span>
                </div>
                <dl className="footer-business">
                  <div><dt>Owner</dt><dd>{company.owner}</dd></div>
                  <div><dt>GSTIN</dt><dd>{company.gst}</dd></div>
                </dl>
                <details>
                  <summary>Privacy <ChevronDown /></summary>
                  <p>
                    This catalogue saves your theme, gallery layout and selected items on this
                    device. Contact details stay in the form until you choose to
                    share them through WhatsApp, email or the clipboard. The
                    area map uses OpenStreetMap. Directions open in Google Maps.
                    This version uses no analytics.
                  </p>
                </details>
              </div>
            </footer>
          </div>
        </div>
        <div className="edge-blur" aria-hidden="true" />
        <Dock view={view} go={go} />
      </div>
      {viewing && (
        <StoneView
          leaving={leaving}
          index={index}
          finish={finish}
          sizeSelect={sizeSelect}
          back={back}
          choose={(f) => {
            setFinish(f);
            history.replaceState(history.state?.detail ? { detail: true } : null, "", detailUrl(index, f));
          }}
          add={() => add(label, sizes[size].name)}
          estimate={() => {
            const replace = !!history.state?.detail;
            closeDetail();
            go("planner", replace);
          }}
        />
      )}
    </>
  );
}
