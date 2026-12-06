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
  let paintedBounds;

  function resize() {
    canvas.width = innerWidth;
    canvas.height = innerHeight;
    ctx.lineCap = "round";
    paintedBounds = undefined;
  }

  function wake() {
    if (enabled.matches && !frame) frame = requestAnimationFrame(draw);
  }

  function draw(time) {
    frame = 0;
    if (!mouseMoved) {
      pointer.x = (.5 + .3 * Math.cos(.002 * time) * Math.sin(.005 * time)) * innerWidth;
      pointer.y = (.5 + .2 * Math.cos(.005 * time) + .1 * Math.cos(.01 * time)) * innerHeight;
    }

    if (paintedBounds) {
      ctx.clearRect(paintedBounds.x, paintedBounds.y, paintedBounds.width, paintedBounds.height);
      paintedBounds = undefined;
    }

    let left = pointer.x;
    let right = pointer.x;
    let top = pointer.y;
    let bottom = pointer.y;
    points.forEach((point, i) => {
      const anchor = i === 0 ? pointer : points[i - 1];
      const pull = i === 0 ? .4 * spring : spring;
      point.dx = (point.dx + (anchor.x - point.x) * pull) * friction;
      point.dy = (point.dy + (anchor.y - point.y) * pull) * friction;
      point.x += point.dx;
      point.y += point.dy;
      left = Math.min(left, point.x);
      right = Math.max(right, point.x);
      top = Math.min(top, point.y);
      bottom = Math.max(bottom, point.y);
    });

    if (mouseMoved && right - left < .35 && bottom - top < .35) return;

    // Stroke each tapered segment once, rather than repainting the full path for every point.
    let x = points[0].x;
    let y = points[0].y;
    for (let i = 1; i < points.length - 1; i++) {
      const point = points[i];
      const next = points[i + 1];
      const endX = i === points.length - 2 ? next.x : (point.x + next.x) / 2;
      const endY = i === points.length - 2 ? next.y : (point.y + next.y) / 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(point.x, point.y, endX, endY);
      ctx.lineWidth = widthFactor * (points.length - i);
      ctx.stroke();
      x = endX;
      y = endY;
    }
    const margin = Math.ceil(widthFactor * points.length / 2) + 2;
    paintedBounds = {
      x: Math.floor(left) - margin,
      y: Math.floor(top) - margin,
      width: Math.ceil(right) - Math.floor(left) + 2 * margin,
      height: Math.ceil(bottom) - Math.floor(top) + 2 * margin
    };
    wake();
  }
  function aim(event) {
    if (!enabled.matches) return;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    wake();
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
    frame = 0;
    resize();
    if (enabled.matches) draw(0);
  }
  enabled.addEventListener("change", syncPreference);
  syncPreference();
}
