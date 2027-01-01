import { useCarouselSwipe } from "./carousel-swipe";
import { animateCard } from "./card-transition";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { MediaImage as Image } from "./skeletons";
import {
  MapPin,
  ArrowUpRight,
  Factory,
  Layers3,
  Ruler,
  Truck,
  X,
  Maximize2,
  Pause,
  Play,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { company } from "@/lib/catalogue";

type FactoryMedia = {
  src: string;
  alt: string;
  video?: boolean;
};

const samples: FactoryMedia[] = [
  { src: "/stone/factory-0.webp", alt: "Stone processing workshop" },
  { src: "/stone/factory-1.webp", alt: "Water-cooled saw cutting a slab" },
  { src: "/stone/factory-2.webp", alt: "Pallets ready for dispatch" },
  { src: "/stone/factory-3.webp", alt: "Loading in the stone yard" },
];

export function FactoryGallery() {
  const viewport = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [{ index, previous }, setSlide] = useState({ index: 0, previous: -1 });
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const running = visible && !paused;
  const swipe = useCarouselSwipe(step, () => setPaused(true));

  function step(direction: number) {
    setSlide(({ index: current }) => ({
      previous: current,
      index: (current + direction + samples.length) % samples.length,
    }));
  }

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const preference = () => setPaused(motion.matches);
    preference();
    let inView = false;
    const sync = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= 0.25;
      sync();
    }, { threshold: 0.25 });
    observer.observe(viewport.current!);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", preference);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", preference);
    };
  }, []);

  // The progress segment and the advance share a timeline, including pauses.
  const clock = useRef<Animation | null>(null);
  useEffect(() => {
    const animation = progress.current!.animate(
      [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }],
      { duration: 5000, fill: "both" },
    );
    clock.current = animation;
    animation.pause();
    animation.onfinish = () => step(1);
    return () => {
      animation.onfinish = null;
      animation.cancel();
    };
  }, [index]);

  useEffect(() => {
    const video = viewport.current?.querySelector<HTMLVideoElement>('[aria-hidden="false"] video');
    if (running) {
      clock.current?.play();
      void video?.play().catch(() => {});
    } else {
      clock.current?.pause();
    }
    return () => video?.pause();
  }, [index, running]);

  return (
    <section className="workshop">
      <p className="kicker">Behind the stone</p>
      <h2>Factory gallery</h2>
      <div
        className="factory-carousel"
        ref={viewport}
        role="region"
        aria-roledescription="carousel"
        aria-label="Factory gallery"
        onKeyDown={(e) => {
          if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
          e.preventDefault();
          step(e.key === "ArrowLeft" ? -1 : 1);
        }}
        onPointerDown={(e) => {
          if (!e.isPrimary) return swipe.cancel();
          if (e.button !== 0 || (e.target as Element).closest("button")) return;
          swipe.start(e, track.current);
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={swipe.move}
        onPointerCancel={swipe.cancel}
        onLostPointerCapture={swipe.cancel}
        onPointerUp={swipe.end}
      >
        <div className="factory-track" ref={track}>
          {samples.map((sample, i) => {
            const offset = (i - index + samples.length) % samples.length;
            const position = offset === 0 ? 0 : offset === samples.length - 1 ? -1 : 1;
            return (
              <div
                key={sample.src}
                className="factory-frame"
                aria-hidden={i !== index}
                data-moving={i === index || i === previous}
                style={{ transform: 'translateX(' + position * 100 + '%)' }}
              >
                {sample.video ? (
                  <video src={sample.src} aria-label={sample.alt} muted playsInline loop
                    preload="metadata" disablePictureInPicture />
                ) : (
                  <Image src={sample.src} width={760} height={504} alt={sample.alt} draggable={false} />
                )}
              </div>
            );
          })}
        </div>
        <div className="factory-controls">
          <button aria-label={paused ? "Play factory carousel" : "Pause factory carousel"}
            onClick={() => setPaused(!paused)}>
            {paused ? <Play /> : <Pause />}
          </button>
          <div className="factory-progress" aria-hidden="true">
            {samples.map((sample, i) => (
              <span key={sample.src} data-current={i === index}>
                {i === index && <i ref={progress} />}
              </span>
            ))}
          </div>
          <button aria-label="Previous factory slide" onClick={() => step(-1)}><ChevronLeft /></button>
          <button aria-label="Next factory slide" onClick={() => step(1)}><ChevronRight /></button>
        </div>
      </div>
      <small>
        Illustrative samples. These images do not show the RK Stone Exports factory.
      </small>
    </section>
  );
}

export function Services() {
  return (
    <section className="services">
      <p className="kicker">What we do</p>
      <h2>From slab to site</h2>
      {(
        [
          [
            Ruler,
            "Precision cutting",
            "Standard and custom sizes, cut and calibrated to your project.",
          ],
          [
            Layers3,
            "Surface finishing",
            "Natural, leather, satin, polished and tumbled finishes.",
          ],
          [
            Factory,
            "Cobbles & pavers",
            "Hand-cut or machine-cut edges for outdoor spaces.",
          ],
          [
            Truck,
            "Domestic & export supply",
            "Limestone for projects across India and abroad.",
          ],
        ] as const
      ).map(([Icon, title, text]) => (
        <div key={title}>
          <Icon />
          <div>
            <strong>{title}</strong>
            <p>{text}</p>
          </div>
        </div>
      ))}
    </section>
  );
}

// Village extent around Chengole, not a verified factory pin.
const areaMap = "https://www.openstreetmap.org/export/embed.html?bbox=77.5557%2C17.2816%2C77.5877%2C17.3096&layer=mapnik";

function AreaMap({ link }: { link: string }) {
  const card = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const [mode, setMode] = useState<"inline" | "expanded" | "closing">("inline");
  const expanded = mode !== "inline";
  const restoreFocus = useRef(false);

  function dismiss() {
    if (mode !== "expanded") return;
    if (history.state?.areaMap) history.back();
    else setMode("closing");
  }

  useEffect(() => {
    function sync() {
      setMode((current) => history.state?.areaMap
        ? "expanded" : current === "inline" ? current : "closing");
    }
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  useLayoutEffect(() => {
    if (!expanded) {
      if (restoreFocus.current) trigger.current?.focus({ preventScroll: true });
      restoreFocus.current = false;
      return;
    }
    restoreFocus.current = true;
    const el = panel.current!;
    // Keep one iframe alive to retain the user's pan and zoom.
    const siblings: HTMLElement[] = [];
    for (
      let node: HTMLElement = el;
      node.parentElement && node !== document.body;
      node = node.parentElement
    ) {
      for (const sibling of node.parentElement.children) {
        if (sibling !== node && sibling instanceof HTMLElement && !sibling.inert && !sibling.matches("script,style,link")) {
          siblings.push(sibling);
          sibling.inert = true;
        }
      }
    }
    close.current?.focus({ preventScroll: true });
    return () => {
      siblings.forEach((sibling) => { sibling.inert = false; });
    };
  }, [expanded]);

  useLayoutEffect(() => {
    if (!expanded) return;
    return animateCard(panel.current!, card.current, mode === "closing", () => {
      setMode("inline");
    });
  }, [expanded, mode]);

  return (
    <div className="map-box" ref={card}>
      <div
        ref={panel}
        className={"area-map" + (expanded ? " map-expanded" : "")}
        role={expanded ? "dialog" : "region"}
        aria-modal={expanded || undefined}
        aria-label="Chengole area map"
        data-lenis-prevent={expanded || undefined}
        onKeyDown={(event) => {
          if (event.key === "Escape") dismiss();
        }}
      >
        <div className="row map-toolbar" hidden={!expanded}>
          <a href={link} target="_blank" rel="noreferrer">
            Open in Google Maps <ArrowUpRight />
          </a>
          <button ref={close} aria-label="Close map" onClick={dismiss}><X /></button>
        </div>
        <iframe
          title="Chengole, Tandur area map"
          src={areaMap}
          onLoad={e => e.currentTarget.classList.add("ready")}
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
        />
        <button
          hidden={expanded}
          ref={trigger}
          className="expand-map"
          onClick={() => {
            history.pushState({ ...history.state, areaMap: true }, "", location.href);
            setMode("expanded");
          }}
        >
          <Maximize2 /> <span>Expand map</span>
        </button>
      </div>
    </div>
  );
}

export function Visit() {
  const link = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(company.location);
  return (
    <section className="visit">
      <p className="kicker">Visit us</p>
      <h2>Chengole, Tandur</h2>
      <AreaMap link={link} />
      <a href={link} target="_blank" rel="noreferrer">
        <MapPin />
        Open in Google Maps <ArrowUpRight />
      </a>
      <h3>RK Stone Exports</h3>
      <p>{company.location}</p>
      <p>Owner · {company.owner}</p>
      <p>GSTIN · {company.gst}</p>
      <a href={"mailto:" + company.email}>{company.email}</a>
      <a href={"tel:+" + company.phone}>+91 9848128577</a>
    </section>
  );
}

export function Workshop() {
  return (
    <div className="workshop-wrap">
      <FactoryGallery />
      <Visit />
    </div>
  );
}
