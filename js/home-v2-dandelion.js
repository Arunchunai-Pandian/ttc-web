import * as THREE from "three";

/**
 * Home v2 — Photorealistic Backlit Macro 3D Dandelion (Reference-Matched)
 * ------------------------------------------------------------------------
 * Visual direction matched directly to the sky-backlit macro dandelion reference:
 * - Single majestic hero dandelion clock (no secondary clutter, no butterfly)
 * - Dark razor-sharp silhouetted core, achenes & slender radial stalks (#101622)
 *   contrasting against a dense, luminous pure-white backlit outer pappus halo
 * - Ultra-subtle, organic micro-breeze sway (zero artificial extra seed spawning)
 * - Hero mode: Calm living macro dandelion + subtle cursor parallax
 * - Territories mode (3 beats on light-blue Noomo stage):
 *     Beat 0: Intact backlit dandelion bloom in crisp focus
 *     Beat 1: Gentle subtle macro camera breath & sunlit halo lift
 *     Beat 2: Calm breeze lifts just 5 real seeds off the actual bloom crown
 */

const V3 = THREE.Vector3;
const UP = new V3(0, 1, 0);
const PI = Math.PI;
const TAU = PI * 2;
const clamp = THREE.MathUtils.clamp;

function makeRng(seedStart) {
  let s = seedStart >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function createDandelionStage(container, options = {}) {
  const mode = options.mode || "hero"; // "hero" | "territories"
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  renderer.domElement.style.display = "block";
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 45);
  const flower = new THREE.Group();
  scene.add(flower);

  // Backlit daylight photography lighting: crisp sky ambient + bright rear rim
  const hemi = new THREE.HemisphereLight(0xeef6ff, 0x1b2b3e, 1.35);
  hemi.layers.enableAll();
  scene.add(hemi);

  const rimKey = new THREE.DirectionalLight(0xffffff, 2.2);
  rimKey.position.set(-2.5, 4.0, -3.5);
  rimKey.layers.enableAll();
  scene.add(rimKey);

  const fillFront = new THREE.DirectionalLight(0xcbe2ff, 0.85);
  fillFront.position.set(2.8, 2.2, 4.0);
  fillFront.layers.enableAll();
  scene.add(fillFront);

  const rand = makeRng(mode === "hero" ? 202617 : 774219);
  const seeds = [];

  function solid(parent, geo, matOptions, y = 0) {
    const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial(matOptions));
    mesh.position.y = y;
    parent.add(mesh);
    return mesh;
  }

  // Build single photorealistic backlit macro dandelion clock
  const SEED_COUNT = 235;
  const stemCurve = new THREE.CatmullRomCurve3([
    new V3(-0.08, -9.5, 0),
    new V3(-0.11, -2.8, -0.05),
    new V3(-0.05, -1.1, -0.02),
    new V3(0, 0, 0),
  ]);

  // Slender botanical stem with dark backlit shadow side + subtle muted olive-green sunlit edge
  const stemGeo = new THREE.TubeGeometry(stemCurve, 72, 0.044, 28, false);
  const stemColors = [];
  for (let i = 0; i <= 72; i++) {
    for (let j = 0; j <= 28; j++) {
      const ang = (j / 28) * TAU;
      const litEdge = 0.5 + 0.5 * Math.cos(ang - 1.1);
      const grain = 0.85 + 0.15 * rand();
      // Left-lit muted green edge transitioning to deep charcoal-olive backlit core
      const r = (0.07 + 0.16 * litEdge) * grain;
      const g = (0.11 + 0.28 * litEdge) * grain;
      const b = (0.08 + 0.11 * litEdge) * grain;
      stemColors.push(r, g, b);
    }
  }
  stemGeo.setAttribute("color", new THREE.Float32BufferAttribute(stemColors, 3));
  solid(flower, stemGeo, { color: 0xffffff, vertexColors: true, roughness: 0.78 }, 0);

  // Dark backlit central receptacle sphere (matches the dramatic dark heart in the reference photo)
  solid(flower, new THREE.SphereGeometry(0.185, 32, 24), {
    color: 0x111520,
    roughness: 0.9,
    metalness: 0.02,
  });

  // Subtle dark sepals tucked underneath the receptacle
  for (let i = 0; i < 14; i++) {
    const a = (i * TAU) / 14;
    const leaf = solid(
      flower,
      new THREE.SphereGeometry(1, 8, 8),
      { color: i % 2 ? 0x1b241d : 0x131919, roughness: 0.85 },
      -0.16
    );
    leaf.scale.set(0.022, 0.095 + rand() * 0.026, 0.01);
    leaf.position.x = 0.078 * Math.cos(a);
    leaf.position.z = 0.078 * Math.sin(a);
    leaf.quaternion.setFromUnitVectors(
      UP,
      new V3(0.62 * Math.cos(a), 0.78, 0.62 * Math.sin(a)).normalize()
    );
  }

  // Dense luminous white pappus cloud + crisp dark backlit radial stalks & achenes
  const acheneGeo = new THREE.LatheGeometry(
    [
      [0, 0.178],
      [0.014, 0.192],
      [0.015, 0.232],
      [0.009, 0.275],
      [0.004, 0.305],
      [0.0018, 0.316],
    ].map((p) => new THREE.Vector2(...p)),
    10
  );
  const acheneMat = new THREE.MeshBasicMaterial({ color: 0x131722 });
  const stalkMat = new THREE.MeshBasicMaterial({ color: 0x161c2a });

  for (let i = 0; i < SEED_COUNT; i++) {
    const y = 1 - (1.96 * (i + 0.5)) / SEED_COUNT;
    const x = Math.sqrt(Math.max(0, 1 - y * y));
    const a = i * 2.39996 + rand() * 0.16;
    const n = new V3(x * Math.cos(a), y, x * Math.sin(a)).normalize();

    const g = new THREE.Group();
    const len = 0.88 + rand() * 0.11;
    flower.add(g);
    g.quaternion.setFromUnitVectors(UP, n);

    // Dark silhouetted achene seed pod near core
    const achene = new THREE.Mesh(acheneGeo, acheneMat);
    g.add(achene);

    // Razor-sharp dark silhouetted radial stalk (signature look of backlit dandelion clock)
    const stalk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0015, 0.0024, len - 0.31, 5),
      stalkMat
    );
    stalk.position.y = (len + 0.31) / 2;
    g.add(stalk);

    // Silky luminous pure-white backlit umbrella filaments (interlacing into a glowing white halo)
    const pts = [];
    const cols = [];
    const filCount = 96;
    for (let j = 0; j < filCount; j++) {
      const fa = j * 2.399 + rand() * 0.22;
      const fl = 0.155 + 0.115 * rand();
      const fh = 0.022 + Math.pow(rand(), 1.65) * 0.145;
      const bend = (rand() - 0.5) * 0.42;
      const lum = 0.86 + 0.14 * rand();
      let prev = [0, len, 0];
      for (let k = 1; k <= 5; k++) {
        const t = k / 5;
        const d = fl * t;
        const ang = fa + bend * t + 0.02 * rand();
        const pt = [
          d * Math.cos(ang),
          len + fh * (0.28 * t + 0.72 * t * t) + 0.005 * Math.sin(t * 5 + fa * 3),
          d * Math.sin(ang),
        ];
        pts.push(...prev, ...pt);
        prev = pt;
        // Luminous pure backlit white with delicate ice-blue outer edge
        const fade = lum * (1 - 0.14 * t * t);
        cols.push(fade * 0.98, fade * 0.99, fade, fade * 0.98, fade * 0.99, fade);
      }
    }

    const hairGeo = new THREE.BufferGeometry();
    hairGeo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    hairGeo.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
    const hair = new THREE.LineSegments(
      hairGeo,
      new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        depthWrite: false,
      })
    );
    g.add(hair);

    // Strong outer rim translucency so the spherical halo glows bright white against sky blue
    const radialRim = 1.0 - Math.abs(n.z) * 0.45;
    const baseOpacity = clamp((0.22 + 0.20 * radialRim + 0.06 * rand()), 0.16, 0.56);

    seeds.push({
      g,
      n,
      len,
      hair,
      q: g.quaternion.clone(),
      phase: TAU * rand(),
      age: -1,
      opacity: baseOpacity,
      tip: new V3(),
      vel: new V3(),
      spin: (rand() - 0.5) * 0.8,
      zDrift: rand() * 1.4 - 0.4,
      kick: 0,
    });
  }

  let width = 1280;
  let height = 800;
  let cx = 320;
  let cy = 500;
  let radius = 260;

  function resize() {
    const rect = container.getBoundingClientRect();
    width = Math.max(320, Math.round(rect.width || window.innerWidth));
    height = Math.max(320, Math.round(rect.height || window.innerHeight));
    const wide = width > 860;

    if (mode === "hero") {
      // Lower-left macro framing matching the reference photo composition
      cx = width * (wide ? 0.22 : 0.5);
      cy = height * (wide ? 0.62 : 0.36);
      radius = Math.min(width * (wide ? 0.275 : 0.34), height * (wide ? 0.335 : 0.24));
    } else {
      // Left-lower macro framing for Three Experience Territories
      cx = width * (wide ? 0.24 : 0.5);
      cy = height * (wide ? 0.60 : 0.34);
      radius = Math.min(width * (wide ? 0.245 : 0.3), height * (wide ? 0.30 : 0.22));
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.position.z = height / (2 * radius * Math.tan((PI * 30) / 360));
    camera.setViewOffset(width, height, width / 2 - cx, height / 2 - cy, width, height);
    camera.updateProjectionMatrix();
  }
  resize();

  // Gentle pointer parallax only (no artificial seed spamming on mouse move)
  const pointerTarget = new THREE.Vector2(0, 0);
  const pointerSmooth = new THREE.Vector2(0, 0);
  container.addEventListener(
    "pointermove",
    (e) => {
      const rect = container.getBoundingClientRect();
      pointerTarget.set(
        ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1,
        1 - ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2
      );
    },
    { passive: true }
  );

  // Territories 3-beat choreography (subtle & natural — zero extra seed spawning)
  let currentStage = 0;
  let stageZoomSmooth = 1.0;
  let releaseQuota = 0;
  let releaseTimer = 0;
  let wind = 0;
  let time = 0;

  function pickTopRightSeed() {
    let best = Infinity;
    let hit = null;
    for (let i = 0; i < seeds.length; i++) {
      const s = seeds[i];
      if (s.age >= 0) continue;
      // Favor seeds on the upper-right rim facing the breeze
      const score = -s.n.y * 0.9 - s.n.x * 1.15 - s.n.z * 0.35 + 0.25 * Math.sin(s.phase);
      if (score < best) {
        best = score;
        hit = s;
      }
    }
    return hit;
  }

  function detachRealSeed(s) {
    scene.attach(s.g);
    s.age = 0;
    s.start = s.g.quaternion.clone();
    s.axis = UP.clone().applyQuaternion(s.start);
    s.vel.copy(s.axis).multiplyScalar(0.28).add(new V3(0.46, 0.26, 0.08));
    s.tip.copy(s.g.position).addScaledVector(s.axis, s.len);
    for (let i = 0; i < seeds.length; i++) {
      const other = seeds[i];
      if (other.age < 0) {
        other.kick += 0.04 * Math.exp(-other.n.distanceToSquared(s.n) * 10);
      }
    }
  }

  function restoreSeeds() {
    releaseQuota = 0;
    for (let i = 0; i < seeds.length; i++) {
      const s = seeds[i];
      if (s.age >= 0 || !s.g.visible) {
        flower.add(s.g);
        s.age = -1;
        s.g.visible = true;
        s.g.position.setScalar(0);
        s.g.quaternion.copy(s.q);
        s.kick = 0;
      }
    }
  }

  function flyRealSeed(s, dt) {
    const t = (s.age += dt);
    const f = 1 - Math.exp(-t * 1.35);
    const gust = 0.08 * Math.sin(time * 0.9 + s.tip.y);
    const air = new V3(
      0.42 + gust + 0.16 * s.spin,
      0.26 + 0.09 * Math.sin(time * 1.1 + s.phase),
      0.16 * s.zDrift
    );
    s.vel.lerp(air, 1 - Math.exp(-dt * 1.2));
    s.tip.addScaledVector(s.vel, dt);

    const swing = 0.22 * Math.sin(2.4 * t + s.phase) * Math.exp(-0.55 * t) + 0.09 * Math.sin(1.4 * time + s.phase);
    const axis = new V3(0.32 * s.vel.x + swing, 1, 0.22 * s.vel.z).normalize();
    s.g.quaternion
      .copy(s.start)
      .slerp(new THREE.Quaternion().setFromUnitVectors(UP, axis), clamp(f, 0, 1));
    s.g.rotateY(t * s.spin * 0.9);
    s.g.position.copy(s.tip).addScaledVector(UP.clone().applyQuaternion(s.g.quaternion), -s.len);
    s.hair.material.opacity = clamp(s.opacity + (0.68 - s.opacity) * f, 0.2, 0.72);

    if (t > 14 || s.tip.x > 5.8 || s.tip.y > 4.2) {
      s.g.visible = false;
    }
  }

  const ro = new ResizeObserver(() => resize());
  ro.observe(container);

  let rafId = null;
  let isActive = true;
  let lastNow = performance.now();

  function frame(now) {
    if (!isActive) {
      rafId = null;
      return;
    }
    rafId = requestAnimationFrame(frame);

    const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
    lastNow = now;
    if (!reducedMotion) time += dt;

    wind *= Math.exp(-dt * 0.9);
    pointerSmooth.lerp(pointerTarget, 1 - Math.exp(-dt * 2.2));

    // Ultra-subtle, organic breathing breeze sway
    flower.rotation.z = 0.009 * Math.sin(time * 0.55) + wind * 0.018;
    flower.rotation.y = 0.018 * Math.sin(time * 0.42) + pointerSmooth.x * 0.042;
    flower.rotation.x = pointerSmooth.y * 0.024;

    // Territories beat 1: very subtle macro breath scale (1.0 -> 1.06)
    const targetZoom = mode === "territories" && currentStage === 1 ? 1.065 : 1.0;
    stageZoomSmooth += (targetZoom - stageZoomSmooth) * (1 - Math.exp(-dt * 2.4));
    flower.scale.setScalar(stageZoomSmooth);
    flower.updateMatrixWorld();

    for (let i = 0; i < seeds.length; i++) {
      const s = seeds[i];
      if (!s.g.visible) continue;
      if (s.age >= 0) {
        flyRealSeed(s, dt);
        continue;
      }
      s.kick *= Math.exp(-dt * 2.2);
      s.g.quaternion.copy(s.q);
      s.g.rotateX(
        (0.0065 + s.kick + 0.014 * wind) * Math.sin(time * 1.35 + s.phase)
      );
      s.hair.material.opacity = s.opacity;
    }

    // Territories Beat 2: gently release ONLY 5 real seeds from the actual bloom crown
    if (mode === "territories" && currentStage === 2 && releaseQuota > 0 && !reducedMotion) {
      releaseTimer -= dt;
      if (releaseTimer <= 0) {
        releaseTimer = 0.42;
        const nextSeed = pickTopRightSeed();
        if (nextSeed) {
          detachRealSeed(nextSeed);
          releaseQuota--;
          wind = Math.min(0.45, wind + 0.08);
        } else {
          releaseQuota = 0;
        }
      }
    }

    renderer.render(scene, camera);
  }

  function setStage(stageIndex) {
    const next = clamp(stageIndex, 0, 2);
    if (next === currentStage) return;
    const prev = currentStage;
    currentStage = next;

    if (next === 2) {
      // Calm release of only 5 real seeds (zero artificial seed storm)
      releaseQuota = 5;
      releaseTimer = 0.08;
      wind = 0.32;
    } else if (prev === 2 && next < 2) {
      restoreSeeds();
    }
  }

  function setActive(active) {
    isActive = Boolean(active);
    if (isActive && rafId === null) {
      lastNow = performance.now();
      rafId = requestAnimationFrame(frame);
    }
  }

  rafId = requestAnimationFrame(frame);

  return {
    setStage,
    setActive,
    resize,
    destroy() {
      isActive = false;
      if (rafId !== null) cancelAnimationFrame(rafId);
      ro.disconnect();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
