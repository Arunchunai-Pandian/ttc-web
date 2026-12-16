/**
 * Creative Content Studio — HelloVibe-Style 2D Rigid-Body Physics Hero
 * --------------------------------------------------------------------------
 * - Pure #000000 stage + Pure #FFFFFF Poppins typography
 * - Stage 0: Giant "C R E A T E" upright & aligned across the upper viewport
 * - Stage 1 (Scroll 1): All 6 giant letters detach, tumble, collide & pile up
 * - Stages 2-4 (Scrolls 2-4): 12 numbered words rain down in 3 waves of 4:
 *     Wave 1: 01 THINK · 02 IMAGINE · 03 STORYTELLING · 04 COPYWRITING
 *     Wave 2: 05 CAMPAIGNS · 06 BRAND VOICE · 07 CONTENT · 08 CONNECT
 *     Wave 3: 09 ENGAGE · 10 INSPIRE · 11 CONVERT · 12 IMPACT
 * - Zero-dependency 2D OBB SAT rigid-body physics (gravity, bounce, torque,
 *   friction, floor/wall collisions, cursor grab/drag/fling, smooth "Clean up")
 * - Unified Inertia-Rejecting Gesture Scroll Engine (matches Homepage, Branding & Experience Studios)
 */

const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const WORD_WAVES = [
  ["IDEAS", "STORIES", "IMPACT", "THINK", "IMAGINE", "INSPIRE", "INNOVATE"],
  ["STORYTELLING", "COPYWRITING", "BRAINSTORM", "CONCEPTUALIZE", "NARRATIVE", "EXPRESSION", "ENGAGEMENT"],
  ["CAMPAIGNS", "BRAND VOICE", "CONTENT", "CONNECT", "ENGAGE", "CONVERT"],
];

const MAX_STAGE = 1 + WORD_WAVES.length; // 0 (upright), 1 (CREATE falls), 2-4 (waves 1-3)

/* ==========================================================================
   1. Shared Monochrome Dropdown Navigation (Consistent Across All Pages)
   ========================================================================== */
function initDropdownNav() {
  const dropdownItems = Array.from(document.querySelectorAll(".nav-item.has-dropdown"));

  function closeAll(exceptItem = null) {
    dropdownItems.forEach((item) => {
      if (item === exceptItem) return;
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
      closeAll(willOpen ? item : null);
      item.classList.toggle("is-open", willOpen);
      trigger.setAttribute("aria-expanded", String(willOpen));
    });

    item.addEventListener("mouseenter", () => {
      closeAll(item);
      trigger.setAttribute("aria-expanded", "true");
    });

    item.addEventListener("mouseleave", () => {
      if (!item.classList.contains("is-open")) {
        trigger.setAttribute("aria-expanded", "false");
      }
    });
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".nav-item.has-dropdown")) {
      closeAll();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeAll();
    }
  });
}

/* ==========================================================================
   2. 2D OBB Rigid-Body Physics Solver (SAT + Impulse + Torque + Friction)
   ========================================================================== */
function getOBBCorners(b) {
  const c = Math.cos(b.angle);
  const s = Math.sin(b.angle);
  const ux = c * b.hw;
  const uy = s * b.hw;
  const vx = -s * b.hh;
  const vy = c * b.hh;
  return [
    { x: b.x - ux - vx, y: b.y - uy - vy },
    { x: b.x + ux - vx, y: b.y + uy - vy },
    { x: b.x + ux + vx, y: b.y + uy + vy },
    { x: b.x - ux + vx, y: b.y - uy + vy },
  ];
}

function projectCorners(corners, ax, ay) {
  let min = corners[0].x * ax + corners[0].y * ay;
  let max = min;
  for (let i = 1; i < 4; i++) {
    const p = corners[i].x * ax + corners[i].y * ay;
    if (p < min) min = p;
    if (p > max) max = p;
  }
  return { min, max };
}

