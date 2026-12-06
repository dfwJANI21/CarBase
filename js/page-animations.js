import { installPorscheViewer } from './porsche-detail.js';
import { installMorphMenu } from './morph-menu.js';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { gsap } from 'gsap';
import { installCurlCursor } from './curl-cursor.js';

/* Wheel, swipe, and keys cue transitions on a single stage. */
(() => {
  const showcase = document.querySelector("[data-showcase]");
  const scenes = Array.from(showcase.querySelectorAll(".scene"), (panel) => ({
    panel,
    car: panel.querySelector(".scene__car-frame"),
    heading: panel.querySelector("h2"),
    trigger: panel.querySelector(".scene__car-trigger"),
    image: panel.querySelector(".scene__car"),
    details: panel.querySelector(".car-details"),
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

  installCurlCursor(document.querySelector(".showcase__cursor"));
  const classNav = showcase.querySelector(".showcase__controls nav");
  const links = Array.from(classNav.querySelectorAll("a"));
  const brand = showcase.querySelector(".showcase__brand");
  const menuRoot = showcase.querySelector("[data-morph-menu]");
  const menu = installMorphMenu(menuRoot);
  const homeLink = menuRoot.querySelector("[data-menu-home]");

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  showcase.classList.add("has-motion");
  let active;
  let swap;
  let drift;

  // Leave the drop on the frame and the detail zoom on the button.
  const moveCutouts = scenes.map(({ image }) => {
    const properties = ["x", "y"];
    const setters = properties.map((property) =>
      gsap.quickTo(image, property, { duration: .42, ease: "power3.out" })
    );
    return (x, y, immediate = false) => {
      const targets = [-x * 12, -y * 8];
      setters.forEach((set, index) => {
        const tween = set(targets[index]);
        if (immediate) tween.progress(1);
      });
    };
  });

  function resetCutout(index, immediate = false) {
    moveCutouts[index]?.(0, 0, immediate);
  }

  window.addEventListener("pointermove", (event) => {
    if (reduced.matches || event.pointerType !== "mouse") return;
    const x = gsap.utils.clamp(-1, 1, event.clientX / innerWidth * 2 - 1);
    const y = gsap.utils.clamp(-1, 1, event.clientY / innerHeight * 2 - 1);
    moveCutouts[active]?.(x, y);
  }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => resetCutout(active));
  window.addEventListener("blur", () => resetCutout(active));

  const porsche = scenes.find(({ panel }) => panel.id === "sports-cars");
  const porscheViewer = installPorscheViewer(porsche.panel, (visible) => {
    if (visible) removeAtmosphere();
    else if (exploring === porsche) showAtmosphere(porsche);
  });
  let exploring;
  let unmountAtmosphere;
  const atmosphere = document.createElement("div");
  atmosphere.className = "showcase__atmosphere";
  atmosphere.setAttribute("aria-hidden", "true");
  const instruction = showcase.querySelector(".showcase__instruction");
  const defaultInstruction = instruction.innerHTML;

  async function showAtmosphere(scene) {
    if (reduced.matches) return;
    try {
      const { mountDetailAtmosphere } = await import("./detail-atmosphere.jsx");
      if (exploring !== scene || reduced.matches || unmountAtmosphere || scene.panel.classList.contains("has-porsche-viewer")) return;
      scene.car.before(atmosphere);
      unmountAtmosphere = mountDetailAtmosphere(atmosphere, scene.details.dataset.accent);
    } catch {
      // The HTML panel and car animation are independent of WebGL.
      atmosphere.remove();
    }
  }

  function removeAtmosphere() {
    unmountAtmosphere?.();
    unmountAtmosphere = undefined;
    atmosphere.remove();
  }

  function openDetails(scene) {
    if (scene !== scenes[active] || exploring) return;
    exploring = scene;
    showcase.classList.add("is-exploring");
    scene.panel.classList.add("is-exploring");
    scene.trigger.setAttribute("aria-expanded", "true");
    scene.details.hidden = false;
    scene.details.scrollTop = 0;
    scene.details.querySelector("h3").focus({ preventScroll: true });
    instruction.textContent = "Choose a class to switch cars";
    showAtmosphere(scene);
  }

  function closeDetails(restoreFocus = false) {
    if (!exploring) return;
    const scene = exploring;
    exploring = null;
    if (scene === porsche) porscheViewer.close();
    scene.panel.classList.remove("is-exploring");
    showcase.classList.remove("is-exploring");
    scene.trigger.setAttribute("aria-expanded", "false");
    Lenis.get(scene.details)?.reset();
    scene.details.hidden = true;
    removeAtmosphere();
    instruction.innerHTML = defaultInstruction;
    if (restoreFocus) scene.trigger.focus({ preventScroll: true });
  }

  scenes.forEach((scene) => {
    scene.trigger.removeAttribute("tabindex");
    scene.trigger.addEventListener("click", () => {
      if (exploring === scene) closeDetails(true);
      else openDetails(scene);
    });
    scene.details.querySelector(".car-details__close").addEventListener("click", () => closeDetails(true));
  });

  function float(car) {
    drift = gsap.to(car, { y: -12, duration: 2.25, ease: "sine.inOut", repeat: -1, yoyo: true });
  }

  function offstage(car, below) {
    const radius = Math.hypot(car.offsetWidth, car.offsetHeight) / 2;
    const center = car.offsetTop + car.offsetHeight / 2;
    return (below ? car.offsetParent.clientHeight + radius : -radius) - center;
  }

  function select(index, immediate = false) {
    if (index === active && !immediate) return;
    closeDetails();
    resetCutout(active, reduced.matches);
    const previous = scenes[active];
    const next = scenes[index];
    active = index;
    classNav.style.setProperty("--active-class", index);
    swap?.kill();
    drift?.kill();

    scenes.forEach(({ panel }, i) => {
      panel.inert = i !== index;
      panel.setAttribute("aria-hidden", String(i !== index));
      if (i === index) links[i].setAttribute("aria-current", "true");
      else links[i].removeAttribute("aria-current");
      if (panel !== previous?.panel && panel !== next.panel) gsap.set(panel, { visibility: "hidden" });
    });

    if (previous && previous !== next) gsap.set(previous.panel, { zIndex: 0 });
    gsap.set(next.panel, { visibility: "visible", zIndex: 1 });
    if (immediate || reduced.matches) {
      if (previous && previous !== next) gsap.set(previous.panel, { visibility: "hidden" });
      gsap.set([next.car, next.heading, ...next.copy], { clearProps: "transform,opacity" });
      if (!reduced.matches) float(next.car);
      return;
    }

    swap = gsap.timeline({
      defaults: { ease: "power3.inOut" },
      onComplete() {
        if (previous) gsap.set(previous.panel, { visibility: "hidden" });
        float(next.car);
      }
    });
    if (previous) {
      swap
        .to(previous.car, { y: () => offstage(previous.car, true), rotation: 5, opacity: 0, duration: .55, ease: "power2.in" }, 0)
        .to(previous.heading, { yPercent: 108, duration: .38 }, 0)
        .to(previous.copy, { y: 22, opacity: 0, duration: .25 }, 0);
    }

    const entrance = previous ? .16 : 0;
    swap
      .fromTo(next.car,
        { y: () => offstage(next.car, false), rotation: -6, opacity: 1 },
        { y: 0, rotation: 0, duration: .72, ease: "power3.out" }, entrance)
      .fromTo(next.heading, { yPercent: -115 }, { yPercent: 0, duration: .64 }, entrance + .03)
      .fromTo(next.copy, { y: -16, opacity: 0 }, { y: 0, opacity: 1, duration: .44, stagger: .07 }, entrance + .18);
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

  function wheel({ event, deltaX, deltaY }) {
    if (event.ctrlKey || exploring) return;
    event.preventDefault();
    const now = performance.now();
    if (now - lastWheelAt > 155) {
      usedWheelGesture = false;
      wheelDistance = 0;
    }
    lastWheelAt = now;
    if (usedWheelGesture) return;
    wheelDistance += Math.abs(deltaX) > Math.abs(deltaY) ? deltaX : deltaY;
    if (Math.abs(wheelDistance) < 32) return;
    usedWheelGesture = true;
    step(Math.sign(wheelDistance));
  }

  function onTouchStart(event) {
    touchStart = !exploring && !menu.isOpen() && event.touches.length === 1 ? event.touches[0] : null;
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
    if (menu.isOpen()) {
      if (event.key === "Escape") {
        event.preventDefault();
        menu.escape();
      }
      return;
    }
    if (exploring) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeDetails(true);
      }
      return;
    }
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
    closeDetails();
    menu.close(menuRoot.contains(event.currentTarget));
    select(Math.max(0, scenes.findIndex(({ panel }) => event.currentTarget.hash === "#" + panel.id)));
  }

  function hashScene() {
    return scenes.findIndex(({ panel }) => "#" + panel.id === location.hash);
  }

  function followHash() {
    const hashIndex = hashScene();
    if (hashIndex >= 0) select(hashIndex, true);
  }

  const controls = [...links, homeLink, brand];
  controls.forEach((link) => link.addEventListener("click", navigate));
  new Lenis({
    autoRaf: true,
    allowNestedScroll: "smooth",
    virtualScroll(input) {
      // Use wheel gestures for scene changes; smooth actual scrolling inside open details.
      if (exploring || menu.isOpen()) return true;
      if (input.event.type === "wheel") wheel(input);
      return false;
    }
  });
  window.addEventListener("keydown", onKey);
  window.addEventListener("hashchange", followHash);
  showcase.addEventListener("touchstart", onTouchStart, { passive: true });
  showcase.addEventListener("touchend", onTouchEnd, { passive: true });
  select(Math.max(0, hashScene()));

  reduced.addEventListener("change", () => {
    const scene = exploring;
    select(active, true);
    if (scene) openDetails(scene);
  });
})();
