import * as THREE from "three";
import { R, canvas, sky, skyReady } from "./nature/sky.js";
import { COMMON } from "./nature/glsl.js";
import { WATER, FINISH, QUAD } from "./nature/water.js";
import * as World from "./nature/world.js";
import * as Places from "./nature/places.js";
import { tree } from "./nature/tree.js";
import * as Gen from "./nature/gen.js";
import { grow } from "./nature/plants.js";
import * as Far from "./nature/far.js";
import { bird } from "./nature/bird.js";
import { PATH, NEST, WEB, at, down } from "./nature/land.js";

/* ==========================================================================
   1. Shared TTC Dropdown Navigation + Light/Dark Header Theme Sync
   ========================================================================== */
function initNavigationAndHeaderTheme() {
  const dropdownItems = Array.from(document.querySelectorAll(".nav-item.has-dropdown"));

  function closeAll(except = null) {
    dropdownItems.forEach((item) => {
      if (item === except) return;
      item.classList.remove("is-open");
      const btn = item.querySelector(".nav-dropdown-trigger");
      if (btn) btn.setAttribute("aria-expanded", "false");
    });
  }

  dropdownItems.forEach((item) => {
    const trigger = item.querySelector(".nav-dropdown-trigger");
    if (!trigger) return;
    trigger.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const willOpen = !item.classList.contains("is-open");
      closeAll(item);
      item.classList.toggle("is-open", willOpen);
      trigger.setAttribute("aria-expanded", String(willOpen));
    });
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".nav-item.has-dropdown")) closeAll();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeAll();
  });

  const siteHeader = document.getElementById("siteHeader");
  const themedSections = Array.from(document.querySelectorAll("[data-header-theme]"));

  function syncHeaderTheme() {
    const probeY = 48;
    let onLight = false;
    for (let i = 0; i < themedSections.length; i++) {
      const rect = themedSections[i].getBoundingClientRect();
      if (rect.top <= probeY && rect.bottom > probeY) {
        onLight = themedSections[i].getAttribute("data-header-theme") === "light";
        break;
      }
    }
    siteHeader?.classList.toggle("is-on-light", onLight);
  }

  window.addEventListener("scroll", syncHeaderTheme, { passive: true });
  window.addEventListener("resize", syncHeaderTheme, { passive: true });
  window.addEventListener("hashchange", () => requestAnimationFrame(syncHeaderTheme));
  if ("IntersectionObserver" in window && themedSections.length) {
    const headerObs = new IntersectionObserver(syncHeaderTheme, {
      threshold: [0, 0.05, 0.25, 0.5, 0.95],
    });
    themedSections.forEach((sec) => headerObs.observe(sec));
  }
  syncHeaderTheme();
}

initNavigationAndHeaderTheme();

/* ==========================================================================
   1B. Unified Inertia-Rejecting Section-Lock Scroll Controller (Desktop)
   Locks cleanly onto each 3D hero beat + each full-bleed About Us section.
   ========================================================================== */
