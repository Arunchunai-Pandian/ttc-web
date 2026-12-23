import * as THREE from "three";
import { createAuroraJellyfishEmbedded } from "./aurora-jellyfish.js?v=20261223n";

/**
 * Interactive Bioluminescent Jellyfish for Section 2 ("100% B2B" / 100B2B.webp)
 * Uses our exact Stage 3 jellyfish model & original aurora-jellyfish.js
 * biological heading + bell-pulse propulsion with full click-to-swim!
 */
export function createManifestJellyfish({ sectionEl, canvasEl }) {
  if (!sectionEl || !canvasEl || !window.WebGL2RenderingContext) return null;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const PI = Math.PI;
  const wrapAngle = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const relax = (rate, dt) => 1 - Math.exp(-rate * dt);

  const renderer = new THREE.WebGLRenderer({
    canvas: canvasEl,
    alpha: true,
    antialias: true,
    premultipliedAlpha: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 100);
  camera.position.set(0, 0, 14);
  camera.lookAt(0, 0, 0);

  const jelly = createAuroraJellyfishEmbedded({
    scale: 1.0,
    position: [0, 0, 0],
    rotationY: 0,
    baseHeading: 0.04,
    theme: "sky-jelly",
    hueShift: 0.0,
    glowScale: 1.0,
    phaseOffset: 0.78,
  });
  scene.add(jelly.group);

  // Viewport world bounds at z = 0
  const view = { w: 1280, h: 720, worldW: 19, worldH: 10.7, phone: false };

  // Home position matching attached mockup: bell centered ~55% X, top ~23% Y -> tentacles overlap 80% / 20%
  const home = { x: 1.05, y: 0.72 };
  const target = { x: home.x, y: home.y };

  const swimmer = {
    x: home.x,
    y: home.y,
    vx: 0,
    vy: 0,
    heading: 0.04,
    restHeading: 0.04,
    turnDirection: 1,
    mode: "rest", // "rest" | "swim" | "coast"
    spin: 0,
    phase: 0.78,
    freq: 0.39,
    rate: 0.39,
    waveFreqSmooth: 0.39,
    effort: 0,
    squeeze: 0,
    strength: 0.76,
    speed: 0,
    settling: 0,
  };

  function computeHome() {
    if (view.phone) {
      home.x = 0.0;
      home.y = 0.35;
      jelly.group.scale.setScalar(Math.min(0.88, view.worldH * 0.072));
    } else {
      // Mockup: bell centered at ~55% screen width, ~42% from top (so dome top sits near ~22%, tentacles reach ~80%)
      home.x = (0.55 - 0.5) * view.worldW;
      home.y = (0.5 - 0.41) * view.worldH;
      const desiredScale = (view.worldH / 10.75) * 1.16;
      jelly.group.scale.setScalar(THREE.MathUtils.clamp(desiredScale, 0.78, 1.38));
    }
  }

  function resize() {
    const w = Math.max(320, sectionEl.clientWidth || window.innerWidth);
    const h = Math.max(320, sectionEl.clientHeight || window.innerHeight);
    view.w = w;
    view.h = h;
    view.phone = w <= 860;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    view.worldH = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * camera.position.z;
    view.worldW = view.worldH * camera.aspect;
    renderer.setSize(w, h, false);

    const prevMode = swimmer.mode;
    computeHome();
    if (prevMode === "rest") {
      swimmer.x = target.x = home.x;
      swimmer.y = target.y = home.y;
    }
  }

  const raycaster = new THREE.Raycaster();
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const ndc = new THREE.Vector2();
  const hit = new THREE.Vector3();

  function onClick(e) {
    if (
      e.target &&
      typeof e.target.closest === "function" &&
      e.target.closest("a, button, input, select, textarea, nav, header")
    ) {
      return;
    }
    const rect = sectionEl.getBoundingClientRect();
    ndc.set(
      ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1,
      -(((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1)
    );
    camera.updateMatrixWorld();
    raycaster.setFromCamera(ndc, camera);
    if (!raycaster.ray.intersectPlane(plane, hit)) return;

    const padX = Math.min(2.0, view.worldW * 0.14);
    const padY = Math.min(1.6, view.worldH * 0.16);
    target.x = THREE.MathUtils.clamp(hit.x, -view.worldW * 0.5 + padX, view.worldW * 0.5 - padX);
    target.y = THREE.MathUtils.clamp(hit.y, -view.worldH * 0.5 + padY, view.worldH * 0.5 - padY);
    swimmer.mode = "swim";
    swimmer.effort = Math.max(swimmer.effort, 0.58);
    if (jelly.impulse) jelly.impulse.value = Math.max(jelly.impulse.value, 0.72);
  }

  sectionEl.addEventListener("click", onClick);

  function stepSwimmer(t, dt) {
    const stepDt = Math.min(0.05, Math.max(0.001, dt));
    const dx = target.x - swimmer.x;
    const dy = target.y - swimmer.y;
    const dist = Math.hypot(dx, dy);

    if (swimmer.mode === "swim" && dist < 0.36) {
      swimmer.mode = "coast";
      swimmer.settling = 0;
    }

    const swimming = swimmer.mode === "swim";
    swimmer.settling += stepDt;

    // Facing camera directly (rotationY = 0): local +X = world +X, local +Y = world +Y
    let desired = swimmer.heading;
    if (swimming) {
      desired = Math.atan2(dx, dy);
    } else if (swimmer.mode === "rest") {
      desired = swimmer.restHeading + 0.065 * Math.sin(0.54 * t);
    } else {
      desired = swimmer.restHeading + 0.07 * Math.sin(swimmer.settling * 0.9);
    }

    let error = wrapAngle(desired - swimmer.heading);
    if (Math.abs(error) > 2.99) error = Math.abs(error) * swimmer.turnDirection;
    else if (Math.abs(error) > 0.09) swimmer.turnDirection = Math.sign(error);

    const old = swimmer.heading;
    const torque =
      0.78 +
      0.28 *
        THREE.MathUtils.smoothstep(swimmer.phase, 0.04, 0.34) *
        (1 - THREE.MathUtils.smoothstep(swimmer.phase, 0.34, 0.86));
    const limit = (swimming ? 1.45 : 0.76) * torque;
    const desiredSpin = THREE.MathUtils.clamp(1.95 * error, -limit, limit);
    swimmer.spin += (desiredSpin - swimmer.spin) * relax(3.4, stepDt);
    swimmer.heading = wrapAngle(swimmer.heading + swimmer.spin * stepDt);

    const ax = Math.sin(swimmer.heading);
    const ay = Math.cos(swimmer.heading);

    // Wait briefly to curve around head-first before pulsing forward (zero sideways sliding!)
    const alignment = swimming
      ? THREE.MathUtils.smoothstep(Math.cos(wrapAngle(desired - swimmer.heading)), 0.08, 0.96)
      : 0;
    const closing = swimmer.vx * ax + swimmer.vy * ay;
    const remaining = dist - 0.65 * Math.max(0, closing);
    const power = alignment * THREE.MathUtils.smoothstep(remaining, 0.03, 1.35);
    const effort = swimming ? Math.max(power, Math.min(0.65, Math.abs(error) * 0.45)) : 0;
    swimmer.effort = effort;

    const targetRate = swimmer.freq + 0.20 * effort;
    swimmer.rate += (targetRate - swimmer.rate) * relax(1.8, stepDt);
    swimmer.waveFreqSmooth += (swimmer.rate - swimmer.waveFreqSmooth) * relax(1.1, stepDt);
    swimmer.phase = (swimmer.phase + swimmer.rate * stepDt) % 1;
    swimmer.strength += (0.76 + 0.28 * effort - swimmer.strength) * relax(3.2, stepDt);

    const squeeze =
      THREE.MathUtils.smoothstep(swimmer.phase, 0, 0.28) *
      (1 - THREE.MathUtils.smoothstep(swimmer.phase, 0.28, 0.90));
    swimmer.squeeze = squeeze;
    const jet = Math.sin(PI * THREE.MathUtils.clamp((swimmer.phase - 0.05) / 0.36, 0, 1)) ** 2;
    const recovery = 0.22 * Math.sin(PI * THREE.MathUtils.clamp((swimmer.phase - 0.38) / 0.44, 0, 1)) ** 2;
    const glideBias = 0.28 * power;
    const push = (jet + recovery + glideBias) * (5.8 * power + 0.68 * swimmer.strength);

    swimmer.vx += ax * (push - 0.14 * swimmer.strength) * stepDt;
    swimmer.vy += ay * (push - 0.14 * swimmer.strength) * stepDt;
    const curSpd = Math.hypot(swimmer.vx, swimmer.vy);
    const drag = Math.exp(-(1.28 + 0.26 * curSpd) * stepDt);
    swimmer.vx *= drag;
    swimmer.vy *= drag;
    swimmer.x += swimmer.vx * stepDt;
    swimmer.y += swimmer.vy * stepDt;

    const pivot = swimming ? 0.24 * THREE.MathUtils.smoothstep(dist, 0.3, 1.08) : 0.12;
    swimmer.x += pivot * (ax - Math.sin(old));
    swimmer.y += pivot * (ay - Math.cos(old));

    if (!swimming) {
      const driftX = 0.18 * Math.sin(0.42 * t);
      const driftY = 0.14 * Math.cos(0.36 * t);
      swimmer.x += (target.x - swimmer.x + driftX) * stepDt * 0.68;
      swimmer.y += (target.y - swimmer.y + driftY) * stepDt * 0.68;
    }

    const boundX = view.worldW * 0.5 - 1.2;
    const boundY = view.worldH * 0.5 - 1.1;
    if (swimmer.x > boundX) { swimmer.x = boundX; swimmer.vx *= 0.4; }
    if (swimmer.x < -boundX) { swimmer.x = -boundX; swimmer.vx *= 0.4; }
    if (swimmer.y > boundY) { swimmer.y = boundY; swimmer.vy *= 0.4; }
    if (swimmer.y < -boundY) { swimmer.y = -boundY; swimmer.vy *= 0.4; }

    swimmer.speed = Math.hypot(swimmer.vx, swimmer.vy);
    return {
      x: 0,
      y: 0,
      heading: swimmer.heading,
      spin: swimmer.spin,
      effort: swimmer.effort,
      speed: swimmer.speed,
      phase: swimmer.phase,
      waveFreq: swimmer.waveFreqSmooth,
      squeeze: swimmer.squeeze,
      strength: swimmer.strength,
    };
  }

  resize();
  const ro = new ResizeObserver(() => resize());
  ro.observe(sectionEl);

  let rafId = null;
  let active = true;
  let lastNow = performance.now();
  let t = 0;

  function frame(now) {
    if (!active) {
      rafId = null;
      return;
    }
    rafId = requestAnimationFrame(frame);
    const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
    lastNow = now;
    if (!reducedMotion) t += dt;

    const swim = stepSwimmer(t, reducedMotion ? 0.016 : dt);
    jelly.group.position.x = swimmer.x;
    jelly.group.position.y = swimmer.y;
    jelly.update(t, reducedMotion ? 0 : dt, swim);
    renderer.render(scene, camera);
  }

  rafId = requestAnimationFrame(frame);

  return {
    setActive(next) {
      active = Boolean(next);
      if (active && rafId === null) {
        lastNow = performance.now();
        rafId = requestAnimationFrame(frame);
      }
    },
    destroy() {
      active = false;
      if (rafId !== null) cancelAnimationFrame(rafId);
      ro.disconnect();
      sectionEl.removeEventListener("click", onClick);
      scene.remove(jelly.group);
      jelly.dispose();
      renderer.dispose();
    },
  };
}
