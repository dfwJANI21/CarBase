(function() {
  // Select the fullscreen canvas
  const canvas = document.querySelector('[data-cloud-shader]');
  if (!canvas) return;

  // Create WebGL context
  const gl = canvas.getContext('webgl', {
    alpha: false,
    antialias: false,
    premultipliedAlpha: false,
    powerPreference: 'low-power',
    failIfMajorPerformanceCaveat: true,
  });
  if (!gl) return;

  // Vertex shader source
  const VERT = `
    attribute vec2 a_pos;
    varying vec2 v_uv;
    void main() {
      v_uv = a_pos * 0.5 + 0.5;
      gl_Position = vec4(a_pos, 0.0, 1.0);
    }
  `;

  // Fragment shader source (cloud shader)
  const FRAG = `
    precision highp float;
    varying vec2 v_uv;
    uniform vec2 u_res;
    uniform vec2 u_mouse;
    uniform float u_time;
    uniform float u_count;
    uniform vec3 u_cloud;
    uniform vec3 u_skyTop;
    uniform vec3 u_skyBottom;
    const mat2 R = mat2(0.80, 0.60, -0.60, 0.80);
    float hash(vec2 p) { return fract(sin(dot(p, vec2(41.31, 289.17))) * 26737.367); }
    float vnoise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      float a = hash(i);
      float b = hash(i + vec2(1.0, 0.0));
      float c = hash(i + vec2(0.0, 1.0));
      float d = hash(i + vec2(1.0, 1.0));
      return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
    }
    float fbm(vec2 p) {
      float sum = 0.0;
      float amp = 0.5;
      for (int i = 0; i < 4; i++) {
        sum += amp * vnoise(p);
        p = R * p * 2.03 + 19.19;
        amp *= 0.5;
      }
      return sum;
    }
    float billow(vec2 p) {
      float sum = 0.0;
      float amp = 0.5;
      for (int i = 0; i < 5; i++) {
        sum += amp * (1.0 - abs(2.0 * vnoise(p) - 1.0));
        p = R * p * 2.11 + 13.37;
        amp *= 0.5;
      }
      return sum;
    }
    float cloudDensity(vec2 p, vec2 c, vec2 r, float seed, float t) {
      vec2 q = p - c;
      float ry = q.y > 0.0 ? r.y : r.y * 0.42;
      float env = 1.0 - length(vec2(q.x / r.x, q.y / ry));
      if (env < -0.35) return 0.0;
      vec2 dp = q * (2.4 / r.x) + seed;
      dp += 0.6 * vec2(
        fbm(dp * 1.4 + t * 0.04),
        fbm(dp * 1.4 + 7.7 - t * 0.03)
      );
      float detail = billow(dp * 1.6);
      return env + (detail - 0.62) * 0.62;
    }
    vec3 shadeCloud(vec3 color, vec3 sky, vec2 p, vec2 c, vec2 r, float seed, float t, float dist) {
      float d = cloudDensity(p, c, r, seed, t);
      if (d < 0.02) return color;
      float dUp = cloudDensity(p + vec2(0.0, r.y * 0.55), c, r, seed, t);
      float occl = clamp((dUp - d) * 1.1 + d * 0.55, 0.0, 1.0);
      vec3 lit = u_cloud * 1.04;
      vec3 shadow = mix(u_cloud * 0.60, sky, 0.38);
      vec3 cloudCol = mix(lit, shadow, occl * 0.85);
      float alpha = smoothstep(0.02, 0.38, d);
      float rim = smoothstep(0.02, 0.14, d) * (1.0 - smoothstep(0.14, 0.40, d));
      cloudCol += rim * 0.10;
      cloudCol = mix(cloudCol, sky, dist * 0.35);
      alpha *= mix(1.0, 0.8, dist);
      return mix(color, cloudCol, alpha);
    }
    vec3 cloudPass(vec3 color, vec3 sky, vec2 p, float aspect, float t,
                   float spd, float phase, float y, vec2 r, float seed, float dist) {
      float cx = mix(-r.x - 0.25, aspect + r.x + 0.25, fract(t * spd + phase));
      float cy = y + sin(t * 0.05 + phase * 6.2831) * 0.012;
      return shadeCloud(color, sky, p, vec2(cx, cy), r, seed, t, dist);
    }
    void main() {
      float aspect = u_res.x / u_res.y;
      vec2 p = vec2(v_uv.x * aspect, v_uv.y);

      // The pointer gently bends the cloud field around its position.
      vec2 mousePoint = vec2(u_mouse.x * aspect, 1.0 - u_mouse.y);
      vec2 mouseDelta = p - mousePoint;
      float mouseInfluence = exp(-dot(mouseDelta, mouseDelta) * 5.0);
      p += normalize(mouseDelta + vec2(0.0001)) * mouseInfluence * 0.024;

      float t = u_time;
      vec3 sky = mix(u_skyBottom, u_skyTop, v_uv.y);
      vec3 color = sky;
      color = mix(color, u_skyBottom * 1.06, smoothstep(0.35, 0.0, v_uv.y) * 0.5);
      vec2 sunPos = vec2(aspect * 0.78, 0.92);
      float sunDist = length(p - sunPos);
      color += vec3(1.0, 0.95, 0.82) * exp(-sunDist * sunDist * 5.0) * 0.28;
      float cirrusBand = smoothstep(0.55, 0.8, v_uv.y) * (1.0 - smoothstep(0.9, 1.0, v_uv.y));
      if (cirrusBand > 0.01) {
        float streak = fbm(vec2(p.x * 1.6 - t * 0.006, p.y * 12.0));
        float wisp = smoothstep(0.52, 0.78, streak) * cirrusBand;
        color = mix(color, u_cloud * 0.98, wisp * 0.35);
      }
      if (u_count > 5.5) color = cloudPass(color, sky, p, aspect, t, 0.006, 0.10, 0.84, vec2(0.20, 0.10), 43.7, 1.0);
      if (u_count > 4.5) color = cloudPass(color, sky, p, aspect, t, 0.008, 0.62, 0.73, vec2(0.24, 0.12), 71.3, 0.85);
      if (u_count > 3.5) color = cloudPass(color, sky, p, aspect, t, 0.011, 0.33, 0.60, vec2(0.34, 0.16), 17.3, 0.55);
      if (u_count > 2.5) color = cloudPass(color, sky, p, aspect, t, 0.013, 0.80, 0.47, vec2(0.30, 0.15), 29.9, 0.45);
      if (u_count > 1.5) color = cloudPass(color, sky, p, aspect, t, 0.016, 0.05, 0.35, vec2(0.46, 0.20), 91.1, 0.15);
      color = cloudPass(color, sky, p, aspect, t, 0.020, 0.48, 0.20, vec2(0.56, 0.24), 57.2, 0.0);
      gl_FragColor = vec4(color, 1.0);
    }
  `;

  // Helper to compile shaders
  const compile = (type, source) => {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error('CarBase cloud shader compile error:', gl.getShaderInfoLog(shader));
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  };

  const vertex = compile(gl.VERTEX_SHADER, VERT);
  const fragment = compile(gl.FRAGMENT_SHADER, FRAG);
  if (!vertex || !fragment) return;

  const program = gl.createProgram();
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.bindAttribLocation(program, 0, 'a_pos');
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error('CarBase cloud shader link error:', gl.getProgramInfoLog(program));
    return;
  }
  gl.useProgram(program);

  // Set up geometry (two triangles covering full clip space)
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([
      -1, -1,
       1, -1,
      -1,  1,
      -1,  1,
       1, -1,
       1,  1,
    ]),
    gl.STATIC_DRAW,
  );
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  // Uniform locations
  const u_res = gl.getUniformLocation(program, 'u_res');
  const u_mouse = gl.getUniformLocation(program, 'u_mouse');
  const u_time = gl.getUniformLocation(program, 'u_time');
  const u_count = gl.getUniformLocation(program, 'u_count');
  const u_cloud = gl.getUniformLocation(program, 'u_cloud');
  const u_skyTop = gl.getUniformLocation(program, 'u_skyTop');
  const u_skyBottom = gl.getUniformLocation(program, 'u_skyBottom');

  // Default uniform values
  gl.uniform2f(u_mouse, 0.5, 0.5);
  gl.uniform1f(u_count, 6.0);
  gl.uniform3f(u_cloud, 0.9, 0.9, 0.9);
  gl.uniform3f(u_skyTop, 0.6, 0.7, 0.9);
  gl.uniform3f(u_skyBottom, 0.2, 0.3, 0.5);

  // Resize handling – must be defined after uniform locations exist
  const setSize = () => {
    if (gl.isContextLost()) return;
    // Cloud detail is soft, so a smaller buffer leaves room for the foreground motion.
    const area = Math.max(1, canvas.clientWidth * canvas.clientHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, Math.sqrt(230000 / area));
    const w = Math.max(1, Math.floor(canvas.clientWidth * dpr));
    const h = Math.max(1, Math.floor(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
    gl.uniform2f(u_res, w, h);
  };
  setSize();
  window.addEventListener('resize', setSize);

  // Track the mouse as normalized viewport coordinates.
  const pointerTarget = { x: 0.5, y: 0.5 };
  const pointerCurrent = { x: 0.5, y: 0.5 };

  window.addEventListener('pointermove', (event) => {
    pointerTarget.x = event.clientX / Math.max(1, window.innerWidth);
    pointerTarget.y = event.clientY / Math.max(1, window.innerHeight);
  }, { passive: true });

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let frame;
  let lastTick;
  let lastDraw = -Infinity;
  let missedFrames = 0;
  let sampleAfter = 0;
  let usingFallback = false;
  const start = performance.now();

  function useFallback() {
    usingFallback = true;
    cancelAnimationFrame(frame);
    canvas.classList.remove("is-rendering");
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  }

  function render(now) {
    const interval = lastTick === undefined ? 0 : now - lastTick;
    lastTick = now;
    if (!reduced.matches && now > sampleAfter) {
      // Sample animation frames, including those where the shader skips drawing.
      missedFrames = interval > 25 && interval < 250
        ? missedFrames + 1
        : Math.max(0, missedFrames - 1);
      if (missedFrames >= 14) {
        useFallback();
        return;
      }
    }

    if (reduced.matches || now - lastDraw >= 40) {
      lastDraw = now;
      const elapsed = reduced.matches ? 0 : (now - start) * .001;
      pointerCurrent.x += (pointerTarget.x - pointerCurrent.x) * .045;
      pointerCurrent.y += (pointerTarget.y - pointerCurrent.y) * .045;
      gl.uniform2f(u_mouse, pointerCurrent.x, pointerCurrent.y);
      gl.uniform1f(u_time, elapsed);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      canvas.classList.add("is-rendering");
    }

    if (!reduced.matches) frame = requestAnimationFrame(render);
  }

  function redraw() {
    if (usingFallback || gl.isContextLost()) return;
    cancelAnimationFrame(frame);
    lastTick = undefined;
    lastDraw = -Infinity;
    missedFrames = 0;
    sampleAfter = performance.now() + 1200;
    if (!document.hidden) frame = requestAnimationFrame(render);
  }

  canvas.addEventListener("webglcontextlost", () => {
    cancelAnimationFrame(frame);
    canvas.classList.remove("is-rendering");
    // The static layer stays available for the rest of this visit.
    usingFallback = true;
  });
  reduced.addEventListener("change", redraw);
  document.addEventListener("visibilitychange", redraw);
  window.addEventListener("resize", () => { if (reduced.matches) redraw(); });
  redraw();
})();
