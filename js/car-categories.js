/* Category index, shared-image transition, and scroll-driven reader. */
(() => {
  const index = document.querySelector("[data-category-index]");
  const classes = window.CAR_CLASSES || [];
  if (!index || !classes.length) return;

  const cards = index.querySelector(".category-cards");
  const nav = index.querySelector(".category-nav");
  const backdrops = index.querySelector(".category-backdrops");
  const progress = document.querySelector(".scroll-progress");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const motion = () => !reduced.matches && window.gsap && window.ScrollTrigger && window.Flip;
  const pad = (i) => String(i).padStart(2, "0");
  const chapter = (i) => pad(i + 1) + " / " + pad(classes.length);
  const classHash = (item) => "#class-" + item.slug;
  const widthURL = (url, width) => url.replace(/([?&])w=\d+/, "$1w=" + width);
  const theme = (node, item) => {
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
  let restoreURL = null;
  let scene;
  let flightTween;
  let transitionVersion = 0;
  let reader;

  function updateTheme() {
    const current = previewChapter ?? visibleChapter;
    index.style.setProperty("--accent", classes[current].accent);
    if (progress && index.getBoundingClientRect().top < innerHeight * .5 &&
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
    card.id = "card-" + item.slug;
    theme(card, item);

    const imageLink = element("a", "category-card__image-link");
    imageLink.href = classHash(item);
    imageLink.setAttribute("aria-label", "Explore " + item.label.toLowerCase());
    const image = element("img");
    image.src = widthURL(item.image, 1000);
    image.srcset = [640, 1000, 1500].map((width) => widthURL(item.image, width) + " " + width + "w").join(", ");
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
      element("h3", "", item.label),
      element("p", "category-card__description", item.description),
      action
    );

    const atmosphere = element("div", "category-card__atmosphere");
    atmosphere.style.setProperty("--photo", "url(" + widthURL(item.image, 640) + ")");
    atmosphere.setAttribute("aria-hidden", "true");
    card.append(atmosphere, imageLink, copy);
    cards.append(card);

    const jump = element("a", "", item.label);
    jump.href = "#" + card.id;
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
        restoreURL = location.pathname + location.search + location.hash;
        history.pushState({ carBaseCategory: item.slug }, "", link.href);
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

    return { card, copy, image, imageLink, jump, backdrop };
  }

  const entries = classes.map(makeCard);
  updateTheme();

  function trackChapter() {
    const viewportLine = innerHeight * .5;
    visibleChapter = entries.reduce((current, entry, i) =>
      entry.card.getBoundingClientRect().top <= viewportLine ? i : current, 0);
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
    const dialog = element("dialog", "category-reader");
    dialog.setAttribute("aria-labelledby", "category-reader-title");
    dialog.innerHTML = [
      '<div class="category-reader__progress" aria-hidden="true"></div>',
      '<div class="category-reader__bar"><span class="category-reader__chapter"></span>',
      '<button type="button" data-category-close>Close <span aria-hidden="true">×</span></button></div>',
      '<div class="category-reader__scroll" data-lenis-prevent><section class="category-stage">',
      '<div class="category-stage__sticky"><div class="category-stage__visual">',
      '<img class="category-stage__photo"><div class="category-stage__scrim"></div></div>',
      '<div class="category-stage__copy"><div class="category-stage__mask">',
      '<h2 class="category-stage__title" id="category-reader-title"></h2></div>',
      '<p class="category-stage__description"></p></div>',
      '<p class="category-stage__cue" aria-hidden="true">Scroll to explore <span>↓</span></p></div></section>',
      '<section class="category-lineup" aria-labelledby="category-lineup-title">',
      '<h2 class="category-lineup__heading" id="category-lineup-title">The lineup</h2>',
      '<div class="category-lineup__strip" role="region" aria-label="Featured cars" tabindex="0"></div></section></div>'
    ].join("");

    theme(dialog, item);
    dialog.querySelector(".category-reader__chapter").textContent = chapter(i) + "  ·  " + item.label;
    dialog.querySelector(".category-stage__title").textContent = item.label;
    dialog.querySelector(".category-stage__description").textContent = item.description;
    const photo = dialog.querySelector(".category-stage__photo");
    photo.src = entries[i].image.currentSrc || item.image;
    photo.alt = item.imageAlt;

    const highResolution = new Image();
    highResolution.onload = () => { photo.src = item.image; };
    highResolution.src = item.image;

    const lineup = dialog.querySelector(".category-lineup");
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
    const close = dialog.querySelector("[data-category-close]");
    close.addEventListener("click", closeCategory);
    dialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      closeCategory();
    });
    return { dialog, close, photo, opener: null, scroller: dialog.querySelector(".category-reader__scroll") };
  }

  function stageFrame(dialog) {
    const stage = dialog.querySelector(".category-stage__sticky");
    const rect = stage.getBoundingClientRect();
    const style = getComputedStyle(stage);
    const y = parseFloat(style.getPropertyValue("--frame-y"));
    const x = parseFloat(style.getPropertyValue("--frame-x"));
    return {
      left: rect.left + rect.width * x / 100,
      top: rect.top + rect.height * y / 100,
      width: rect.width * (1 - x / 50),
      height: rect.height * (1 - y / 50),
      backgroundSize: rect.width + "px " + rect.height + "px",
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

  function fly(readerState, from, to, returning, onComplete) {
    const { dialog, photo } = readerState;
    const flight = element("div", "category-flight");
    flight.setAttribute("aria-hidden", "true");
    flight.style.backgroundImage = "url(" + photo.src + ")";
    flight.style.backgroundSize = returning ? from.backgroundSize : "cover";
    positionFlight(flight, from);
    dialog.append(flight);
    const first = Flip.getState(flight);
    positionFlight(flight, to);
    flight.style.backgroundSize = returning ? "cover" : to.backgroundSize;
    flightTween = Flip.from(first, {
      duration: .82,
      ease: "power3.inOut",
      scale: true,
      onComplete() {
        flight.remove();
        flightTween = null;
        onComplete();
      }
    });
  }

  function initReaderMotion({ dialog, scroller }) {
    scene = gsap.context(() => {
      const stage = dialog.querySelector(".category-stage");
      const visual = dialog.querySelector(".category-stage__visual");
      const title = dialog.querySelector(".category-stage__title");
      const copy = dialog.querySelector(".category-stage__copy");
      const cue = dialog.querySelector(".category-stage__cue");
      const frameMask = () => {
        const { x, y } = stageFrame(dialog);
        return "inset(" + y + "% " + x + "% " + y + "% " + x + "% round 12px)";
      };

      gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          scroller, trigger: stage, start: "top top", end: "bottom bottom",
          scrub: true, invalidateOnRefresh: true
        }
      })
        .fromTo(visual, { clipPath: frameMask }, { clipPath: "inset(0% 0% 0% 0% round 0px)", duration: 1 }, 0)
        .to(cue, { autoAlpha: 0, y: 20, duration: .27 }, 0)
        .fromTo(copy, { autoAlpha: 0 }, { autoAlpha: 1, duration: .38 }, .6)
        .from(title, { yPercent: 110, duration: .45 }, .55);

      gsap.from(dialog.querySelectorAll(".category-model"), {
        y: 28, autoAlpha: 0, duration: .6, stagger: .08, ease: "power3.out",
        scrollTrigger: { scroller, trigger: ".category-lineup__strip", start: "top 90%", once: true }
      });
    }, dialog);
  }

  function showSteadyReader(readerState) {
    const { dialog, scroller } = readerState;
    dialog.classList.remove("is-moving", "is-flying", "is-entering");
    if (motion()) initReaderMotion(readerState);
    const fill = dialog.querySelector(".category-reader__progress");
    const update = () => {
      const distance = scroller.scrollHeight - scroller.clientHeight;
      fill.style.transform = "scaleX(" + (distance > 0 ? scroller.scrollTop / distance : 0) + ")";
    };
    scroller.addEventListener("scroll", update, { passive: true });
    update();
    window.ScrollTrigger?.refresh();
  }

  function disposeReader(restoreFocus) {
    transitionVersion++;
    scene?.revert();
    scene = null;
    flightTween?.kill();
    flightTween = null;
    if (!reader) return;
    const { dialog, opener } = reader;
    dialog.close();
    dialog.remove();
    reader = null;
    active = null;
    document.documentElement.classList.remove("category-open");
    window.carBaseLenis?.start();
    if (restoreFocus && opener) {
      const bounds = opener.getBoundingClientRect();
      if (bounds.top < 0 || bounds.bottom > innerHeight) {
        opener.scrollIntoView({ block: "center", behavior: "instant" });
      }
      opener.focus({ preventScroll: true });
    }
  }

  function open(i, opener) {
    if (reader) disposeReader(false);
    const item = classes[i];
    const source = entries[i].imageLink.getBoundingClientRect();
    reader = buildReader(item, i);
    reader.opener = opener || entries[i].imageLink;
    active = i;
    const { dialog, close } = reader;
    const animate = motion();
    dialog.classList.toggle("has-motion", Boolean(animate));
    document.body.append(dialog);
    window.carBaseLenis?.stop();
    document.documentElement.classList.add("category-open");
    dialog.showModal();
    close.focus({ preventScroll: true });

    if (animate && source.bottom > 0 && source.top < innerHeight) {
      dialog.classList.add("is-moving", "is-flying", "is-entering");
      fly(reader, source, stageFrame(dialog), false, () => showSteadyReader(reader));
    } else {
      showSteadyReader(reader);
    }
  }

  function returnToCards() {
    if (!reader) return;
    const { dialog, scroller } = reader;
    const target = entries[active].imageLink.getBoundingClientRect();
    if (!motion() || flightTween || target.bottom <= 0 || target.top >= innerHeight) {
      disposeReader(true);
      return;
    }

    const version = ++transitionVersion;
    dialog.classList.add("is-moving");
    const returnFlight = () => {
      if (version !== transitionVersion) return;
      scroller.scrollTop = 0;
      scene?.revert();
      scene = null;
      dialog.classList.add("is-flying");
      fly(reader, stageFrame(dialog), target, true, () => disposeReader(true));
    };

    if (scroller.scrollTop > 4) {
      const position = { y: scroller.scrollTop };
      flightTween = gsap.to(position, {
        y: 0, duration: .55, ease: "power3.inOut",
        onUpdate: () => { scroller.scrollTop = position.y; },
        onComplete: returnFlight
      });
    } else {
      returnFlight();
    }
  }

  function closeCategory() {
    if (active === null) return;
    if (history.state?.carBaseCategory && restoreURL) {
      if (reader.close.disabled) return;
      reader.close.disabled = true;
      history.back();
    } else {
      history.replaceState(null, "", "#cars");
      returnToCards();
    }
  }

  function syncLocation() {
    const i = classes.findIndex((item) => classHash(item) === location.hash);
    if (i === active || (i === -1 && active === null)) return;
    if (i >= 0) open(i);
    else if (reader && !reader.dialog.classList.contains("is-returning")) {
      reader.dialog.classList.add("is-returning");
      returnToCards();
    }
  }

  window.addEventListener("popstate", syncLocation);
  window.addEventListener("hashchange", syncLocation);
  reduced.addEventListener("change", () => {
    if (active !== null) open(active, reader.opener);
  });

  window.CarBaseCategories = {
    initMotion() {
      if (reduced.matches) return;
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        entries.forEach(({ card, copy }) => {
          gsap.from([card.querySelector(".category-card__image-link"), copy], {
            y: 32, autoAlpha: 0, duration: .72, stagger: .09, ease: "power3.out",
            clearProps: "transform,opacity,visibility",
            scrollTrigger: { trigger: card, start: "top 84%", once: true }
          });
        });
      });
    }
  };

  syncLocation();
})();
