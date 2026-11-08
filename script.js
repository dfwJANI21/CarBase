// Crunch Cult — GSAP animation demo.
// The page remains readable if GSAP cannot load or the visitor requests reduced motion.

const menuToggle = document.querySelector('.menu-toggle');
const siteNav = document.querySelector('.site-nav');

// Keep the mobile navigation independent from the animation library.
if (menuToggle && siteNav) {
  menuToggle.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
    siteNav.classList.toggle('is-open', !isOpen);
  });

  siteNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Open navigation');
      siteNav.classList.remove('is-open');
    });
  });

  // Escape closes the mobile menu and returns focus to its toggle button.
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && siteNav.classList.contains('is-open')) {
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Open navigation');
      siteNav.classList.remove('is-open');
      menuToggle.focus();
    }
  });
}

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const hasGSAP = typeof window.gsap !== 'undefined';

if (hasGSAP && !prefersReducedMotion) {
  const { gsap } = window;
  const { ScrollTrigger } = window;

  // ScrollTrigger is an optional GSAP plugin, so verify it loaded before registering it.
  if (ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
  }

  // 1) HERO INTRO: one timeline sequences the headline, copy and snack packs.
  const heroIntro = gsap.timeline({ defaults: { ease: 'power3.out' } });
  heroIntro
    .from('.hero .eyebrow', { y: 24, opacity: 0, duration: 0.65 })
    .from('.hero__title', { y: 78, opacity: 0, duration: 0.95, ease: 'power4.out' }, '-=0.24')
    .from('.hero__bottom', { y: 24, opacity: 0, duration: 0.65 }, '-=0.42')
    // STAGGER: each package enters a fraction after the previous one.
    .from('.hero__art .bag', {
      y: 100,
      opacity: 0,
      rotation: 0,
      duration: 1,
      ease: 'back.out(1.45)',
      stagger: 0.16,
    }, '-=0.62')
    .from('.hero__art .burst, .hero__art .spark', {
      scale: 0,
      opacity: 0,
      rotation: 35,
      duration: 0.55,
      ease: 'back.out(2)',
      stagger: 0.1,
    }, '-=0.58')
    .from('.art-caption, .hero__side-note', { y: 14, opacity: 0, duration: 0.45 }, '-=0.25');

  // 2) GSAP.TO: start the gentle floating only after the entrance timeline,
  // so two animations never compete for the same transform properties.
  const startFloatingPacks = () => {
    gsap.to('.bag--lime', {
      y: -11,
      rotation: -12,
      duration: 2.5,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
    });
    gsap.to('.bag--chilli', {
      y: 12,
      rotation: 10,
      duration: 3.1,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
    });
    gsap.to('.bag--cheese', {
      y: -9,
      rotation: 15,
      duration: 2.8,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
    });
  };
  heroIntro.call(startFloatingPacks);

  // 3) SCROLLTRIGGER: fade and lift editorial elements as they enter the viewport.
  if (ScrollTrigger) {
    gsap.utils.toArray('.reveal').forEach((element) => {
      // These groups get their own sequenced animation below.
      if (
        element.closest('.hero') ||
        element.closest('.flavour-grid') ||
        element.closest('.manifesto') ||
        element.closest('.principles')
      ) return;

      gsap.from(element, {
        y: 42,
        opacity: 0,
        duration: 2,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: element,
          start: 'top 88%',
          once: true,
        },
      });
    });

    // 4) STAGGER + SCROLLTRIGGER: the flavour cards arrive as a coordinated group.
    gsap.from('.flavour-card', {
      y: 72,
      opacity: 0,
      duration: 2,
      ease: 'power3.out',
      stagger: 0.16,
      scrollTrigger: {
        trigger: '.flavour-grid',
        start: 'top 80%',
        once: true,
      },
    });

    // 5) TIMELINE + SCROLLTRIGGER: the manifesto section tells its story in sequence.
    const manifestoTimeline = gsap.timeline({
      scrollTrigger: {
        trigger: '.manifesto',
        start: 'top 72%',
        toggleActions: 'play none none reverse',
      },
      defaults: { ease: 'power3.out' },
    });

    manifestoTimeline
      .from('.manifesto__visual .orbit', {
        scale: 0.65,
        opacity: 0,
        duration: 1,
        stagger: 0.13,
      })
      .from('.manifesto-stamp', {
        scale: 0.62,
        rotation: -28,
        opacity: 0,
        duration: .4,
        ease: 'back.out(1.5)',
      }, '-=0.5')
      .from('.manifesto__scribble', {
        y: 18,
        opacity: 0,
        duration: 0.45,
        stagger: 0.12,
      }, '-=0.55')
      .from('.manifesto__copy .eyebrow, .manifesto__copy h2, .manifesto__copy .manifesto__body, .manifesto__copy .text-link', {
        y: 38,
        opacity: 0,
        duration: 0.65,
        stagger: 0.12,
      }, '-=0.65');

    // 6) PHOTO REVEALS + PARALLAX: reveal the food photography, then let the image
    // drift gently inside its frame as the visitor scrolls past it.
    gsap.from('.photo-frame', {
      clipPath: 'inset(10% 8% 10% 8%)',
      opacity: 0,
      duration: 1.1,
      stagger: 0.16,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '.photo-break__gallery',
        start: 'top 82%',
        once: true,
      },
    });

    gsap.utils.toArray('.photo-frame img').forEach((image) => {
      const frame = image.closest('.photo-frame');
      gsap.fromTo(image,
        { scale: 1.13, yPercent: -3 },
        {
          scale: 1,
          yPercent: 4,
          ease: 'none',
          scrollTrigger: {
            trigger: frame,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.8,
          },
        }
      );
    });

    // 7) GSAP.FROMTO + SCRUB: the closing headline gently grows with the scroll.
    gsap.fromTo('.closing h2',
      { yPercent: 22, scale: 0.9 },
      {
        yPercent: 0,
        scale: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: '.closing',
          start: 'top bottom',
          end: 'center center',
          scrub: 1,
        },
      }
    );

    // A small parallax movement on the decorative closing scribble.
    gsap.fromTo('.closing__scribble',
      { y: -24, rotation: 7 },
      {
        y: 28,
        rotation: 14,
        ease: 'none',
        scrollTrigger: {
          trigger: '.closing',
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1,
        },
      }
    );
  }

  // 9) INFINITE TICKER: GSAP replaces the old CSS keyframe animation.
  const tickerTrack = document.querySelector('.ticker__track');
  const tickerContainer = tickerTrack?.closest('.ticker');
  let tickerTween;

  if (tickerTrack && tickerContainer) {
    tickerTween = gsap.to(tickerTrack, {
      xPercent: -50,
      duration: 25,
      ease: 'none',
      repeat: -1,
    });

    // Pause on hover/focus so the moving text is easier to read.
    tickerContainer.addEventListener('pointerenter', () => tickerTween.pause());
    tickerContainer.addEventListener('pointerleave', () => tickerTween.play());
    tickerContainer.addEventListener('focusin', () => tickerTween.pause());
    tickerContainer.addEventListener('focusout', () => tickerTween.play());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        tickerTween.pause();
      } else if (!tickerContainer.matches(':hover')) {
        tickerTween.play();
      }
    });
  }

  // Recalculate trigger positions after web fonts have finished loading.
  if (ScrollTrigger && document.fonts?.ready) {
    document.fonts.ready.then(() => ScrollTrigger.refresh());
  }
}
