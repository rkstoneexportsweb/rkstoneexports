"use client";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { setScroller } from "./scroll";
import Lenis from "lenis";

gsap.registerPlugin(useGSAP);
export default function Effects() {
  useGSAP(() => {
    const header = document.querySelector("header");
    function resizeHeader() {
      if (!header) return;
      if (scrollY > 80) header.classList.add("compact");
      else if (scrollY < 32) header.classList.remove("compact");
    }
    resizeHeader();
    window.addEventListener("scroll", resizeHeader, { passive: true });
    const media = gsap.matchMedia();
    media.add(
      "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
      () => {
        const scroll = new Lenis({ lerp: 0.1 });
        setScroller(scroll);
        const tick = (time: number) => scroll.raf(time * 1000);
        gsap.ticker.add(tick);
        return () => {
          gsap.ticker.remove(tick);
          setScroller(null);
          scroll.destroy();
        };
      },
    );
    return () => {
      window.removeEventListener("scroll", resizeHeader);
      media.revert();
    };
  }, []);
  return null;
}