function initAboutSectionLock() {
  const heroEl = document.getElementById("about-hero");
  const sectionEls = [
    document.getElementById("about-facts"),
    document.getElementById("about-video"),
    document.getElementById("about-superpower"),
    document.getElementById("about-woman-first"),
    document.getElementById("about-team"),
    document.getElementById("about-team-group"),
    document.getElementById("contact"),
  ].filter(Boolean);

  // Only lock sections below #about-hero; let #about-hero retain its native 3D scroll control
  const HERO_STOP_PROGS = [];
  const TOTAL_STOPS = sectionEls.length;

  let currentStop = 0;
  let wheelLockUntil = 0;
  let wheelAccum = 0;
  let lastWheelAt = 0;
  let lastWheelDir = 0;
  let lastWheelAbsDelta = 0;
  let isAnimating = false;
  let animFrame = null;

  const isDesktop = () =>
    window.innerWidth > 860 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function getStopY(idx) {
    if (idx < HERO_STOP_PROGS.length && heroEl) {
      const top = heroEl.getBoundingClientRect().top + (window.scrollY || 0);
      const span = Math.max(1, heroEl.offsetHeight - window.innerHeight);
      return Math.round(top + HERO_STOP_PROGS[idx] * span);
    }
    const sec = sectionEls[idx - HERO_STOP_PROGS.length];
    if (!sec) return 0;
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    return Math.min(maxScroll, Math.max(0, Math.round(sec.getBoundingClientRect().top + (window.scrollY || 0))));
  }

  function findNearestStop(y) {
    let best = 0;
    let bestDist = Infinity;
    for (let i = 0; i < TOTAL_STOPS; i++) {
      const d = Math.abs(getStopY(i) - y);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    }
    return best;
  }

  function smoothScrollTo(targetY, duration = 780) {
    if (animFrame) cancelAnimationFrame(animFrame);
    const startY = window.scrollY || 0;
    const delta = targetY - startY;
    if (Math.abs(delta) < 2) {
      isAnimating = false;
      return;
    }
    isAnimating = true;
    const startAt = performance.now();
    const easeOut = (t) => 1 - Math.pow(1 - t, 3);

    function step(now) {
      const t = Math.min(1, (now - startAt) / duration);
      window.scrollTo({ top: startY + delta * easeOut(t), left: 0, behavior: "instant" });
      if (t < 1) {
        animFrame = requestAnimationFrame(step);
      } else {
        animFrame = null;
        isAnimating = false;
      }
    }
    animFrame = requestAnimationFrame(step);
  }

  function goToStop(idx) {
    const next = Math.max(0, Math.min(TOTAL_STOPS - 1, idx));
    const withinHero = next < HERO_STOP_PROGS.length && currentStop < HERO_STOP_PROGS.length;
    const dur = withinHero ? 920 : 760;
    currentStop = next;
    wheelAccum = 0;
    wheelLockUntil = performance.now() + dur + 100;
    smoothScrollTo(getStopY(next), dur);
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!isAnimating) {
        currentStop = findNearestStop(window.scrollY || 0);
      }
    },
    { passive: true }
  );

  window.addEventListener(
    "wheel",
    (e) => {
      if (!isDesktop() || e.ctrlKey || !document.body.classList.contains("nature-ready")) return;
      const factsY = getStopY(0);
      const y = window.scrollY || 0;
      // Inside the 3D hero: retain native scrolling completely
      if (y < factsY - 24) return;

      let dy = e.deltaY;
      if (e.deltaMode === 1) dy *= 34;
      else if (e.deltaMode === 2) dy *= window.innerHeight * 0.85;
      dy = Math.max(-280, Math.min(280, dy));
      const absDelta = Math.abs(dy);
      if (absDelta < 1.5) return;

      const dir = dy > 0 ? 1 : -1;
      // Allow scrolling back up into #about-hero naturally from #about-facts
      if (currentStop === 0 && dir < 0 && y <= factsY + 24) return;

      const now = performance.now();
      e.preventDefault();

      const timeSinceLast = now - lastWheelAt;
      const sameDir = dir === lastWheelDir;
      const prevAbs = lastWheelAbsDelta;
      lastWheelAt = now;
      lastWheelAbsDelta = absDelta;
      lastWheelDir = dir;

      if (timeSinceLast > 150 || !sameDir) wheelAccum = 0;
      if (now < wheelLockUntil) return;

      const justUnlocked = now - wheelLockUntil < 420;
      const isInertiaTail = justUnlocked && sameDir && timeSinceLast < 95 && absDelta <= prevAbs + 1.5 && absDelta < 34;
      if (isInertiaTail) return;

      wheelAccum += dy;
      if (Math.abs(wheelAccum) < 10) return;

      const stepDir = wheelAccum > 0 ? 1 : -1;
      wheelAccum = 0;
      const target = currentStop + stepDir;
      if (target >= 0 && target < TOTAL_STOPS) goToStop(target);
    },
    { passive: false }
  );

  window.addEventListener("keydown", (e) => {
    if (!isDesktop() || e.defaultPrevented || !document.body.classList.contains("nature-ready")) return;
    if (e.target && (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || (e.key === " " && e.target.closest("button,a")))) return;
    const isDown = e.key === "ArrowDown" || e.key === "PageDown" || e.key === " ";
    const isUp = e.key === "ArrowUp" || e.key === "PageUp";
    if (isDown) {
      e.preventDefault();
      if (performance.now() >= wheelLockUntil - 100 && currentStop < TOTAL_STOPS - 1) goToStop(currentStop + 1);
    } else if (isUp) {
      e.preventDefault();
      if (performance.now() >= wheelLockUntil - 100 && currentStop > 0) goToStop(currentStop - 1);
    }
  });
}

initAboutSectionLock();

