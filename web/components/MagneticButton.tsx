"use client";
// Link-button that leans toward the cursor while hovered (desktop only).
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

export default function MagneticButton({ href, children }: { href: string; children: React.ReactNode }) {
  const ref = useRef<HTMLAnchorElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add("(hover: hover) and (prefers-reduced-motion: no-preference)", () => {
        // quickTo = fast, smooth follow without creating a new tween every mouse move
        const x = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3" });
        const y = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3" });
        const move = (e: MouseEvent) => {
          const r = el.getBoundingClientRect();
          x((e.clientX - (r.left + r.width / 2)) * 0.35); // 0.35 = pull strength
          y((e.clientY - (r.top + r.height / 2)) * 0.35);
        };
        const leave = () => { x(0); y(0); };
        el.addEventListener("mousemove", move);
        el.addEventListener("mouseleave", leave);
        return () => { // runs when the media query stops matching or on unmount
          el.removeEventListener("mousemove", move);
          el.removeEventListener("mouseleave", leave);
        };
      });
    },
    { scope: ref }
  );

  return <a ref={ref} href={href} className="magnetic-btn">{children}</a>;
}
