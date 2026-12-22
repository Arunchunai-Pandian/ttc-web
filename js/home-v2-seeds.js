import * as THREE from "three";

/**
 * Home v2 — Two Aesthetic Macro 3D Camera-Following Dandelion Seeds
 * -----------------------------------------------------------------
 * Replaces the old tiny 2D seed swarm with just 2 large, photographic 3D
 * dandelion seeds (matching the reference photo's upper-right seeds: crisp
 * dark teardrop achene & razor-thin dark stalk + luminous backlit white plume).
 *
 * - Smoothly follows scroll/camera trajectory across Sections 1 -> 4
 * - Gentle organic tilt & depth parallax responding subtly to scroll velocity + pointer
 * - Fades out cleanly before entering the waterline in Section 5
 */

const V3 = THREE.Vector3;

function makeRng(seedStart) {
  let s = seedStart >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function buildMacroSeed(seedNum, scale) {
  const rand = makeRng(seedNum);
  const group = new THREE.Group();
  group.scale.setScalar(scale);

  const stalkLen = 1.18;

  // Slender dark-brown / charcoal teardrop achene at base (exact macro silhouette)
  const acheneGeo = new THREE.LatheGeometry(
    [
      [0, 0.0],
      [0.018, 0.035],
      [0.024, 0.11],
      [0.019, 0.21],
      [0.008, 0.29],
      [0.003, 0.33],
    ].map((p) => new THREE.Vector2(...p)),
    14
  );
  const acheneMat = new THREE.MeshBasicMaterial({
    color: 0x3a3228,
    transparent: true,
    opacity: 0.94,
  });
  const achene = new THREE.Mesh(acheneGeo, acheneMat);
  group.add(achene);

  // Delicate razor-thin dark stem
  const stalkMat = new THREE.MeshBasicMaterial({
    color: 0x1b212e,
    transparent: true,
    opacity: 0.92,
  });
  const stalk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.003, 0.0046, stalkLen - 0.32, 6),
    stalkMat
  );
  stalk.position.y = (stalkLen + 0.32) / 2;
  group.add(stalk);

  // Luminous silky white backlit pappus umbrella crown (~130 fine curved filaments)
  const pts = [];
  const cols = [];
  const filCount = 132;
  for (let i = 0; i < filCount; i++) {
    const a = i * 2.39996 + rand() * 0.18;
    const spreadR = 0.28 + 0.22 * rand();
    const liftH = 0.06 + Math.pow(rand(), 1.45) * 0.24;
    const curl = (rand() - 0.5) * 0.22;
    const bright = 0.88 + 0.12 * rand();
    let prev = [0, stalkLen, 0];
    for (let k = 1; k <= 6; k++) {
      const t = k / 6;
      const d = spreadR * t;
      const ang = a + curl * t;
      const pt = [
        d * Math.cos(ang),
        stalkLen + liftH * (0.25 * t + 0.75 * t * t),
        d * Math.sin(ang),
      ];
      pts.push(...prev, ...pt);
      prev = pt;
      const v = bright * (1 - 0.1 * t * t);
      cols.push(v, v, v, v, v, v);
    }
  }

  const plumeGeo = new THREE.BufferGeometry();
  plumeGeo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  plumeGeo.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
  const plumeMat = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.68,
    depthWrite: false,
  });
  const plume = new THREE.LineSegments(plumeGeo, plumeMat);
  group.add(plume);

  // Center the pivot around the upper-middle of the seed so rotations feel graceful
  group.children.forEach((ch) => {
    ch.position.y -= 0.72;
  });

  return { group, acheneMat, stalkMat, plumeMat };
}

