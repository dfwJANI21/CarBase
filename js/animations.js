/* CARBASE MOTION
   One function per scene keeps the animation flow easy to follow.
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

  // Split the hero headline into characters for its entrance.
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

  // Keep your existing car entrance path; it now starts and finishes smaller.
  if (heroCar) {
    intro.fromTo(heroCar,
      { x: -70, y: -99926, scale: 0.72, autoAlpha: 0 },
      { x: 0, y: 0, scale: 0.72, autoAlpha: 1, duration: 1.45, ease: "power4.out" },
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

  // The car is already small before scrolling begins.
  gsap.set(heroCar, { scale: 0.72 });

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

  // Preserve your car's existing direction and movement; do not animate its scale.
  heroTimeline
    .to(heroCar, {
      xPercent: -7,
      rotate: -10,
      yPercent: -14,
      ease: "none"
    }, 0)
    .to(".clouds", {
      scale: 1.08,
      ease: "none"
    }, 0)
    .to(".hero-text", {
      yPercent: -62,
      autoAlpha: 0,
      ease: "none"
    }, 0)
    .to(".header", {
      y: -26,
      autoAlpha: 0.65,
      ease: "none"
    }, 0);
}


// 03 — SPLIT HEADING REVEALS
function revealHeading(element) {
  if (!element) return;

  if (!window.SplitText) {
    gsap.from(element, {
      y: 48,
      autoAlpha: 0,
      duration: 0.9,
      ease: "power4.out",
      scrollTrigger: {
        trigger: element,
        start: "top 82%",
        once: true
      }
    });
    return;
  }

  // Lines reveal as complete shapes; this avoids words clipping into each other.
  window.SplitText.create(element, {
    type: "lines",
    mask: "lines",
    autoSplit: true,
    aria: "auto",
    onSplit(split) {
      return gsap.from(split.lines, {
        yPercent: 112,
        autoAlpha: 0,
        duration: 1.05,
        stagger: 0.16,
        ease: "power4.out",
        scrollTrigger: {
          trigger: element,
          start: "top 82%",
          once: true
        }
      });
    }
  });
}


// 04 — MARQUEE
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


// 05 — PAGE SETUP
function initMotion() {
  createHeroScroll();
  // Car class stories live in js/stories.js; they must be created after the hero pin.
  if (window.CarBaseStories) window.CarBaseStories.init();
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

// Refresh after page assets settle so sticky and scroll positions are accurate.
window.addEventListener("load", () => {
  ScrollTrigger.refresh();
}, { once: true });
