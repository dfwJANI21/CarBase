// NORTHLINE — cinematic motion and interaction system.
// All motion is optional: content stays visible without GSAP or when reduced motion is requested.

const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector(".site-nav");
const headerOffset = () => 0;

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

  siteNav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));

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

const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
const reduceMotion = reduceMotionQuery.matches;
const gsapAvailable = typeof window.gsap !== "undefined";
const scrollTriggerAvailable = typeof window.ScrollTrigger !== "undefined";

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

    if (window.gsap && !reduceMotion) {
      const visibleCards = Array.from(machineCards).filter((card) => !card.hidden);
      window.gsap.fromTo(
        visibleCards,
        { autoAlpha: 0, y: 24, scale: 0.985 },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: 0.65,
          stagger: 0.09,
          ease: "power3.out",
          clearProps: "opacity,visibility,transform",
          onComplete: () => window.ScrollTrigger && window.ScrollTrigger.refresh(),
        }
      );
    } else if (window.ScrollTrigger) {
      window.ScrollTrigger.refresh();
    }
  });
});

if (gsapAvailable) {
  const { gsap } = window;
  const { ScrollTrigger } = window;

  if (ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  // Lenis and ScrollTrigger share one frame loop so scroll-linked movement stays in sync.
  // Touch scrolling remains native; reduced-motion users keep the browser's normal scroll.
  let lenis = null;
  if (!reduceMotion && typeof window.Lenis === "function") {
    lenis = new window.Lenis({
      autoRaf: false,
      lerp: 0.095,
      smoothWheel: true,
      syncTouch: false,
      anchors: true,
      respectReducedMotion: true,
    });

    if (ScrollTrigger) lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  if (!reduceMotion) {
    // HERO: layered entrance, then a slow camera drift as the user leaves the opening scene.
    const heroTimeline = gsap.timeline({ defaults: { ease: "power3.out" } });
    heroTimeline
      .from(".hero__clouds", { scale: 1.08, duration: 2.1, ease: "power2.out" })
      .from(".hero__eyebrow", { y: 22, autoAlpha: 0, duration: 0.6 }, "-=1.25")
      .from(".hero__title > span", {
        yPercent: 120,
        autoAlpha: 0,
        duration: 1,
        stagger: 0.14,
        ease: "power4.out",
      }, "-=0.45")
      .from(".hero__bottom", { y: 30, autoAlpha: 0, duration: 0.7 }, "-=0.5")
      .from(".hero__index, .hero__credit, .hero__scroll", {
        y: 12,
        autoAlpha: 0,
        duration: 0.55,
        stagger: 0.08,
      }, "-=0.3");

    if (ScrollTrigger) {
      // Global progress line.
      gsap.to(".scroll-progress__fill", {
        scaleX: 1,
        ease: "none",
        scrollTrigger: {
          trigger: document.documentElement,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
        },
      });

      // Editorial reveals: a little lift and focus, with no permanent hidden state.
      gsap.utils.toArray("[data-reveal]").forEach((element) => {
        gsap.from(element, {
          y: 52,
          autoAlpha: 0,
          filter: "blur(5px)",
          duration: 1,
          ease: "power3.out",
          clearProps: "filter",
          scrollTrigger: {
            trigger: element,
            start: "top 88%",
            once: true,
          },
        });
      });

      // Image reveal: a vertical aperture opens as the feature car enters view.
      const featureFrame = document.querySelector(".machine__image-frame");
      const featureImage = featureFrame && featureFrame.querySelector("img");
      if (featureFrame && featureImage) {
        const featureReveal = gsap.timeline({
          scrollTrigger: {
            trigger: featureFrame,
            start: "top 78%",
            once: true,
          },
        });
        featureReveal
          .fromTo(featureFrame, { clipPath: "inset(12% 0 12% 0)" }, {
            clipPath: "inset(0% 0 0% 0)",
            duration: 1.15,
            ease: "power4.inOut",
          })
          .fromTo(featureImage, { scale: 1.2 }, {
            scale: 1,
            duration: 1.45,
            ease: "power3.out",
          }, 0);
      }

      // The still image drifts more slowly than the document for subtle depth.
      if (featureImage) {
        gsap.fromTo(featureImage, { yPercent: -5 }, {
          yPercent: 5,
          ease: "none",
          scrollTrigger: {
            trigger: ".machine__visual",
            start: "top bottom",
            end: "bottom top",
            scrub: 0.8,
          },
        });
      }

      const motionQueries = gsap.matchMedia();

      // Horizontal archive: pin the complete viewport-height section so its title and controls stay visible.
      motionQueries.add("(min-width: 821px)", () => {
        const section = document.querySelector(".lineup");
        const viewport = section && section.querySelector(".lineup__viewport");
        const track = viewport && viewport.querySelector(".machine-grid");
        if (!section || !viewport || !track) return;

        const getDistance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
        if (getDistance() < 16) return;

        gsap.to(track, {
          x: () => -getDistance(),
          ease: "none",
          scrollTrigger: {
            trigger: section,
            pin: section,
            start: "top top",
            end: () => "+=" + getDistance(),
            scrub: 1.05,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });
      });
      // Stagger the archive cards as the gallery enters; the pinned track then carries them across.
      gsap.from(".machine-card", {
        y: 48,
        autoAlpha: 0,
        duration: 0.9,
        stagger: 0.13,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".lineup__viewport",
          start: "top 86%",
          once: true,
        },
      });

      // Closing scene: a slower image drift and a final title reveal.
      gsap.fromTo(".closing__image img", { yPercent: -8, scale: 1.12 }, {
        yPercent: 8,
        scale: 1.02,
        ease: "none",
        scrollTrigger: {
          trigger: ".closing",
          start: "top bottom",
          end: "bottom top",
          scrub: 0.9,
        },
      });
      gsap.from(".closing__title", {
        y: 62,
        autoAlpha: 0,
        duration: 1,
        ease: "power4.out",
        scrollTrigger: {
          trigger: ".closing__content",
          start: "top 78%",
          once: true,
        },
      });

      // A resize or late-loading image should never leave a pinned scene at stale dimensions.
      window.addEventListener("load", () => ScrollTrigger.refresh(), { once: true });
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => ScrollTrigger.refresh());
      }
    }

    // Subtle 3D card response and magnetic actions are enabled only for precise pointers.
    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (canHover) {
      gsap.utils.toArray(".machine-card").forEach((card) => {
        card.addEventListener("pointermove", (event) => {
          const bounds = card.getBoundingClientRect();
          const relativeX = (event.clientX - bounds.left) / bounds.width - 0.5;
          const relativeY = (event.clientY - bounds.top) / bounds.height - 0.5;
          gsap.to(card, {
            rotateY: relativeX * 3.4,
            rotateX: relativeY * -2.6,
            transformPerspective: 1200,
            duration: 0.45,
            ease: "power3.out",
            overwrite: "auto",
          });
        });
        card.addEventListener("pointerleave", () => {
          gsap.to(card, {
            rotateX: 0,
            rotateY: 0,
            duration: 0.65,
            ease: "elastic.out(1, 0.55)",
            overwrite: "auto",
          });
        });
      });

      gsap.utils.toArray(".closing__button, .nav-cta, .circle-link").forEach((element) => {
        element.addEventListener("pointermove", (event) => {
          const bounds = element.getBoundingClientRect();
          const x = event.clientX - bounds.left - bounds.width / 2;
          const y = event.clientY - bounds.top - bounds.height / 2;
          gsap.to(element, {
            x: x * 0.1,
            y: y * 0.14,
            duration: 0.35,
            ease: "power2.out",
            overwrite: "auto",
          });
        });
        element.addEventListener("pointerleave", () => {
          gsap.to(element, {
            x: 0,
            y: 0,
            duration: 0.6,
            ease: "elastic.out(1, 0.45)",
            overwrite: "auto",
          });
        });
      });
    }
  }
}
