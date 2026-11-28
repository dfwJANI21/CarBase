/* LENIS + GSAP SCROLL SYNC
   One animation loop drives both Lenis and ScrollTrigger.
*/
(() => {
  if (!window.Lenis || !window.gsap || !window.ScrollTrigger) {
    console.warn("CarBase: Lenis or GSAP did not load. Native scrolling will be used.");
    return;
  }

  const lenis = new Lenis({
    autoRaf: false,
    anchors: true,
    lerp: 0.085,
    smoothWheel: true,
    wheelMultiplier: 0.9,
    touchMultiplier: 1,
    respectReducedMotion: true
  });

  // Keep ScrollTrigger in sync with Lenis's virtual scroll position.
  lenis.on("scroll", ScrollTrigger.update);

  // GSAP's ticker supplies the frame time Lenis needs (seconds -> milliseconds).
  function updateLenis(time) {
    lenis.raf(time * 1000);
  }

  gsap.ticker.add(updateLenis);
  gsap.ticker.lagSmoothing(0);

  // Expose the instance for debugging and future page interactions.
  window.carBaseLenis = lenis;

  // Clean up the shared ticker if the page is being unloaded.
  window.addEventListener("pagehide", () => {
    gsap.ticker.remove(updateLenis);
    lenis.destroy();
  }, { once: true });
})();
