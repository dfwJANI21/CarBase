"use client";
// Car classes: on desktop the section pins to the screen and each card slides up
// over the previous one while you scroll. On mobile / reduced motion it is a plain list.
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { carClasses } from "@/data/classes";
import SplitHeading from "./SplitHeading";

export default function ClassesSection() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const cards = gsap.utils.toArray<HTMLElement>(".class-card");
        stage.current?.setAttribute("data-pinned", "true"); // CSS stacks the cards on top of each other

        // One scrubbed timeline: progress follows the scrollbar.
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: stage.current,
            start: "top top",
            end: () => `+=${window.innerHeight * (cards.length - 1)}`, // 1 screen of scroll per card
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        });

        cards.forEach((card, i) => {
          if (i === 0) return; // first card is already visible
          tl.fromTo(card, { yPercent: 100 }, { yPercent: 0 }, i - 1); // slide in over the previous one
          tl.to(cards[i - 1], { scale: 0.92, opacity: 0.4 }, i - 1); // push the previous one back
        });

        return () => stage.current?.removeAttribute("data-pinned"); // undo when query stops matching
      });
    },
    { scope: root }
  );

  return (
    <section id="classes" ref={root} className="classes">
      <SplitHeading text="Pick your class" className="classes-title" />
      <div ref={stage} className="stage">
        {carClasses.map((c, i) => (
          <article key={c.id} className="class-card" style={{ background: `linear-gradient(135deg, ${c.from}, ${c.to})`, zIndex: i }}>
            <span className="class-index">0{i + 1}</span>
            <h3>{c.name}</h3>
            <p>{c.tagline}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
