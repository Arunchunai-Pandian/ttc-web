/**
 * Experience Studio Hero — Option 2: Interactive Chameleon Color-Spot VFX
 * --------------------------------------------------------------------------
 * - WebGL 2 multi-spot chromatic shader over `assets/experience-hero-chameleon.webp`
 * - Cleanly isolates the chameleon from the wooden branch & green leaves so bark and
 *   foliage remain natural while each chromatic spot pattern shifts colors on its
 *   own independent phase, speed, and flowing chromatophore wave:
 *     1) Electric Cyan dorsal patches & tail bands
 *     2) Magenta / Violet spine ridge, hind leg & spiral tail
 *     3) Deep Royal Blue flanks & chevron stripes
 *     4) Fiery Orange chin dewlap, cheek scales & foreleg
 *     5) Pale Cream-Yellow lateral dashes
 * - Rich hover interaction: hovering and sweeping across the chameleon triggers
 *   expanding chromatic shockwave ripples, iridescent scale shimmer, prismatic
 *   cursor spotlighting, and buoyant colorful micro-sparks.
 */

const VERT_SRC = /* glsl */ `#version 300 es
precision highp float;
out vec2 vUv;
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  vUv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}
`;

const FRAG_SRC = /* glsl */ `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uTex;
uniform float uTime;
uniform vec2 uTexelSize;
uniform vec2 uMouseUV;
uniform float uHover;
uniform vec4 uRipples[4]; // xy = origin UV, z = birthTime, w = strength

vec3 rgb2hsv(vec3 c) {
  vec4 K = vec4(0.0, -1.0 / 3.0, 2.0 / 3.0, -1.0);
  vec4 p = mix(vec4(c.bg, K.wz), vec4(c.gb, K.xy), step(c.b, c.g));
  vec4 q = mix(vec4(p.xyw, c.r), vec4(c.r, p.yzx), step(p.x, c.r));
  float d = q.x - min(q.w, q.y);
  float e = 1.0e-10;
  return vec3(abs(q.z + (q.w - q.y) / (6.0 * d + e)), d / (q.x + e), q.x);
}

vec3 hsv2rgb(vec3 c) {
  vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
  vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
  return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
}

float hueDist(float h, float target) {
  float d = abs(h - target);
  return min(d, 1.0 - d);
}

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

// Smooth organic region enclosing the chameleon (excludes wooden branch & left foliage)
float chameleonEnvelope(vec2 uv) {
  float x = uv.x;
  float y = 1.0 - uv.y; // 0 = top, 1 = bottom

  // Main head + torso + curled tail bounding curves
  float headEll = length(vec2((x - 0.405) / 0.115, (y - 0.305) / 0.255));
  float bodyEll = length(vec2((x - 0.565) / 0.165, (y - 0.295) / 0.215));
  float hindEll = length(vec2((x - 0.655) / 0.100, (y - 0.465) / 0.155));
  float tailEll = length(vec2((x - 0.665) / 0.090, (y - 0.605) / 0.155));
  float legEll  = length(vec2((x - 0.495) / 0.060, (y - 0.525) / 0.145));

  float d = min(min(headEll, bodyEll), min(hindEll, min(tailEll, legEll)));
  float inBody = 1.0 - smoothstep(0.88, 1.12, d);

  // Clean hard cutoff left of snout & below branch bark
  float leftCut = smoothstep(0.305, 0.335, x);
  float bottomCut = 1.0 - smoothstep(0.735, 0.775, y);
  return inBody * leftCut * bottomCut;
}

void main() {
  vec4 src = texture(uTex, vUv);
  if (src.a < 0.015) discard;

  float env = chameleonEnvelope(vUv);
  vec3 hsv = rgb2hsv(src.rgb);
  float x = vUv.x;
  float y = 1.0 - vUv.y;

  // Compute alpha edge rim for subtle chromatic silhouette bloom
  float aL = texture(uTex, vUv - vec2(uTexelSize.x * 2.5, 0.0)).a;
  float aR = texture(uTex, vUv + vec2(uTexelSize.x * 2.5, 0.0)).a;
  float aU = texture(uTex, vUv + vec2(0.0, uTexelSize.y * 2.5)).a;
  float aD = texture(uTex, vUv - vec2(0.0, uTexelSize.y * 2.5)).a;
  float edgeGlow = clamp((1.0 - min(min(aL, aR), min(aU, aD))) * src.a, 0.0, 1.0);

  // Exclude olive-green/brown leaf overlapping near lower-mid leg & bark neutrals
  float isGreenLeaf = (1.0 - smoothstep(0.04, 0.11, hueDist(hsv.x, 0.255))) * smoothstep(0.18, 0.36, hsv.y);
  float chamMask = env * (1.0 - isGreenLeaf * smoothstep(0.42, 0.54, y));

  // Isolate 5 distinct chromatic regions on the chameleon independently
  float spotCyan =
    (1.0 - smoothstep(0.040, 0.095, hueDist(hsv.x, 0.515))) *
    smoothstep(0.24, 0.46, hsv.y) *
    smoothstep(0.18, 0.36, hsv.z);

  float spotBlue =
    (1.0 - smoothstep(0.038, 0.090, hueDist(hsv.x, 0.635))) *
    smoothstep(0.26, 0.48, hsv.y);

  float spotMagenta =
    (1.0 - smoothstep(0.055, 0.120, hueDist(hsv.x, 0.825))) *
    smoothstep(0.22, 0.44, hsv.y);

  float spotOrange =
    (1.0 - smoothstep(0.038, 0.085, hueDist(hsv.x, 0.035))) *
    smoothstep(0.32, 0.54, hsv.y) *
    (1.0 - smoothstep(0.60, 0.68, y));

  float bellyBox =
    smoothstep(0.41, 0.45, x) * (1.0 - smoothstep(0.62, 0.66, x)) *
    smoothstep(0.22, 0.27, y) * (1.0 - smoothstep(0.39, 0.44, y));
  float spotCream =
    (1.0 - smoothstep(0.045, 0.105, hueDist(hsv.x, 0.175))) *
    smoothstep(0.62, 0.82, hsv.z) *
    bellyBox;

  // Smooth, bold, visibly fast iridescent wave sweeping from snout -> spine -> tail
  float n1 = valueNoise(vec2(x * 5.2 - uTime * 0.48, y * 5.2 + uTime * 0.30));
  float n2 = valueNoise(vec2(x * 8.5 + uTime * 0.55, y * 7.8 - uTime * 0.36));
  float bodyFlow = sin(x * 5.4 - y * 2.8 - uTime * 2.15 + n1 * 1.45);
  float crossFlow = cos(x * 6.4 + y * 4.0 + uTime * 1.75 + n2 * 1.25);

  // Subtle interactive mouse hover sheen + soft chromatic ripple
  vec2 aspectRatio = vec2(2.3326, 1.0);
  float dCur = length((vUv - uMouseUV) * aspectRatio);
  float cursorField = uHover * exp(-dCur * dCur / 0.022);

  float rippleHueBoost = 0.0;
  float rippleGlowBoost = 0.0;
  for (int k = 0; k < 4; k++) {
    vec4 rp = uRipples[k];
    if (rp.w > 0.005) {
      float age = max(0.0, uTime - rp.z);
      float life = clamp(1.0 - age / 1.35, 0.0, 1.0) * rp.w;
      float dR = length((vUv - rp.xy) * aspectRatio);
      float ringRadius = age * 0.34;
      float ring = exp(-pow((dR - ringRadius) / 0.062, 2.0)) * life;
      rippleHueBoost += ring * 0.22;
      rippleGlowBoost += ring * 0.52;
    }
  }

  // Vivid, clearly visible continuous full-spectrum shift (smoothly blended across neighboring scales)
  float globalCycle = uTime * 0.28 + 0.14 * bodyFlow;
  float spotTotal = clamp(spotCyan + spotBlue + spotMagenta + spotOrange + spotCream, 0.0, 1.0);
  float wSum = spotCyan + spotBlue + spotMagenta + spotOrange + spotCream + 1e-4;

  // Harmonious phase-offset color sweep so all spots visibly transform together like living skin
  float hueCyan    = fract(hsv.x + globalCycle + 0.06 * crossFlow + cursorField * 0.12 + rippleHueBoost);
  float hueBlue    = fract(hsv.x + globalCycle + 0.11 - 0.05 * bodyFlow + cursorField * 0.10 + rippleHueBoost * 0.85);
  float hueMagenta = fract(hsv.x + globalCycle + 0.18 + 0.06 * crossFlow - cursorField * 0.11 + rippleHueBoost * 0.75);
  float hueOrange  = fract(hsv.x + globalCycle * 0.92 + 0.08 + 0.05 * bodyFlow + cursorField * 0.10 + rippleHueBoost * 0.90);
  float hueCream   = fract(hsv.x + globalCycle * 1.08 + 0.09 * bodyFlow + cursorField * 0.11 + rippleHueBoost * 0.65);

  float blendedHue =
    (hueCyan * spotCyan +
     hueBlue * spotBlue +
     hueMagenta * spotMagenta +
     hueOrange * spotOrange +
     hueCream * spotCream) / wSum;

  // Preserve photographic scale depth & crisp micro-contrast while keeping colors rich and unmistakable
  float srcLuma = dot(src.rgb, vec3(0.2126, 0.7152, 0.0722));
  float satSoft = clamp(hsv.y * (1.14 + 0.10 * spotTotal) + 0.08 * cursorField + 0.08 * rippleGlowBoost, 0.0, 0.96);
  float valSoft = clamp(
    hsv.z * (1.02 + 0.06 * sin(uTime * 2.2 + x * 8.0 + n1 * 2.0) * spotTotal + 0.12 * cursorField + 0.14 * rippleGlowBoost),
    0.0,
    1.08
  );

  vec3 shiftedRgb = hsv2rgb(vec3(blendedHue, satSoft, valSoft));
  float shiftLuma = max(0.001, dot(shiftedRgb, vec3(0.2126, 0.7152, 0.0722)));
  shiftedRgb = mix(shiftedRgb, shiftedRgb * (srcLuma / shiftLuma), 0.42);

  // Softly feathered anatomical blend (smoothly harmonizes edges across the skin & excludes leaves/bark)
  float featherMask = smoothstep(0.04, 0.56, spotTotal);
  float applyWeight = clamp(chamMask * (featherMask * 0.92 + smoothstep(0.24, 0.54, hsv.y) * 0.22), 0.0, 1.0) * 0.88;
  vec3 finalRgb = mix(src.rgb, shiftedRgb, applyWeight);

  // Restrained pearlescent rim iridescence matching the scene's cool studio lighting
  vec3 rimTint = mix(vec3(0.32, 0.72, 0.96), hsv2rgb(vec3(fract(blendedHue + 0.08), 0.72, 1.0)), 0.62);
  finalRgb += chamMask * rimTint * (
    edgeGlow * (0.065 + 0.12 * cursorField) +
    rippleGlowBoost * 0.10 +
    cursorField * featherMask * 0.07
  );

  fragColor = vec4(clamp(finalRgb, 0.0, 1.0), src.a);
}
`;

