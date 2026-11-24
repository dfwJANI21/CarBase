/* NORTHLINE / CloudShader
   Vanilla-WebGL port of the supplied CloudShader component.
   Kept in plain JS so the existing HTML/CSS/GSAP site does not need a React build.
*/
(() => {
  const canvas = document.querySelector("[data-cloud-shader]");
  if (!canvas) return;

  const gl = canvas.getContext("webgl", {
    alpha: false,
    antialias: false,
    premultipliedAlpha: false,
    powerPreference: "low-power"
  });
  if (!gl) return; // CSS leaves the hero pure white when WebGL is unavailable.

  const VERT = `
    attribute vec2 a_pos;
    varying vec2 v_uv;
    void main() {
      v_uv = a_pos * 0.5 + 0.5;
      gl_Position = vec4(a_pos, 0.0, 1.0);
    }
  `;

  // Original Aceternity-style cloud shader: asymmetric cloud envelopes,
  // domain-warped billow noise, self-shadowing, atmospheric depth and drift.
  const FRAG = `
    precision highp float;

    varying vec2 v_uv;

    uniform vec2 u_res;
    uniform float u_time;
    uniform float u_count;
    uniform vec3 u_cloud;
    uniform vec3 u_skyTop;
    uniform vec3 u_skyBottom;

    const mat2 R = mat2(0.80, 0.60, -0.60, 0.80);

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(41.31, 289.17))) * 26737.367);
    }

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

      if (u_count > 5.5) {
        color = cloudPass(color, sky, p, aspect, t, 0.006, 0.10, 0.84, vec2(0.20, 0.10), 43.7, 1.0);
      }
      if (u_count > 4.5) {
        color = cloudPass(color, sky, p, aspect, t, 0.008, 0.62, 0.73, vec2(0.24, 0.12), 71.3, 0.85);
      }
      if (u_count > 3.5) {
        color = cloudPass(color, sky, p, aspect, t, 0.011, 0.33, 0.60, vec2(0.34, 0.16), 17.3, 0.55);
      }
      if (u_count > 2.5) {
        color = cloudPass(color, sky, p, aspect, t, 0.013, 0.80, 0.47, vec2(0.30, 0.15), 29.9, 0.45);
      }
      if (u_count > 1.5) {
        color = cloudPass(color, sky, p, aspect, t, 0.016, 0.05, 0.35, vec2(0.46, 0.20), 91.1, 0.15);
      }
      color = cloudPass(color, sky, p, aspect, t, 0.020, 0.48, 0.20, vec2(0.56, 0.24), 57.2, 0.0);

      gl_FragColor = vec4(color, 1.0);
    }
  `;

  const compile = (type, source) => {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error("CarBase cloud shader compile error:", gl.getShaderInfoLog(shader));
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  };

  const vertex = compile(gl.VERTEX_SHADER, VERT);
  const fragment = compile(gl.FRAGMENT_SHADER, FRAG);
  if (!vertex || !fragment) return;

  const program = gl.createProgram();
  if (!program) return;
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.bindAttribLocation(program, 0, "a_pos");
  gl.linkProgram(program);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error("CarBase cloud shader link error:", gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    gl.deleteShader(vertex);
    gl.deleteShader(fragment);
    return;
  }

  gl.useProgram(program);
  const buffer = gl.createBuffer();
  if (!buffer) return;
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW
  );
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const locations = {
    res: gl.getUniformLocation(program, "u_res"),
    time: gl.getUniformLocation(program, "u_time"),
    count: gl.getUniformLocation(program, "u_count"),
    cloud: gl.getUniformLocation(program, "u_cloud"),
    skyTop: gl.getUniformLocation(program, "u_skyTop"),
    skyBottom: gl.getUniformLocation(program, "u_skyBottom")
  };

  // Original blue sky gradient and warm-white cloud tint, contained to the hero.
  const settings = {
    speed: 0.55,
    count: 6,
    cloudColor: "#fbf8f2",
    skyTopColor: "#3876ba",
    skyBottomColor: "#8cbfe8"
  };

  const parseHex = (value) => {
    const hex = value.trim().replace("#", "");
    const normalized = hex.length === 3
      ? hex.split("").map((part) => part + part).join("")
      : hex;
    return [
      parseInt(normalized.slice(0, 2), 16) / 255,
      parseInt(normalized.slice(2, 4), 16) / 255,
      parseInt(normalized.slice(4, 6), 16) / 255
    ];
  };

  const cloud = parseHex(settings.cloudColor);
  const skyTop = parseHex(settings.skyTopColor);
  const skyBottom = parseHex(settings.skyBottomColor);
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let frame = 0;
  let running = true;
  let visible = true;
  let width = 0;
  let height = 0;
  const start = performance.now();

  const draw = (now) => {
    if (!running || !visible) return;
    const elapsed = reducedMotion ? 0 : ((now - start) / 1000) * settings.speed;

    gl.uniform1f(locations.time, elapsed);
    gl.uniform1f(locations.count, Math.min(6, Math.max(1, settings.count)));
    gl.uniform3f(locations.cloud, cloud[0], cloud[1], cloud[2]);
    gl.uniform3f(locations.skyTop, skyTop[0], skyTop[1], skyTop[2]);
    gl.uniform3f(locations.skyBottom, skyBottom[0], skyBottom[1], skyBottom[2]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    if (!reducedMotion) frame = requestAnimationFrame(draw);
  };

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const nextWidth = Math.max(1, Math.floor(canvas.clientWidth * dpr));
    const nextHeight = Math.max(1, Math.floor(canvas.clientHeight * dpr));
    if (nextWidth === width && nextHeight === height) return;

    width = nextWidth;
    height = nextHeight;
    canvas.width = width;
    canvas.height = height;
    gl.viewport(0, 0, width, height);
    gl.uniform2f(locations.res, width, height);
    draw(performance.now());
  };

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  const visibilityObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !reducedMotion) {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(draw);
    } else if (!visible) {
      cancelAnimationFrame(frame);
    }
  });
  visibilityObserver.observe(canvas);

  resize();
  if (reducedMotion) draw(start);

  window.addEventListener("pagehide", () => {
    running = false;
    cancelAnimationFrame(frame);
    resizeObserver.disconnect();
    visibilityObserver.disconnect();
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
    gl.deleteShader(vertex);
    gl.deleteShader(fragment);
  }, { once: true });
})();
