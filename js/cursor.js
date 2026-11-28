/* CUSTOM CURSOR + MAGNETIC LINKS
   This file handles pointer interaction only; visual styling stays in motion.css.
*/
(() => {
  if (!window.gsap) return;

  const cursor = document.querySelector("[data-cursor]");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!cursor || !finePointer || reduceMotion) return;

  document.documentElement.classList.add("has-custom-cursor");

  gsap.set(cursor, {
    xPercent: -50,
    yPercent: -50,
    autoAlpha: 1
  });

  const moveX = gsap.quickTo(cursor, "x", {
    duration: 0.18,
    ease: "power3.out"
  });
  const moveY = gsap.quickTo(cursor, "y", {
    duration: 0.18,
    ease: "power3.out"
  });

  function moveCursor(event) {
    moveX(event.clientX);
    moveY(event.clientY);
  }

  window.addEventListener("pointermove", moveCursor, { passive: true });

  const ring = cursor.querySelector(".custom-cursor__ring");
  const hoverTargets = document.querySelectorAll("a, button, [data-magnetic]");

  hoverTargets.forEach((target) => {
    target.addEventListener("pointerenter", () => {
      cursor.classList.add("is-hovering");
      if (ring) gsap.to(ring, { scale: 1.5, duration: 0.25, ease: "power2.out" });
    });

    target.addEventListener("pointerleave", () => {
      cursor.classList.remove("is-hovering");
      if (ring) gsap.to(ring, { scale: 1, duration: 0.25, ease: "power2.out" });
    });
  });

  // The CTA moves a few pixels toward the pointer, then returns to its origin.
  document.querySelectorAll("[data-magnetic]").forEach((element) => {
    const xTo = gsap.quickTo(element, "x", { duration: 0.35, ease: "power3.out" });
    const yTo = gsap.quickTo(element, "y", { duration: 0.35, ease: "power3.out" });

    function handleMove(event) {
      const bounds = element.getBoundingClientRect();
      const offsetX = event.clientX - (bounds.left + bounds.width / 2);
      const offsetY = event.clientY - (bounds.top + bounds.height / 2);

      xTo(offsetX * 0.12);
      yTo(offsetY * 0.16);
    }

    function reset() {
      xTo(0);
      yTo(0);
    }

    element.addEventListener("pointermove", handleMove);
    element.addEventListener("pointerleave", reset);
    element.addEventListener("pointerup", reset);
  });
})();
