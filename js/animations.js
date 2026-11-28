gsap.registerPlugin(ScrollTrigger);

// HERO EXIT ANIMATION
const heroTimeline = gsap.timeline({
  scrollTrigger: {
    trigger: ".hero",
    start: "top top",
    end: "+=100%",
    scrub: 1,
    pin: true,
    anticipatePin: 1
  }
});

// Idle floating uses yPercent so the scroll animation can control y separately.
gsap.to(".hero-car", {
  yPercent: -1.5,
  duration: 4,
  repeat: -1,
  yoyo: true,
  ease: "sine.inOut"
});

// Scroll transition
heroTimeline.to(".hero-car", {
  y: -180,
  rotation: -50,
  autoAlpha: 0,
  ease: "none"
}, 0);

heroTimeline.to(".build", {
  x: 0,
  y: -360,
  rotation: 0,
  filter: "blur(10px)",
  scale: 0.85,
  autoAlpha: 0,
  ease: "none"
}, 0);

heroTimeline.to(".fly", {
  x: 0,
  y: -360,
  rotation: 0,
  filter: "blur(10px)",
  scale: 0.85,
  autoAlpha: 0,
  ease: "none"
}, 0);

// CLASS CARD ANIMATIONS
// No card tilt: only a very small cursor-follow movement.
const cardMotion = gsap.matchMedia();

cardMotion.add({
  desktop: "(min-width: 761px) and (hover: hover) and (pointer: fine)",
  touch: "(max-width: 760px), (hover: none)",
  reduceMotion: "(prefers-reduced-motion: reduce)"
}, (context) => {
  const conditions = context.conditions;
  const desktop = conditions.desktop;
  const reduceMotion = conditions.reduceMotion;
  const cards = gsap.utils.toArray("[data-class-card]");
  const removeListeners = [];

  cards.forEach((card) => {
    const surface = card.querySelector(".class-card__surface");
    const image = card.querySelector(".class-card__image");
    const details = card.querySelector("[data-card-details]");

    if (!surface || !details) return;

    const isRight = card.classList.contains("class-card--right");

    // On touch screens, keep the About copy visible below each image.
    if (!desktop || reduceMotion) {
      gsap.set(details, { x: 0, y: 0, scale: 1, autoAlpha: 1 });
      details.setAttribute("aria-hidden", "false");
    } else {
      // The panel starts tucked towards the image and pops out beside it.
      gsap.set(details, {
        x: isRight ? 24 : -24,
        y: 12,
        scale: 0.94,
        autoAlpha: 0
      });
      details.setAttribute("aria-hidden", "true");
    }

    // Scroll reveal: fade and rise, with no rotation.
    if (!reduceMotion) {
      const direction = isRight ? 1 : -1;

      gsap.from(card, {
        x: direction * 32,
        y: 48,
        autoAlpha: 0,
        duration: 0.85,
        ease: "power3.out",
        scrollTrigger: {
          trigger: card,
          start: "top 86%",
          once: true
        }
      });
    }

    if (!desktop || reduceMotion) return;

    // One timeline controls the photo lift, gentle zoom and side-panel reveal.
    const hoverTimeline = gsap.timeline({ paused: true });

    hoverTimeline
      .to(surface, {
        scale: 1.015,
        duration: 0.42,
        ease: "power3.out"
      }, 0)
      .to(image, {
        scale: 1.045,
        duration: 0.55,
        ease: "power3.out"
      }, 0)
      .to(details, {
        x: 0,
        y: 0,
        scale: 1,
        autoAlpha: 1,
        duration: 0.52,
        ease: "back.out(1.25)"
      }, 0.04);

    hoverTimeline.eventCallback("onStart", () => {
      details.setAttribute("aria-hidden", "false");
    });

    hoverTimeline.eventCallback("onReverseComplete", () => {
      details.setAttribute("aria-hidden", "true");
    });

    // quickTo reuses tweens for smooth pointer response; no rotation properties.
    const xTo = gsap.quickTo(surface, "x", {
      duration: 0.38,
      ease: "power3.out"
    });

    const yTo = gsap.quickTo(surface, "y", {
      duration: 0.38,
      ease: "power3.out"
    });

    function resetCursorMovement() {
      xTo(0);
      yTo(0);
    }

    function openCard() {
      hoverTimeline.play();
    }

    function closeCard() {
      if (card.matches(":focus-within")) return;
      hoverTimeline.reverse();
      resetCursorMovement();
    }

    function handlePointerEnter(event) {
      if (event.pointerType !== "mouse") return;
      openCard();
    }

    function handlePointerMove(event) {
      if (event.pointerType !== "mouse") return;

      const bounds = card.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;

      const pointerX = (event.clientX - bounds.left) / bounds.width - 0.5;
      const pointerY = (event.clientY - bounds.top) / bounds.height - 0.5;

      // Only 4px of movement in either direction, following the cursor subtly.
      xTo(pointerX * 8);
      yTo(pointerY * 6);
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

    removeListeners.push(() => {
      card.removeEventListener("pointerenter", handlePointerEnter);
      card.removeEventListener("pointermove", handlePointerMove);
      card.removeEventListener("pointerleave", closeCard);
      card.removeEventListener("focusin", handleFocusIn);
      card.removeEventListener("focusout", handleFocusOut);
      hoverTimeline.kill();
    });
  });

  // Clean up listeners if the viewport or motion preference changes.
  return () => removeListeners.forEach((remove) => remove());
});

// Recalculate scroll positions once fonts and lazy-loaded layout settle.
window.addEventListener("load", () => {
  ScrollTrigger.refresh();
});