/* ==========================================================================
   1B. Growth Accelerators — Interactive Horizontal Portrait Accordion
   ========================================================================== */
function initTeamAccordion() {
  const accordion = document.getElementById("abTeamAccordion");
  if (!accordion) return;
  const cards = Array.from(accordion.querySelectorAll(".ab-acc-card"));
  if (!cards.length) return;

  let activeIdx = Math.max(
    0,
    cards.findIndex((c) => c.classList.contains("is-active"))
  );

  function setActive(nextIdx) {
    if (nextIdx === activeIdx || nextIdx < 0 || nextIdx >= cards.length) return;
    cards[activeIdx].classList.remove("is-active");
    cards[activeIdx].setAttribute("aria-expanded", "false");
    activeIdx = nextIdx;
    cards[activeIdx].classList.add("is-active");
    cards[activeIdx].setAttribute("aria-expanded", "true");
  }

  cards.forEach((card, idx) => {
    card.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "mouse") setActive(idx);
    });
    card.addEventListener("focus", () => setActive(idx));
    card.addEventListener("click", (e) => {
      if (e.target.closest("a")) return;
      setActive(idx);
    });
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setActive(idx);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        const next = (idx + 1) % cards.length;
        setActive(next);
        cards[next].focus();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        const prev = (idx - 1 + cards.length) % cards.length;
        setActive(prev);
        cards[prev].focus();
      }
    });
  });
}

initTeamAccordion();

/* ==========================================================================
   1C. Growth Accelerators — Interactive Group Portrait Hover Callouts
   ========================================================================== */
function initTeamGroupPortrait() {
  const stage = document.getElementById("abGroupStage");
  if (!stage) return;

  const MEMBERS = {
    jayan: {
      lines: ["JAYAN", "NARAYANAN"],
      role: "Managing Director",
      linkedin: "https://www.linkedin.com/in/jayannarayanan/",
      side: "left",
      topPct: 50,
      pin: [420, 625],
    },
    jessy: {
      lines: ["JESSY S"],
      role: "Director – Growth",
      linkedin: "https://www.linkedin.com/in/jessy-s-01a55a174/",
      side: "left",
      topPct: 44,
      pin: [820, 395],
    },
    nithya: {
      lines: ["NITHYA", "RADHAKRISHNAN"],
      role: "Chief Experience Officer",
      linkedin: "https://www.linkedin.com/in/nithyaradhakrishnan/",
      side: "left",
      topPct: 62,
      pin: [605, 725],
    },
    bhaskar: {
      lines: ["BHASKAR N"],
      role: "Chief Operations Officer",
      linkedin: "https://www.linkedin.com/in/bhaskar2312/",
      side: "right",
      topPct: 50,
      pin: [1310, 365],
    },
    bala: {
      lines: ["BALA", "KUMAR"],
      role: "Design Outcome Head",
      linkedin: "https://www.linkedin.com/in/balakumarv/",
      side: "right",
      topPct: 48,
      pin: [1735, 515],
    },
    reshma: {
      lines: ["RESHMA", "BUDHIA"],
      role: "Chief Executive Officer",
      linkedin: "https://www.linkedin.com/in/reshmabudhia/",
      side: "right",
      topPct: 60,
      pin: [1155, 695],
    },
    roshnie: {
      lines: ["ROSHNIE", "VENKATRAMAN"],
      role: "Chief Storyteller",
      linkedin: "https://www.linkedin.com/in/roshnie-venkataraman-71b75616/",
      side: "right",
      topPct: 64,
      pin: [1525, 735],
    },
  };

  const leftEl = document.getElementById("abCalloutLeft");
  const leftName = document.getElementById("abCalloutLeftName");
  const leftRole = document.getElementById("abCalloutLeftRole");
  const leftLi = document.getElementById("abCalloutLeftLi");

  const rightEl = document.getElementById("abCalloutRight");
  const rightName = document.getElementById("abCalloutRightName");
  const rightRole = document.getElementById("abCalloutRightRole");
  const rightLi = document.getElementById("abCalloutRightLi");

  const pinRing = document.getElementById("abGroupPinRing");
  const pinDot = document.getElementById("abGroupPinDot");

  const hitPolys = Array.from(stage.querySelectorAll(".ab-group-hit"));
  const rosterBtns = Array.from(stage.querySelectorAll(".ab-roster-btn"));

  let activeKey = "jayan";

  function setActiveMember(key) {
    const info = MEMBERS[key];
    if (!info) return;
    activeKey = key;

    const isLeft = info.side === "left";
    const targetEl = isLeft ? leftEl : rightEl;
    const otherEl = isLeft ? rightEl : leftEl;
    const nameEl = isLeft ? leftName : rightName;
    const roleEl = isLeft ? leftRole : rightRole;
    const liEl = isLeft ? leftLi : rightLi;

    if (nameEl) nameEl.innerHTML = info.lines.join("<br />");
    if (roleEl) roleEl.textContent = info.role;
    if (liEl) {
      liEl.href = info.linkedin;
      liEl.setAttribute("aria-label", `${info.lines.join(" ")} on LinkedIn`);
    }
    if (targetEl) {
      targetEl.style.setProperty("--callout-top", `${info.topPct}%`);
      targetEl.classList.add("is-visible");
    }
    if (otherEl) {
      otherEl.classList.remove("is-visible");
    }

    if (pinRing && pinDot && info.pin) {
      pinRing.setAttribute("cx", String(info.pin[0]));
      pinRing.setAttribute("cy", String(info.pin[1]));
      pinDot.setAttribute("cx", String(info.pin[0]));
      pinDot.setAttribute("cy", String(info.pin[1]));
    }

    hitPolys.forEach((p) => {
      const match = p.dataset.member === key;
      p.classList.toggle("is-active", match);
    });
    rosterBtns.forEach((b) => {
      const match = b.dataset.member === key;
      b.classList.toggle("is-active", match);
      b.setAttribute("aria-selected", String(match));
    });
  }

  hitPolys.forEach((poly) => {
    const key = poly.dataset.member;
    poly.addEventListener("pointerenter", () => setActiveMember(key));
    poly.addEventListener("focus", () => setActiveMember(key));
    poly.addEventListener("click", () => setActiveMember(key));
    poly.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setActiveMember(key);
      }
    });
  });

  rosterBtns.forEach((btn) => {
    const key = btn.dataset.member;
    btn.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "mouse") setActiveMember(key);
    });
    btn.addEventListener("click", () => setActiveMember(key));
  });

  setActiveMember(activeKey);
}

