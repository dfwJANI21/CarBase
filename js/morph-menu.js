export function installMorphMenu(root) {
  const toggle = root.querySelector("button");
  const panel = root.querySelector("nav");

  function isOpen() {
    return toggle.getAttribute("aria-expanded") === "true";
  }

  function setOpen(open, returnFocus = false) {
    if (isOpen() === open) return;
    if (returnFocus) toggle.focus({ preventScroll: true });
    toggle.setAttribute("aria-expanded", String(open));
    panel.inert = !open;
    root.classList.toggle("is-open", open);
  }

  toggle.addEventListener("click", () => setOpen(!isOpen()));
  document.addEventListener("pointerdown", (event) => {
    if (!root.contains(event.target)) setOpen(false);
  });
  root.addEventListener("focusout", (event) => {
    if (event.relatedTarget && !root.contains(event.relatedTarget)) setOpen(false);
  });

  return { isOpen, close: (returnFocus = false) => setOpen(false, returnFocus) };
}
