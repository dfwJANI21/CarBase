export function installMorphMenu(root) {
  const toggle = root.querySelector(".morph-menu__toggle");
  const panel = root.querySelector("nav");
  const about = root.querySelector(".morph-menu__about");
  const aboutButton = root.querySelector("[data-menu-about]");
  const aboutTitle = about.querySelector("h2");

  function isOpen() {
    return toggle.getAttribute("aria-expanded") === "true";
  }

  function isAboutOpen() {
    return aboutButton.getAttribute("aria-expanded") === "true";
  }

  function setAbout(open, returnFocus = false) {
    if (isAboutOpen() === open) return;
    if (returnFocus) aboutButton.focus({ preventScroll: true });
    aboutButton.setAttribute("aria-expanded", String(open));
    about.inert = !open;
    root.classList.toggle("is-about-open", open);
    if (open) {
      about.scrollTop = 0;
      aboutTitle.focus({ preventScroll: true });
    }
  }

  function setOpen(open, returnFocus = false) {
    if (isOpen() === open) return;
    if (returnFocus) toggle.focus({ preventScroll: true });
    if (!open) setAbout(false);
    toggle.setAttribute("aria-expanded", String(open));
    panel.inert = !open;
    root.classList.toggle("is-open", open);
  }

  toggle.addEventListener("click", () => setOpen(!isOpen()));
  aboutButton.addEventListener("click", () => setAbout(!isAboutOpen()));
  root.querySelector("[data-menu-back]").addEventListener("click", () => setAbout(false, true));
  document.addEventListener("pointerdown", (event) => {
    if (!root.contains(event.target)) setOpen(false);
  });
  root.addEventListener("focusout", (event) => {
    if (event.relatedTarget && !root.contains(event.relatedTarget)) setOpen(false);
  });

  return {
    isOpen,
    close: (returnFocus = false) => setOpen(false, returnFocus),
    escape() {
      if (isAboutOpen()) setAbout(false, true);
      else setOpen(false, true);
    }
  };
}
