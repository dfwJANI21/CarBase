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
// Scroll reveal, hover panel, image zoom and cursor-follow all use GSAP.
const cardMotion = gsap.matchMedia();

cardMotion.add({
  desktop: "(min-width: 701px) and (hover: hover) and (pointer: fine)",
  touch: "(max-width: 700px), (hover: none)",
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

    // Touch and reduced-motion users can read the description without hover.
    if (reduceMotion || !desktop) {
      gsap.set(details, { xPercent: 0, autoAlpha: 1 });
      details.setAttribute("aria-hidden", "false");
    } else {
      gsap.set(details, { xPercent: 108, autoAlpha: 0 });
      details.setAttribute("aria-hidden", "true");
    }

    // Reveal each card as it enters the viewport.
    if (!reduceMotion) {
      const direction = card.classList.contains("class-card--left") ? -1 : 1;

      gsap.from(card, {
        x: direction * 48,
        y: 65,
        autoAlpha: 0,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: {
          trigger: card,
          start: "top 86%",
          once: true
        }
      });
    }

    if (reduceMotion || !desktop) return;

    gsap.set(surface, {
      transformPerspective: 1200,
      transformOrigin: "center center"
    });

    // One paused timeline manages all visual changes for hover and focus.
    const hoverTimeline = gsap.timeline({ paused: true });

    hoverTimeline
      .to(surface, {
        scale: 1.025,
        duration: 0.4,
        ease: "power3.out"
      }, 0)
      .to(image, {
        scale: 1.045,
        duration: 0.6,
        ease: "power3.out"
      }, 0)
      .to(details, {
        xPercent: 0,
        autoAlpha: 1,
        duration: 0.45,
        ease: "power3.out"
      }, 0.03);

    hoverTimeline.eventCallback("onStart", () => {
      details.setAttribute("aria-hidden", "false");
    });

    hoverTimeline.eventCallback("onReverseComplete", () => {
      details.setAttribute("aria-hidden", "true");
    });

    // quickTo reuses tweens so frequent pointer movement stays smooth.
    const xTo = gsap.quickTo(surface, "x", { duration: 0.45, ease: "power3.out" });
    const yTo = gsap.quickTo(surface, "y", { duration: 0.45, ease: "power3.out" });
    const rotateXTo = gsap.quickTo(surface, "rotationX", { duration: 0.45, ease: "power3.out" });
    const rotateYTo = gsap.quickTo(surface, "rotationY", { duration: 0.45, ease: "power3.out" });

    function resetCursorMovement() {
      xTo(0);
      yTo(0);
      rotateXTo(0);
      rotateYTo(0);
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

      // A few pixels of travel and a very small tilt keep the effect restrained.
      xTo(pointerX * 6);
      yTo(pointerY * 5);
      rotateYTo(pointerX * 2.4);
      rotateXTo(pointerY * -2.4);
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

  // Remove event listeners if a viewport or motion-preference query changes.
  return () => removeListeners.forEach((remove) => remove());
});

// Refresh once the page and its images have loaded.
window.addEventListener("load", () => {
  ScrollTrigger.refresh();
});
