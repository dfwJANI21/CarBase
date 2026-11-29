/* CARBASE — SMART HEADER
   - turns into a frosted bar once the page has scrolled (.is-scrolled)
   - hides while scrolling down, comes back on the first scroll up
   - always visible near the top, while a nav link was just clicked, and while
     keyboard focus is inside it
   - marks the nav link of the section you are in (aria-current)
   - fills the thin progress line at the top of the viewport
*/
(() => {
  const header = document.querySelector("[data-header]");
  if (!header || !window.gsap || !window.ScrollTrigger) return;

  gsap.registerPlugin(ScrollTrigger);

  const SCROLLED_AT = 40;     // px scrolled before the bar styling kicks in
  const HIDE_AFTER = 160;     // never hide this close to the top
  const MIN_DELTA = 6;        // ignore scroll jitter smaller than this
  const CLICK_LOCK_MS = 1500; // keep visible while a nav click is scrolling the page

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let hidden = false;
  let lockedUntil = 0;
  let lastY = window.scrollY;

  function setHidden(next) {
    if (next === hidden) return;
    hidden = next;

    // yPercent (not y): the hero intro already animates y and autoAlpha on this element.
    gsap.to(header, {
      yPercent: next ? -120 : 0,
      duration: reduceMotion ? 0 : 0.55,
      ease: next ? "power3.in" : "power3.out",
      overwrite: "auto"
    });
  }

  ScrollTrigger.create({
    start: 0,
    end: "max",
    onUpdate: (self) => {
      const y = self.scroll();
      header.classList.toggle("is-scrolled", y > SCROLLED_AT);

      const delta = y - lastY;
      if (Math.abs(delta) < MIN_DELTA) return;
      lastY = y;

      const mustShow =
        y < HIDE_AFTER ||
        performance.now() < lockedUntil ||
        header.matches(":focus-within");

      setHidden(mustShow ? false : delta > 0);
    }
  });

  header.addEventListener("click", (event) => {
    if (event.target.closest("a")) lockedUntil = performance.now() + CLICK_LOCK_MS;
  });

  // Keyboard users tabbing into a hidden header should see it.
  header.addEventListener("focusin", () => setHidden(false));

  // Current section → aria-current on its nav link (drives the underline).
  const links = Array.from(header.querySelectorAll('.navigation a[href^="#"]'));
  const sections = new Map();
  links.forEach((link) => {
    const target = document.querySelector(link.getAttribute("href"));
    if (target) sections.set(target, link);
  });

  if ("IntersectionObserver" in window && sections.size) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((link) => link.removeAttribute("aria-current"));
        sections.get(entry.target).setAttribute("aria-current", "true");
      });
    }, { rootMargin: "-45% 0px -50% 0px" }); // a thin band across the middle of the screen

    sections.forEach((_, section) => observer.observe(section));
  }

  // Page progress line.
  const progress = document.querySelector(".scroll-progress");
  if (progress && !reduceMotion) {
    gsap.fromTo(progress,
      { scaleX: 0 },
      { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.2 } }
    );
  }
})();
