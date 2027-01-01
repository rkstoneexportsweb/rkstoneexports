"use client";

import { useLayoutEffect, useRef, useState } from "react";

// Timings, easing and curve from assets/lion-preloader.html.
const timing = { morph: 1600, hold: 650, lift: 1250, lag: 220 };
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const out = (p: number) => 1 - (1 - p) ** 3;
const io = (p: number) => p < .5 ? 8 * p ** 4 : 1 - (-2 * p + 2) ** 4 / 2;

function curve(p: number, width: number, height: number) {
  if (p >= 1) return "M0 0Z";
  const progress = io(p);
  const edge = height * (1 - progress);
  const bend = Math.sin(Math.PI * progress) * Math.min(240, height * .26, width * .34);
  return `M0 0H${width}V${edge}Q${width / 2} ${edge + 2 * bend} 0 ${edge}Z`;
}

export default function LionPreloader() {
  const overlay = useRef<HTMLDivElement>(null);
  const started = useRef(false);
  const [finished, setFinished] = useState(false);

  useLayoutEffect(() => {
    const root = document.documentElement;
    const pl = overlay.current;
    const site = document.getElementById("site");
    // A second setup in Strict Mode follows cleanup on the same component.
    // A late first setup after the startup timeout must leave the page alone.
    if (!pl || !site || (!root.dataset.intro && !started.current)) return;
    started.current = true;

    const logo = pl.querySelector("img")!;
    const orb = pl.querySelector<HTMLElement>(".orb")!;
    const goo = pl.querySelector<HTMLElement>(".goo")!;
    const matrix = pl.querySelector("feColorMatrix")!;
    const halo = pl.querySelector<HTMLElement>(".halo")!;
    const shine = pl.querySelector<HTMLElement>(".shine")!;
    const stage = pl.querySelector<HTMLElement>(".stage")!;
    const frost = pl.querySelector<HTMLElement>(".frost")!;
    const main = pl.querySelector<SVGPathElement>(".main")!;
    const echo = pl.querySelector<SVGPathElement>(".echo")!;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const lite = root.hasAttribute("data-lite");
    const start = performance.now();
    let ready = false;
    let frame = 0;
    let stopped = false;
    let shimmer: Animation | undefined;
    let liftStart: number | undefined;

    const reset = () => {
      stopped = true;
      clearTimeout(timeout);
      cancelAnimationFrame(frame);
      shimmer?.cancel();
      window.removeEventListener("keydown", skip);
      window.removeEventListener("pagehide", finish);
      calm.removeEventListener("change", finish);
      site.style.transform = site.style.filter = "";
      site.inert = false;
      delete root.dataset.intro;
    };

    function finish() {
      if (stopped) return;
      reset();
      started.current = false;
      setFinished(true);
      window.dispatchEvent(new Event("preloader:done"));
    }

    function skip(event: KeyboardEvent) {
      if (event.key === "Escape") finish();
    }

    function morph(p: number) {
      const a = out(clamp(p / .85));
      const s = io(clamp((p - .45) / .55));
      goo.style.filter = p < 1 ? "url(#goo)" : "none";
      matrix.setAttribute("values", `1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 ${18 - 17 * s} ${-7 + 7 * s}`);
      orb.style.opacity = String(clamp(p * 6) * (1 - clamp((p - .3) / .35)));
      orb.style.transform = `scale(${.4 + .9 * out(clamp(p / .5))})`;
      orb.style.filter = `blur(${12 + 26 * p}px)`;
      logo.style.opacity = String(clamp((p - .15) / .4));
      logo.style.filter = p < 1 ? `blur(${34 * (1 - a)}px)` : "none";
      logo.style.transform = `scale(${1.35 - .35 * a})`;
      halo.style.opacity = String(a);
    }

    const lift = (t: number) => {
      const width = innerWidth, height = innerHeight;
      const p = clamp(t / timing.lift);
      const k = clamp(p / .45);
      const r = out(clamp((t - 150) / timing.lift));
      main.setAttribute("d", curve(p, width, height));
      frost.style.clipPath = `path("${curve(clamp((t - timing.lag / 2) / timing.lift), width, height)}")`;
      echo.setAttribute("d", curve(clamp((t - timing.lag) / timing.lift), width, height));
      stage.style.transform = `translateY(${-height * .35 * io(p)}px) scale(${1 - .15 * k})`;
      stage.style.opacity = String(1 - k);
      stage.style.filter = `blur(${18 * k}px)`;
      // The page follows the rising edge on the same clock as the two curtains.
      site.style.transform = `translateY(${90 * (1 - r)}px) scale(${.93 + .07 * r})`;
      if (!lite) site.style.filter = `blur(${16 * (1 - r)}px)`;
    };

    const tick = (now: number) => {
      const elapsed = Math.max(0, now - start);
      const morphTime = calm.matches ? 0 : timing.morph;
      if (elapsed < morphTime) {
        morph(elapsed / morphTime);
      } else if (liftStart === undefined) {
        if (!calm.matches && !shimmer) {
          morph(1);
          shine.style.opacity = "1";
          shimmer = shine.animate(
            [{ backgroundPosition: "150% 0" }, { backgroundPosition: "-50% 0" }],
            { duration: timing.hold + 200, easing: "ease-in-out", fill: "forwards" },
          );
        }
        const held = elapsed - morphTime;
        if (held >= timing.hold && (ready || held >= 6000)) {
          liftStart = now;
          root.dataset.intro = "lift";
          if (!calm.matches) pl.classList.add("exit");
        }
      }
      if (liftStart !== undefined) {
        const t = now - liftStart;
        if (calm.matches) {
          pl.style.opacity = String(1 - clamp(t / 400));
          if (t >= 400) return finish();
        } else {
          lift(t);
          if (t >= timing.lift + timing.lag) return finish();
        }
      }
      frame = requestAnimationFrame(tick);
    };

    const timeout = window.setTimeout(finish, 10000);
    window.addEventListener("keydown", skip);
    window.addEventListener("pagehide", finish);
    calm.addEventListener("change", finish);
    root.dataset.intro = "playing";
    window.scrollTo({ top: 0, behavior: "instant" });
    site.inert = true;
    shine.style.setProperty("--logo", `url("${logo.src}")`);
    logo.decode().then(() => { ready = true; }, finish);
    morph(calm.matches ? 1 : 0);
    frame = requestAnimationFrame(tick);

    return () => {
      if (!stopped) reset();
    };
  }, []);

  if (finished) return null;
  return (
    <div ref={overlay} id="pl" role="status" aria-label="Loading" data-lenis-prevent>
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <filter id="goo" x="-30%" y="-30%" width="160%" height="160%" colorInterpolationFilters="sRGB">
          <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7" />
        </filter>
      </svg>
      <svg className="curtain" aria-hidden="true"><path className="echo" /></svg>
      <div className="frost" />
      <svg className="curtain" aria-hidden="true"><path className="main" /></svg>
      <div className="stage">
        <div className="mark">
          <div className="halo" />
          <div className="goo">
            <div className="orb" />
            <img src="/stone/rk-lion.webp" alt="" width="768" height="768" fetchPriority="high" />
          </div>
          <div className="shine" />
        </div>
      </div>
    </div>
  );
}
