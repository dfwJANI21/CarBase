/* CARBASE MOTION
   Keep each scene in its own function so the animation flow stays readable.
*/
gsap.registerPlugin(ScrollTrigger);
if (window.SplitText) gsap.registerPlugin(window.SplitText);


// 01 — PRELOADER + HERO INTRO
function playIntro() {
  const preloader = document.querySelector("[data-preloader]");
  const count = document.querySelector("[data-preloader-count]");
  const bar = document.querySelector("[data-preloader-bar]");
  const heroCar = document.querySelector(".hero-car");
  const heroTitles = document.querySelectorAll(".hero-text h1");

  // Split only the hero headline into characters for the entrance.
  let titleSplit = null;
  if (window.SplitText && heroTitles.length) {
    titleSplit = window.SplitText.create(Array.from(heroTitles), {
      type: "chars",
      mask: "chars",
      aria: "auto"
    });
  }

  const progress = { value: 0 };
  const intro = gsap.timeline({
    defaults: { ease: "power3.out" },
    onComplete: () => {
      if (preloader) preloader.remove();
    }
  });

  if (preloader && count && bar) {
    intro.to(progress, {
      value: 100,
      duration: 1.35,
      ease: "power2.inOut",
      onUpdate: () => {
        count.textContent = String(Math.round(progress.value)).padStart(2, "0");
      }
    }, 0);

    intro.to(bar, {
      scaleX: 1,
      duration: 1.35,
      ease: "power2.inOut"
    }, 0);

    intro.to(preloader, {
      yPercent: -100,
      duration: 0.9,
      ease: "power4.inOut"
    }, 1.2);
  }

  // The car drives into the frame while the navigation settles from above.
  if (heroCar) {
    intro.fromTo(heroCar,
      { x: -70, y: -99926, scale: 0.76, autoAlpha: 0, },
      { x: 0, y: 0, scale: 1, autoAlpha: 1, duration: 1.45, ease: "power4.out" },
      preloader ? 0.85 : 0
    );

    gsap.to(heroCar, {
      y: -7,
      duration: 4.2,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut",
      delay: preloader ? 2 : 0.6
    });
  }

  intro.fromTo(".header",
    { y: -28, autoAlpha: 0 },
    { y: 0, autoAlpha: 1, duration: 0.75, ease: "power3.out" },
    preloader ? 1.25 : 0.15
  );

  if (titleSplit?.chars?.length) {
    intro.from(titleSplit.chars, {
      yPercent: 115,
      autoAlpha: 0,
      duration: 0.95,
      stagger: 0.035,
      ease: "power4.out"
    }, preloader ? 1.05 : 0.25);
  } else {
    intro.fromTo(".hero-text",
      { y: 40, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: 0.9 },
      preloader ? 1.05 : 0.25
    );
  }
}


// 02 — SCROLL-SCRUBBED HERO
function createHeroScroll() {
  const hero = document.querySelector(".hero");
  const heroCar = document.querySelector(".hero-car");
  if (!hero || !heroCar) return;

  const heroTimeline = gsap.timeline({
    scrollTrigger: {
      trigger: hero,
      start: "top top",
      end: "+=125%",
      scrub: 1,
      pin: true,
      anticipatePin: 1
    }
  });

  // The car grows and drifts through the scene instead of fading away.
  heroTimeline
    .to(heroCar, {
      scale: 1.24,
      xPercent: -7,
      rotate: -10,
      yPercent: -14,
      ease: "none"
    }, 0)
    .to(".clouds", {
      yPercent: 13,
      scale: 1.08,
      ease: "none"
    }, 0)
    .to(".hero-text", {
      yPercent: -62,
      autoAlpha: 0.18,
      ease: "none"
    }, 0)
    .to(".header", {
      y: -26,
      autoAlpha: 0.65,
      ease: "none"
    }, 0);
}


