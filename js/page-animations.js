/* The car and headline use separate layers on entry and during scroll. */
(() => {
  window.CarBaseCategories?.initMotion();
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
    const hero = document.querySelector(".hero");
    const car = hero.querySelector(".hero-car");
    const words = hero.querySelectorAll(".hero__word");
    const course = hero.querySelector(".hero__course");

    if (window.scrollY < 48 && !location.hash) {
      gsap.timeline({ defaults: { ease: "power3.out" } })
        .from(words, { yPercent: 118, duration: 1.1, stagger: .11 }, 0)
        .from(car, { xPercent: -22, yPercent: -13, rotation: -13, scale: .86, opacity: 0, duration: 1.35 }, .15)
        .from(".hero__eyebrow, .hero__link, .hero__caption", { y: 15, opacity: 0, duration: .6, stagger: .09 }, .55);
    }

    gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: hero, start: "top top", end: "+=105%", pin: true, scrub: true,
        anticipatePin: 1, invalidateOnRefresh: true, refreshPriority: 1
      }
    })
      .to(".hero__mask:first-child", { xPercent: -21, yPercent: -35, opacity: 0, duration: .67 }, 0)
      .to(".hero__mask:last-child", { xPercent: 24, yPercent: 44, opacity: 0, duration: .76 }, .04)
      .to(".hero__eyebrow, .hero__caption", { y: -24, opacity: 0, duration: .4 }, 0)
      .to(".hero__car-position", {
        x: () => innerWidth * .19, y: () => innerHeight * .4, rotation: 23, scale: 1.42,
        opacity: 0, duration: 1, ease: "power1.in"
      }, 0)
      .to(course, { scale: 1.32, xPercent: -9, yPercent: -8, rotation: -8, duration: 1 }, 0)
      .to(".hero__warmth", { opacity: 1, duration: .83 }, .17);

    document.querySelectorAll(".models-heading h2, [data-split-heading]").forEach((heading) => {
      gsap.from(heading, {
        y: 44, opacity: 0, duration: .87, ease: "power3.out",
        scrollTrigger: { trigger: heading, start: "top 91%", once: true }
      });
    });

    const track = document.querySelector("[data-marquee]");
    if (track) gsap.to(track, { xPercent: -50, duration: 28, repeat: -1, ease: "none" });
  });

  document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