initTeamGroupPortrait();

/* ==========================================================================
   2. 3D Creative by Nature Hero (Scoped Strictly to #about-hero Track)
   ========================================================================== */
const heroTrack = document.getElementById("about-hero");
const { scene, U } = World;
const { country, webScene, fallScene, fallOver } = Places;
const V3 = THREE.Vector3;

const loadEl = document.getElementById("load");
const loadTextEl = document.getElementById("loadText");
const loadFillEl = document.getElementById("loadFill");
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const cam = new THREE.PerspectiveCamera(46, 1, 0.05, 9000);

const K = PATH.map(([p, a, b]) => {
  const d = b.map((v, i) => v - a[i]);
  return [p, a, [Math.atan2(d[0], d[2]), Math.atan2(d[1], Math.hypot(d[0], d[2])), 0]];
});
for (let i = 1; i < K.length; i++) {
  const d = K[i][2][0] - K[i - 1][2][0];
  K[i][2][0] -= Math.round(d / 6.28318531) * 6.28318531;
}
const key = (u, d) => [...u.map(([p, ...v]) => [at(p), ...v]), ...d.map(([p, ...v]) => [down(p), ...v])];
const MOOD = key(
  [
    [0, 0.98, 0.35, 0.94],
    [0.15, 0.86, 0.38, 0.84],
    [0.24, 0.86, 0.38, 0.84],
    [0.3, 1.02, 0.42, 0.9],
    [0.385, 0.84, 0.42, 0.84],
    [0.43, 0.86, 0.42, 0.84],
    [0.48, 0.98, 0.42, 0.82],
    [0.6, 0.94, 0.5, 0.8],
    [0.7, 0.92, 0.46, 0.78],
    [0.82, 0.94, 0.4, 0.8],
  ],
  [
    [0.7, 0.94, 0.4, 0.8],
    [0.79, 0.94, 0.4, 0.8],
    [0.85, 1, 0.1, 0.95],
    [1, 1, 0.1, 0.95],
  ]
);
const FOCUS = key(
  [
    [0, 30, 0.3],
    [0.09, 5, 0.6],
    [0.15, 2, 1.5],
    [0.24, 1.1, 1.3],
    [0.285, 3, 0.8],
    [0.335, 3, 0.9],
    [0.385, 2, 1.5],
    [0.43, 1.6, 1.5],
    [0.475, 7, 0.7],
    [0.565, 10, 0.45],
    [0.67, 16, 0.35],
    [0.765, 18, 0.35],
    [0.82, 8, 0.5],
  ],
  [
    [0.7, 6, 0.7],
    [0.8, 5.2, 0.55],
    [0.87, 3, 0.8],
    [1, 4, 0.9],
  ]
);
const SHARP = [
  [NEST, at(0.12), at(0.15), at(0.24), at(0.27)],
  [WEB, at(0.35), at(0.385), at(0.435), at(0.46)],
];
const H2 = 14;
const look = new V3();
const ypr = new V3();

