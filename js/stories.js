/* CARBASE — CAR CLASS STORIES MOTION
   One function per scene, so the flow is easy to read and easy to switch off.
   animations.js calls CarBaseStories.init() right after the hero ScrollTrigger
   exists, so pin spacing is measured in the correct order.

   Every start state is set by GSAP itself (never in CSS), so if scripts fail
   or the visitor prefers reduced motion, all content is simply visible.
*/
(() => {
  if (!window.gsap || !window.ScrollTrigger) return;

  const QUERIES = {
    desktop: "(min-width: 900px) and (prefers-reduced-motion: no-preference)",
    mobile: "(max-width: 899px) and (prefers-reduced-motion: no-preference)",
    finePointer: "(hover: hover) and (pointer: fine)"
  };

  // Collect the pieces of every story once, so scenes don't re-query the DOM.
  function collect() {
    const root = document.querySelector("[data-car-stories]");
    if (!root) return null;

    const sections = gsap.utils.toArray("[data-car-story]", root);
    const stories = sections.map((story, index) => {
      const footer = story.querySelector(".car-story__footer");
      const rule = story.querySelector(".car-story__rule");
      const next = sections[index + 1];

      return {
        index,
        story,
        marker: story.previousElementSibling,
        nextMarker: next ? next.previousElementSibling : null,
        inner: story.querySelector(".car-story__inner"),
        veil: story.querySelector(".car-story__veil"),
        visual: story.querySelector(".car-story__visual"),
        image: story.querySelector(".car-story__image"),
        number: story.querySelector(".car-story__number"),
        title: story.querySelector(".car-story__title"),
        lines: story.querySelectorAll(".car-story__line-inner"),
        eyebrow: story.querySelector(".car-story__eyebrow"),
        description: story.querySelector(".car-story__description"),
        footerItems: Array.from(footer.children).filter((el) => el !== rule),
        rule
      };
    });

    return { root, stories };
  }

  // 01 — IRIS REVEAL
  // The photo opens from a small rounded window to full bleed, scrubbed by scroll.
  function irisReveal({ marker, visual, image }) {
    const scrollTrigger = {
      trigger: marker,
      start: "top 92%",
      end: "top 28%",
      scrub: 0.6
    };

    gsap.fromTo(visual,
      { clipPath: "inset(16% 16% 16% 16% round 28px)" },
      { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none", scrollTrigger }
    );

    gsap.fromTo(image,
      { scale: 1.3 },
      { scale: 1, ease: "none", scrollTrigger }
    );
  }

  // 02 — COPY REVEAL
  // Title lines rise out of their masks, the text follows, the footer line draws in.
  // Plays forward when the story arrives and reverses when it leaves downward.
  function copyReveal({ marker, number, lines, eyebrow, description, footerItems, rule }) {
    const tl = gsap.timeline({
      defaults: { ease: "power4.out" },
      scrollTrigger: {
        trigger: marker,
        start: "top 62%",
        toggleActions: "play none none reverse"
      }
    });

    tl.from(number, { autoAlpha: 0, y: 16, duration: 0.6 }, 0)
      .from(lines, { yPercent: 115, duration: 1, stagger: 0.1 }, 0.1)
      .from([eyebrow, description], { autoAlpha: 0, y: 34, duration: 0.8, stagger: 0.12, ease: "power3.out" }, 0.3)
      .fromTo(rule, { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: "power3.inOut" }, 0.55)
      .from(footerItems, { autoAlpha: 0, y: 18, duration: 0.7, stagger: 0.1, ease: "power3.out" }, 0.7);
  }

  // 03 — PHOTO PARALLAX
  // The photo drifts inside its frame for as long as the story is on screen.
  function photoParallax({ marker, nextMarker, image }, root) {
    gsap.fromTo(image,
      { yPercent: -4 },
      {
        yPercent: 4,
        ease: "none",
        scrollTrigger: {
          trigger: marker,
          start: "top bottom",
          endTrigger: nextMarker || root,
          end: nextMarker ? "top top" : "bottom bottom",
          scrub: 0.65
        }
      }
    );
  }

  // 04 — 3D STACK (desktop)
  // While the next story slides over, this one tips back into the screen,
  // shrinks, softens and dims, so the stack has real depth.
  function stackDepth({ inner, veil, nextMarker }) {
    gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: nextMarker,
        start: "top 92%",
        end: "top top",
        scrub: 0.6
      }
    })
      .fromTo(inner,
        { scale: 1, y: 0, rotateX: 0, filter: "blur(0px)", transformPerspective: 1400, transformOrigin: "50% 0%" },
        { scale: 0.9, y: -46, rotateX: -6, filter: "blur(3px)" },
        0
      )
      .fromTo(veil, { opacity: 0 }, { opacity: 0.6 }, 0);
  }

  /* @scenes */

  function init() {
    const parts = collect();
    if (!parts) return;

    const { root, stories } = parts;

    // matchMedia re-runs this when the viewport or motion preference changes
    // and reverts everything it created, so nothing leaks between breakpoints.
    gsap.matchMedia().add(QUERIES, (context) => {
      const { desktop, mobile, finePointer } = context.conditions;
      const cleanups = [];

      if (!desktop && !mobile) return;

      stories.forEach((story) => {
        irisReveal(story);
        copyReveal(story);
        photoParallax(story, root);
        if (desktop && story.nextMarker) stackDepth(story);
        /* @per-story */
      });

      /* @global */

      return () => cleanups.forEach((fn) => fn());
    });
  }

  window.CarBaseStories = { init };
})();
