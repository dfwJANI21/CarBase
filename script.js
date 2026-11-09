// NORTHLINE — automotive concept site interactions and GSAP motion.
// Content remains visible if GSAP is unavailable or reduced motion is enabled.

const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector(".site-nav");

// Mobile navigation: open, close after navigation, and support Escape.
if (menuToggle && siteNav) {
  const closeMenu = () => {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
    siteNav.classList.remove("is-open");
  };

  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
    siteNav.classList.toggle("is-open", !isOpen);
  });

  siteNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && siteNav.classList.contains("is-open")) {
      closeMenu();
      menuToggle.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 820) closeMenu();
  });
}

// Gallery filters work with or without GSAP.
const filterButtons = document.querySelectorAll("[data-filter]");
const machineCards = document.querySelectorAll(".machine-card");

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;

    filterButtons.forEach((item) => {
      const active = item === button;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-pressed", String(active));
    });

    machineCards.forEach((card) => {
      card.hidden = filter !== "all" && card.dataset.category !== filter;
    });

    if (window.gsap && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const visibleCards = Array.from(machineCards).filter((card) => !card.hidden);
      window.gsap.fromTo(
        visibleCards,
        { autoAlpha: 0, y: 22 },
        { autoAlpha: 1, y: 0, duration: 0.55, stagger: 0.08, ease: "power3.out", clearProps: "opacity,visibility,transform" }
      );
    }
  });
});

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const gsapAvailable = typeof window.gsap !== "undefined";
const scrollTriggerAvailable = typeof window.ScrollTrigger !== "undefined";

