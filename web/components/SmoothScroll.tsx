"use client";
// Lenis smooth scrolling, wired into GSAP so ScrollTrigger stays in sync.
// Renders nothing; it only sets up (and cleans up) the scroll engine.
import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";

export default function SmoothScroll() {
  useEffect(() => {
    // Respect users who ask the OS for less motion: keep native scrolling.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis();
    lenis.on("scroll", ScrollTrigger.update); // tell ScrollTrigger whenever Lenis scrolls
    const tick = (time: number) => lenis.raf(time * 1000); // GSAP time is seconds, Lenis wants ms
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  return null;
}
