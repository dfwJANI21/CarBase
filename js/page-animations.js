/* Short scroll chapters share one cloud canvas and one viewport. */
(() => {
  if (!window.gsap || !window.ScrollTrigger) return;

  const showcase = document.querySelector("[data-showcase]");
  const scenes = gsap.utils.toArray(".scene", showcase).map((panel) => ({
    panel,
    car: panel.querySelector(".scene__car"),
    heading: panel.querySelector("h2"),
    copy: panel.querySelectorAll(".scene__model, .scene__description")
  }));
  const links = gsap.utils.toArray(".showcase__controls nav a", showcase);
  const brand = showcase.querySelector(".showcase__brand");
  const last = scenes.length - 1;
  const instruction = showcase.querySelector(".showcase__instruction");

  gsap.registerPlugin(ScrollTrigger);
  gsap.matchMedia().add("(min-height: 440px) and (prefers-reduced-motion: no-preference)", () => {
    showcase.classList.add("has-motion");
    let active = 0;
    let swap;
    let drift;

    function float(car) {
      drift = gsap.to(car, { y: -12, duration: 2.25, ease: "sine.inOut", repeat: -1, yoyo: true });
    }

    function select(index, immediate = false) {
      if (index === active && !immediate) return;
      const previous = scenes[active];
      const next = scenes[index];
      const direction = index >= active ? 1 : -1;
      active = index;
      instruction.firstChild.nodeValue = index === last ? "Scroll up to revisit " : "Scroll to change cars ";
      instruction.lastElementChild.textContent = index === last ? "\u2191" : "\u2193";
      swap?.kill();
      drift?.kill();

      scenes.forEach(({ panel }, i) => {
        panel.setAttribute("aria-hidden", String(i !== index));
        if (i === index) links[i].setAttribute("aria-current", "true");
        else links[i].removeAttribute("aria-current");
        if (panel !== previous.panel && panel !== next.panel) gsap.set(panel, { visibility: "hidden" });
      });

      gsap.set(next.panel, { visibility: "visible" });
      if (immediate) {
        if (next !== previous) gsap.set(previous.panel, { visibility: "hidden" });
        gsap.set([next.car, next.heading, ...next.copy], { clearProps: "transform,opacity" });
        float(next.car);
        return;
      }

      swap = gsap.timeline({
        defaults: { ease: "power3.inOut" },
        onComplete() {
          gsap.set(previous.panel, { visibility: "hidden" });
          float(next.car);
        }
      });
      swap
        .to(previous.car, { xPercent: -52 * direction, yPercent: 13, rotation: -8 * direction, opacity: 0, duration: .46 }, 0)
        .to(previous.heading, { yPercent: 108, duration: .36 }, 0)
        .to(previous.copy, { y: -12, opacity: 0, duration: .23 }, 0)
        .fromTo(next.car,
          { xPercent: 57 * direction, yPercent: -15, y: 0, rotation: 9 * direction, opacity: 0 },
          { xPercent: 0, yPercent: 0, rotation: 0, opacity: 1, duration: .66 }, .09)
        .fromTo(next.heading, { yPercent: 112 }, { yPercent: 0, duration: .59 }, .14)
        .fromTo(next.copy, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: .38, stagger: .045 }, .31);
    }

    const trigger = ScrollTrigger.create({
      trigger: showcase,
      start: "top top",
      end: "bottom bottom",
      onUpdate(self) { select(Math.round(self.progress * last)); }
    });

    function goTo(index, immediate = false) {
      const destination = trigger.start + (trigger.end - trigger.start) * index / last;
      const lenis = window.carBaseLenis;
      if (lenis) lenis.scrollTo(destination, { immediate, duration: .48 });
      else window.scrollTo({ top: destination, behavior: immediate ? "instant" : "smooth" });
    }

    function navigate(event) {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      event.stopPropagation();
      goTo(Math.max(0, links.indexOf(event.currentTarget)));
    }

    [...links, brand].forEach((link) => link.addEventListener("click", navigate));
    function followHash() {
      const hashIndex = scenes.findIndex(({ panel }) => "#" + panel.id === location.hash);
      if (hashIndex < 0) return;
      goTo(hashIndex, true);
      select(hashIndex, true);
    }

    select(Math.round(trigger.progress * last), true);
    followHash();
    window.addEventListener("hashchange", followHash);
    document.fonts.ready.then(() => ScrollTrigger.refresh());

    return () => {
      swap?.kill();
      drift?.kill();
      window.removeEventListener("hashchange", followHash);
      showcase.classList.remove("has-motion");
      scenes.forEach(({ panel, car, heading, copy }) => {
        panel.removeAttribute("aria-hidden");
        panel.style.removeProperty("visibility");
        gsap.set([car, heading, ...copy], { clearProps: "transform,opacity" });
      });
      links.forEach((link) => link.removeAttribute("aria-current"));
      [...links, brand].forEach((link) => link.removeEventListener("click", navigate));
    };
  });
})();
