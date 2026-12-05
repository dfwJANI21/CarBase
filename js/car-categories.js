/* Category index, shared-image transition, and scroll-driven reader. */
(() => {
  const index = document.querySelector("[data-category-index]");
  const classes = window.CAR_CLASSES || [];
  if (!index || !classes.length) return;

  const cards = index.querySelector(".category-cards");
  const nav = index.querySelector(".category-nav");
  const backdrops = index.querySelector(".category-backdrops");
  const progress = document.querySelector(".scroll-progress");
  const stackQuery = "(min-height: 650px) and (prefers-reduced-motion: no-preference)";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const motion = () => !reduced.matches && window.gsap && window.ScrollTrigger && window.Flip;
  const pad = (i) => String(i).padStart(2, "0");
  const chapter = (i) => pad(i + 1) + " / " + pad(classes.length);
  const classHash = (item) => "#class-" + item.slug;
  const theme = (node, item) => {
    node.dataset.theme = item.slug;
    node.style.setProperty("--theme", item.bg);
    node.style.setProperty("--accent", item.accent);
  };

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  let active = null;
  let visibleChapter = 0;
  let previewChapter = null;
  let scene;
  let flightTween;
  let reader;

  function updateTheme() {
    const current = previewChapter ?? visibleChapter;
    index.style.setProperty("--accent", classes[current].accent);
    if (progress && reader && reader.chapter.getBoundingClientRect().top <= innerHeight * .5 && reader.chapter.getBoundingClientRect().bottom > innerHeight * .5) {
      progress.style.backgroundColor = classes[active].accent;
    } else if (progress && index.getBoundingClientRect().top < innerHeight * .5 &&
        index.getBoundingClientRect().bottom > innerHeight * .5) {
      progress.style.backgroundColor = classes[current].accent;
    } else {
      progress?.style.removeProperty("background-color");
    }

    entries.forEach(({ backdrop, jump }, i) => {
      backdrop.classList.toggle("is-current", i === current);
      if (i === visibleChapter) jump.setAttribute("aria-current", "location");
      else jump.removeAttribute("aria-current");
    });
  }

  function makeCard(item, i) {
    const card = element("article", "category-card");
    const marker = element("div", "category-marker");
    marker.id = "card-" + item.slug;
    marker.setAttribute("aria-hidden", "true");
    theme(card, item);

    const imageLink = element("a", "category-card__image-link");
    imageLink.href = classHash(item);
    imageLink.setAttribute("aria-label", "Explore " + item.label.toLowerCase());
    const image = element("img");
    image.src = item.image;
    image.srcset = item.image.replace(".webp", "-800.webp") + " 800w, " + item.image + " 1600w";
    image.sizes = "(max-width: 680px) 85vw, 45vw";
    image.alt = item.imageAlt;
    image.loading = "lazy";
    image.decoding = "async";
    image.addEventListener("error", () => { image.hidden = true; }, { once: true });
    imageLink.append(image);

    const action = element("a", "category-card__action", "Explore " + item.label.toLowerCase());
    action.href = imageLink.href;
    action.append(element("span", "", "↗"));
    const copy = element("div", "category-card__copy");
    copy.append(
      element("p", "category-card__chapter", chapter(i)),
      element("div", "category-card__title-mask"),
      element("p", "category-card__description", item.description),
      action
    );

    copy.querySelector(".category-card__title-mask").append(element("h3", "", item.label));

    const atmosphere = element("div", "category-card__atmosphere");
    atmosphere.setAttribute("aria-hidden", "true");
    card.append(atmosphere, imageLink, copy);
    cards.append(marker, card);

    const jump = element("a", "", item.label);
    jump.href = "#" + marker.id;
    nav.append(jump);
    const backdrop = element("div", "category-backdrop");
    theme(backdrop, item);
    backdrops.append(backdrop);

    let preload;
    const warmPhoto = () => {
      if (preload) return;
      preload = new Image();
      preload.src = item.image;
    };

    for (const link of [imageLink, action]) {
      link.addEventListener("click", (event) => {
        if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        event.stopPropagation();
        if (active === i) return;
        history.pushState({ carBaseCategory: item.slug, origin: window.scrollY }, "", link.href);
        open(i, link);
      });
    }

    card.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "mouse") return;
      previewChapter = i;
      warmPhoto();
      updateTheme();
    });
    card.addEventListener("pointerleave", () => {
      if (card.matches(":focus-within")) return;
      previewChapter = null;
      updateTheme();
    });
    card.addEventListener("focusin", () => {
      previewChapter = i;
      warmPhoto();
      updateTheme();
    });
    card.addEventListener("focusout", (event) => {
      if (card.contains(event.relatedTarget)) return;
      previewChapter = null;
      updateTheme();
    });

    return { card, marker, copy, image, imageLink, jump, backdrop };
  }

  const entries = classes.map(makeCard);
  updateTheme();

  function trackChapter() {
    const viewportLine = innerHeight * .5;
    visibleChapter = entries.reduce((current, entry, i) =>
      entry.marker.getBoundingClientRect().top <= viewportLine ? i : current, 0);
    updateTheme();
  }

  let framePending = false;
  function scheduleChapter() {
    if (framePending) return;
    framePending = true;
    requestAnimationFrame(() => {
      framePending = false;
      trackChapter();
    });
  }

  window.addEventListener("scroll", scheduleChapter, { passive: true });
  window.addEventListener("resize", scheduleChapter, { passive: true });

  function buildReader(item, i) {
    const chapterView = element("section", "category-reader");
    chapterView.setAttribute("aria-labelledby", "category-reader-title");
    chapterView.innerHTML = [
      '<div class="category-reader__bar"><span class="category-reader__chapter"></span>',
      '<button type="button" data-category-close><span aria-hidden="true">&larr; </span>All categories</button></div>',
      '<section class="category-stage">',
      '<div class="category-stage__sticky"><div class="category-stage__visual">',
      '<img class="category-stage__photo"><div class="category-stage__scrim"></div></div>',
      '<div class="category-stage__copy"><div class="category-stage__mask">',
      '<h2 class="category-stage__title" id="category-reader-title"></h2></div>',
      '<p class="category-stage__description"></p></div>',
      '<p class="category-stage__cue" aria-hidden="true">Scroll to explore <span>↓</span></p></div></section>',
      '<section class="category-lineup" aria-labelledby="category-lineup-title">',
      '<h2 class="category-lineup__heading" id="category-lineup-title">The lineup</h2>',
      '<div class="category-lineup__strip" role="region" aria-label="Featured cars" tabindex="0"></div></section>'
    ].join("");

    theme(chapterView, item);
    chapterView.querySelector(".category-reader__chapter").textContent = chapter(i) + "  ·  " + item.label;
    chapterView.querySelector(".category-stage__title").textContent = item.label;
    chapterView.querySelector(".category-stage__description").textContent = item.description;
    const photo = chapterView.querySelector(".category-stage__photo");
    photo.src = entries[i].image.currentSrc || item.image;
    photo.alt = item.imageAlt;


    const lineup = chapterView.querySelector(".category-lineup");
    const strip = lineup.querySelector(".category-lineup__strip");
    item.models.forEach((model) => {
      const card = element("article", "category-model");
      card.append(element("h3", "", model.name), element("p", "", model.note));
      strip.append(card);
    });

    const facts = element("dl", "category-lineup__details");
    const ratings = item.traits.map(({ label, value }) => ({ label, value: value + " / 5" }));
    [...item.facts, ...ratings].forEach(({ label, value }) => {
      const fact = element("div");
      fact.append(element("dt", "", label), element("dd", "", value));
      facts.append(fact);
    });
    const credit = element("a", "category-lineup__credit", "Photograph: " + item.photoCredit);
    credit.href = item.photoSource;
    lineup.append(facts, credit);
    const close = chapterView.querySelector("[data-category-close]");
    close.addEventListener("click", closeCategory);
    return { chapter: chapterView, close, photo };
  }

  function stageFrame(chapterView) {
    const stage = chapterView.querySelector(".category-stage__sticky");
    const rect = stage.getBoundingClientRect();
    const style = getComputedStyle(stage);
    const y = parseFloat(style.getPropertyValue("--frame-y"));
    const x = parseFloat(style.getPropertyValue("--frame-x"));
    return {
      left: rect.left + rect.width * x / 100,
      top: rect.top + rect.height * y / 100,
      width: rect.width * (1 - x / 50),
      height: rect.height * (1 - y / 50),
      viewportWidth: rect.width,
      viewportHeight: rect.height,
      y,
      x
    };
  }

  function positionFlight(flight, rect) {
    flight.style.left = rect.left + "px";
    flight.style.top = rect.top + "px";
    flight.style.width = rect.width + "px";
    flight.style.height = rect.height + "px";
  }

  function fly(readerState, from, to, sourceImage, onComplete) {
    const { chapter: chapterView, photo } = readerState;
    const flight = element("div", "category-flight");
    flight.setAttribute("aria-hidden", "true");
    flight.style.backgroundImage = "url(" + photo.src + ")";
    const aspect = sourceImage.naturalWidth / sourceImage.naturalHeight || 1.5;
    function cover(width, height) {
      const imageWidth = Math.max(width, height * aspect);
      return imageWidth + "px " + imageWidth / aspect + "px";
    }
    flight.style.backgroundSize = cover(from.width, from.height);
    positionFlight(flight, from);
    chapterView.append(flight);
    const first = Flip.getState(flight, { props: "backgroundSize" });
    positionFlight(flight, to);
    flight.style.backgroundSize = cover(to.viewportWidth, to.viewportHeight);
    flightTween = Flip.from(first, {
      duration: .82,
      ease: "power3.inOut",
      props: "backgroundSize",
      onComplete() {
        flight.remove();
        flightTween = null;
        onComplete();
      }
    });
  }

  function initReaderMotion({ chapter: chapterView }) {
    scene = gsap.context(() => {
      const stage = chapterView.querySelector(".category-stage");
      const visual = chapterView.querySelector(".category-stage__visual");
      const scrim = chapterView.querySelector(".category-stage__scrim");
      const title = chapterView.querySelector(".category-stage__title");
      const copy = chapterView.querySelector(".category-stage__copy");
      const cue = chapterView.querySelector(".category-stage__cue");
      const frameMask = () => {
        const { x, y } = stageFrame(chapterView);
        return "inset(" + y + "% " + x + "% " + y + "% " + x + "% round 12px)";
      };

      gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: stage, start: "top top", end: "bottom bottom",
          scrub: true, invalidateOnRefresh: true
        }
      })
        .fromTo(visual, { clipPath: frameMask }, { clipPath: "inset(0% 0% 0% 0% round 0px)", duration: 1 }, 0)
        .fromTo(scrim, { opacity: 0 }, { opacity: 1, duration: .55 }, .42)
        .to(cue, { autoAlpha: 0, y: 20, duration: .27 }, 0)
        .fromTo(copy, { autoAlpha: 0 }, { autoAlpha: 1, duration: .38 }, .6)
        .from(title, { yPercent: 110, duration: .45 }, .55);

      gsap.from(chapterView.querySelectorAll(".category-model"), {
        y: 28, autoAlpha: 0, duration: .6, stagger: .08, ease: "power3.out",
        scrollTrigger: { trigger: chapterView.querySelector(".category-lineup__strip"), start: "top 90%", once: true }
      });
    }, chapterView);
  }

  function jumpTo(y) {
    if (window.carBaseLenis) window.carBaseLenis.scrollTo(y, { immediate: true, force: true });
    else window.scrollTo({ top: y, behavior: "instant" });
    window.ScrollTrigger?.update();
  }

  function restoreIndex(restoreFocus) {
    if (!reader) return;
    const { chapter: chapterView, opener, origin, category } = reader;
    scene?.revert();
    scene = null;
    flightTween?.kill();
    flightTween = null;
    chapterView.remove();
    index.hidden = false;
    index.closest(".models").classList.remove("has-open-category");
    reader = null;
    active = null;
    window.carBaseLenis?.start();
    document.documentElement.classList.remove("category-moving");
    window.ScrollTrigger?.refresh();
    if (restoreFocus) {
      const entry = entries[category];
      jumpTo(origin ?? window.scrollY + entry.marker.getBoundingClientRect().top - 70);
      opener.focus({ preventScroll: true });
    }
    scheduleChapter();
  }

  function open(i, opener, rememberedOrigin) {
    if (reader) restoreIndex(false);
    const entry = entries[i];
    const source = entry.imageLink.getBoundingClientRect();
    const origin = rememberedOrigin ?? (opener ? window.scrollY : null);
    reader = buildReader(classes[i], i);
    reader.opener = opener || entry.imageLink;
    reader.origin = origin;
    reader.category = i;
    active = i;
    const state = reader;
    const { chapter: chapterView, close } = state;
    const animate = Boolean(motion());
    chapterView.classList.toggle("has-motion", animate);
    index.after(chapterView);
    index.hidden = true;
    index.closest(".models").classList.add("has-open-category");

    const hasFlight = animate && Boolean(opener) && source.bottom > 0 && source.top < innerHeight;
    if (animate) initReaderMotion(state);
    window.ScrollTrigger?.refresh();
    jumpTo(window.scrollY + chapterView.getBoundingClientRect().top);
    close.focus({ preventScroll: true });
    scheduleChapter();

    const sharpPhoto = new Image();
    sharpPhoto.src = classes[i].image;
    const sharpen = () => sharpPhoto.decode().then(() => {
      if (reader === state) state.photo.src = sharpPhoto.src;
    }).catch(() => {});

    if (hasFlight) {
      chapterView.classList.add("is-flying");
      window.carBaseLenis?.stop();
      document.documentElement.classList.add("category-moving");
      fly(state, source, stageFrame(chapterView), entry.image, () => {
        chapterView.classList.remove("is-flying");
        document.documentElement.classList.remove("category-moving");
        window.carBaseLenis?.start();
        sharpen();
      });
    } else {
      sharpen();
    }
  }

  function closeCategory() {
    if (!reader || reader.close.disabled) return;
    if (history.state?.carBaseCategory) {
      reader.close.disabled = true;
      history.back();
    } else {
      history.replaceState(null, "", "#cars");
      restoreIndex(true);
    }
  }

  function syncLocation() {
    const i = classes.findIndex((item) => classHash(item) === location.hash);
    if (i === active || (i === -1 && active === null)) return;
    if (i >= 0) open(i, null, history.state?.origin);
    else restoreIndex(true);
  }

  window.addEventListener("popstate", () => requestAnimationFrame(syncLocation));
  window.addEventListener("hashchange", () => requestAnimationFrame(syncLocation));
  window.addEventListener("keydown", (event) => {
    if (reader && !event.defaultPrevented && event.key === "Escape") closeCategory();
  });
  reduced.addEventListener("change", () => {
    if (reader) open(active, null, reader.origin);
  });

  window.CarBaseCategories = {
    initMotion() {
      if (!window.gsap || !window.ScrollTrigger) return;
      gsap.matchMedia().add(stackQuery, () => {
        index.classList.add("has-stack");
        entries.forEach(({ card, marker, copy }, i) => {
          const motionLayer = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: { trigger: marker, start: "top 95%", end: "top 14%", scrub: true }
          });
          motionLayer.from(copy.querySelector("h3"), { yPercent: 115, duration: .65 }, .08)
            .from(copy.querySelectorAll(".category-card__description, .category-card__action"), {
              y: 26, opacity: 0, stagger: .14, duration: .55
            }, .28);

          if (entries[i + 1]) {
            gsap.to(card.querySelector(".category-card__atmosphere"), {
              yPercent: -12, scale: 1.12, ease: "none",
              scrollTrigger: {
                trigger: entries[i + 1].marker, start: "top bottom", end: "top 12%", scrub: true
              }
            });
          }
        });
        return () => index.classList.remove("has-stack");
      });
    }
  };

  requestAnimationFrame(syncLocation);
})();
