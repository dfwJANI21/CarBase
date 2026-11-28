/* Build the car-class cards from js/car-classes.js.
   This file controls structure only; visual styling is in cards.css.
*/
(() => {
  const cardList = document.querySelector("[data-car-classes]");
  const carClasses = window.CAR_CLASSES;

  if (!cardList || !Array.isArray(carClasses)) {
    console.warn("CarBase: car class data or card list is missing.");
    return;
  }

  function createCard(carClass, index) {
    const side = index % 2 === 0 ? "left" : "right";
    const card = document.createElement("article");

    card.className = "class-card class-card--" + side;
    card.dataset.classCard = carClass.slug;
    card.tabIndex = 0;
    card.setAttribute("aria-label", carClass.name + ". " + carClass.description);

    // Image card: photo, contrast shade, and class name.
    const surface = document.createElement("div");
    surface.className = "class-card__surface";

    const image = document.createElement("img");
    image.className = "class-card__image";
    image.src = carClass.image;
    image.alt = carClass.imageAlt;
    image.loading = "lazy";
    image.decoding = "async";
    image.addEventListener("error", () => {
      card.classList.add("class-card--image-fallback");
      image.remove();
    }, { once: true });

    const shade = document.createElement("div");
    shade.className = "class-card__shade";
    shade.setAttribute("aria-hidden", "true");

    const heading = document.createElement("div");
    heading.className = "class-card__heading";

    const eyebrow = document.createElement("span");
    eyebrow.className = "class-card__eyebrow";
    eyebrow.textContent = carClass.number + " / CAR CLASS";

    const title = document.createElement("h3");
    title.className = "class-card__title";
    title.textContent = carClass.name;

    heading.append(eyebrow, title);
    surface.append(image, shade, heading);

    // About panel is a sibling of the image card, so it sits outside the photo.
    const details = document.createElement("aside");
    details.className = "class-card__details";
    details.dataset.cardDetails = "";
    details.setAttribute("aria-hidden", "true");

    const detailsLabel = document.createElement("span");
    detailsLabel.className = "class-card__details-label";
    detailsLabel.textContent = "ABOUT THE CLASS";

    const description = document.createElement("p");
    description.className = "class-card__description";
    description.textContent = carClass.description;

    const footer = document.createElement("div");
    footer.className = "class-card__details-footer";

    const footerText = document.createElement("span");
    footerText.textContent = "EXPLORE THE CLASS";

    const arrow = document.createElement("span");
    arrow.className = "class-card__arrow";
    arrow.textContent = "↗";
    arrow.setAttribute("aria-hidden", "true");

    footer.append(footerText, arrow);
    details.append(detailsLabel, description, footer);

    card.append(surface, details);

    // Keep photo attribution with its data entry for easy maintenance.
    card.dataset.photoCredit = carClass.photoCredit || "";
    card.dataset.photoSource = carClass.photoSource || "";

    return card;
  }

  const fragment = document.createDocumentFragment();

  carClasses.forEach((carClass, index) => {
    fragment.append(createCard(carClass, index));
  });

  cardList.append(fragment);
})();