export function createChameleonVfx({
  container,
  heroTrack = null,
  interactionHost = null,
  reducedMotion = false,
} = {}) {
  if (!container) {
    return { setActive: () => {}, setBeatTarget: () => {}, destroy: () => {} };
  }

  const canvas = document.createElement("canvas");
  canvas.className = "es-chameleon-webgl";
  canvas.setAttribute("aria-hidden", "true");
  container.appendChild(canvas);

  const sparkCanvas = document.createElement("canvas");
  sparkCanvas.className = "es-chameleon-sparks";
  sparkCanvas.setAttribute("aria-hidden", "true");
  container.appendChild(sparkCanvas);
  const sparkCtx = sparkCanvas.getContext("2d");

  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    premultipliedAlpha: false,
    powerPreference: "high-performance",
  });

  if (!gl) {
    return { setActive: () => {}, setBeatTarget: () => {}, destroy: () => {} };
  }

  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERT_SRC],
    [gl.FRAGMENT_SHADER, FRAG_SRC],
  ]) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, source);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.error("Chameleon shader compile error:", gl.getShaderInfoLog(sh));
      return { setActive: () => {}, setBeatTarget: () => {}, destroy: () => {} };
    }
    gl.attachShader(program, sh);
    gl.deleteShader(sh);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error("Chameleon program link error:", gl.getProgramInfoLog(program));
    return { setActive: () => {}, setBeatTarget: () => {}, destroy: () => {} };
  }

  gl.useProgram(program);
  const loc = (name) => gl.getUniformLocation(program, name);
  const U = {
    tex: loc("uTex"),
    time: loc("uTime"),
    texel: loc("uTexelSize"),
    mouseUV: loc("uMouseUV"),
    hover: loc("uHover"),
    ripples: loc("uRipples"),
  };

  const texture = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.uniform1i(U.tex, 0);

  let texReady = false;
  let texW = 2048;
  let texH = 878;
  let currentBeat = 0;
  let isActive = false;
  let destroyed = false;
  let rafId = null;

  // Interactive hover + chromatic shockwave ripple state
  const targetMouseUV = { x: 0.52, y: 0.65 };
  const smoothMouseUV = { x: 0.52, y: 0.65 };
  let hoverTarget = 0;
  let hoverSmooth = 0;
  let lastRippleUV = { x: -1, y: -1 };
  let rippleHead = 0;
  const ripples = new Float32Array(16); // 4 * vec4(x, y, birthTime, strength)

  // Lightweight floating chromatic micro-sparks around hovered scales
  const SPARK_PALETTE = [
    "#18e6ff",
    "#ff4fd8",
    "#4f7cff",
    "#ff8c2b",
    "#ffe14d",
    "#32f5a8",
  ];
  const sparks = [];
  const startTimeMs = performance.now();
  let lastTimeMs = startTimeMs;
  let elapsed = 0;
  let ambientSparkAccum = 0;

  // Load compressed RGBA chameleon texture + lightweight alpha lookup map for hover hit-testing
  const alphaSampleCanvas = document.createElement("canvas");
  let alphaLookup = null;
  const SAMPLE_W = 256;
  const SAMPLE_H = 110;

  const img = new Image();
  img.decoding = "async";
  img.onload = () => {
    if (destroyed) return;
    texW = img.naturalWidth || 2048;
    texH = img.naturalHeight || 878;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.uniform2f(U.texel, 1 / texW, 1 / texH);

    // Populate fast 256x110 hit-test buffer so hover sparks only spawn on the chameleon!
    alphaSampleCanvas.width = SAMPLE_W;
    alphaSampleCanvas.height = SAMPLE_H;
    const sctx = alphaSampleCanvas.getContext("2d", { willReadFrequently: true });
    if (sctx) {
      sctx.drawImage(img, 0, 0, SAMPLE_W, SAMPLE_H);
      alphaLookup = sctx.getImageData(0, 0, SAMPLE_W, SAMPLE_H).data;
    }

    texReady = true;
    resize();
    renderFrame();
  };
  img.src = "./assets/experience-hero-chameleon.webp";

  function isOnChameleonBody(u, v) {
    if (u < 0.305 || u > 0.75 || v < 0.23 || v > 0.95) return false;
    if (!alphaLookup) return true;
    const sx = Math.min(SAMPLE_W - 1, Math.max(0, Math.round(u * (SAMPLE_W - 1))));
    const sy = Math.min(SAMPLE_H - 1, Math.max(0, Math.round((1 - v) * (SAMPLE_H - 1))));
    return alphaLookup[(sy * SAMPLE_W + sx) * 4 + 3] > 28;
  }

  function spawnSpark(normX, normY, burst = false) {
    if (reducedMotion || sparks.length > 56) return;
    const w = sparkCanvas.width;
    const h = sparkCanvas.height;
    if (!w || !h) return;
    const angle = Math.random() * Math.PI * 2;
    const speed = (burst ? 42 : 16) + Math.random() * (burst ? 64 : 26);
    sparks.push({
      x: normX * w,
      y: (1 - normY) * h,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - (burst ? 24 : 14),
      life: 0,
      maxLife: (burst ? 0.75 : 1.15) + Math.random() * 0.55,
      size: (burst ? 2.2 : 1.5) + Math.random() * 2.6,
      color: SPARK_PALETTE[Math.floor(Math.random() * SPARK_PALETTE.length)],
    });
  }

  function pushRipple(u, v, strength = 1.0) {
    const idx = rippleHead * 4;
    ripples[idx] = u;
    ripples[idx + 1] = v;
    ripples[idx + 2] = elapsed;
    ripples[idx + 3] = strength;
    rippleHead = (rippleHead + 1) % 4;
  }

  const hostEl = interactionHost || heroTrack || container;

  function updatePointerFromEvent(e, forcePulse = false) {
    if (!isActive || !texReady) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const nx = (e.clientX - rect.left) / rect.width;
    const nyTop = (e.clientY - rect.top) / rect.height;
    const u = nx;
    const v = 1 - nyTop; // match WebGL flipped-Y texture coordinate

    const onCham = isOnChameleonBody(u, v);
    if (onCham) {
      targetMouseUV.x = u;
      targetMouseUV.y = v;
      hoverTarget = 1;
      container.classList.add("is-cham-hovered");

      const distMoved = Math.hypot(u - lastRippleUV.x, v - lastRippleUV.y);
      if (forcePulse || distMoved > 0.045) {
        lastRippleUV.x = u;
        lastRippleUV.y = v;
        pushRipple(u, v, forcePulse ? 1.0 : 0.74);
        const burstCount = forcePulse ? 5 : 2;
        for (let k = 0; k < burstCount; k++) spawnSpark(u, v, true);
      }
    } else {
      hoverTarget = 0;
      container.classList.remove("is-cham-hovered");
    }
  }

  function onPointerMove(e) {
    updatePointerFromEvent(e, false);
  }

  function onPointerDown(e) {
    if (e.target.closest?.("button, a, .site-header, .nav-dropdown")) return;
    updatePointerFromEvent(e, true);
  }

  function onPointerLeave() {
    hoverTarget = 0;
    container.classList.remove("is-cham-hovered");
  }

  if (hostEl) {
    hostEl.addEventListener("pointermove", onPointerMove, { passive: true });
    hostEl.addEventListener("pointerdown", onPointerDown, { passive: true });
    hostEl.addEventListener("pointerleave", onPointerLeave, { passive: true });
  }
  window.addEventListener("blur", onPointerLeave);

  function resize() {
    const r = container.getBoundingClientRect();
    const w = Math.max(1, Math.round(r.width));
    const h = Math.max(1, Math.round(r.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    sparkCanvas.width = Math.round(w * dpr);
    sparkCanvas.height = Math.round(h * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);

    if (texReady) renderFrame();
  }

  function updateSparks(dt) {
    if (!sparkCtx) return;
    const w = sparkCanvas.width;
    const h = sparkCanvas.height;
    sparkCtx.clearRect(0, 0, w, h);

    if (isActive && !reducedMotion) {
      ambientSparkAccum += dt * (hoverTarget > 0.5 ? 7.5 : 2.5);
      while (ambientSparkAccum >= 1) {
        ambientSparkAccum -= 1;
        const sx = hoverTarget > 0.5 ? smoothMouseUV.x + (Math.random() - 0.5) * 0.064 : 0.36 + Math.random() * 0.36;
        const sy = hoverTarget > 0.5 ? smoothMouseUV.y + (Math.random() - 0.5) * 0.064 : 0.42 + Math.random() * 0.46;
        if (isOnChameleonBody(sx, sy)) {
          spawnSpark(sx, sy, hoverTarget > 0.5);
        }
      }
    }

    sparkCtx.globalCompositeOperation = "lighter";
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.life += dt;
      if (s.life >= s.maxLife) {
        sparks.splice(i, 1);
        continue;
      }
      const p = s.life / s.maxLife;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vx *= Math.exp(-dt * 1.4);
      s.vy -= 14 * dt;

      const alpha = Math.sin(p * Math.PI) * 0.62;
      const rad = s.size * (1.2 - 0.5 * p) * (window.devicePixelRatio || 1);
      sparkCtx.globalAlpha = Math.max(0, alpha);
      sparkCtx.fillStyle = s.color;
      sparkCtx.shadowColor = s.color;
      sparkCtx.shadowBlur = rad * 3.2;
      sparkCtx.beginPath();
      sparkCtx.arc(s.x, s.y, Math.max(0.6, rad), 0, Math.PI * 2);
      sparkCtx.fill();
    }
    sparkCtx.globalAlpha = 1;
    sparkCtx.shadowBlur = 0;
  }

  function renderFrame() {
    if (!texReady || destroyed) return;
    gl.useProgram(program);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    gl.uniform1f(U.time, elapsed);
    gl.uniform2f(U.mouseUV, smoothMouseUV.x, smoothMouseUV.y);
    gl.uniform1f(U.hover, hoverSmooth);
    gl.uniform4fv(U.ripples, ripples);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function tick(now) {
    if (destroyed || !isActive) {
      rafId = null;
      return;
    }

    if (heroTrack) {
      const rect = heroTrack.getBoundingClientRect();
      if (rect.bottom < -40 || rect.top > window.innerHeight + 40) {
        lastTimeMs = now;
        rafId = requestAnimationFrame(tick);
        return;
      }
    }

    const dt = Math.min(0.05, Math.max(0.001, (now - lastTimeMs) / 1000));
    lastTimeMs = now;
    if (!reducedMotion) {
      elapsed += dt;
    }

    const smoothK = 1 - Math.exp(-9.5 * dt);
    smoothMouseUV.x += (targetMouseUV.x - smoothMouseUV.x) * smoothK;
    smoothMouseUV.y += (targetMouseUV.y - smoothMouseUV.y) * smoothK;
    hoverSmooth += (hoverTarget - hoverSmooth) * (1 - Math.exp(-7.5 * dt));

    renderFrame();
    updateSparks(dt);
    rafId = requestAnimationFrame(tick);
  }

  function setActive(active) {
    const next = Boolean(active);
    if (next === isActive || destroyed) return;
    isActive = next;
    if (!isActive) {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      hoverTarget = 0;
      container.classList.remove("is-cham-hovered");
    } else {
      resize();
      if (reducedMotion) {
        renderFrame();
      } else {
        lastTimeMs = performance.now();
        if (rafId === null) rafId = requestAnimationFrame(tick);
      }
    }
  }

  function setBeatTarget(beatIdx) {
    currentBeat = beatIdx === 1 ? 1 : 0;
    container.classList.toggle("is-beat-2", currentBeat === 1);
  }

  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();

  function destroy() {
    destroyed = true;
    if (rafId !== null) cancelAnimationFrame(rafId);
    ro.disconnect();
    if (hostEl) {
      hostEl.removeEventListener("pointermove", onPointerMove);
      hostEl.removeEventListener("pointerdown", onPointerDown);
      hostEl.removeEventListener("pointerleave", onPointerLeave);
    }
    window.removeEventListener("blur", onPointerLeave);
    gl.deleteTexture(texture);
    gl.deleteProgram(program);
    canvas.remove();
    sparkCanvas.remove();
  }

  return { setActive, setBeatTarget, destroy };
}
