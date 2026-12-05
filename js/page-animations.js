/* Wheel, swipe, and keys cue transitions on a single stage. */
(() => {
  const showcase = document.querySelector("[data-showcase]");
  const scenes = Array.from(showcase.querySelectorAll(".scene"), (panel) => ({
    panel,
    car: panel.querySelector(".scene__car"),
    heading: panel.querySelector("h2"),
    copy: panel.querySelectorAll(".scene__model, .scene__description")
  }));

  // Measure the actual font, including the fallback, before fitting it to the mask.
  const titleObserver = new ResizeObserver(() => {
    const available = scenes.map(({ heading }) => (heading.parentElement.clientWidth - 8) / heading.offsetWidth);
    scenes.forEach(({ heading }, i) => heading.style.setProperty("--title-fit", Math.min(1, available[i])));
  });
  scenes.forEach(({ heading }) => {
    titleObserver.observe(heading);
    titleObserver.observe(heading.parentElement);
  });

  if (!window.gsap) return;
  const links = gsap.utils.toArray(".showcase__controls nav a", showcase);
  const brand = showcase.querySelector(".showcase__brand");

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  showcase.classList.add("has-motion");
  let active = 0;
  let swap;
  let drift;

  function float(car) {
    drift = gsap.to(car, { y: -12, duration: 2.25, ease: "sine.inOut", repeat: -1, yoyo: true });
  }

  function offstage(car, below) {
    const radius = Math.hypot(car.offsetWidth, car.offsetHeight) / 2;
    return (below ? car.offsetParent.clientHeight + radius : -radius) - car.offsetTop;
  }

  function select(index, immediate = false) {
    if (index === active && !immediate) return;
    const previous = scenes[active];
    const next = scenes[index];
    active = index;
    swap?.kill();
    drift?.kill();

    scenes.forEach(({ panel }, i) => {
      panel.setAttribute("aria-hidden", String(i !== index));
      if (i === index) links[i].setAttribute("aria-current", "true");
      else links[i].removeAttribute("aria-current");
      if (panel !== previous.panel && panel !== next.panel) gsap.set(panel, { visibility: "hidden" });
    });

    gsap.set(previous.panel, { visibility: "visible", zIndex: 0 });
    gsap.set(next.panel, { visibility: "visible", zIndex: 1 });
    if (immediate || reduced.matches) {
      if (next !== previous) gsap.set(previous.panel, { visibility: "hidden" });
      gsap.set([next.car, next.heading, ...next.copy], { clearProps: "transform,opacity" });
      if (!reduced.matches) float(next.car);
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
      .to(previous.car, { y: () => offstage(previous.car, true), rotation: 5, opacity: 0, duration: .55, ease: "power2.in" }, 0)
      .to(previous.heading, { yPercent: 108, duration: .38 }, 0)
      .to(previous.copy, { y: 22, opacity: 0, duration: .25 }, 0)
      .fromTo(next.car,
        { xPercent: 0, yPercent: 0, y: () => offstage(next.car, false), rotation: -6, opacity: 1 },
        { y: 0, rotation: 0, duration: .72, ease: "power3.out" }, .16)
      .fromTo(next.heading, { yPercent: -115 }, { yPercent: 0, duration: .64 }, .19)
      .fromTo(next.copy, { y: -16, opacity: 0 }, { y: 0, opacity: 1, duration: .44, stagger: .07 }, .34);
  }

  let wheelDistance = 0;
  let lastWheelAt = -Infinity;
  let usedWheelGesture = false;
  let touchStart;
  let acceptingStepAt = 0;

  function step(direction) {
    const now = performance.now();
    if (now < acceptingStepAt) return;
    acceptingStepAt = now + (reduced.matches ? 155 : 840);
    select(gsap.utils.wrap(0, scenes.length, active + direction));
  }

  function wheel(event) {
    if (event.ctrlKey) return;
    event.preventDefault();
    const now = performance.now();
    if (now - lastWheelAt > 155) {
      usedWheelGesture = false;
      wheelDistance = 0;
    }
    lastWheelAt = now;
    if (usedWheelGesture) return;
    const units = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1;
    wheelDistance += (Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY) * units;
    if (Math.abs(wheelDistance) < 32) return;
    usedWheelGesture = true;
    step(Math.sign(wheelDistance));
  }

  function onTouchStart(event) {
    touchStart = event.touches.length === 1 ? event.touches[0] : null;
  }

  function onTouchEnd(event) {
    if (!touchStart || event.touches.length) return;
    const end = event.changedTouches[0];
    const x = touchStart.clientX - end.clientX;
    const y = touchStart.clientY - end.clientY;
    const distance = Math.abs(x) > Math.abs(y) ? x : y;
    touchStart = null;
    if (Math.abs(distance) >= 38) step(Math.sign(distance));
  }

  function onKey(event) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const direction = {
      ArrowRight: 1, ArrowDown: 1, PageDown: 1,
      ArrowLeft: -1, ArrowUp: -1, PageUp: -1
    }[event.key];
    if (!direction) return;
    event.preventDefault();
    step(direction);
  }

  function navigate(event) {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    select(Math.max(0, links.indexOf(event.currentTarget)));
  }

  function followHash() {
    const hashIndex = scenes.findIndex(({ panel }) => "#" + panel.id === location.hash);
    if (hashIndex >= 0) select(hashIndex, true);
  }

  const controls = [...links, brand];
  controls.forEach((link) => link.addEventListener("click", navigate));
  window.addEventListener("wheel", wheel, { passive: false });
  window.addEventListener("keydown", onKey);
  window.addEventListener("hashchange", followHash);
  showcase.addEventListener("touchstart", onTouchStart, { passive: true });
  showcase.addEventListener("touchend", onTouchEnd, { passive: true });
  select(0, true);
  followHash();
  if (!reduced.matches) {
    const opening = scenes[active];
    drift?.kill();
    swap = gsap.timeline({ onComplete: () => float(opening.car) });
    swap.fromTo(opening.car, { y: () => offstage(opening.car, false) },
      { y: 0, duration: .9, ease: "power3.out" }, 0)
      .from(opening.heading, { yPercent: -112, duration: .62, ease: "power3.out" }, .16)
      .from(opening.copy, { y: -14, opacity: 0, duration: .44, stagger: .06 }, .34);
  }

  reduced.addEventListener("change", () => select(active, true));
})();
