export function installPorscheViewer(panel, onVisibilityChange) {
  const trigger = panel.querySelector(".car-details__view-3d");
  const status = panel.querySelector(".porsche-viewer__status");
  const viewer = panel.querySelector(".porsche-viewer");
  const canvas = viewer.querySelector(".porsche-viewer__canvas");
  const controls = viewer.querySelector(".porsche-viewer__controls");
  const triggerLabel = trigger.innerHTML;
  const photoCopy = panel.querySelectorAll("[data-photo-copy]");
  const modelCopy = panel.querySelectorAll("[data-model-copy]");
  let session;

  function showModel(visible) {
    panel.classList.toggle("has-porsche-viewer", visible);
    photoCopy.forEach((node) => { node.hidden = visible; });
    modelCopy.forEach((node) => { node.hidden = !visible; });
    onVisibilityChange(visible);
  }

  function close() {
    const previous = session;
    session = undefined;
    previous?.viewer?.dispose();
    if (panel.classList.contains("has-porsche-viewer")) showModel(false);
    viewer.hidden = true;
    controls.inert = true;
    trigger.setAttribute("aria-expanded", "false");
    trigger.innerHTML = triggerLabel;
    status.textContent = "";
  }

  trigger.addEventListener("click", async () => {
    if (session) {
      close();
      return;
    }

    const current = {};
    session = current;
    viewer.hidden = false;
    controls.inert = true;
    trigger.setAttribute("aria-expanded", "true");
    trigger.textContent = "Back to photo";
    status.textContent = "Loading Carrera 4S…";

    function onError() {
      queueMicrotask(() => {
        if (session !== current) return;
        close();
        status.textContent = "The 3D view is unavailable in this browser.";
      });
    }

    try {
      const { mountPorscheViewer } = await import("./porsche-viewer.jsx");
      if (session !== current) return;
      current.viewer = mountPorscheViewer(canvas, {
        onReady() {
          if (session !== current) return;
          showModel(true);
          controls.inert = false;
          status.textContent = "";
        },
        onError
      });
    } catch {
      onError();
    }
  });

  controls.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.hasAttribute("data-reset-view")) session?.viewer?.reset();
    else session?.viewer?.turn(Number(button.dataset.turn));
  });

  return { close };
}
