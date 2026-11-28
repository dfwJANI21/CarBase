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


// CARD MOTION
// Scroll reveal, image parallax and hover details are kept separate
// so each part is easy to understand and adjust.

function createCardScrollMotion(
  card,
  surface,
  image,
  eyebrow,
  title,
  details,
  isDesktop,
  isRight
) {
  const imageDirection = isRight ? 2.5 : -2.5;

  // Reveal the card as it enters the viewport.
  const reveal = gsap.timeline({
    scrollTrigger: {
      trigger: card,
      start: "top 82%",
      once: true
    }
  });

  reveal
    .fromTo(card,
      { y: 58, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: 0.95, ease: "power4.out" },
      0
    )
    .fromTo(surface,
      { clipPath: "inset(10% 7% 10% 7%)" },
      { clipPath: "inset(0% 0% 0% 0%)", duration: 1.15, ease: "power4.inOut" },
      0
    )
    .fromTo(image,
      { scale: 1.2, xPercent: imageDirection },
      { scale: 1.08, xPercent: 0, duration: 1.3, ease: "power3.out" },
      0
    )
    .fromTo(eyebrow,
      { y: 18, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: 0.65, ease: "power3.out" },
      0.48
    )
    .fromTo(title,
      { y: 34, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: 0.8, ease: "power4.out" },
      0.56
    );

  // On smaller screens, the About panel is always visible below the image.
  if (!isDesktop) {
    reveal.fromTo(details,
      { y: 22, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: 0.7, ease: "power3.out" },
      0.58
    );
  }

  // A slow image drift gives the card depth while the page scrolls.
  // The image is already scaled slightly, so its edges never show.
  gsap.fromTo(image,
    { yPercent: -5 },
    {
      yPercent: 5,
      ease: "none",
      scrollTrigger: {
        trigger: card,
        start: "top bottom",
        end: "bottom top",
        scrub: 0.6
      }
    }
  );
}