function resolveOBBCollision(a, b) {
  // Fast broad-phase circle check
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const rSum = a.radius + b.radius;
  if (dx * dx + dy * dy > rSum * rSum) return;

  const cornersA = getOBBCorners(a);
  const cornersB = getOBBCorners(b);

  const ca = Math.cos(a.angle);
  const sa = Math.sin(a.angle);
  const cb = Math.cos(b.angle);
  const sb = Math.sin(b.angle);

  const axes = [
    { x: ca, y: sa },
    { x: -sa, y: ca },
    { x: cb, y: sb },
    { x: -sb, y: cb },
  ];

  let minOverlap = Infinity;
  let nx = 0;
  let ny = 0;
  let bestAxisIdx = 0;

  for (let i = 0; i < 4; i++) {
    const ax = axes[i].x;
    const ay = axes[i].y;
    const pA = projectCorners(cornersA, ax, ay);
    const pB = projectCorners(cornersB, ax, ay);
    const overlap = Math.min(pA.max, pB.max) - Math.max(pA.min, pB.min);
    if (overlap <= 0) return;
    if (overlap < minOverlap) {
      minOverlap = overlap;
      nx = ax;
      ny = ay;
      bestAxisIdx = i;
    }
  }

  // Ensure normal points from A -> B
  if (dx * nx + dy * ny < 0) {
    nx = -nx;
    ny = -ny;
  }

  // Find deepest contact vertex (or average of two near-equal vertices for flat edges)
  let contactX = 0;
  let contactY = 0;
  let count = 0;

  if (bestAxisIdx < 2) {
    // Reference face on A, incident vertex on B (minimum projection along normal)
    let minProj = Infinity;
    for (let i = 0; i < 4; i++) {
      const p = cornersB[i].x * nx + cornersB[i].y * ny;
      if (p < minProj) minProj = p;
    }
    for (let i = 0; i < 4; i++) {
      const p = cornersB[i].x * nx + cornersB[i].y * ny;
      if (p <= minProj + 2.5) {
        contactX += cornersB[i].x;
        contactY += cornersB[i].y;
        count++;
      }
    }
  } else {
    // Reference face on B, incident vertex on A (maximum projection along normal)
    let maxProj = -Infinity;
    for (let i = 0; i < 4; i++) {
      const p = cornersA[i].x * nx + cornersA[i].y * ny;
      if (p > maxProj) maxProj = p;
    }
    for (let i = 0; i < 4; i++) {
      const p = cornersA[i].x * nx + cornersA[i].y * ny;
      if (p >= maxProj - 2.5) {
        contactX += cornersA[i].x;
        contactY += cornersA[i].y;
        count++;
      }
    }
  }

  contactX /= Math.max(1, count);
  contactY /= Math.max(1, count);

  const invMassSum = a.invMass + b.invMass;
  if (invMassSum <= 0) return;

  // Positional correction (prevents sinking in dense stacks)
  const slop = 0.45;
  const percent = 0.58;
  const corrMag = (Math.max(minOverlap - slop, 0) / invMassSum) * percent;
  a.x -= nx * corrMag * a.invMass;
  a.y -= ny * corrMag * a.invMass;
  b.x += nx * corrMag * b.invMass;
  b.y += ny * corrMag * b.invMass;

  // Relative velocity at contact point
  const rAx = contactX - a.x;
  const rAy = contactY - a.y;
  const rBx = contactX - b.x;
  const rBy = contactY - b.y;

  const vAx = a.vx - a.av * rAy;
  const vAy = a.vy + a.av * rAx;
  const vBx = b.vx - b.av * rBy;
  const vBy = b.vy + b.av * rBx;

  const rvx = vBx - vAx;
  const rvy = vBy - vAy;
  const velAlongNormal = rvx * nx + rvy * ny;
  if (velAlongNormal > 0) return;

  const rACrossN = rAx * ny - rAy * nx;
  const rBCrossN = rBx * ny - rBy * nx;
  const denom = invMassSum + rACrossN * rACrossN * a.invI + rBCrossN * rBCrossN * b.invI;

  // Natural bounce & sliding friction so letters & words tumble, clip corners, and settle organically
  const restitution = Math.abs(velAlongNormal) < 60 ? 0.0 : 0.34;
  const j = (-(1 + restitution) * velAlongNormal) / denom;
  const impX = j * nx;
  const impY = j * ny;

  a.vx -= impX * a.invMass;
  a.vy -= impY * a.invMass;
  a.av -= rACrossN * j * a.invI;

  b.vx += impX * b.invMass;
  b.vy += impY * b.invMass;
  b.av += rBCrossN * j * b.invI;

  // Tangential Coulomb friction
  let tx = rvx - velAlongNormal * nx;
  let ty = rvy - velAlongNormal * ny;
  const tLen = Math.hypot(tx, ty);
  if (tLen > 0.001) {
    tx /= tLen;
    ty /= tLen;
    const rACrossT = rAx * ty - rAy * tx;
    const rBCrossT = rBx * ty - rBy * tx;
    const tDenom = invMassSum + rACrossT * rACrossT * a.invI + rBCrossT * rBCrossT * b.invI;
    let jt = -(rvx * tx + rvy * ty) / tDenom;
    const mu = 0.36;
    const maxJt = j * mu;
    jt = Math.max(-maxJt, Math.min(maxJt, jt));

    const fImpX = jt * tx;
    const fImpY = jt * ty;
    a.vx -= fImpX * a.invMass;
    a.vy -= fImpY * a.invMass;
    a.av -= rACrossT * jt * a.invI;

    b.vx += fImpX * b.invMass;
    b.vy += fImpY * b.invMass;
    b.av += rBCrossT * jt * b.invI;
  }
}

