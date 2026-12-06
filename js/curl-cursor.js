// Ksenia Kondrashova's original trail motion and taper. See CURSOR-LICENSE.txt.
export function installCurlCursor(canvas) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const enabled = matchMedia("(any-pointer: fine) and (prefers-reduced-motion: no-preference)");
  const pointer = { x: innerWidth / 2, y: innerHeight / 2 };
  const points = Array.from({ length: 40 }, () => ({ ...pointer, dx: 0, dy: 0 }));
  const spring = .4;
  const friction = .5;
  const widthFactor = .3;
  let mouseMoved = false;
  let frame = 0;

  function resize() {
    canvas.width = innerWidth;
    canvas.height = innerHeight;
  }

  function draw(time) {
    if (!mouseMoved) {
      pointer.x = (.5 + .3 * Math.cos(.002 * time) * Math.sin(.005 * time)) * innerWidth;
      pointer.y = (.5 + .2 * Math.cos(.005 * time) + .1 * Math.cos(.01 * time)) * innerHeight;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    points.forEach((point, i) => {
      const anchor = i === 0 ? pointer : points[i - 1];
      const pull = i === 0 ? .4 * spring : spring;
      point.dx = (point.dx + (anchor.x - point.x) * pull) * friction;
      point.dy = (point.dy + (anchor.y - point.y) * pull) * friction;
      point.x += point.dx;
      point.y += point.dy;
    });

    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length - 1; i++) {
      const point = points[i];
      const next = points[i + 1];
      ctx.quadraticCurveTo(point.x, point.y, (point.x + next.x) / 2, (point.y + next.y) / 2);
      ctx.lineWidth = widthFactor * (points.length - i);
      ctx.stroke();
    }
    const tip = points.at(-1);
    ctx.lineTo(tip.x, tip.y);
    ctx.stroke();
    frame = requestAnimationFrame(draw);
  }

  function aim(event) {
    if (!enabled.matches) return;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
  }

  window.addEventListener("pointermove", (event) => {
    if (!enabled.matches || event.pointerType !== "mouse") return;
    mouseMoved = true;
    aim(event);
  }, { passive: true });
  window.addEventListener("click", aim, { passive: true });
  window.addEventListener("resize", resize);

  function syncPreference() {
    cancelAnimationFrame(frame);
    resize();
    if (enabled.matches) draw(0);
  }
  enabled.addEventListener("change", syncPreference);
  syncPreference();
}
