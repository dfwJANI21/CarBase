/* CAR CLASS STORIES — RENDERER
   Builds the full-width story sections and the side progress rail from
   js/car-class-data.js. This file is structure only: the look lives in
   css/car-stories.css and css/story-rail.css and the motion lives in car-story-animations.js.
*/
(() => {
  const mount = document.querySelector("[data-car-stories]");
  const classes = window.CAR_CLASSES;

  if (!mount || !Array.isArray(classes) || !classes.length) {
    console.warn("CarBase: car class data or the story container is missing.");
    return;
  }

  const total = classes.length;
  const pad = (n) => String(n).padStart(2, "0");

  function make(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  // Unsplash serves any width we ask for, so one URL becomes a responsive srcset.
  const WIDTHS = [800, 1200, 1800];
  const withWidth = (url, width) => url.replace(/([?&])w=\d+/, "$1w=" + width);

  function createImage(carClass, visual) {
    const image = make("img", "car-story__image");
    image.src = withWidth(carClass.image, 1200);
    image.srcset = WIDTHS.map((w) => withWidth(carClass.image, w) + " " + w + "w").join(", ");
    image.sizes = "(min-width: 900px) 56vw, 92vw";
    image.alt = carClass.imageAlt;
    image.loading = "lazy";
    image.decoding = "async";

    // If a photo ever fails, the section keeps its colour and still looks intentional.
    image.addEventListener("error", () => {
      visual.classList.add("is-fallback");
      image.remove();
    }, { once: true });

    return image;
  }

  const TRAIT_MAX = 5;

  function createFacts(carClass) {
    const list = make("dl", "car-story__facts");
    carClass.facts.forEach((fact) => {
      const item = make("div", "car-story__fact");
      item.append(make("dt", "", fact.label), make("dd", "", fact.value));
      list.append(item);
    });
    return list;
  }

  function createTraits(carClass) {
    const wrap = make("div", "car-story__traits");
    carClass.traits.forEach((trait) => {
      const row = make("div", "car-story__trait");
      const meter = make("span", "car-story__meter");
      meter.setAttribute("aria-hidden", "true");
      for (let i = 0; i < TRAIT_MAX; i++) {
        meter.append(make("span", "car-story__pip" + (i < trait.value ? " is-on" : "")));
      }
      row.append(
        make("span", "car-story__trait-label", trait.label),
        meter,
        make("span", "car-story__trait-value", trait.value + "/" + TRAIT_MAX)
      );
      wrap.append(row);
    });
    return wrap;
  }

  function createStory(carClass, index) {
    const story = make("section", "car-story" + (index % 2 === 1 ? " car-story--reverse" : ""));
    story.dataset.carStory = carClass.slug;
    story.setAttribute("aria-labelledby", carClass.slug + "-title");
    story.style.setProperty("--i", index);
    story.style.setProperty("--story-bg", carClass.bg);
    story.style.setProperty("--story-accent", carClass.accent);

    const inner = make("div", "car-story__inner");

    // Left/right: photo, number and big title.
    const visual = make("div", "car-story__visual");

    const visualCopy = make("div", "car-story__visual-copy");
    const number = make("span", "car-story__number", pad(index + 1) + " / " + pad(total) + " — CAR CLASS");
    const title = make("h3", "car-story__title");
    title.id = carClass.slug + "-title";

    carClass.titleLines.forEach((text, lineIndex) => {
      if (lineIndex) title.append(" ");
      const line = make("span", "car-story__line");
      line.append(make("span", "car-story__line-inner", text));
      title.append(line);
    });

    visualCopy.append(number, title);
    visual.append(createImage(carClass, visual), visualCopy);

    // Opposite side: eyebrow, description and footer line.
    const content = make("div", "car-story__content");
    const footer = make("div", "car-story__footer");
    const rule = make("span", "car-story__rule");
    // Inline SVG instead of a text glyph: Poppins has no arrow, so the fallback font sat off-baseline.
    const arrow = make("span", "car-story__arrow");
    arrow.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 18L18 6M8 6h10v10"/></svg>';
    rule.setAttribute("aria-hidden", "true");
    arrow.setAttribute("aria-hidden", "true");
    footer.append(rule, make("span", "", carClass.tagline), arrow);

    content.append(
      make("span", "car-story__eyebrow", carClass.eyebrow),
      make("p", "car-story__description", carClass.description),
      createFacts(carClass),
      createTraits(carClass),
      footer
    );

    inner.append(visual, content);

    // The veil darkens the whole section while the next one covers it.
    const veil = make("div", "car-story__veil");
    veil.setAttribute("aria-hidden", "true");

    story.append(inner, veil);
    return story;
  }

  // A zero-height marker sits before every story. Stories are position: sticky,
  // so their own box moves; markers stay put and give ScrollTrigger stable positions.
  function createMarker() {
    const marker = make("span", "car-story-marker");
    marker.dataset.storyMarker = "";
    marker.setAttribute("aria-hidden", "true");
    return marker;
  }

  function createRail() {
    const rail = make("nav", "story-rail");
    rail.dataset.storyRail = "";
    rail.setAttribute("aria-label", "Car classes");
    rail.style.setProperty("--accent", classes[0].accent);

    // Odometer: every number is stacked in one column and the column slides.
    const count = make("div", "story-rail__count");
    count.setAttribute("aria-hidden", "true");
    const odo = make("span", "story-rail__odo");
    const odoColumn = make("span", "story-rail__odo-col");
    odoColumn.dataset.railOdo = "";
    classes.forEach((_, i) => odoColumn.append(make("span", "", pad(i + 1))));
    odo.append(odoColumn);
    count.append(odo, make("span", "story-rail__total", "/ " + pad(total)));

    const track = make("div", "story-rail__track");
    const fill = make("span", "story-rail__fill");
    fill.dataset.railFill = "";
    fill.setAttribute("aria-hidden", "true");
    track.append(fill);

    classes.forEach((carClass, i) => {
      const tick = make("button", "story-rail__tick");
      tick.type = "button";
      tick.dataset.railTick = i;
      tick.setAttribute("aria-label", "Go to " + carClass.label);
      tick.style.setProperty("--p", (total > 1 ? (i / (total - 1)) * 100 : 0) + "%");
      track.append(tick);
    });

    const name = make("span", "story-rail__name");
    name.dataset.railName = "";
    name.setAttribute("aria-hidden", "true");
    name.append(make("span", "", classes[0].label));

    rail.append(count, track, name);
    return rail;
  }

  const fragment = document.createDocumentFragment();
  classes.forEach((carClass, index) => {
    fragment.append(createMarker(), createStory(carClass, index));
  });

  mount.append(fragment);
  document.body.append(createRail());
})();