// 03 — HEADING REVEALS
function revealHeading(element) {
  if (!element || !window.SplitText) return;

  window.SplitText.create(element, {
    type: "words",
    mask: "words",
    autoSplit: true,
    onSplit(self) {
      return gsap.from(self.words, {
        yPercent: 105,
        autoAlpha: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: "power4.out",
        scrollTrigger: {
          trigger: element,
          start: "top 80%",
          once: true
        }
      });
    }
  });
}


// 04 — PINNED-FEEL CAR STACK
function setupCardStack() {
  const cards = gsap.utils.toArray("[data-class-card]");
  if (!cards.length) return;

  const cardMedia = gsap.matchMedia();

  cardMedia.add({
    desktop: "(min-width: 900px) and (hover: hover) and (pointer: fine)",
    touch: "(max-width: 899px), (hover: none)",
    reduceMotion: "(prefers-reduced-motion: reduce)"
  }, (context) => {
    const { desktop, reduceMotion } = context.conditions;
    const cleanupFunctions = [];

    cards.forEach((card, index) => {
      const surface = card.querySelector(".class-card__surface");
      const image = card.querySelector(".class-card__image");
      const heading = card.querySelector(".class-card__heading");
      const details = card.querySelector("[data-card-details]");

      if (!surface || !image || !heading || !details) return;

      const isRight = card.classList.contains("class-card--right");

      if (desktop && !reduceMotion) {
        // Native sticky positioning lets each new card layer over the last.
        gsap.set(card, {
          position: "sticky",
          top: "14vh",
          zIndex: index + 1,
          transformOrigin: "center top"
        });

        gsap.set(details, {
          x: isRight ? 26 : -26,
          y: 10,
          scale: 0.97,
          autoAlpha: 0
        });
        details.setAttribute("aria-hidden", "true");
      } else {
        // On touch screens, keep every About panel readable below its image.
        gsap.set(card, {
          position: "relative",
          top: "auto",
          zIndex: "auto",
          clearProps: "transform"
        });
        gsap.set(details, {
          x: 0,
          y: 0,
          scale: 1,
          autoAlpha: 1
        });
        details.setAttribute("aria-hidden", "false");
      }

      if (reduceMotion) return;

      // Each card reveals as it reaches the viewport.
      gsap.fromTo(card,
        { y: 54, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.9,
          ease: "power4.out",
          scrollTrigger: {
            trigger: card,
            start: "top 88%",
            once: true
          }
        }
      );

      // A tight image crop opens as the card arrives.
      gsap.fromTo(surface,
        { clipPath: "inset(7% 5% 7% 5%)" },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 1.05,
          ease: "power4.inOut",
          scrollTrigger: {
            trigger: card,
            start: "top 82%",
            once: true
          }
        }
      );

      // A restrained vertical image drift adds depth without rotating the card.
      gsap.fromTo(image,
        { yPercent: -4 },
        {
          yPercent: 4,
          ease: "none",
          scrollTrigger: {
            trigger: card,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.7
          }
        }
      );

      // As the next card arrives, the previous one recedes into the stack.
      if (desktop && cards[index + 1]) {
        gsap.to(card, {
          scale: 0.94,
          yPercent: -3,
          filter: "brightness(0.72)",
          ease: "none",
          scrollTrigger: {
            trigger: cards[index + 1],
            start: "top 82%",
            end: "top 18%",
            scrub: 0.7
          }
        });
      }

      if (desktop) {
        const cleanup = enableCardHover(card, surface, image, heading, details, isRight);
        if (cleanup) cleanupFunctions.push(cleanup);
      } else {
        // Stagger the heading and panel on smaller screens.
        const textParts = card.querySelectorAll(
          ".class-card__eyebrow, .class-card__title, .class-card__details"
        );

        gsap.from(textParts, {
          y: 20,
          autoAlpha: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: "power3.out",
          scrollTrigger: {
            trigger: card,
            start: "top 78%",
            once: true
          }
        });
      }
    });

    // Remove our pointer listeners when the responsive mode changes.
    return () => cleanupFunctions.forEach((cleanup) => cleanup());
  });
}

