// Spring trail adapted from Ksenia Kondrashova's curly cursor (see CURSOR-LICENSE.txt).
export function installCurlCursor(canvas) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const enabled = matchMedia("(any-pointer: fine) and (prefers-reduced-motion: no-preference)");
  const points = Array.from({ length: 24 }, () => ({ x: 0, y: 0, dx: 0, dy: 0 }));
  const pointer = { x: 0, y: 0 };
  let frame = 0;
  let ratio = 1;
  let lastMove = -Infinity;
  let previousFrame = 0;

  function resize() {
    ratio = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(innerWidth * ratio);
    canvas.height = Math.round(innerHeight * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function draw(now) {
    ctx.clearRect(0, 0, canvas.width / ratio, canvas.height / ratio);
    const opacity = Math.min(1, 1 - (now - lastMove) / 420);
    if (opacity <= 0) {
      frame = 0;
      return;
    }

    const elapsed = Math.min(3, (now - previousFrame) / (1000 / 60));
    previousFrame = now;
    // Attach the head to the pointer and let only the tail lag and curl.
    points[0].x = pointer.x;
    points[0].y = pointer.y;
    const steps = Math.max(1, Math.ceil(elapsed));
    const step = elapsed / steps;
    const friction = .52 ** step;
    const spring = .62 * step;
    for (let tick = 0; tick < steps; tick++) {
      for (let i = 1; i < points.length; i++) {
        const point = points[i];
        const anchor = points[i - 1];
        point.dx = (point.dx + (anchor.x - point.x) * spring) * friction;
        point.dy = (point.dy + (anchor.y - point.y) * spring) * friction;
        point.x += point.dx * step;
        point.y += point.dy * step;
      }
    }
    ctx.lineCap = "round";
    for (let i = 1; i < points.length - 1; i++) {
      const before = points[i - 1];
      const point = points[i];
      const after = points[i + 1];
      const x = i === 1 ? before.x : (before.x + point.x) / 2;
      const y = i === 1 ? before.y : (before.y + point.y) / 2;
      const endX = (point.x + after.x) / 2;
      const endY = (point.y + after.y) / 2;
      if (Math.hypot(endX - x, endY - y) < .3) continue;
      const taper = 1 - i / points.length;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(point.x, point.y, endX, endY);
      ctx.strokeStyle = `rgba(225, 250, 181, ${opacity * taper * .73})`;
      ctx.lineWidth = .65 + taper * 4;
      ctx.stroke();
    }
    frame = requestAnimationFrame(draw);
  }

  window.addEventListener("pointermove", (event) => {
    if (!enabled.matches || event.pointerType !== "mouse") return;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    lastMove = performance.now();
    if (frame) return;
    for (const point of points) Object.assign(point, pointer, { dx: 0, dy: 0 });
    previousFrame = lastMove;
    frame = requestAnimationFrame(draw);
  }, { passive: true });

  window.addEventListener("resize", resize);
  enabled.addEventListener("change", () => {
    cancelAnimationFrame(frame);
    frame = 0;
    resize();
  });
  resize();
}