export function createAmbientSeedsOverlay(canvas) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40);
  camera.position.set(0, 0, 7.2);

  // Exactly TWO aesthetic hero seeds matching the reference photo's upper-right poise:
  // Seed A: Larger foreground macro hero seed
  // Seed B: Slightly smaller mid-depth companion seed
  const seedA = buildMacroSeed(104729, 0.94);
  const seedB = buildMacroSeed(224737, 0.62);
  scene.add(seedA.group);
  scene.add(seedB.group);

  let width = window.innerWidth;
  let height = window.innerHeight;

  function resize() {
    width = Math.max(320, window.innerWidth);
    height = Math.max(320, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }
  resize();

  let targetOpacity = 1.0;
  let currentOpacity = 1.0;
  let scrollProgress = 0; // 0 at top of Hero -> 1 at bottom of Section 4
  let smoothScrollP = 0;
  let scrollVel = 0;
  let prevScrollP = 0;
  let onLightSurface = false;

  const pointerTarget = new THREE.Vector2(0, 0);
  const pointerSmooth = new THREE.Vector2(0, 0);

  window.addEventListener(
    "pointermove",
    (e) => {
      pointerTarget.set(
        (e.clientX / Math.max(1, width)) * 2 - 1,
        1 - (e.clientY / Math.max(1, height)) * 2
      );
    },
    { passive: true }
  );
  window.addEventListener("resize", resize, { passive: true });

  let rafId = null;
  let lastNow = performance.now();
  let t = 0;

  function frame(now) {
    rafId = requestAnimationFrame(frame);
    const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
    lastNow = now;
    if (!reducedMotion) t += dt;

    currentOpacity += (targetOpacity - currentOpacity) * (1 - Math.exp(-dt * 4.0));
    smoothScrollP += (scrollProgress - smoothScrollP) * (1 - Math.exp(-dt * 3.8));
    const instVel = (smoothScrollP - prevScrollP) / Math.max(dt, 0.001);
    prevScrollP = smoothScrollP;
    scrollVel += (instVel - scrollVel) * (1 - Math.exp(-dt * 5.0));
    pointerSmooth.lerp(pointerTarget, 1 - Math.exp(-dt * 2.4));

    const vis = currentOpacity > 0.01;
    seedA.group.visible = vis;
    seedB.group.visible = vis;
    if (!vis) {
      renderer.clear();
      return;
    }

    // Subtle color adaptation: crisp luminous white plumes on blue sky, slightly higher contrast on very pale bg
    const plumeHex = onLightSurface ? 0xffffff : 0xffffff;
    const stalkHex = onLightSurface ? 0x1a2234 : 0x181f2c;
    const plumeOpA = (onLightSurface ? 0.62 : 0.76) * currentOpacity;
    const plumeOpB = (onLightSurface ? 0.44 : 0.56) * currentOpacity;

    seedA.plumeMat.color.setHex(plumeHex);
    seedA.stalkMat.color.setHex(stalkHex);
    seedA.plumeMat.opacity = plumeOpA;
    seedA.stalkMat.opacity = 0.88 * currentOpacity;
    seedA.acheneMat.opacity = 0.92 * currentOpacity;

    seedB.plumeMat.color.setHex(plumeHex);
    seedB.stalkMat.color.setHex(stalkHex);
    seedB.plumeMat.opacity = plumeOpB;
    seedB.stalkMat.opacity = 0.66 * currentOpacity;
    seedB.acheneMat.opacity = 0.72 * currentOpacity;

    // Graceful camera-following flight curve across Sections 1 -> 4:
    // Hero (p=0): Upper-right near the dandelion breeze (just like the reference photo!)
    // Idea (p=0.33): Drifting gently across left-center negative space
    // Territories (p=0.66): Gliding softly into upper-right margin
    // What We Do (p=1.0): Floating serenely downward toward the water horizon
    const p = smoothScrollP;
    const wideScale = Math.min(1.15, Math.max(0.7, camera.aspect / 1.55));

    const ax =
      (1.85 * Math.cos(p * Math.PI * 1.45) + 0.55 + Math.sin(t * 0.42) * 0.14) * wideScale +
      pointerSmooth.x * 0.18;
    const ay =
      1.18 - p * 0.85 + Math.sin(p * Math.PI * 2.2) * 0.36 + Math.cos(t * 0.52) * 0.11 +
      pointerSmooth.y * 0.12 -
      Math.max(-0.55, Math.min(0.55, scrollVel * 0.25));
    const az = 1.05 + Math.sin(p * Math.PI * 1.6 + 0.4) * 0.55;

    seedA.group.position.set(ax, ay, az);
    seedA.group.rotation.set(
      0.16 + Math.sin(t * 0.48) * 0.09 + Math.max(-0.25, Math.min(0.25, scrollVel * 0.18)),
      0.22 * Math.sin(t * 0.31) + p * 0.9,
      -0.24 + Math.sin(t * 0.38 + 0.6) * 0.12 + pointerSmooth.x * 0.08
    );

    // Companion seed trails gracefully behind in mid-depth
    const bx =
      (1.05 * Math.cos(p * Math.PI * 1.35 + 0.55) - 0.35 + Math.cos(t * 0.36 + 1.2) * 0.16) * wideScale +
      pointerSmooth.x * 0.10;
    const by =
      0.55 - p * 0.45 + Math.cos(p * Math.PI * 2.0 + 0.7) * 0.42 + Math.sin(t * 0.46 + 1.8) * 0.10 +
      pointerSmooth.y * 0.07 -
      Math.max(-0.4, Math.min(0.4, scrollVel * 0.16));
    const bz = -0.35 + Math.cos(p * Math.PI * 1.4) * 0.45;

    seedB.group.position.set(bx, by, bz);
    seedB.group.rotation.set(
      0.12 + Math.cos(t * 0.44 + 1.1) * 0.08,
      -0.3 * Math.cos(t * 0.28) - p * 0.7,
      0.18 + Math.sin(t * 0.33 + 2.1) * 0.11
    );

    renderer.render(scene, camera);
  }

  rafId = requestAnimationFrame(frame);

  return {
    setTheme(isLight) {
      onLightSurface = Boolean(isLight);
    },
    setOpacity(op) {
      targetOpacity = Math.max(0, Math.min(1, op));
    },
    setScrollProgress(p) {
      scrollProgress = Math.max(0, Math.min(1, p));
    },
    destroy() {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      renderer.dispose();
    },
  };
}
