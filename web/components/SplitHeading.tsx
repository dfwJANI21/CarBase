"use client";
// Heading whose words slide up out of a mask when it scrolls into view.
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

export default function SplitHeading({ text, className = "" }: { text: string; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      // Only animate when the user hasn't asked for reduced motion.
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".word-inner", {
          yPercent: 110,
          duration: 0.9,
          ease: "power4.out",
          stagger: 0.06,
          scrollTrigger: { trigger: ref.current, start: "top 85%", once: true },
        });
      });
    },
    { scope: ref }
  );

  return (
    <h2 ref={ref} className={`split-heading ${className}`} aria-label={text}>
      {text.split(" ").map((word, i) => (
        <span className="word" key={i} aria-hidden="true">
          <span className="word-inner">{word}</span>
        </span>
      ))}
    </h2>
  );
}
