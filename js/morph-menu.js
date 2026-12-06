export function installMorphMenu(root) {
  const toggle = root.querySelector(".morph-menu__toggle");
  const panel = root.querySelector("nav");
  const sections = Array.from(panel.querySelectorAll("[data-menu-section]"), (button) => ({
    button,
    content: document.getElementById(button.getAttribute("aria-controls"))
  }));
  let activeSection = null;

  function isOpen() {
    return toggle.getAttribute("aria-expanded") === "true";
  }

  function closeSection(returnFocus = false) {
    if (!activeSection) return;
    const { button, content } = activeSection;
    activeSection = null;
    if (returnFocus) button.focus({ preventScroll: true });
    button.setAttribute("aria-expanded", "false");
    content.inert = true;
    content.classList.remove("is-active");
  }

  function switchSection(section) {
    if (activeSection === section) {
      closeSection(true);
      return;
    }
    closeSection();
    activeSection = section;
    const { button, content } = section;
    button.setAttribute("aria-expanded", "true");
    content.inert = false;
    content.classList.add("is-active");
    content.scrollTop = 0;
    content.querySelector("h2").focus({ preventScroll: true });
  }

  function setOpen(open, returnFocus = false) {
    if (isOpen() === open) return;
    if (returnFocus) toggle.focus({ preventScroll: true });
    if (!open) closeSection();
    toggle.setAttribute("aria-expanded", String(open));
    panel.inert = !open;
    root.classList.toggle("is-open", open);
  }

  toggle.addEventListener("click", () => setOpen(!isOpen()));
  for (const section of sections) {
    section.button.addEventListener("click", () => switchSection(section));
    section.content.querySelector("[data-menu-back]").addEventListener("click", () => closeSection(true));
  }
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
      if (activeSection) closeSection(true);
      else setOpen(false, true);
    }
  };
}
