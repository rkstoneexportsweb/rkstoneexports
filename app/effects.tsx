"use client";
import { useEffect } from "react";
import { setScroller } from "./scroll";
import { registerCache } from "./register-cache";

export default function Effects() {
  useEffect(() => {
    if (process.env.NODE_ENV === "production") void registerCache();
    const header = document.querySelector("header");
    const wide = matchMedia("(min-width: 768px)");
    function resizeHeader() {
      if (!header) return;
      if (scrollY > 80) header.classList.add("compact");
      else if (scrollY < 32) header.classList.remove("compact");
    }
    function syncHeader() {
      window.removeEventListener("scroll", resizeHeader);
      if (wide.matches) {
        resizeHeader();
        window.addEventListener("scroll", resizeHeader, { passive: true });
      } else header?.classList.remove("compact");
    }
    syncHeader();
    wide.addEventListener("change", syncHeader);
    const smooth = matchMedia("(min-width: 768px) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    let destroy: (() => void) | undefined;
    let disposed = false;
    async function syncScroll() {
      destroy?.();
      destroy = undefined;
      if (!smooth.matches || document.documentElement.hasAttribute("data-lite")) return;
      try {
        const { default: Lenis } = await import("lenis");
        if (disposed || !smooth.matches || destroy) return;
        const scroll = new Lenis({ lerp: .1, autoRaf: true });
        setScroller(scroll);
        destroy = () => {
          setScroller(null);
          scroll.destroy();
        };
      } catch { /* Native scrolling remains available. */ }
    }
    void syncScroll();
    smooth.addEventListener("change", syncScroll);
    return () => {
      disposed = true;
      smooth.removeEventListener("change", syncScroll);
      destroy?.();
      window.removeEventListener("scroll", resizeHeader);
      wide.removeEventListener("change", syncHeader);
    };
  }, []);
  return null;
}
