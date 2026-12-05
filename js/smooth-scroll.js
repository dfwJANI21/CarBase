/* LENIS + GSAP SCROLL SYNC
   One animation loop drives both Lenis and ScrollTrigger.
*/
(() => {
  if (!window.Lenis || !window.gsap || !window.ScrollTrigger) {
    console.warn("CarBase: Lenis or GSAP did not load. Native scrolling will be used.");
    return;
  }

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let lenis;

  function connect() {
    if (reducedMotion.matches || lenis) return;
    lenis = new Lenis({
      autoRaf: false,
      anchors: true,
      lerp: 0.085,
      smoothWheel: true,
      syncTouch: true,
      wheelMultiplier: 0.9
    });

    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(updateLenis);
    gsap.ticker.lagSmoothing(0);
    window.carBaseLenis = lenis;
  }

  function updateLenis(time) {
    lenis?.raf(time * 1000);
  }

  function disconnect() {
    gsap.ticker.remove(updateLenis);
    lenis?.destroy();
    lenis = null;
    delete window.carBaseLenis;
  }

  reducedMotion.addEventListener("change", () => {
    if (reducedMotion.matches) disconnect();
    else connect();
  });
  window.addEventListener("pagehide", disconnect);
  window.addEventListener("pageshow", connect);
  connect();
})();