if (gsapAvailable && !reduceMotion) {
  const { gsap } = window;
  const { ScrollTrigger } = window;

  if (ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  // HERO: a short sequence. The car image moves more slowly than the copy.
  const heroTimeline = gsap.timeline({ defaults: { ease: "power3.out" } });
  heroTimeline
    .from(".hero__image", { scale: 1.16, duration: 1.8, ease: "power2.out" })
    .from(".hero__eyebrow", { y: 18, autoAlpha: 0, duration: 0.55 }, "-=1.1")
    .from(".hero__title > span", { yPercent: 115, autoAlpha: 0, duration: 0.9, stagger: 0.12, ease: "power4.out" }, "-=0.35")
    .from(".hero__bottom", { y: 24, autoAlpha: 0, duration: 0.65 }, "-=0.45")
    .from(".hero__index, .hero__credit, .hero__scroll", { autoAlpha: 0, duration: 0.5, stagger: 0.08 }, "-=0.2");

  if (ScrollTrigger) {
    // Global progress line at the top of the viewport.
    gsap.to(".scroll-progress__fill", {
      scaleX: 1,
      ease: "none",
      scrollTrigger: { trigger: document.documentElement, start: "top top", end: "bottom bottom", scrub: true },
    });

    // Editorial reveals for text and image blocks.
    gsap.utils.toArray("[data-reveal]").forEach((element) => {
      gsap.from(element, {
        y: 48,
        autoAlpha: 0,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: { trigger: element, start: "top 88%", once: true },
      });
    });

    // A gentle image drift gives the feature photograph depth while scrolling.
    gsap.fromTo(".machine__image-frame img",
      { yPercent: -5, scale: 1.08 },
      {
        yPercent: 5,
        scale: 1,
        ease: "none",
        scrollTrigger: { trigger: ".machine__visual", start: "top bottom", end: "bottom top", scrub: 0.8 },
      }
    );

    // Pin the engineering story on wide screens. Each scroll segment changes
    // both the photograph and the matching explanation.
    const story = document.querySelector(".drive-story");
    const shots = gsap.utils.toArray(".story-shot");
    const steps = gsap.utils.toArray(".story-step");
    const motionQueries = gsap.matchMedia();

    motionQueries.add("(min-width: 821px)", () => {
      if (!story || shots.length !== 3 || steps.length !== 3) return;

      story.classList.add("is-enhanced");
      gsap.set(shots.slice(1), { autoAlpha: 0, scale: 1.08 });
      gsap.set(steps.slice(1), { autoAlpha: 0, y: 28 });

      const storyTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: story,
          pin: story.querySelector(".drive-story__pin"),
          start: () => `top top+=${document.querySelector(".site-header").offsetHeight}`,
          end: "+=1900",
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      storyTimeline.to(".story-progress__fill", { scaleX: 1, duration: 3, ease: "none" }, 0);

      for (let index = 0; index < 2; index += 1) {
        const position = index + 0.85;
        storyTimeline
          .to(shots[index], { autoAlpha: 0, scale: 1.04, duration: 0.7 }, position)
          .to(shots[index + 1], { autoAlpha: 1, scale: 1, duration: 0.7 }, position)
          .to(steps[index], { autoAlpha: 0, y: -22, duration: 0.45 }, position)
          .to(steps[index + 1], { autoAlpha: 1, y: 0, duration: 0.45 }, position);
      }

      return () => story.classList.remove("is-enhanced");
    });

    // On smaller screens, keep the story in normal flow rather than pinning it.
    motionQueries.add("(max-width: 820px)", () => {
      gsap.from(".story-shot", {
        y: 24,
        autoAlpha: 0,
        duration: 0.7,
        stagger: 0.12,
        scrollTrigger: { trigger: ".drive-story__visual", start: "top 85%", once: true },
      });
      gsap.from(".story-step", {
        y: 20,
        autoAlpha: 0,
        duration: 0.65,
        stagger: 0.12,
        scrollTrigger: { trigger: ".drive-story__steps", start: "top 88%", once: true },
      });
    });

    // Gallery cards rise in with a slight stagger.
    gsap.from(".machine-card", {
      y: 54,
      autoAlpha: 0,
      duration: 0.85,
      stagger: 0.14,
      ease: "power3.out",
      scrollTrigger: { trigger: ".machine-grid", start: "top 82%", once: true },
    });

    // Closing image parallax.
    gsap.fromTo(".closing__image img",
      { yPercent: -7, scale: 1.1 },
      {
        yPercent: 7,
        scale: 1,
        ease: "none",
        scrollTrigger: { trigger: ".closing", start: "top bottom", end: "bottom top", scrub: 0.8 },
      }
    );
  }

  // The duplicate ticker group creates a seamless continuous marquee.
  const ticker = document.querySelector(".motion-ticker");
  const tickerTrack = document.querySelector(".motion-ticker__track");
  let tickerTween;

  if (ticker && tickerTrack) {
    tickerTween = gsap.to(tickerTrack, { xPercent: -50, duration: 26, ease: "none", repeat: -1 });
    ticker.addEventListener("pointerenter", () => tickerTween.pause());
    ticker.addEventListener("pointerleave", () => tickerTween.play());
    ticker.addEventListener("focusin", () => tickerTween.pause());
    ticker.addEventListener("focusout", () => tickerTween.play());
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) tickerTween.pause();
      else if (!ticker.matches(":hover")) tickerTween.play();
    });
  }

  // Small magnetic response on the closing CTA. Disabled for touch devices.
  const magneticButton = document.querySelector(".magnetic");
  if (magneticButton && window.matchMedia("(pointer: fine)").matches) {
    magneticButton.addEventListener("pointermove", (event) => {
      const bounds = magneticButton.getBoundingClientRect();
      const x = event.clientX - bounds.left - bounds.width / 2;
      const y = event.clientY - bounds.top - bounds.height / 2;
      gsap.to(magneticButton, { x: x * 0.12, y: y * 0.18, duration: 0.35, ease: "power2.out" });
    });
    magneticButton.addEventListener("pointerleave", () => {
      gsap.to(magneticButton, { x: 0, y: 0, duration: 0.55, ease: "elastic.out(1, 0.45)" });
    });
  }

  // Recalculate scroll positions after images and web fonts have settled.
  window.addEventListener("load", () => {
    if (ScrollTrigger) ScrollTrigger.refresh();
  });
}