function along(p, c, o) {
  let i = 0;
  while (i < K.length - 2 && p > K[i + 1][0]) i++;
  const A = K[i], B = K[i + 1], h = B[0] - A[0];
  const u = Math.min(1, Math.max(0, (p - A[0]) / h));
  const sl = (a, b, k) => (b[c][k] - a[c][k]) / (b[0] - a[0]);
  const v = [0, 0, 0];
  for (let k = 0; k < 3; k++) {
    const d = sl(A, B, k);
    const lim = (a, b) => (a * b <= 0 ? 0 : (2 * a * b) / (a + b));
    const m0 = i ? lim(sl(K[i - 1], A, k), d) : d * 0.6;
    const m1 = K[i + 2] ? lim(d, sl(B, K[i + 2], k)) : d * 0.6;
    const u2 = u * u, u3 = u2 * u;
    v[k] = (2 * u3 - 3 * u2 + 1) * A[c][k] + (u3 - 2 * u2 + u) * h * m0 + (3 * u2 - 2 * u3) * B[c][k] + (u3 - u2) * h * m1;
  }
  return o.set(...v);
}

function aim(p, t) {
  along(p, 1, cam.position);
  along(p, 2, ypr);
  ypr.y += lift * (cam.aspect < 1 ? 1.28 : 1);
  const tall = cam.aspect < 1;
  const sea = Math.max(0, (p - 0.8) / 0.2);
  if (tall) ypr.x -= 0.15 * (1 - sea) * Math.min(1, sea * 9);
  const m = p > 0.5 ? 1 : 0.45;
  if (!calm.matches) {
    cam.position.x += 0.018 * m * Math.sin(t * 0.5);
    cam.position.y += 0.01 * m * Math.sin(t * 0.83);
  }
  const y = cam.position.y;
  const f = calm.matches ? 0 : Math.exp(-y * y * 14);
  if (f > 0.01) cam.position.y += World.swell(cam.position.x, cam.position.z, t) * f;
  look
    .set(Math.sin(ypr.x) * Math.cos(ypr.y), Math.sin(ypr.y), Math.cos(ypr.x) * Math.cos(ypr.y))
    .add(cam.position);
  cam.lookAt(look);
  if (!calm.matches) cam.rotateZ(0.004 * Math.sin(t * 0.4));
  const fov = tall ? 60 : 46;
  if (cam.fov !== fov) {
    cam.fov = fov;
    cam.updateProjectionMatrix();
    U.uPx.value = H / Math.tan((fov * Math.PI) / 360);
  }
}

const ramp = (a, b, x) => {
  x = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return x * x * (3 - 2 * x);
};
const keyed = (p, arr) => {
  let i = 0;
  while (i < arr.length - 2 && p > arr[i + 1][0]) i++;
  const u = Math.min(1, Math.max(0, (p - arr[i][0]) / (arr[i + 1][0] - arr[i][0])));
  return arr[i].slice(1).map((v, j) => v + (arr[i + 1][j + 1] - v) * u);
};

const LIFT = 0.46;
const aloft = new THREE.Scene();
let lift = LIFT;
let W = 0, H = 0, Q = 1, A, B;
const quadS = new THREE.Scene();
const quadC = new THREE.Camera();
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
quad.frustumCulled = false;
quadS.add(quad);

const pass = (f, u) =>
  new THREE.ShaderMaterial({ vertexShader: QUAD, fragmentShader: COMMON + f, uniforms: { ...U, ...u }, depthTest: false, depthWrite: false });