function resolveWorldBounds(b, wallLeft, wallRight, floorY) {
  const corners = getOBBCorners(b);

  // 1. Floor collision
  let maxPenY = 0;
  let cX = 0;
  let cY = 0;
  let hits = 0;
  for (let i = 0; i < 4; i++) {
    const pen = corners[i].y - floorY;
    if (pen > maxPenY) maxPenY = pen;
  }
  if (maxPenY > 0) {
    for (let i = 0; i < 4; i++) {
      if (corners[i].y >= floorY + maxPenY - 2.5) {
        cX += corners[i].x;
        cY += corners[i].y;
        hits++;
      }
    }
    cX /= hits;
    cY /= hits;
    b.y -= maxPenY;

    const rx = cX - b.x;
    const ry = cY - b.y;
    const vx = b.vx - b.av * ry;
    const vy = b.vy + b.av * rx;

    if (vy > 0) {
      const rCrossN = rx * -1; // normal (0, -1) -> r x n = -rx
      const denom = b.invMass + rCrossN * rCrossN * b.invI;
      const restitution = vy < 70 ? 0.0 : 0.36;
      const j = ((1 + restitution) * vy) / denom;
      b.vy -= j * b.invMass;
      b.av += rCrossN * j * b.invI;

      // Floor friction (light enough for natural tipping & sliding)
      const rCrossT = -ry; // tangent (1, 0) -> r x t = -ry
      const tDenom = b.invMass + rCrossT * rCrossT * b.invI;
      let jt = -vx / tDenom;
      const maxJt = j * 0.38;
      jt = Math.max(-maxJt, Math.min(maxJt, jt));
      b.vx += jt * b.invMass;
      b.av += rCrossT * jt * b.invI;
    }
  }

  // 2. Left & Right Wall Collisions
  const updated = maxPenY > 0 ? getOBBCorners(b) : corners;
  let minX = Infinity;
  let maxX = -Infinity;
  for (let i = 0; i < 4; i++) {
    if (updated[i].x < minX) minX = updated[i].x;
    if (updated[i].x > maxX) maxX = updated[i].x;
  }

  if (minX < wallLeft) {
    b.x += wallLeft - minX;
    if (b.vx < 0) {
      b.vx = -b.vx * 0.42;
      b.av += (Math.random() - 0.5) * 0.6;
    }
  } else if (maxX > wallRight) {
    b.x -= maxX - wallRight;
    if (b.vx > 0) {
      b.vx = -b.vx * 0.42;
      b.av += (Math.random() - 0.5) * 0.6;
    }
  }
}

/* ==========================================================================
   3. Creative Content Studio Physics Hero & Unified Gesture Scroll Engine
   ========================================================================== */