// 05 — CARD HOVER
function enableCardHover(card, surface, image, heading, details, isRight) {
  const detailParts = details.querySelectorAll(
    ".class-card__details-label, .class-card__description, .class-card__details-footer"
  );
  const arrow = details.querySelector(".class-card__arrow");

  gsap.set(detailParts, { y: 14, autoAlpha: 0 });

  const hover = gsap.timeline({
    paused: true,
    defaults: { ease: "power3.out" }
  });

  hover
    .to(surface, {
      scale: 1.015,
      y: -5,
      duration: 0.48
    }, 0)
    .to(image, {
      scale: 1.12,
      duration: 0.62
    }, 0)
    .to(heading, {
      y: -8,
      duration: 0.42
    }, 0)
    .to(details, {
      x: 0,
      y: 0,
      scale: 1,
      autoAlpha: 1,
      duration: 0.48
    }, 0.03)
    .to(detailParts, {
      y: 0,
      autoAlpha: 1,
      duration: 0.42,
      stagger: 0.06,
      ease: "power2.out"
    }, 0.17);

  if (arrow) {
    hover.to(arrow, {
      x: 5,
      y: -5,
      duration: 0.3
    }, 0.24);
  }

  hover.eventCallback("onStart", () => {
    details.setAttribute("aria-hidden", "false");
  });

  hover.eventCallback("onReverseComplete", () => {
    details.setAttribute("aria-hidden", "true");
  });

  // quickTo reuses the same tweens for a smooth, subtle pointer response.
  const xTo = gsap.quickTo(surface, "x", {
    duration: 0.38,
    ease: "power3.out"
  });
  const yTo = gsap.quickTo(surface, "y", {
    duration: 0.38,
    ease: "power3.out"
  });

  function resetPosition() {
    xTo(0);
    yTo(0);
  }

  function openCard() {
    hover.play();
  }

  function closeCard() {
    if (card.matches(":focus-within")) return;
    hover.reverse();
    resetPosition();
  }

  function handlePointerEnter(event) {
    if (event.pointerType !== "mouse") return;
    openCard();
  }

  function handlePointerMove(event) {
    if (event.pointerType !== "mouse") return;

    const bounds = card.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;

    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;

    // Small movement only — deliberately no card tilt.
    xTo(x * 6);
    yTo(y * 4);
  }

  function handleFocusIn() {
    openCard();
  }

  function handleFocusOut(event) {
    if (card.contains(event.relatedTarget) || card.matches(":hover")) return;
    closeCard();
  }

  card.addEventListener("pointerenter", handlePointerEnter);
  card.addEventListener("pointermove", handlePointerMove);
  card.addEventListener("pointerleave", closeCard);
  card.addEventListener("focusin", handleFocusIn);
  card.addEventListener("focusout", handleFocusOut);

  return () => {
    card.removeEventListener("pointerenter", handlePointerEnter);
    card.removeEventListener("pointermove", handlePointerMove);
    card.removeEventListener("pointerleave", closeCard);
    card.removeEventListener("focusin", handleFocusIn);
    card.removeEventListener("focusout", handleFocusOut);
    hover.kill();
    xTo.tween.kill();
    yTo.tween.kill();
  };
}


// 06 — MARQUEE
function setupMarquee() {
  const track = document.querySelector("[data-marquee]");
  if (!track || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  gsap.to(track, {
    xPercent: -50,
    duration: 28,
    repeat: -1,
    ease: "none"
  });
}


// 07 — PAGE SETUP
function initMotion() {
  createHeroScroll();
  setupCardStack();
  setupMarquee();

  revealHeading(document.querySelector(".models-heading h2"));
  revealHeading(document.querySelector(".about-section__title"));
  revealHeading(document.querySelector(".contact-section__title"));

  ScrollTrigger.refresh();
}

function startWhenReady() {
  document.fonts.ready.then(() => {
    playIntro();
    initMotion();
  });
}

if (document.readyState === "complete") {
  startWhenReady();
} else {
  window.addEventListener("load", startWhenReady, { once: true });
}

// Recalculate once the first viewport images and font metrics have settled.
window.addEventListener("load", () => {
  ScrollTrigger.refresh();
}, { once: true });