const IV = { value: new THREE.Matrix4() };
const VP = { value: new THREE.Matrix4() };
const res = U.uRes;
const tBlob = { value: null };
const water = pass(WATER, {
  tA: { value: null },
  tD: { value: null },
  uIV: IV,
  uVP: VP,
  uRes: res,
  tBlob,
  uFwd: { value: new V3() },
  uBeam: { value: new THREE.Vector2(0, 4) },
});
const finish = pass(FINISH, {
  tB: { value: null },
  uRes: res,
  uFocus: { value: new THREE.Vector2(4, 1) },
  uOut: { value: new THREE.Vector2() },
  uMood: { value: new V3(1, 0, 1) },
});

const FINE = [1.15e6, 1.7e6, 2.4e6];
let fine = 0, PX = FINE[0];

function size() {
  const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, 2);
  R.setPixelRatio(1);
  R.setSize(Math.round(w * d), Math.round(h * d), false);
  const k = Math.min(d, Math.sqrt(PX / (w * h))) * Q;
  W = Math.max(2, Math.round(w * k));
  H = Math.max(2, Math.round(h * k));
  if (A) {
    A.depthTexture.dispose();
    A.dispose();
    B.dispose();
  }
  const dt = new THREE.DepthTexture(W, H, THREE.FloatType);
  A = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4, depthTexture: dt, stencilBuffer: false });
  B = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  water.uniforms.tA.value = A.texture;
  water.uniforms.tD.value = Places.webDepth.value = dt;
  finish.uniforms.tB.value = B.texture;
  res.value.set(W, H);
  cam.aspect = w / h;
  cam.fov = 0;
}

function eye(p, t) {
  U.uT.value = t;
  aim(p, t);
  cam.updateMatrixWorld();
  const c = cam.position;
  U.uCam.value.copy(c);
  U.uHigh.value = ramp(3.2, 8.6, c.y);
  finish.uniforms.uMood.value.set(...keyed(p, MOOD));
  VP.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
  IV.value.copy(VP.value).invert();
  cam.getWorldDirection(water.uniforms.uFwd.value);
}

function above(t) {
  eye(0, t);
  water.uniforms.uBeam.value.x = 0;
  finish.uniforms.uFocus.value.set(...keyed(0, FOCUS));
  R.info.reset();
  R.setRenderTarget(A);
  R.clear();
  R.render(aloft, cam);
  quad.material = water;
  R.setRenderTarget(B);
  R.render(quadS, quadC);
  quad.material = finish;
  R.setRenderTarget(null);
  R.render(quadS, quadC);
}

function draw(p, t) {
  eye(p, t);
  const c = cam.position;
  const bn = ramp(at(0.1), at(0.16), p) * (1 - ramp(at(0.25), at(0.3), p));
  const bw = ramp(at(0.34), at(0.385), p) * (1 - ramp(at(0.43), at(0.47), p));
  water.uniforms.uBeam.value.set(bn * 0.085 + bw * 0.035, bn > bw ? 3.2 : 4);
  const under = p > 0.79;
  for (const f of World.fishes()) f.visible = under;
  World.specks.visible = under;
  if (!calm.matches) World.dip(c, t);
  if (under) World.swim(t);
  World.cull(c);
  country.visible = U.uHigh.value > 0;
  bird.show(p > at(0.06) && p < at(0.31));
  const F = keyed(p, FOCUS);
  for (const [o, a, b, d, e] of SHARP) {
    const w = ramp(a, b, p) * (1 - ramp(d, e, p));
    if (w > 0) F[0] += (Math.hypot(o[0] - c.x, o[1] - c.y, o[2] - c.z) - F[0]) * w;
  }
  finish.uniforms.uFocus.value.set(...F);
  R.info.reset();
  R.setRenderTarget(A);
  R.clear();
  R.render(scene, cam);
  const over = c.y > 9.2 && c.z < -30;
  fallOver.value = over ? 1 : 0;
  if (!over && c.z > -34) R.render(fallScene, cam);
  quad.material = water;
  R.setRenderTarget(B);
  R.render(quadS, quadC);
  if (over && c.z > -75 && U.uHigh.value > 0.9) R.render(fallScene, cam);
  quad.material = finish;
  R.setRenderTarget(null);
  R.render(quadS, quadC);
  if (p > at(0.3) && p < at(0.47)) {
    const k = canvas.height / H, x = U.uPx.value;
    U.uPx.value = x * k;
    res.value.set(canvas.width, canvas.height);
    R.render(webScene, cam);
    U.uPx.value = x;
    res.value.set(W, H);
  }
}