function initCreativeContentHero() {
  const heroEl = document.getElementById("ccHero");
  const stageEl = document.getElementById("ccStage");
  const wordsLayer = document.getElementById("ccWordsLayer");
  const letterEls = Array.from(document.querySelectorAll(".cc-letter"));
  const cleanupBtn = document.getElementById("ccCleanupBtn");
  const scrollCue = document.getElementById("ccScrollCue");
  const scrollLabel = document.getElementById("ccScrollLabel");
  const introCopyEl = document.getElementById("ccIntroCopy");
  const introExploreBtn = document.getElementById("ccIntroExplore");
  const stageDots = Array.from(document.querySelectorAll(".cc-stage-dot"));

  if (!heroEl || !stageEl || !letterEls.length) return;

  const bodies = [];
  const letterBodies = [];
  const waveBodies = [[], [], []]; // 3 waves of 4 words

  let currentStage = 0; // 0..4
  let pendingTimers = [];
  let draggedBody = null;
  let dragPointerId = null;
  let dragTargetX = 0;
  let dragTargetY = 0;
  let dragOffsetX = 0;
  let dragOffsetY = 0;
  let dragVelX = 0;
  let dragVelY = 0;
  let lastDragTime = 0;

  // Unified Inertia-Rejecting Wheel Classifier (Exact match to Branding Studio & Experience Studio)
  let wheelLockUntil = 0;
  let lastWheelAt = 0;
  let lastWheelAbsDelta = 0;
  let lastWheelDir = 0;

  function createBody(el, { type, waveIdx = -1, x, y, w, h, padX = 0.45, padY = 0.44 }) {
    const hw = Math.max(12, w * padX);
    const hh = Math.max(12, h * padY);
    const area = Math.max(400, 4 * hw * hh);
    const mass = area / 6000;
    const inertia = (mass * (4 * hw * hw + 4 * hh * hh)) / 12;

    return {
      el,
      type,
      waveIdx,
      w,
      h,
      hw,
      hh,
      radius: Math.hypot(hw, hh),
      x,
      y,
      homeX: x,
      homeY: y,
      vx: 0,
      vy: 0,
      angle: 0,
      av: 0,
      mass,
      invMass: 1 / mass,
      invI: 1 / inertia,
      mode: "home", // "home" | "dynamic" | "returning"
    };
  }

  function renderBody(b) {
    const tx = b.x - b.w * 0.5;
    const ty = b.y - b.h * 0.5;
    b.el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotate(${b.angle.toFixed(4)}rad)`;
  }

  /* Measure and auto-scale giant "C R E A T E" edge-to-edge across the full viewport */
  function layoutCreateLetters(resetToHome = false) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const edgePad = Math.max(16, Math.min(36, vw * 0.022));
    const targetRowW = vw - edgePad * 2;

    // Fit font-size dynamically so all 6 letters span ~95% of full screen width
    const probeSize = Math.min(460, Math.max(88, vw * 0.25));
    letterEls.forEach((el) => {
      el.style.fontSize = `${probeSize}px`;
    });

    const probeWidths = letterEls.map((el) => el.getBoundingClientRect().width || 140);
    const probeSum = probeWidths.reduce((s, w) => s + w, 0);
    const fittedSize = Math.min(
      vh * 0.44,
      Math.max(76, probeSize * ((targetRowW * 0.96) / Math.max(1, probeSum)))
    );

    letterEls.forEach((el) => {
      el.style.fontSize = `${fittedSize.toFixed(1)}px`;
    });

    const rects = letterEls.map((el) => {
      const r = el.getBoundingClientRect();
      return { w: r.width || 140, h: r.height || 200 };
    });

    const totalLetterW = rects.reduce((sum, r) => sum + r.w, 0);
    const extraGap = Math.max(-4, Math.min(18, (targetRowW - totalLetterW) / Math.max(1, letterEls.length - 1)));
    const rowW = totalLetterW + extraGap * (letterEls.length - 1);
    const maxLetterH = Math.max(...rects.map((r) => r.h));

    let cursorX = (vw - rowW) * 0.5;
    // Frame monumental CREATE cleanly in upper-middle so Stage 0 copy sits balanced right beneath it
    const topY = Math.max(96, Math.min(vh * 0.16, vh * 0.52 - maxLetterH));

    // Position Stage 0 intro copy right beneath the bottom edge of CREATE
    if (introCopyEl) {
      const copyTop = Math.min(vh - 185, topY + maxLetterH + Math.max(26, vh * 0.045));
      introCopyEl.style.top = `${Math.round(copyTop)}px`;
    }

    letterEls.forEach((el, i) => {
      const { w, h } = rects[i];
      const cx = cursorX + w * 0.5;
      const cy = topY + h * 0.5;
      cursorX += w + extraGap;

      if (!letterBodies[i]) {
        const body = createBody(el, { type: "letter", x: cx, y: cy, w, h, padX: 0.44, padY: 0.42 });
        letterBodies[i] = body;
        bodies.push(body);
        attachDragHandlers(body);
        renderBody(body);
      } else {
        const body = letterBodies[i];
        body.w = w;
        body.h = h;
        body.hw = Math.max(14, w * 0.44);
        body.hh = Math.max(14, h * 0.42);
        body.radius = Math.hypot(body.hw, body.hh);
        body.homeX = cx;
        body.homeY = cy;
        if (resetToHome || body.mode === "home") {
          body.x = cx;
          body.y = cy;
          body.angle = 0;
          body.vx = 0;
          body.vy = 0;
          body.av = 0;
          renderBody(body);
        }
      }
    });
  }

  /* Pointer Grab, Drag & Fling on Any Fallen Letter or Word */
  function attachDragHandlers(body) {
    body.el.addEventListener("pointerdown", (e) => {
      if (body.mode !== "dynamic" || !e.isPrimary || e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      draggedBody = body;
      dragPointerId = e.pointerId;
      body.el.setPointerCapture(e.pointerId);
      body.el.classList.add("is-dragging");
      dragTargetX = e.clientX;
      dragTargetY = e.clientY;
      dragOffsetX = body.x - e.clientX;
      dragOffsetY = body.y - e.clientY;
      dragVelX = 0;
      dragVelY = 0;
      lastDragTime = performance.now();
    });
  }

  window.addEventListener(
    "pointermove",
    (e) => {
      if (!draggedBody || e.pointerId !== dragPointerId) return;
      const now = performance.now();
      const dt = Math.max(0.004, (now - lastDragTime) / 1000);
      lastDragTime = now;
      const nextX = e.clientX;
      const nextY = e.clientY;
      dragVelX = dragVelX * 0.45 + ((nextX - dragTargetX) / dt) * 0.55;
      dragVelY = dragVelY * 0.45 + ((nextY - dragTargetY) / dt) * 0.55;
      dragTargetX = nextX;
      dragTargetY = nextY;
    },
    { passive: true }
  );

  function releaseDrag(e) {
    if (!draggedBody || (e && e.pointerId !== dragPointerId)) return;
    draggedBody.el.classList.remove("is-dragging");
    draggedBody.vx = Math.max(-1400, Math.min(1400, dragVelX * 0.65));
    draggedBody.vy = Math.max(-1400, Math.min(1400, dragVelY * 0.65));
    draggedBody.av = Math.max(-5, Math.min(5, dragVelX * 0.0025));
    draggedBody = null;
    dragPointerId = null;
  }

  window.addEventListener("pointerup", releaseDrag, { passive: true });
  window.addEventListener("pointercancel", releaseDrag, { passive: true });
  window.addEventListener("blur", () => releaseDrag(null));

  function clearPendingTimers() {
    pendingTimers.forEach((id) => window.clearTimeout(id));
    pendingTimers = [];
  }

  /* Release Giant "C R E A T E" With Natural Randomized Break-Away & Organic Tumble */
  function dropCreateLetters() {
    // Shuffle release order so letters break loose organically instead of a mechanical 1-2-3-4-5-6 row
    const order = letterBodies.map((_, idx) => idx);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }

    order.forEach((letterIdx, rank) => {
      const b = letterBodies[letterIdx];
      const delay = REDUCED_MOTION ? 0 : rank * (22 + Math.random() * 26);
      const id = window.setTimeout(() => {
        if (currentStage < 1) return;
        b.mode = "dynamic";
        b.el.classList.add("is-draggable");
        // Natural asymmetrical sideways impulse, slight lift/drop variance & rotational tumble
        b.vx = (Math.random() - 0.5) * 320;
        b.vy = -45 + Math.random() * 145;
        b.av = (Math.random() < 0.5 ? -1 : 1) * (1.1 + Math.random() * 2.6);
      }, delay);
      pendingTimers.push(id);
    });
  }

  /* Drop a Wave of 4 Unnumbered Pure-White Words From Truly Random Positions */
  function spawnWordWave(waveIdx) {
    const items = WORD_WAVES[waveIdx];
    if (!items || waveBodies[waveIdx].length > 0) return;

    const vw = window.innerWidth;

    items.forEach((label) => {
      const delay = REDUCED_MOTION ? 0 : Math.random() * 260;
      const id = window.setTimeout(() => {
        if (currentStage < waveIdx + 2) return;

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "cc-word";
        btn.setAttribute("aria-label", label);
        btn.textContent = label;
        wordsLayer.appendChild(btn);

        const rect = btn.getBoundingClientRect();
        const w = rect.width || 200;
        const h = rect.height || 36;

        // Truly random X position anywhere across the full viewport width + random drop height & tilt
        const minX = w * 0.5 + 24;
        const maxX = Math.max(minX + 10, vw - w * 0.5 - 24);
        const spawnX = minX + Math.random() * (maxX - minX);
        const spawnY = -50 - Math.random() * 290;

        const body = createBody(btn, {
          type: "word",
          waveIdx,
          x: spawnX,
          y: spawnY,
          w,
          h,
          padX: 0.47,
          padY: 0.44,
        });

        body.angle = (Math.random() - 0.5) * 0.95; // random organic tilt (~±27 deg)
        body.vx = (Math.random() - 0.5) * 280;
        body.vy = 60 + Math.random() * 190;
        body.av = (Math.random() - 0.5) * 3.4;
        body.mode = "dynamic";

        if (REDUCED_MOTION) {
          body.y = window.innerHeight - 105 - waveIdx * 52 - Math.random() * 44;
          body.angle = (Math.random() - 0.5) * 0.25;
          body.vy = 0;
          body.vx = 0;
          body.av = 0;
        }

        bodies.push(body);
        waveBodies[waveIdx].push(body);
        attachDragHandlers(body);
        renderBody(body);
      }, delay);
      pendingTimers.push(id);
    });
  }

  /* Cleanly Remove a Dropped Wave (When Scrolling Back Up or Cleaning Up) */
  function removeWordWave(waveIdx) {
    const list = waveBodies[waveIdx];
    if (!list || !list.length) return;

    list.forEach((b) => {
      if (draggedBody === b) releaseDrag(null);
      b.el.classList.add("is-removing");
      const idx = bodies.indexOf(b);
      if (idx !== -1) bodies.splice(idx, 1);
      window.setTimeout(() => b.el.remove(), 340);
    });
    waveBodies[waveIdx] = [];
  }

  /* Smoothly Restore "C R E A T E" Upright & Clear All Dropped Words */
  function restoreCreateHome() {
    clearPendingTimers();
    if (draggedBody) releaseDrag(null);

    for (let w = 0; w < waveBodies.length; w++) {
      removeWordWave(w);
    }

    letterBodies.forEach((b) => {
      b.vx = 0;
      b.vy = 0;
      b.av = 0;
      b.el.classList.remove("is-draggable", "is-dragging");
      if (REDUCED_MOTION) {
        b.x = b.homeX;
        b.y = b.homeY;
        b.angle = 0;
        b.mode = "home";
        renderBody(b);
      } else {
        b.mode = "returning";
      }
    });
  }

  function updateHud() {
    heroEl.dataset.stage = String(currentStage);
    cleanupBtn?.classList.toggle("is-visible", currentStage >= 1);

    stageDots.forEach((dot, idx) => {
      dot.classList.toggle("is-active", idx === currentStage);
    });

    if (scrollLabel && scrollCue) {
      if (currentStage === 0) {
        scrollLabel.textContent = "Scroll to drop";
        scrollCue.classList.remove("is-complete");
      } else if (currentStage < MAX_STAGE) {
        scrollLabel.textContent = "Scroll for more";
        scrollCue.classList.remove("is-complete");
      } else {
        scrollLabel.textContent = "Scroll to continue";
        scrollCue.classList.remove("is-complete");
      }
    }
  }

  /* Choreographed Stage Transition Controller (0..4) */
  function goToStage(nextStage) {
    const target = Math.max(0, Math.min(MAX_STAGE, nextStage));
    if (target === currentStage) return;

    const prev = currentStage;
    currentStage = target;
    wheelLockUntil = performance.now() + 620;

    if (target > prev) {
      // Stepping forward
      for (let s = prev + 1; s <= target; s++) {
        if (s === 1) {
          dropCreateLetters();
        } else {
          spawnWordWave(s - 2);
        }
      }
    } else {
      // Stepping backward
      if (target === 0) {
        restoreCreateHome();
      } else {
        for (let s = prev; s > target; s--) {
          if (s >= 2) removeWordWave(s - 2);
        }
      }
    }

    updateHud();
  }

  /* ----------------------------------------------------------------------
     Page-Level Choreography: Hero (physics) <-> Our Approach <-> Footer
     Same quartic ease-out glide + inertia-rejecting gesture lock used by
     Homepage, Branding & Experience Studios.
     ---------------------------------------------------------------------- */
  const siteHeader = document.getElementById("siteHeader");
  const approachEl = document.getElementById("approach");
  const apGlyphs = document.getElementById("ccApGlyphs");
  const PAGE_COUNT = 3; // 0 hero, 1 approach, 2 footer
  let pageIdx = 0;
  let pageScrollRaf = null;

  function pageTargetY(idx) {
    return Math.round(idx * window.innerHeight);
  }

  function applyPageState() {
    document.body.classList.toggle("is-past-hero", pageIdx > 0);
    siteHeader?.classList.toggle("is-on-light", pageIdx === 1);
    approachEl?.classList.toggle("is-in", pageIdx === 1);
  }

  function glideTo(targetY, durationMs = 820) {
    if (pageScrollRaf !== null) cancelAnimationFrame(pageScrollRaf);
    const startY = window.scrollY;
    const dist = targetY - startY;
    if (Math.abs(dist) < 2 || REDUCED_MOTION) {
      window.scrollTo({ top: targetY, behavior: "instant" });
      pageScrollRaf = null;
      return;
    }
    const t0 = performance.now();
    function step(now) {
      const t = Math.min(1, (now - t0) / durationMs);
      const eased = 1 - Math.pow(1 - t, 4);
      window.scrollTo({ top: startY + dist * eased, behavior: "instant" });
      if (t < 1) pageScrollRaf = requestAnimationFrame(step);
      else pageScrollRaf = null;
    }
    pageScrollRaf = requestAnimationFrame(step);
  }

  function goToPage(nextIdx) {
    const target = Math.max(0, Math.min(PAGE_COUNT - 1, nextIdx));
    if (target === pageIdx) return;
    pageIdx = target;
    wheelLockUntil = performance.now() + 980;
    if (draggedBody) releaseDrag(null);
    applyPageState();
    glideTo(pageTargetY(pageIdx), 840);
  }

  /* One unified step: physics stages first, then page-to-page glides */
  function navigate(dir) {
    if (pageIdx === 0) {
      if (dir > 0 && currentStage === MAX_STAGE) goToPage(1);
      else goToStage(currentStage + dir);
    } else {
      goToPage(pageIdx + dir);
    }
  }

  window.addEventListener("resize", () => {
    if (pageIdx > 0) window.scrollTo({ top: pageTargetY(pageIdx), behavior: "instant" });
  }, { passive: true });

  /* Unified Inertia-Rejecting Wheel Handler (Matches Branding Studio & Experience Studio) */
  window.addEventListener(
    "wheel",
    (e) => {
      if (e.target.closest(".nav-dropdown")) return;
      e.preventDefault();

      const absDelta = Math.abs(e.deltaY);
      if (absDelta < 4) return;
      const dir = e.deltaY > 0 ? 1 : -1;
      const now = performance.now();

      const timeSinceLast = now - lastWheelAt;
      const sameDir = dir === lastWheelDir;
      const prevAbs = lastWheelAbsDelta;
      lastWheelAt = now;
      lastWheelAbsDelta = absDelta;
      lastWheelDir = dir;

      if (now < wheelLockUntil) return;

      const isInertiaTail =
        sameDir && timeSinceLast < 120 && absDelta <= prevAbs + 2 && absDelta < 52;
      if (isInertiaTail) return;
      if (absDelta < 14 && timeSinceLast < 160) return;

      navigate(dir);
    },
    { passive: false }
  );

  /* Touch Swipe Support */
  let touchStartY = 0;
  window.addEventListener(
    "touchstart",
    (e) => {
      if (draggedBody) return;
      if (e.touches.length) touchStartY = e.touches[0].clientY;
    },
    { passive: true }
  );

  window.addEventListener(
    "touchend",
    (e) => {
      if (draggedBody || !e.changedTouches.length) return;
      if (performance.now() < wheelLockUntil) return;
      const dy = touchStartY - e.changedTouches[0].clientY;
      if (Math.abs(dy) < 32) return;
      navigate(dy > 0 ? 1 : -1);
    },
    { passive: true }
  );

  /* Keyboard Navigation */
  window.addEventListener("keydown", (e) => {
    if (e.target.closest("input, textarea, select")) return;
    if (performance.now() < wheelLockUntil - 100) return;

    if (e.key === "ArrowDown" || e.key === "PageDown" || e.key === " ") {
      e.preventDefault();
      navigate(1);
    } else if (e.key === "ArrowUp" || e.key === "PageUp") {
      e.preventDefault();
      navigate(-1);
    } else if (e.key === "Home" || e.key === "Escape") {
      if (pageIdx > 0) {
        e.preventDefault();
        goToPage(0);
      } else if (currentStage > 0) {
        e.preventDefault();
        goToStage(0);
      }
    }
  });

  cleanupBtn?.addEventListener("click", () => {
    goToStage(0);
  });

  scrollCue?.addEventListener("click", () => {
    if (currentStage < MAX_STAGE) goToStage(currentStage + 1);
    else goToPage(1);
  });

  document.querySelectorAll("[data-jump-page]").forEach((btn) => {
    btn.addEventListener("click", () => {
      goToPage(parseInt(btn.getAttribute("data-jump-page") || "0", 10));
    });
  });

  introExploreBtn?.addEventListener("click", () => {
    goToStage(1);
  });

  /* Fixed-Timestep 60fps 2D Rigid-Body Physics Loop */
  const GRAVITY = 2450; // px/s^2 crisp, natural physical gravity
  let lastFrameMs = performance.now();

  function stepPhysics(dt) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const wallLeft = 14;
    const wallRight = vw - 14;
    const floorY = vh - 60;

    // 1. Integrate forces & velocities
    for (let i = 0; i < bodies.length; i++) {
      const b = bodies[i];

      if (b.mode === "home") continue;

      if (b.mode === "returning") {
        const k = 1 - Math.exp(-dt * 10.5);
        b.x += (b.homeX - b.x) * k;
        b.y += (b.homeY - b.y) * k;
        // Shortest-angle wrap back to 0
        const wrappedA = Math.atan2(Math.sin(b.angle), Math.cos(b.angle));
        b.angle = wrappedA + (0 - wrappedA) * k;

        if (
          Math.abs(b.homeX - b.x) < 0.4 &&
          Math.abs(b.homeY - b.y) < 0.4 &&
          Math.abs(b.angle) < 0.004
        ) {
          b.x = b.homeX;
          b.y = b.homeY;
          b.angle = 0;
          b.mode = "home";
        }
        continue;
      }

      if (b === draggedBody) {
        const goalX = Math.max(b.hw + 12, Math.min(vw - b.hw - 12, dragTargetX + dragOffsetX));
        const goalY = Math.max(b.hh + 72, Math.min(floorY - b.hh, dragTargetY + dragOffsetY));
        const follow = 1 - Math.exp(-dt * 24);
        b.vx = ((goalX - b.x) * follow) / Math.max(0.001, dt);
        b.vy = ((goalY - b.y) * follow) / Math.max(0.001, dt);
        b.x += (goalX - b.x) * follow;
        b.y += (goalY - b.y) * follow;
        b.av *= Math.exp(-dt * 8);
        b.angle += b.av * dt;
        continue;
      }

      // Dynamic rigid body under gravity (light air resistance & natural rotational freedom)
      b.vy += GRAVITY * dt;
      const linDamp = Math.exp(-dt * 0.14);
      const angDamp = Math.exp(-dt * 0.52);
      b.vx *= linDamp;
      b.vy *= linDamp;
      b.av *= angDamp;

      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.angle += b.av * dt;
    }

    // 2. Iterative OBB-OBB & World-Bound Collision Solver (6 iterations for rock-solid stacking)
    const active = bodies.filter((b) => b.mode === "dynamic");
    const SOLVER_ITERS = 6;

    for (let iter = 0; iter < SOLVER_ITERS; iter++) {
      for (let i = 0; i < active.length; i++) {
        resolveWorldBounds(active[i], wallLeft, wallRight, floorY);
      }
      for (let i = 0; i < active.length; i++) {
        for (let j = i + 1; j < active.length; j++) {
          resolveOBBCollision(active[i], active[j]);
        }
      }
    }

    // Micro-sleep stabilization to eliminate subtle 0.1px stack jitter
    for (let i = 0; i < active.length; i++) {
      const b = active[i];
      if (b === draggedBody) continue;
      if (Math.hypot(b.vx, b.vy) < 4.5 && Math.abs(b.av) < 0.04) {
        b.vx *= 0.85;
        b.vy *= 0.85;
        b.av *= 0.8;
      }
    }
  }

  function animate(nowMs) {
    requestAnimationFrame(animate);
    const frameDt = Math.min(0.04, Math.max(0.001, (nowMs - lastFrameMs) / 1000));
    lastFrameMs = nowMs;

    // Section 2: mild 3D ambient float on the pastel TTC glyphs (matches Homepage Section 2)
    if (apGlyphs && pageIdx === 1 && !REDUCED_MOTION) {
      const t = nowMs / 1000;
      const driftX = Math.sin(t * 0.42) * 3.5;
      const floatY = Math.cos(t * 0.36) * 4.5;
      const rotY = Math.sin(t * 0.38) * 4.2;
      const rotX = Math.cos(t * 0.32) * 2.8;
      const rotZ = Math.sin(t * 0.28) * 0.9;
      apGlyphs.style.transform = `perspective(920px) translate3d(${driftX.toFixed(1)}px, ${floatY.toFixed(1)}px, 0) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg)`;
    }

    // Skip physics entirely while the hero is scrolled off-screen
    if (pageIdx !== 0) return;

    if (!REDUCED_MOTION) {
      let rem = frameDt;
      const SUBSTEP = 1 / 120;
      while (rem > 0) {
        const dt = Math.min(rem, SUBSTEP);
        stepPhysics(dt);
        rem -= dt;
      }
    }

    for (let i = 0; i < bodies.length; i++) {
      renderBody(bodies[i]);
    }
  }

  // Initial layout + re-align cleanly once Poppins finishes loading
  layoutCreateLetters(true);
  if (document.fonts?.ready) {
    document.fonts.ready.then(() => layoutCreateLetters(currentStage === 0)).catch(() => {});
  }
  window.addEventListener("resize", () => layoutCreateLetters(false), { passive: true });

  updateHud();
  requestAnimationFrame(animate);
}

/* ==========================================================================
   Bootstrap Creative Content Studio Page
   ========================================================================== */
initDropdownNav();
initCreativeContentHero();
