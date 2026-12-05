/* Wheel, swipe, and keys cue transitions on a single stage. */
(() => {
  if (!window.gsap) return;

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

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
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
      .to(previous.car, { xPercent: -52 * direction, yPercent: 13, rotation: -8 * direction, opacity: 0, duration: .46 }, 0)
      .to(previous.heading, { yPercent: 108, duration: .36 }, 0)
      .to(previous.copy, { y: -12, opacity: 0, duration: .23 }, 0)
      .fromTo(next.car,
        { xPercent: 57 * direction, yPercent: -15, y: 0, rotation: 9 * direction, opacity: 0 },
        { xPercent: 0, yPercent: 0, rotation: 0, opacity: 1, duration: .66 }, .09)
      .fromTo(next.heading, { yPercent: 112 }, { yPercent: 0, duration: .59 }, .14)
      .fromTo(next.copy, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: .38, stagger: .045 }, .31);
  }

  let wheelDistance = 0;
  let lastWheelAt = -Infinity;
  let usedWheelGesture = false;
  let touchStart;
  let acceptingStepAt = 0;

  function step(direction) {
    const now = performance.now();
    if (now < acceptingStepAt) return;
    const next = gsap.utils.clamp(0, last, active + direction);
    if (next === active) return;
    acceptingStepAt = now + 570;
    select(next);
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

  reduced.addEventListener("change", () => select(active, true));
})();