function bakeShadow(tex, mtx, h, w, hw, hh, atPos) {
  const rt = new THREE.WebGLRenderTarget(w, h, { depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType) });
  const c = new THREE.OrthographicCamera(-hw, hw, hh, -hh, atPos[4] || 1, atPos[5] || 130);
  c.up.set(0, 0, -1);
  c.position.copy(World.sun).multiplyScalar(atPos[3]).add(new V3(atPos[0], atPos[1], atPos[2]));
  c.lookAt(atPos[0], atPos[1], atPos[2]);
  c.updateMatrixWorld();
  U.uMode.value = 1;
  country.visible = false;
  R.setRenderTarget(rt);
  R.clear();
  R.render(scene, c);
  R.setRenderTarget(null);
  U.uMode.value = 0;
  tex.value = rt.depthTexture;
  mtx.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse);
}

const beats = [...document.querySelectorAll("#about-hero .ab-nature-beat")];
const hint = document.getElementById("hint");
let pos = 0, last = 0, slow = 0;
let heroVisible = true;

if (heroTrack) {
  const io = new IntersectionObserver(
    ([entry]) => {
      heroVisible = entry.isIntersecting;
    },
    { rootMargin: "120px 0px" }
  );
  io.observe(heroTrack);
}

// Progress 0..1 scoped cleanly to #about-hero so sections below scroll naturally!
const goal = () => {
  if (!heroTrack) return 0;
  const rect = heroTrack.getBoundingClientRect();
  const span = Math.max(1, heroTrack.offsetHeight - innerHeight);
  return Math.max(0, Math.min(1, -rect.top / span));
};

function words(p) {
  for (const s of beats) {
    const a = +s.dataset.a;
    const b = +s.dataset.b;
    s.style.opacity = Math.max(0, (a == 0 ? 1 : Math.min(1, (p - a) / 0.015)) * Math.min(1, (b - p) / 0.015));
  }
  if (hint) hint.style.opacity = open && lift < LIFT * 0.96 && p < 0.012 ? 1 : 0;
}

let most = FINE.length - 1, easy = 0;
function pace(raw, still) {
  const set = (n) => {
    fine = n;
    PX = FINE[n];
    slow = easy = 0;
    size();
  };
  if (fine) {
    slow = raw > 0.026 ? slow + 1 : Math.max(0, slow - 0.5);
    if (slow > 10) {
      most = fine - 1;
      return set(most);
    }
  } else {
    slow = raw > 0.036 ? slow + 1 : Math.max(0, slow - 0.5);
    if (slow > 20 && Q > 0.6) {
      Q *= 0.88;
      most = slow = 0;
      return size();
    }
  }
  easy = raw < 0.0205 ? easy + 1 : Math.max(0, easy - 4);
  if (easy > 180 && still && fine < most && canvas.width * canvas.height > PX * 1.1) set(fine + 1);
}

let clock = 20, open = false, since = 0, rush = false;
const ease = (x) => x * x * (3 - 2 * x);

function loop(n) {
  requestAnimationFrame(loop);
  const raw = (n - last) / 1000;
  const dt = Math.min(0.1, raw);
  last = n;
  shown = performance.now();
  if (document.hidden || !heroVisible) return;
  const t = calm.matches ? 20 : (clock += dt);
  if (!open) {
    above(t);
    words(0);
    return;
  }
  if (lift > 0) {
    since += Math.min(dt, 0.05);
    lift = calm.matches ? 0 : LIFT * (1 - ease(Math.min(1, since / (rush ? 2.4 : 4.2))));
    if (goal() > 0.004) rush = true;
    Places.flock.value = lift > 0 ? ease(Math.min(1, since / 2.4)) : 1;
  }
  const g = goal();
  const step = (g - pos) * (calm.matches ? 1 : 1 - Math.exp(-dt * 4));
  const top = rush ? dt * 0.1 * (1 - lift / LIFT) : 1;
  pos += calm.matches ? step : Math.max(-1, Math.min(top, step));
  if (lift <= 0 && Math.abs(g - pos) < 0.012) rush = false;
  if (raw < 0.25 && lift <= 0) pace(raw, Math.abs(g - pos) < 0.0005);
  draw(pos, t);
  words(pos);
}