function enableCardHover(card, surface, image, heading, details, isRight) {
  const detailParts = details.querySelectorAll(
    ".class-card__details-label, .class-card__description, .class-card__details-footer"
  );
  const arrow = details.querySelector(".class-card__arrow");

  // The About panel starts just outside the photo and moves into place on hover.
  gsap.set(details, {
    x: isRight ? 24 : -24,
    y: 12,
    scale: 0.96,
    autoAlpha: 0
  });
  gsap.set(detailParts, { y: 14, autoAlpha: 0 });
  details.setAttribute("aria-hidden", "true");

  // One timeline controls the full hover sequence.
  const hoverTimeline = gsap.timeline({
    paused: true,
    defaults: { ease: "power3.out" }
  });

  hoverTimeline
    .to(surface, {
      scale: 1.02,
      yPercent: -1.1,
      duration: 0.55
    }, 0)
    .to(image, {
      scale: 1.14,
      duration: 0.65
    }, 0)
    .to(heading, {
      y: -7,
      duration: 0.45
    }, 0)
    .to(details, {
      x: 0,
      y: 0,
      scale: 1,
      autoAlpha: 1,
      duration: 0.56
    }, 0.04)
    .to(detailParts, {
      y: 0,
      autoAlpha: 1,
      duration: 0.45,
      stagger: 0.065,
      ease: "power2.out"
    }, 0.18);

  if (arrow) {
    hoverTimeline.to(arrow, {
      x: 5,
      y: -5,
      duration: 0.35
    }, 0.24);
  }

  hoverTimeline.eventCallback("onStart", () => {
    details.setAttribute("aria-hidden", "false");
  });

  hoverTimeline.eventCallback("onReverseComplete", () => {
    details.setAttribute("aria-hidden", "true");
  });

  // quickTo reuses tweens, keeping cursor movement smooth without card tilt.
  const surfaceX = gsap.quickTo(surface, "x", {
    duration: 0.4,
    ease: "power3.out"
  });
  const surfaceY = gsap.quickTo(surface, "y", {
    duration: 0.4,
    ease: "power3.out"
  });
  const imageX = gsap.quickTo(image, "x", {
    duration: 0.45,
    ease: "power3.out"
  });
  const imageY = gsap.quickTo(image, "y", {
    duration: 0.45,
    ease: "power3.out"
  });

  function resetCursorMotion() {
    surfaceX(0);
    surfaceY(0);
    imageX(0);
    imageY(0);
  }

  function openCard() {
    hoverTimeline.play();
  }

  function closeCard() {
    if (card.matches(":focus-within")) return;

    hoverTimeline.reverse();
    resetCursorMotion();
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

    // The photo follows the pointer slightly; the image moves in the opposite direction.
    surfaceX(pointerX * 5);
    surfaceY(pointerY * 4);
    imageX(pointerX * -10);
    imageY(pointerY * -7);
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

  // Remove listeners and tweens when the responsive mode changes.
  return () => {
    card.removeEventListener("pointerenter", handlePointerEnter);
    card.removeEventListener("pointermove", handlePointerMove);
    card.removeEventListener("pointerleave", closeCard);
    card.removeEventListener("focusin", handleFocusIn);
    card.removeEventListener("focusout", handleFocusOut);

    hoverTimeline.kill();
    surfaceX.tween.kill();
    surfaceY.tween.kill();
    imageX.tween.kill();
    imageY.tween.kill();
  };
}


// Match the animation to the device and the user's motion preference.
const cardMotion = gsap.matchMedia();

cardMotion.add({
  desktop: "(min-width: 761px) and (hover: hover) and (pointer: fine)",
  touch: "(max-width: 760px), (hover: none)",
  reduceMotion: "(prefers-reduced-motion: reduce)"
}, (context) => {
  const desktop = context.conditions.desktop;
  const reduceMotion = context.conditions.reduceMotion;
  const cards = gsap.utils.toArray("[data-class-card]");
  const cleanupFunctions = [];

  // Bring the section heading into view with a short stagger.
  const modelsHeading = document.querySelector(".models-heading");

  if (modelsHeading && !reduceMotion) {
    const headingLabel = modelsHeading.querySelector("p");
    const headingTitle = modelsHeading.querySelector("h2");

    gsap.timeline({
      scrollTrigger: {
        trigger: modelsHeading,
        start: "top 82%",
        once: true
      }
    })
      .fromTo(headingLabel,
        { y: 20, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.65, ease: "power3.out" }
      )
      .fromTo(headingTitle,
        { y: 42, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.85, ease: "power4.out" },
        "-=0.28"
      );
  }

  cards.forEach((card) => {
    const surface = card.querySelector(".class-card__surface");
    const image = card.querySelector(".class-card__image");
    const heading = card.querySelector(".class-card__heading");
    const eyebrow = card.querySelector(".class-card__eyebrow");
    const title = card.querySelector(".class-card__title");
    const details = card.querySelector("[data-card-details]");

    if (!surface || !image || !heading || !eyebrow || !title || !details) return;

    const isRight = card.classList.contains("class-card--right");

    // Touch users always see the About panel; desktop users reveal it on hover.
    if (desktop && !reduceMotion) {
      gsap.set(details, {
        x: isRight ? 24 : -24,
        y: 12,
        scale: 0.96,
        autoAlpha: 0
      });
      details.setAttribute("aria-hidden", "true");
    } else {
      gsap.set(details, {
        x: 0,
        y: 0,
        scale: 1,
        autoAlpha: 1
      });
      details.setAttribute("aria-hidden", "false");
    }

    if (!reduceMotion) {
      createCardScrollMotion(
        card,
        surface,
        image,
        eyebrow,
        title,
        details,
        desktop,
        isRight
      );
    }

    // Hover and pointer effects are for desktop only.
    if (desktop && !reduceMotion) {
      cleanupFunctions.push(
        enableCardHover(card, surface, image, heading, details, isRight)
      );
    }
  });

  // GSAP reverts its animations automatically; this removes our event listeners.
  return () => cleanupFunctions.forEach((cleanup) => cleanup());
});


// Recalculate scroll positions after the page has loaded.
window.addEventListener("load", () => {
  ScrollTrigger.refresh();
}, { once: true });
