/* CARBASE — CAR CLASS STORIES MOTION
   One function per scene, so the flow is easy to read and easy to switch off.
   page-animations.js calls CarBaseStories.init() right after the hero ScrollTrigger
   exists, so pin spacing is measured in the correct order.

   Every start state is set by GSAP itself (never in CSS), so if scripts fail
   or the visitor prefers reduced motion, all content is simply visible.
*/
(() => {
  if (!window.gsap || !window.ScrollTrigger) return;

  const QUERIES = {
    desktop: "(min-width: 900px) and (prefers-reduced-motion: no-preference)",
    mobile: "(max-width: 899px) and (prefers-reduced-motion: no-preference)"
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
        facts: story.querySelectorAll(".car-story__fact"),
        traits: story.querySelectorAll(".car-story__trait"),
        pips: story.querySelectorAll(".car-story__pip"),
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
  // Title lines rise out of their masks, the text, facts and meters follow, the footer line draws in.
  // Plays forward when the story arrives and reverses when it leaves downward.
  function copyReveal({ marker, number, lines, eyebrow, description, facts, traits, pips, footerItems, rule }) {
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
      .from(facts, { autoAlpha: 0, y: 22, duration: 0.7, stagger: 0.08, ease: "power3.out" }, 0.5)
      .from(traits, { autoAlpha: 0, x: -14, duration: 0.6, stagger: 0.08, ease: "power3.out" }, 0.65)
      .from(pips, { scaleX: 0, transformOrigin: "0% 50%", duration: 0.5, stagger: 0.035, ease: "power3.out" }, 0.75)
      .fromTo(rule, { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: "power3.inOut" }, 0.9)
      .from(footerItems, { autoAlpha: 0, y: 18, duration: 0.7, stagger: 0.1, ease: "power3.out" }, 1);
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

  // 05 — PROGRESS RAIL + ACCENT SHIFT (desktop)
  // A fixed rail on the right shows which class you are on: an odometer rolls the
  // number, the line fills with scroll, the accent colour eases to the class colour,
  // and every dot is a button that scrolls straight to its story.
  function storyRail(stories, root) {
    const rail = document.querySelector("[data-story-rail]");
    const classes = window.CAR_CLASSES;
    if (!rail || !Array.isArray(classes)) return () => {};

    const odometer = rail.querySelector("[data-rail-odo]");
    const fill = rail.querySelector("[data-rail-fill]");
    const nameText = rail.querySelector("[data-rail-name] span");
    const ticks = Array.from(rail.querySelectorAll("[data-rail-tick]"));
    const total = stories.length;
    let current = -1;

    function setActive(index) {
      if (index === current) return;
      const isFirst = current === -1;
      current = index;

      // Odometer: the column is `total` numbers tall, so each step is 100 / total %.
      gsap.to(odometer, {
        yPercent: -(100 / total) * index,
        duration: isFirst ? 0 : 0.8,
        ease: "power4.inOut",
        overwrite: true
      });

      ticks.forEach((tick, i) => {
        tick.classList.toggle("is-active", i === index);
        if (i === index) tick.setAttribute("aria-current", "true");
        else tick.removeAttribute("aria-current");
      });

      gsap.to(rail, {
        "--accent": classes[index].accent,
        duration: isFirst ? 0 : 0.8,
        ease: "power2.out",
        overwrite: "auto"
      });

      gsap.killTweensOf(nameText);
      if (isFirst) {
        nameText.textContent = classes[index].label;
      } else {
        gsap.timeline()
          .to(nameText, { autoAlpha: 0, y: -10, duration: 0.2, ease: "power2.in" })
          .add(() => { nameText.textContent = classes[index].label; })
          .fromTo(nameText, { y: 10 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: "power3.out" });
      }
    }

    // Show the rail only while the stack is on screen.
    ScrollTrigger.create({
      trigger: stories[0].marker,
      start: "top 45%",
      endTrigger: root,
      end: "bottom 55%",
      onToggle: (self) => rail.classList.toggle("is-visible", self.isActive)
    });

    // Which story is current: it changes when the next one is halfway up the screen.
    stories.forEach(({ marker, nextMarker }, index) => {
      ScrollTrigger.create({
        trigger: marker,
        start: "top 55%",
        endTrigger: nextMarker || root,
        end: nextMarker ? "top 55%" : "bottom 55%",
        onToggle: (self) => { if (self.isActive) setActive(index); }
      });
    });

    // The line fills from the first story settling to the last one settling.
    if (total > 1) {
      gsap.fromTo(fill,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: stories[0].marker,
            start: "top top",
            endTrigger: stories[total - 1].marker,
            end: "top top",
            scrub: true
          }
        }
      );
    }

    // Jump targets: the scroll position where each story is fully settled.
    const settle = stories.map(({ marker }) =>
      ScrollTrigger.create({ trigger: marker, start: "top top", end: "+=1" })
    );

    const handlers = ticks.map((tick, i) => {
      const onClick = () => {
        const lenis = window.carBaseLenis;
        if (lenis) lenis.scrollTo(settle[i].start, { duration: 1.6 });
        else window.scrollTo({ top: settle[i].start, behavior: "smooth" });
      };
      tick.addEventListener("click", onClick);
      return () => tick.removeEventListener("click", onClick);
    });

    // Put the rail back the way it was if this breakpoint stops applying.
    return () => {
      handlers.forEach((remove) => remove());
      rail.classList.remove("is-visible");
      ticks.forEach((tick) => tick.classList.remove("is-active"));
      gsap.set([odometer, fill, nameText], { clearProps: "all" });
      gsap.set(rail, { clearProps: "--accent" });
      current = -1;
    };
  }

  // 06 — VELOCITY SKEW (desktop)
  // Photos and titles lean into the scroll: the faster you scroll, the harder they
  // skew, then they settle back. It is what makes the section feel like speed.
  function velocitySkew(stories, root) {
    const targets = stories.flatMap(({ image, title }) => [image, title]);
    const setSkew = gsap.quickSetter(targets, "skewY", "deg");
    const clampSkew = gsap.utils.clamp(-3, 3);
    const proxy = { skew: 0 };

    ScrollTrigger.create({
      trigger: root,
      start: "top bottom",
      end: "bottom top",
      onUpdate: (self) => {
        const skew = clampSkew(self.getVelocity() / -500);

        // Only react when the push is stronger than the current lean; otherwise let it settle.
        if (Math.abs(skew) > Math.abs(proxy.skew)) {
          proxy.skew = skew;
          gsap.to(proxy, {
            skew: 0,
            duration: 0.9,
            ease: "power3.out",
            overwrite: true,
            onUpdate: () => setSkew(proxy.skew)
          });
        }
      }
    });

    return () => {
      gsap.killTweensOf(proxy);
      gsap.set(targets, { clearProps: "skewY" });
    };
  }

  /* @scenes */

  function init() {
    const parts = collect();
    if (!parts) return;

    const { root, stories } = parts;

    // matchMedia re-runs this when the viewport or motion preference changes
    // and reverts everything it created, so nothing leaks between breakpoints.
    gsap.matchMedia().add(QUERIES, (context) => {
      const { desktop, mobile } = context.conditions;
      const cleanups = [];

      if (!desktop && !mobile) return;

      stories.forEach((story) => {
        irisReveal(story);
        copyReveal(story);
        photoParallax(story, root);
        if (desktop && story.nextMarker) stackDepth(story);
        /* @per-story */
      });

      if (desktop) cleanups.push(storyRail(stories, root));
      if (desktop) cleanups.push(velocitySkew(stories, root));
      /* @global */

      return () => cleanups.forEach((fn) => fn());
    });
  }

  window.CarBaseStories = { init };
})();