let shown = 0;
const breathe = () =>
  new Promise((r) => {
    const c = new MessageChannel();
    c.port1.onmessage = r;
    const go = () => c.port2.postMessage(0);
    if (document.hidden || performance.now() - shown < 40) return go();
    requestAnimationFrame(go);
    setTimeout(go, 50);
  });
const held = (fn) => {
  const l = lift;
  lift = 0;
  fn();
  lift = l;
  above(U.uT.value);
};

(async () => {
  size();
  addEventListener("resize", () => {
    size();
    if (!open) above(U.uT.value);
  });
  aloft.add(World.dome());
  const pre = new THREE.Scene();
  for (const m of [water, finish]) {
    const q = new THREE.Mesh(quad.geometry, m);
    q.frustumCulled = false;
    pre.add(q);
  }
  const lens = Promise.all([R.compileAsync(aloft, cam), R.compileAsync(pre, quadC)]);
  await skyReady;
  U.tSky.value = sky(World.sun);
  await lens;
  R.setClearColor(0, 0);
  requestAnimationFrame(loop);
  document.body.classList.add("sky");

  const S = Gen.blank(), F = Far.blank();
  const T = { noise: U.tNoise.value, stones_c: S.stones.textures[0], stones_n: S.stones.textures[1] };
  for (const o of [S, F]) for (const k in o) if (k != "stones") T[k] = o[k].texture;
  const keys = Object.keys(Gen.SURF);
  const soon = Object.fromEntries(["stones", ...keys].map((k) => [k, Gen.prepare(k)]));
  const far = Far.prepare(R, T, World.sun);
  let done = 0;
  const all = 44;
  const tick = async () => {
    const pct = Math.min(99, Math.round((100 * ++done) / all));
    if (loadTextEl) loadTextEl.textContent = `Loading ${pct}%`;
    if (loadFillEl) loadFillEl.style.width = `${pct}%`;
    await breathe();
  };
  await soon.stones;
  T.D = Gen.makeStones(S);
  await tick();
  U.tForest.value = T.forest;
  U.tGobo.value = T.tree_a;
  let G, TR;
  for (const f of [
    () => { G = grow(T); },
    () => World.stones(T.D, T),
    () => { T.blob = tBlob.value = World.contactMap(); },
    () => World.ground(T, T.blob),
    () => World.plants(G, T),
    () => World.rocksAndWood(G, T),
    () => World.trees(T),
    () => World.ribbons(),
    () => World.fish(),
    () => World.drift(),
    () => tree(T),
    () => Places.floor(G, T),
    () => Places.falls(G, T),
    () => Places.nest(G, T),
    () => World.moreFish(),
    () => bird(),
    () => Places.sky(G, T),
    () => { TR = Far.trees(); },
  ]) {
    f();
    await tick();
  }
  const ready = Promise.all([scene, fallScene, webScene].map((s) => R.compileAsync(s, cam)));
  for (const k of keys) {
    await soon[k];
    Gen.make(k, S);
    await tick();
  }
  await far;
  for (const f of Far.cards(R, T, TR, F)) {
    f();
    await tick();
  }
  Far.forest(R, T, TR, F.forest);
  for (const k in F) Gen.settle(R, F[k]);
  R.setClearColor(0, 0);
  await tick();
  await ready;
  Gen.done();
  World.all.forEach((I) => (I.visible = (I.userData.far || 99) != 5.5 && I.userData.from != 11));
  for (const a of [
    [U.tShadow, U.uSM, 4096, 2048, 11, 24, [0.5, 0, -13, 42]],
    [U.tShadow2, U.uSM2, 4096, 2048, 17, 30, [1, H2, -60, 60]],
    [U.tShadow3, U.uSM3, 2048, 2048, 0.34, 0.34, [NEST[0], NEST[1] + 0.04, NEST[2], 2.2, 0.3, 4.3]],
  ]) {
    bakeShadow(...a);
    await tick();
  }
  for (let i = 0; i < 8; i++) {
    held(() => {
      for (let p = i * 0.125; p < (i + 1) * 0.125 - 0.001; p += 0.0417) draw(p, U.uT.value);
    });
    await tick();
  }
  open = true;
  if (loadTextEl) loadTextEl.textContent = "Loading 100%";
  if (loadFillEl) loadFillEl.style.width = "100%";
  document.body.classList.add("nature-ready");
  if (loadEl) loadEl.style.opacity = 0;
})().catch((e) => {
  if (loadTextEl) loadTextEl.textContent = "This world could not open in this browser.";
  console.error(e);
});
