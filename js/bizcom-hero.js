import * as THREE from "three";

/**
 * Bizcom Studio — 2-Stage Scroll-Choreographed Hero Engine
 * --------------------------------------------------------------------------
 * - Continuous WebGL Layer 0: TTC Dark Blue (#0060BD) luminous studio gradient +
 *   atmospheric micro-particles + crisp TTC Circles & Arrows outline glyphs
 * - Stage 1 ("intro"): Centered "Does this sound familiar?" + 8 glassmorphic
 *   pain-point cards popping in one by one around center
 * - Scroll Transition: Questions disappear one by one in a crisp cascade ->
 *   center title dissolves -> Stage 2 Hero blooms in smoothly (headline,
 *   untouched high-quality DO_Hero.webp portrait, 4 file icons, building photo,
 *   and 3 live animated glassmorphic data cards)
 * - Cleanly reversible on scroll-up back to Stage 1
 */

const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ==========================================================================
   1. Shared Monochrome Dropdown Navigation (Consistent Across Site)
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
      if (document.activeElement?.closest?.(".nav-item.has-dropdown")) {
        document.activeElement.blur();
      }
    }
  });
}

/* ==========================================================================
   2. Live Glassmorphic Data Card Animations (Stage 2)
   ========================================================================== */
function initLiveDataCards() {
  const barsWrap = document.getElementById("bzBarsWrap");
  const balanceNumEl = document.getElementById("bzBalanceNum");

  // Dual-peak silhouette matching reference (gentle dome left -> valley -> tall peak right)
  const baseHeights = [
    0.16, 0.20, 0.25, 0.34, 0.44, 0.56, 0.64, 0.68, 0.69, 0.68,
    0.65, 0.60, 0.52, 0.42, 0.33, 0.25, 0.19, 0.15, 0.14, 0.15,
    0.18, 0.23, 0.30, 0.40, 0.53, 0.68, 0.84, 0.96, 0.92, 0.78,
    0.58, 0.38, 0.24, 0.17,
  ];

  const barEls = [];
  if (barsWrap) {
    const frag = document.createDocumentFragment();
    baseHeights.forEach((h, i) => {
      const bar = document.createElement("span");
      bar.className = "bz-bar";
      bar.style.setProperty("--bar-h", REDUCED_MOTION ? h.toFixed(3) : "0.08");
      bar.dataset.base = String(h);
      bar.dataset.index = String(i);
      frag.appendChild(bar);
      barEls.push(bar);
    });
    barsWrap.appendChild(frag);
  }

  const formatMoney = (v) =>
    v.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  let balanceStart = 18420.0;
  let balanceTarget = 23094.57;
  let balanceCurrent = REDUCED_MOTION ? balanceTarget : balanceStart;
  let balanceAnimStart = performance.now();
  let balanceAnimDuration = 1350;
  let heroEnteredAtMs = performance.now();
  let isHeroActive = false;

  if (balanceNumEl) {
    balanceNumEl.textContent = formatMoney(balanceCurrent);
  }

  // Trigger fresh balance count-up + bar rise right as Stage 2 Hero lands
  function triggerHeroDataEntrance() {
    isHeroActive = true;
    heroEnteredAtMs = performance.now();
    if (REDUCED_MOTION) return;
    balanceStart = 18420.0;
    balanceTarget = 23094.57;
    balanceCurrent = balanceStart;
    balanceAnimStart = performance.now() + 260;
    balanceAnimDuration = 1300;
  }

  function pauseHeroData() {
    isHeroActive = false;
  }

  // Gentle realistic micro-tick every 4.8s while Stage 2 is visible
  if (!REDUCED_MOTION && balanceNumEl) {
    const balancePresets = [23094.57, 23148.20, 23076.85, 23192.40, 23118.64];
    let presetIdx = 0;
    window.setInterval(() => {
      if (!isHeroActive) return;
      presetIdx = (presetIdx + 1) % balancePresets.length;
      balanceStart = balanceCurrent;
      balanceTarget = balancePresets[presetIdx];
      balanceAnimStart = performance.now();
      balanceAnimDuration = 1100;
    }, 4800);
  }

  /* --- Card 2: Analytics Overview Table Row Sweep + Subtle Live Ticks --- */
  const tableRows = Array.from(document.querySelectorAll("#bzAnalyticsTable tbody tr"));
  const liveCells = {
    rev: document.querySelector('[data-live-cell="rev"]'),
    net: document.querySelector('[data-live-cell="net"]'),
    cf: document.querySelector('[data-live-cell="cf"]'),
    cvr: document.querySelector('[data-live-cell="cvr"]'),
  };

  if (!REDUCED_MOTION && tableRows.length) {
    let activeRow = 0;
    const cellVariants = [
      { rev: "$29,480", net: "$24,830", cf: "+$15,100", cvr: "3.1%" },
      { rev: "$29,640", net: "$24,990", cf: "+$15,240", cvr: "3.2%" },
      { rev: "$29,510", net: "$24,860", cf: "+$15,160", cvr: "3.1%" },
    ];
    let variantIdx = 0;

    window.setInterval(() => {
      if (!isHeroActive) return;
      tableRows.forEach((tr) => tr.classList.remove("is-highlighted"));
      activeRow = (activeRow + 1) % tableRows.length;
      tableRows[activeRow].classList.add("is-highlighted");

      if (activeRow === 0) {
        variantIdx = (variantIdx + 1) % cellVariants.length;
        const v = cellVariants[variantIdx];
        if (liveCells.rev) liveCells.rev.textContent = v.rev;
        if (liveCells.net) liveCells.net.textContent = v.net;
        if (liveCells.cf) liveCells.cf.textContent = v.cf;
        if (liveCells.cvr) liveCells.cvr.textContent = v.cvr;
      }
    }, 2400);
  }

  /* --- Card 3: Speech-Bubble Feed Calm Active-Line Sweep --- */
  const feedItems = Array.from(document.querySelectorAll("#bzFeedList li:not(.bz-feed-note)"));
  if (!REDUCED_MOTION && feedItems.length) {
    let activeFeed = 0;
    window.setInterval(() => {
      if (!isHeroActive) return;
      feedItems.forEach((li) => li.classList.remove("is-active"));
      activeFeed = (activeFeed + 1) % feedItems.length;
      feedItems[activeFeed].classList.add("is-active");
    }, 2800);
  }

  function updateLiveCards(nowMs, elapsedSec) {
    if (REDUCED_MOTION || !isHeroActive) return;

    // 1. Smoothly ease balance counter
    if (balanceNumEl) {
      const p = Math.max(0, Math.min(1, (nowMs - balanceAnimStart) / balanceAnimDuration));
      const eased = 1 - Math.pow(1 - p, 3);
      balanceCurrent = balanceStart + (balanceTarget - balanceStart) * eased;
      balanceNumEl.textContent = formatMoney(balanceCurrent);
    }

    // 2. Smooth harmonic breathing on the 34 waveform bars + gentle luminous scan wave
    if (barEls.length) {
      const sinceHeroSec = Math.max(0, (nowMs - heroEnteredAtMs - 260) / 1000);
      const intro = Math.min(1, sinceHeroSec / 1.05);
      const introEase = 1 - Math.pow(1 - intro, 3);
      const scanPos = ((elapsedSec * 7.5) % (barEls.length + 10)) - 5;

      for (let i = 0; i < barEls.length; i++) {
        const base = baseHeights[i];
        const wave =
          Math.sin(elapsedSec * 2.15 + i * 0.38) * 0.065 +
          Math.cos(elapsedSec * 1.35 - i * 0.22) * 0.035;
        const distToScan = Math.abs(i - scanPos);
        const scanBoost = distToScan < 3.2 ? (1 - distToScan / 3.2) * 0.11 : 0;

        const h = Math.max(0.06, Math.min(1.0, (base + wave + scanBoost) * Math.max(0.08, introEase)));
        barEls[i].style.setProperty("--bar-h", h.toFixed(3));
        barEls[i].classList.toggle("is-lit", distToScan < 2.2);
      }
    }
  }

  return { updateLiveCards, triggerHeroDataEntrance, pauseHeroData };
}

/* ==========================================================================
   3. Native Scroll-Driven 3-Stage Sticky Hero Choreography
      - Zero wheel hijack or cooldown locks: scrolls seamlessly like Solutions & About Us
      - Continuous sticky scroll track (#bzHeroTrack, 320svh):
        0.00..0.24 -> Stage 1 ("intro"): "DOES THIS SOUND FAMILIAR?" + 7 pain points
        0.24..0.60 -> Stage 2 ("hero"): Confident morph + live frosted data cards
        0.60..0.76 -> Pull-in ("pull-in"): Cards glide behind torso mid-scroll
        0.76..1.00 -> Stage 3 ("designs"): 5 finished design slides fan out cleanly
   ========================================================================== */
function initStageChoreography({ onStageChange, onScrollMorph }) {
  const heroTrack = document.getElementById("bzHeroTrack");
  const heroRoot = document.getElementById("bizcom-hero");
  const introStage = document.getElementById("bzIntroStage");
  const mainStage = document.getElementById("bzMainStage");
  const introTitle = document.getElementById("bzIntroTitle");
  const scrollCue = document.getElementById("bzScrollCue");
  const designsHeader = document.getElementById("bzDesignsHeader");
  const designsLayer = document.getElementById("bzDesignsLayer");

  const constItems = Array.from(document.querySelectorAll(".bz-const-item")).sort(
    (a, b) => Number(a.dataset.cIndex) - Number(b.dataset.cIndex)
  );
  const pullSlots = Array.from(document.querySelectorAll(".bz-hero-slot, .bz-design-slot"));

  let currentStage = "";
  let pendingTimers = [];
  let hasIntroPlayed = false;

  function clearPendingTimers() {
    pendingTimers.forEach((id) => window.clearTimeout(id));
    pendingTimers = [];
  }

  function schedule(fn, delayMs) {
    const id = window.setTimeout(fn, delayMs);
    pendingTimers.push(id);
    return id;
  }

  /* Compute exact pixel vector from each Stage 2 / Stage 3 card to behind portrait torso */
  function computeBehindWomanVectors() {
    const targetX = window.innerWidth * 0.5;
    const targetY = window.innerHeight * 0.66;

    pullSlots.forEach((slot) => {
      const cx = slot.offsetLeft + slot.offsetWidth * 0.5;
      const cy = slot.offsetTop + slot.offsetHeight * 0.5;
      const dx = Math.round(targetX - cx);
      const dy = Math.round(targetY - cy);
      slot.style.setProperty("--pull-x", `${dx}px`);
      slot.style.setProperty("--pull-y", `${dy}px`);
    });
  }

  computeBehindWomanVectors();
  window.addEventListener("resize", computeBehindWomanVectors, { passive: true });

  function getTrackMetrics() {
    if (!heroTrack) return { top: 0, span: window.innerHeight * 2.2 };
    const rect = heroTrack.getBoundingClientRect();
    const span = Math.max(1, heroTrack.offsetHeight - window.innerHeight);
    return { top: rect.top, span };
  }

  function applyStage(nextStage, immediate = false) {
    if (nextStage === currentStage) return;
    currentStage = nextStage;
    clearPendingTimers();
    computeBehindWomanVectors();

    heroRoot.dataset.stage = nextStage;

    if (nextStage === "intro") {
      introStage?.setAttribute("aria-hidden", "false");
      mainStage?.setAttribute("aria-hidden", "true");
      designsHeader?.setAttribute("aria-hidden", "true");
      designsLayer?.setAttribute("aria-hidden", "true");
      designsHeader?.classList.remove("is-revealed");
      designsLayer?.classList.remove("is-fanned");
      scrollCue?.classList.remove("is-hidden");

      if (REDUCED_MOTION || immediate || hasIntroPlayed) {
        introTitle?.classList.remove("is-exiting");
        introTitle?.classList.add("is-shown");
        constItems.forEach((item) => {
          item.classList.remove("is-exiting");
          item.classList.add("is-shown");
        });
        scrollCue?.classList.add("is-visible");
      } else {
        hasIntroPlayed = true;
        schedule(() => introTitle?.classList.add("is-shown"), 80);
        constItems.forEach((item, idx) => {
          schedule(() => item.classList.add("is-shown"), 140 + idx * 75);
        });
        schedule(() => scrollCue?.classList.add("is-visible"), 140 + constItems.length * 75 - 100);
      }
      onStageChange("intro");
      return;
    }

    // Leaving Stage 1 -> hide constellation & scroll cue cleanly
    hasIntroPlayed = true;
    scrollCue?.classList.remove("is-visible");
    scrollCue?.classList.add("is-hidden");
    introTitle?.classList.remove("is-shown");
    introTitle?.classList.add("is-exiting");
    constItems.forEach((item) => {
      item.classList.remove("is-shown");
      item.classList.add("is-exiting");
    });
    introStage?.setAttribute("aria-hidden", "true");
    mainStage?.setAttribute("aria-hidden", "false");

    if (nextStage === "designs") {
      designsHeader?.setAttribute("aria-hidden", "false");
      designsLayer?.setAttribute("aria-hidden", "false");
      schedule(() => {
        designsHeader?.classList.add("is-revealed");
        designsLayer?.classList.add("is-fanned");
      }, REDUCED_MOTION ? 0 : 24);
      onStageChange("designs");
    } else {
      designsHeader?.classList.remove("is-revealed");
      designsLayer?.classList.remove("is-fanned");
      designsHeader?.setAttribute("aria-hidden", "true");
      designsLayer?.setAttribute("aria-hidden", "true");
      onStageChange(nextStage === "hero" ? "hero" : "designs");
    }
  }

  function syncFromScroll(immediate = false) {
    const { top, span } = getTrackMetrics();
    const p = Math.max(0, Math.min(1, -top / span));

    // Smooth continuous portrait morph across Stage 1 -> Stage 2 scroll band
    const morphT = Math.max(0, Math.min(1, (p - 0.08) / 0.26));
    const morphSmooth = morphT * morphT * (3 - 2 * morphT);
    if (onScrollMorph) onScrollMorph(morphSmooth);

    let targetStage = "intro";
    if (p >= 0.76) targetStage = "designs";
    else if (p >= 0.58) targetStage = "pull-in";
    else if (p >= 0.22) targetStage = "hero";

    applyStage(targetStage, immediate);
  }

  window.addEventListener("scroll", () => syncFromScroll(false), { passive: true });
  window.addEventListener("resize", () => syncFromScroll(true), { passive: true });

  scrollCue?.addEventListener("click", () => {
    const { span } = getTrackMetrics();
    window.scrollTo({ top: Math.round(span * 0.45), behavior: "smooth" });
  });

  document.querySelectorAll("[data-bz-jump]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-bz-jump");
      const { span } = getTrackMetrics();
      const destY = target === "designs" ? Math.round(span * 0.96) : 0;
      window.scrollTo({ top: destY, behavior: "smooth" });
    });
  });

  // Initialize cleanly from current scroll position (handles refresh/anchor mid-page!)
  syncFromScroll(false);

  return { syncFromScroll };
}

/* ==========================================================================
   3B. Laptop-Focused Generative Digital Effect (Branding Studio Signature)
       Samples metallic silver pixels from DO_Hero.webp's laptop lid, emits
       vertical pixel wisps & particles that spill slightly outside the laptop
       silhouette, plus shifting crisp white hairline focus boxes, extending
       architectural axis lines, decimal coords & cursor scanner (Stages 2 & 3).
   ========================================================================== */
function initLaptopGenerativeFx() {
  const canvas = document.getElementById("bzLaptopFxCanvas");
  const portraitImg = document.getElementById("bzPortraitImg");
  const heroRoot = document.getElementById("bizcom-hero");
  if (!canvas || !portraitImg || !heroRoot) return { update: () => {} };

  const ctx = canvas.getContext("2d");
  const crispCanvas = document.createElement("canvas");
  const crispCtx = crispCanvas.getContext("2d");

  // Exact silver laptop lid polygon in normalized DO_Hero.webp coordinates (u, v)
  const LAPTOP_POLY = [
    [0.020, 0.590], // top-left corner
    [0.476, 0.616], // top-right corner
    [0.530, 0.888], // bottom-right hinge
    [0.110, 0.836], // bottom-left corner
  ];

  function pointInLaptop(u, v) {
    let inside = false;
    for (let i = 0, j = LAPTOP_POLY.length - 1; i < LAPTOP_POLY.length; j = i++) {
      const xi = LAPTOP_POLY[i][0], yi = LAPTOP_POLY[i][1];
      const xj = LAPTOP_POLY[j][0], yj = LAPTOP_POLY[j][1];
      const intersect = (yi > v) !== (yj > v) && u < ((xj - xi) * (v - yi)) / (yj - yi + 1e-6) + xi;
      if (intersect) inside = !inside;
    }
    return inside;
  }

  let cw = 1;
  let ch = 1;
  let imgOx = 0;
  let imgOy = 0;
  let imgW = 1;
  let imgH = 1;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let ready = false;
  let particles = [];
  let dust = [];
  let windows = [];

  // Pointer tracking in canvas-local pixels
  let ptrX = -9999;
  let ptrY = -9999;
  let smPtrX = -9999;
  let smPtrY = -9999;
  let ptrInside = false;

  // Curated anchors across the laptop lid — intentionally straddling edges for slight organic spill!
  const LARGE_ANCHORS = [
    { u: 0.14, v: 0.66, w: 0.17, h: 0.115 }, // Upper-left metallic corner (spills slightly past top-left edge)
    { u: 0.36, v: 0.72, w: 0.16, h: 0.105 }, // Right aluminum plane & edge
    { u: 0.25, v: 0.73, w: 0.18, h: 0.100 }, // Central brushed aluminum body
  ];

  const SMALL_ANCHORS = [
    { u: 0.05, v: 0.61, w: 0.075, h: 0.055 }, // Top-left spill micro-square
    { u: 0.28, v: 0.61, w: 0.095, h: 0.044 }, // Upper-rim horizontal scanner (spills slightly above top edge)
    { u: 0.47, v: 0.66, w: 0.068, h: 0.068 }, // Right-edge precision square (spills slightly past right edge)
    { u: 0.11, v: 0.78, w: 0.088, h: 0.046 }, // Lower-left spill frame
    { u: 0.44, v: 0.81, w: 0.080, h: 0.052 }, // Lower-right hinge scanner
    { u: 0.22, v: 0.68, w: 0.058, h: 0.058 }, // Compact interior square
  ];

  function createFocusWindow(idx, stagger = false) {
    const isLarge = idx < 2;
    const pool = isLarge ? LARGE_ANCHORS : SMALL_ANCHORS;
    const a = pool[(isLarge ? idx : idx - 2) % pool.length];
    const jitterU = (Math.random() - 0.5) * (isLarge ? 0.05 : 0.07);
    const jitterV = (Math.random() - 0.5) * (isLarge ? 0.035 : 0.045);
    const w = a.w * (isLarge ? 0.90 + Math.random() * 0.20 : 0.80 + Math.random() * 0.42);
    const h = a.h * (isLarge ? 0.90 + Math.random() * 0.20 : 0.80 + Math.random() * 0.42);
    // Allow subtle spill outside laptop edges (-0.04..0.54 in u, 0.56..0.85 in v)
    const u = Math.max(-0.04, Math.min(0.54 - w, a.u - w * 0.5 + jitterU));
    const v = Math.max(0.56, Math.min(0.86 - h, a.v - h * 0.5 + jitterV));
    const maxLife = isLarge ? 4.8 + Math.random() * 2.4 : 3.2 + Math.random() * 2.6;

    return {
      isLarge,
      u, v, w, h,
      tu: u, tv: v, tw: w, th: h,
      age: stagger ? Math.random() * maxLife : 0,
      maxLife,
      zoom: isLarge ? 1.03 + Math.random() * 0.04 : 1.06 + Math.random() * 0.08,
      hasGrid: isLarge || idx < 4,
      coord: (0.12 + Math.floor(Math.random() * 14) * 0.07).toFixed(2),
    };
  }

  function retargetWindow(win) {
    const pool = win.isLarge ? LARGE_ANCHORS : SMALL_ANCHORS;
    const a = pool[Math.floor(Math.random() * pool.length)];
    const jitterU = (Math.random() - 0.5) * (win.isLarge ? 0.05 : 0.07);
    const jitterV = (Math.random() - 0.5) * (win.isLarge ? 0.035 : 0.045);
    const w = a.w * (win.isLarge ? 0.90 + Math.random() * 0.20 : 0.80 + Math.random() * 0.42);
    const h = a.h * (win.isLarge ? 0.90 + Math.random() * 0.20 : 0.80 + Math.random() * 0.42);
    win.tu = Math.max(-0.04, Math.min(0.54 - w, a.u - w * 0.5 + jitterU));
    win.tv = Math.max(0.56, Math.min(0.86 - h, a.v - h * 0.5 + jitterV));
    win.tw = w;
    win.th = h;
    win.age = 0;
    win.maxLife = win.isLarge ? 4.8 + Math.random() * 2.4 : 3.2 + Math.random() * 2.6;
    win.zoom = win.isLarge ? 1.03 + Math.random() * 0.04 : 1.06 + Math.random() * 0.08;
    win.coord = (0.12 + Math.floor(Math.random() * 14) * 0.07).toFixed(2);
  }

  function sampleLaptopPixels() {
    const sampleW = 180;
    const sampleH = Math.round(sampleW * (portraitImg.naturalHeight / Math.max(1, portraitImg.naturalWidth)));
    const sCanvas = document.createElement("canvas");
    sCanvas.width = sampleW;
    sCanvas.height = sampleH;
    const sCtx = sCanvas.getContext("2d", { willReadFrequently: true });
    sCtx.drawImage(portraitImg, 0, 0, sampleW, sampleH);
    const data = sCtx.getImageData(0, 0, sampleW, sampleH).data;

    const candidates = [];
    const yStart = Math.floor(sampleH * 0.57);
    const yEnd = Math.ceil(sampleH * 0.90);
    const xEnd = Math.ceil(sampleW * 0.56);

    for (let y = yStart; y < yEnd; y++) {
      for (let x = 0; x < xEnd; x++) {
        const u = x / sampleW;
        const v = y / sampleH;
        if (!pointInLaptop(u, v)) continue;

        const idx = (y * sampleW + x) * 4;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        const a = data[idx + 3];
        if (a < 80) continue;

        // Exclude warm skin-toned fingers along bottom edge so particles sample pure metallic laptop tones
        const isWarmSkin = r - b > 30 && r > g + 12 && v > 0.77;
        if (isWarmSkin) continue;

        // Lift subtle cool-silver & luminous ice-blue shimmer so wisps read cleanly over metallic lid & blue bg
        const lr = Math.min(255, Math.round(r * 0.82 + 48));
        const lg = Math.min(255, Math.round(g * 0.86 + 52));
        const lb = Math.min(255, Math.round(b * 0.94 + 62));

        candidates.push({ u, v, r: lr, g: lg, b: lb, a: a / 255 });
      }
    }

    const TARGET_COUNT = 820;
    const step = Math.max(1, Math.floor(candidates.length / TARGET_COUNT));
    particles = [];
    for (let i = 0; i < candidates.length; i += step) {
      const c = candidates[i];
      const isStreak = Math.random() > 0.54;
      const nearEdge = c.u < 0.08 || c.u > 0.42 || c.v < 0.64;
      const spillMult = nearEdge ? 1.45 : 1.0;
      particles.push({
        u: c.u,
        v: c.v,
        rgb: `${c.r},${c.g},${c.b}`,
        baseA: c.a,
        phase: Math.random() * Math.PI * 2,
        speed: 0.55 + Math.random() * 0.95,
        // Gentle outward spill drift (slightly biased left & upward past laptop silhouette)
        driftX: (Math.random() - 0.56) * 26 * spillMult,
        driftY: (Math.random() - 0.64) * 34 * spillMult,
        size: isStreak ? 1.15 + Math.random() * 1.05 : 1.15 + Math.random() * 1.45,
        streakH: isStreak ? 6 + Math.random() * 18 : 0,
      });
    }

    // Subtle ambient digital dust specks floating right around & slightly spilling outside laptop
    dust = Array.from({ length: 42 }, () => ({
      u: -0.08 + Math.random() * 0.68,
      v: 0.53 + Math.random() * 0.37,
      size: 0.85 + Math.random() * 1.35,
      phase: Math.random() * Math.PI * 2,
      speed: 0.014 + Math.random() * 0.022,
      alpha: 0.18 + Math.random() * 0.38,
    }));

    windows = Array.from({ length: 6 }, (_, i) => createFocusWindow(i, true));
    ready = true;
  }

  function resizeOverlay() {
    const rect = portraitImg.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Canvas CSS box is left:-26%, top:-4%, width:142%, height:108% of portraitImg
    imgW = rect.width;
    imgH = rect.height;
    cw = imgW * 1.42;
    ch = imgH * 1.08;
    imgOx = imgW * 0.26;
    imgOy = imgH * 0.04;

    canvas.width = Math.max(1, Math.round(cw * dpr));
    canvas.height = Math.max(1, Math.round(ch * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Pre-render crisp scaled portrait for sharp zoomed window reveals
    crispCanvas.width = Math.max(1, Math.round(imgW * dpr));
    crispCanvas.height = Math.max(1, Math.round(imgH * dpr));
    crispCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    crispCtx.clearRect(0, 0, imgW, imgH);
    crispCtx.drawImage(portraitImg, 0, 0, imgW, imgH);
  }

  window.addEventListener(
    "pointermove",
    (e) => {
      const cRect = canvas.getBoundingClientRect();
      ptrX = e.clientX - cRect.left;
      ptrY = e.clientY - cRect.top;
      ptrInside = ptrX >= 0 && ptrX <= cRect.width && ptrY >= 0 && ptrY <= cRect.height;
    },
    { passive: true }
  );
  window.addEventListener("pointerleave", () => {
    ptrInside = false;
  });

  function drawGridLine(x1, y1, x2, y2, alpha) {
    const grad = ctx.createLinearGradient(x1, y1, x2, y2);
    grad.addColorStop(0, "rgba(255,255,255,0)");
    grad.addColorStop(0.18, `rgba(255,255,255,${alpha.toFixed(3)})`);
    grad.addColorStop(0.82, `rgba(255,255,255,${alpha.toFixed(3)})`);
    grad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.strokeStyle = grad;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  function drawFocusWindow(wx, wy, ww, wh, zoom, alpha, coordText, withGrid) {
    if (alpha < 0.02) return;

    // 1. Extending architectural hairlines (spilling delicately outside the laptop frame!)
    if (withGrid) {
      const gAlpha = alpha * 0.24;
      const extH = Math.max(46, imgW * 0.20);
      const extV = Math.max(36, imgH * 0.10);
      const lineLeft = Math.max(4, wx - extH);
      const lineRight = Math.min(cw - 4, wx + ww + extH);
      const lineTop = Math.max(imgOy + imgH * 0.48, wy - extV);
      const lineBot = Math.min(ch - 4, wy + wh + extV);

      drawGridLine(wx, lineTop, wx, lineBot, gAlpha);
      drawGridLine(wx + ww, lineTop, wx + ww, lineBot, gAlpha * 0.85);
      drawGridLine(lineLeft, wy, lineRight, wy, gAlpha);
      drawGridLine(lineLeft, wy + wh, lineRight, wy + wh, gAlpha * 0.85);

      // Tiny intersection corner ticks + crisp monospace coordinate decimal
      ctx.fillStyle = `rgba(255,255,255,${(alpha * 0.78).toFixed(3)})`;
      ctx.fillRect(wx - 1.2, wy - 1.2, 2.4, 2.4);
      ctx.fillRect(wx + ww - 1.2, wy + wh - 1.2, 2.4, 2.4);

      ctx.font = '400 8px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillStyle = `rgba(232,244,255,${(alpha * 0.72).toFixed(3)})`;
      ctx.fillText(coordText, wx + 3.5, wy - 4.5);
    }

    // 2. Clipped Razor-Sharp Lens Reveal Inside Box (with subtle lens zoom & glass tint)
    ctx.save();
    ctx.beginPath();
    ctx.rect(wx, wy, ww, wh);
    ctx.clip();

    ctx.fillStyle = `rgba(8, 28, 76, ${(alpha * 0.18).toFixed(3)})`;
    ctx.fillRect(wx, wy, ww, wh);

    const cx = wx + ww * 0.5;
    const cy = wy + wh * 0.5;
    const drawW = imgW * zoom;
    const drawH = imgH * zoom;
    const drawX = cx - (cx - imgOx) * zoom;
    const drawY = cy - (cy - imgOy) * zoom;

    ctx.globalAlpha = Math.min(0.95, alpha * 0.94);
    ctx.drawImage(crispCanvas, drawX, drawY, drawW, drawH);
    ctx.restore();

    // 3. Crisp 1px White Hairline Bounding Box
    ctx.strokeStyle = `rgba(255,255,255,${(alpha * 0.66).toFixed(3)})`;
    ctx.lineWidth = 0.85;
    ctx.strokeRect(wx + 0.5, wy + 0.5, ww - 1, wh - 1);
  }

  function boot() {
    if (!portraitImg.naturalWidth) return;
    sampleLaptopPixels();
    resizeOverlay();
  }

  if (portraitImg.complete && portraitImg.naturalWidth) {
    boot();
  } else {
    portraitImg.addEventListener("load", boot, { once: true });
  }
  window.addEventListener("resize", resizeOverlay, { passive: true });

  function update(dt, elapsed) {
    if (!ready) return;
    const stage = heroRoot.dataset.stage;
    if (stage === "intro") return;

    // Ensure canvas matches portrait dimensions once visible
    const rect = portraitImg.getBoundingClientRect();
    if (Math.abs(rect.width - imgW) > 2 || Math.abs(rect.height - imgH) > 2) {
      resizeOverlay();
    }

    if (ptrInside) {
      if (smPtrX < -100) {
        smPtrX = ptrX;
        smPtrY = ptrY;
      } else {
        smPtrX += (ptrX - smPtrX) * Math.min(1, dt * 9);
        smPtrY += (ptrY - smPtrY) * Math.min(1, dt * 9);
      }
    }

    ctx.clearRect(0, 0, cw, ch);

    // LAYER A: Ambient Micro-Dust Floating Around & Slightly Outside Laptop
    for (let i = 0; i < dust.length; i++) {
      const d = dust[i];
      const dv = REDUCED_MOTION ? d.v : 0.53 + (((d.v - 0.53) - elapsed * d.speed + 4) % 0.37);
      const dx = imgOx + d.u * imgW + Math.sin(elapsed * 0.7 + d.phase) * 7;
      const dy = imgOy + dv * imgH;
      const tw = 0.52 + 0.48 * Math.sin(elapsed * 1.6 + d.phase);
      ctx.fillStyle = `rgba(220,240,255,${(d.alpha * tw).toFixed(3)})`;
      ctx.fillRect(dx, dy, d.size, d.size);
    }

    // LAYER B: Metallic-Sampled Vertical Pixel-Stretch Wisps & Digital Particles (Spilling Gently Outside)
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const wave = REDUCED_MOTION
        ? 0.25
        : 0.5 + 0.5 * Math.sin(elapsed * p.speed + p.phase + p.u * 9.5 - p.v * 6.0);
      const erode = Math.pow(wave, 2.15);

      const px = imgOx + p.u * imgW + p.driftX * erode;
      const py = imgOy + p.v * imgH + p.driftY * erode;
      const alpha = p.baseA * (0.14 + erode * 0.56);

      ctx.fillStyle = `rgba(${p.rgb},${alpha.toFixed(3)})`;
      if (p.streakH > 0 && erode > 0.26) {
        const h = p.streakH * erode;
        ctx.fillRect(px, py - h * 0.5, p.size * 0.82, h);
      } else if (erode > 0.18) {
        ctx.fillRect(px, py, p.size, p.size);
      }
    }

    // LAYER C: 6 Autonomous Shifting Crisp Hairline Focus Boxes + Extending Axis Lines
    for (let i = 0; i < windows.length; i++) {
      const w = windows[i];
      if (!REDUCED_MOTION) {
        w.age += dt;
        if (w.age >= w.maxLife) {
          retargetWindow(w);
        }
        const ease = Math.min(1, dt * 1.7);
        w.u += (w.tu - w.u) * ease;
        w.v += (w.tv - w.v) * ease;
        w.w += (w.tw - w.w) * ease;
        w.h += (w.th - w.h) * ease;
      }

      const lifeFrac = w.age / w.maxLife;
      const fadeIn = Math.min(1, lifeFrac / 0.18);
      const fadeOut = Math.min(1, (1 - lifeFrac) / 0.22);
      const env = REDUCED_MOTION ? 0.82 : Math.max(0, Math.min(fadeIn, fadeOut));

      const wx = imgOx + w.u * imgW;
      const wy = imgOy + w.v * imgH;
      const ww = w.w * imgW;
      const wh = w.h * imgH;

      drawFocusWindow(wx, wy, ww, wh, w.zoom, env, w.coord, w.hasGrid);
    }

    // LAYER D: Interactive Cursor Scanner Box When Hovering Over/Near the Laptop
    if (ptrInside && !REDUCED_MOTION) {
      const pu = (smPtrX - imgOx) / Math.max(1, imgW);
      const pv = (smPtrY - imgOy) / Math.max(1, imgH);
      if (pu > -0.10 && pu < 0.62 && pv > 0.52 && pv < 0.94) {
        const bw = Math.max(30, imgW * 0.09);
        const bh = Math.max(30, imgW * 0.09);
        const bx = smPtrX - bw * 0.5;
        const by = smPtrY - bh * 0.5;
        drawFocusWindow(bx, by, bw, bh, 1.09, 0.92, Math.max(0, pu).toFixed(2), true);
      }
    }
  }

  return { update };
}

/* ==========================================================================
   3C. Continuous Three.js WebGL Portrait Layer (Stages 1, 2 & 3)
       - Stage 1 ("intro"): Close-up bottom-peeking confused woman with live
         anatomical Three.js GLSL eye-tracking following the mouse cursor
       - Stage 1 -> Stage 2: Smooth continuous WebGL scale/glide + radial GLSL
         expression morph from BizConfused -> Biz (confident warm smile)
       - Stage 3 ("designs"): Keeps the confident smiling woman foregrounded
         at z-index 6 while raw inputs tuck behind and 5 designs emerge
   ========================================================================== */
function initThreePortrait() {
  const canvas = document.getElementById("bzPortraitWebgl");
  if (!canvas) return { update: () => {}, resize: () => {} };

  const heroRoot = document.getElementById("bizcom-hero");
  const getBox = () => ({
    w: Math.max(1, heroRoot?.clientWidth || window.innerWidth),
    h: Math.max(1, heroRoot?.clientHeight || window.innerHeight),
  });
  const initBox = getBox();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const pRenderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    premultipliedAlpha: true,
    powerPreference: "high-performance",
  });
  pRenderer.setPixelRatio(dpr);
  pRenderer.setSize(initBox.w, initBox.h, false);
  pRenderer.outputColorSpace = THREE.SRGBColorSpace;
  pRenderer.setClearColor(0x000000, 0);

  const pScene = new THREE.Scene();
  const fov = 34;
  const camZ = 10.0;
  const pCam = new THREE.PerspectiveCamera(fov, initBox.w / initBox.h, 0.1, 40);
  pCam.position.set(0, 0, camZ);

  const loader = new THREE.TextureLoader();
  const maxAniso = Math.min(8, pRenderer.capabilities.getMaxAnisotropy());
  let loadedCount = 0;

  function configureTex(tex) {
    tex.colorSpace = THREE.NoColorSpace;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.anisotropy = maxAniso;
    tex.needsUpdate = true;
    loadedCount += 1;
    if (loadedCount >= 1) uniforms.uReady.value = 1.0;
  }

  const texConfused = loader.load("./assets/BiZcomm/biz-confused.webp", configureTex);
  const texConfident = loader.load("./assets/BiZcomm/biz-confident.webp", configureTex);

  const uniforms = {
    uTexConfused: { value: texConfused },
    uTexConfident: { value: texConfident },
    uMorph: { value: 0.0 },
    uEye: { value: new THREE.Vector2(0, 0) },
    uBlink: { value: 0.0 },
    uReveal: { value: 0.0 },
    uReady: { value: 0.0 },
  };

  const portraitMat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uTexConfused;
      uniform sampler2D uTexConfident;
      uniform float uMorph;
      uniform vec2 uEye;
      uniform float uBlink;
      uniform float uReveal;
      uniform float uReady;
      varying vec2 vUv;

      // Zero-seam real-sclera-preserving + fuller real-iris eye tracking
      // Keeps 100% of her untouched real left & right eyeball corners, brow shadows & tear ducts,
      // bridges sclera ONLY over the vacated central iris disc, and tracks her real iris 8% fuller!
      vec3 trackOneEye(
        sampler2D tex,
        vec2 uv,
        vec3 orig,
        vec2 center,
        vec3 openR,
        float tilt,
        vec2 irisOrig,
        vec2 gaze,
        float blink,
        float strength
      ) {
        if (strength < 0.005) return orig;

        float dx = (uv.x - center.x) / openR.x;
        if (abs(dx) > 1.04) return orig;

        // Exact almond eyelid curves with natural medial/lateral corner tilt
        float arch = max(0.0, 1.0 - dx * dx);
        float midY = center.y + tilt * dx;
        float yTop = midY + openR.y * pow(arch, 0.62);
        float yBot = midY - openR.z * pow(arch, 0.70);

        float insideEye = smoothstep(1.00, 0.80, abs(dx))
                        * smoothstep(yTop + 0.0010, yTop - 0.0011, uv.y)
                        * smoothstep(yBot - 0.0010, yBot + 0.0012, uv.y);
        if (insideEye < 0.004) return orig;

        // 1) Preserve 100% of real left & right eyeball corners; bridge sclera ONLY over original iris disc
        vec2 dOrig = (uv - irisOrig) / vec2(0.0076, 0.0110);
        float rOrig = length(dOrig);
        float inpaintMask = smoothstep(1.22, 0.88, rOrig) * insideEye;

        vec3 cleanEye = orig;
        if (inpaintMask > 0.002) {
          float sY = clamp(uv.y, midY - openR.z * 0.56, midY + openR.y * 0.52);
          float uL = irisOrig.x - 0.0084;
          float uR = irisOrig.x + 0.0084;
          vec3 sclL = texture2D(tex, vec2(uL, sY)).rgb;
          vec3 sclR = texture2D(tex, vec2(uR, sY)).rgb;
          float tHoriz = clamp((uv.x - uL) / (uR - uL), 0.0, 1.0);
          vec3 sclBridge = mix(sclL, sclR, tHoriz);

          // Gentle natural shading only where uv.y extends past the clamped sclera row near lashlines
          float extraTop = clamp((uv.y - (midY + openR.y * 0.52)) / 0.0045, 0.0, 1.0);
          float extraBot = clamp(((midY - openR.z * 0.56) - uv.y) / 0.0038, 0.0, 1.0);
          float edgeAO = (1.0 - extraTop * 0.24) * (1.0 - extraBot * 0.10);
          cleanEye = mix(orig, sclBridge * edgeAO, inpaintMask);
        }

        // 2) Her REAL photographed iris scaled 8% fuller for warm, expressive eye proportions
        float irisScale = 1.08;
        vec2 shift = vec2(gaze.x * 0.0034, gaze.y * 0.0012) * strength;
        vec2 irisCenter = irisOrig + shift;
        vec2 dI = (uv - irisCenter) / (vec2(0.00695, 0.01025) * irisScale);
        float r = length(dI);

        float irisMask = smoothstep(1.03, 0.86, r) * insideEye;
        vec3 eyeball = cleanEye;
        if (irisMask > 0.002) {
          vec2 srcUv = vec2(
            irisOrig.x + (uv.x - irisCenter.x) / irisScale,
            clamp(irisOrig.y + (uv.y - irisCenter.y) / irisScale, irisOrig.y - 0.0082, irisOrig.y + 0.0082)
          );
          vec3 irisPhoto = texture2D(tex, srcUv).rgb;
          float topDist = clamp((yTop - uv.y) / max(0.002, yTop - yBot), 0.0, 1.0);
          float irisAO = mix(0.84, 1.0, smoothstep(0.0, 0.20, topDist));
          eyeball = mix(cleanEye, irisPhoto * irisAO, irisMask);
        }

        // Organic micro-blink lid sweep
        if (blink > 0.005) {
          float lidEdge = mix(yTop + 0.001, yBot - 0.001, blink);
          float lidMask = smoothstep(lidEdge - 0.0016, lidEdge + 0.0016, uv.y) * insideEye;
          vec3 lidSkin = texture2D(tex, center + vec2(0.0, openR.y * 1.65)).rgb;
          eyeball = mix(eyeball, lidSkin * 0.92, lidMask * blink);
        }

        return mix(orig, eyeball, strength);
      }

      vec4 sampleTrackedPortrait(sampler2D tex, vec2 uv, vec2 gaze, float blink, float strength) {
        vec4 base = texture2D(tex, uv);
        if (base.a < 0.004) return base;
        vec3 col = base.rgb;
        // Exact sub-pixel calibrated almond eye geometry for 1800x1200 (3:2) BizConfused
        // Base portrait is sampled uniformly above so zero branch-boundary mipmap seam occurs!
        col = trackOneEye(
          tex, uv, col,
          vec2(0.4735, 0.4912), vec3(0.0146, 0.0103, 0.0086), -0.0016,
          vec2(0.4738, 0.4922),
          gaze, blink, strength
        );
        col = trackOneEye(
          tex, uv, col,
          vec2(0.5415, 0.4926), vec3(0.0148, 0.0102, 0.0089), 0.0018,
          vec2(0.5410, 0.4933),
          gaze, blink, strength
        );
        return vec4(col, base.a);
      }

      void main() {
        if (uReady < 0.5 || uReveal < 0.005) discard;

        // Subtle radial morph wave expanding organically from eyes & smile across her face
        float m = clamp(uMorph, 0.0, 1.0);
        float faceDist = length((vUv - vec2(0.507, 0.455)) * vec2(1.45, 1.0));
        float localMorph = smoothstep(0.0, 1.0, clamp(m * 1.44 - faceDist * 0.44, 0.0, 1.0));

        // Subtle micro-ripple during mid-transition so the Confused -> Confident shift feels silky & alive
        float transPulse = sin(m * 3.14159265);
        float waveBand = exp(-pow((faceDist - m * 0.92) / 0.14, 2.0)) * transPulse;
        vec2 morphWarp = normalize(vUv - vec2(0.507, 0.455) + 0.0001) * waveBand * 0.0028;

        // Strong expressive eye-tracking on Stage 1, natural original smiling eyes on Stage 2 & 3
        float eyeStrength1 = 1.0;
        float eyeStrength2 = 0.0;

        vec4 cConf = sampleTrackedPortrait(uTexConfused, vUv + morphWarp * (1.0 - localMorph), uEye, uBlink, eyeStrength1);
        vec4 cSmile = sampleTrackedPortrait(uTexConfident, vUv - morphWarp * localMorph, uEye, uBlink * 0.65, eyeStrength2);

        vec4 outCol = mix(cConf, cSmile, localMorph);
        if (outCol.a < 0.008) discard;

        // Delicate luminous studio sheen tracing the morph frontier
        outCol.rgb += vec3(0.45, 0.78, 1.0) * waveBand * 0.12 * outCol.a;

        // Slight crisp studio contrast & smooth entrance alpha
        gl_FragColor = vec4(outCol.rgb, outCol.a * uReveal);
      }
    `,
  });

  const portraitMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.0, 1, 1), portraitMat);
  pScene.add(portraitMesh);

  let morphVal = 0;
  let eyeSmoothX = 0;
  let eyeSmoothY = 0;
  let nextBlinkAt = 3.2;
  let blinkElapsed = -1;

  function resize() {
    const { w, h } = getBox();
    pCam.aspect = w / h;
    pCam.updateProjectionMatrix();
    pRenderer.setSize(w, h, false);
  }

  function update(dt, elapsed, revealEase, heroMix, mouseX, mouseY) {
    // Smooth eased morph curve (0 = Confused on Stage 1, 1 = Confident Smile on Stages 2 & 3)
    const targetMorph = heroMix;
    morphVal += (targetMorph - morphVal) * Math.min(1, dt * 6.5);
    const smoothMorph = morphVal * morphVal * (3 - 2 * morphVal);

    // Responsive eye gaze tracking toward cursor (slightly snappier than head tilt for lifelike realism!)
    const targetEyeX = REDUCED_MOTION ? 0 : THREE.MathUtils.clamp(mouseX * 1.15, -1, 1);
    const targetEyeY = REDUCED_MOTION ? 0 : THREE.MathUtils.clamp(mouseY * 1.15, -1, 1);
    eyeSmoothX += (targetEyeX - eyeSmoothX) * Math.min(1, dt * 11.0);
    eyeSmoothY += (targetEyeY - eyeSmoothY) * Math.min(1, dt * 11.0);

    // Natural occasional micro-blink (~every 4.6–6.2s)
    let blinkVal = 0;
    if (!REDUCED_MOTION) {
      if (blinkElapsed < 0 && elapsed >= nextBlinkAt) {
        blinkElapsed = 0;
        nextBlinkAt = elapsed + 4.4 + (Math.sin(elapsed * 3.7) * 0.5 + 0.5) * 2.2;
      }
      if (blinkElapsed >= 0) {
        blinkElapsed += dt;
        const dur = 0.16;
        if (blinkElapsed >= dur) {
          blinkElapsed = -1;
          blinkVal = 0;
        } else {
          blinkVal = Math.sin((blinkElapsed / dur) * Math.PI);
        }
      }
    }

    // Compute exact visible height at z = 0 for pixel-accurate Stage 1 peek <-> Stage 2/3 full bleed
    const visH = 2 * Math.tan(THREE.MathUtils.degToRad(fov) * 0.5) * camZ;
    const visW = visH * pCam.aspect;
    const isNarrow = pCam.aspect < 1.05;

    // Stage 1: Larger bottom-peeking close-up cropped cleanly at nose level (zero mouth visible!)
    const stage1H = isNarrow ? Math.min(visH * 1.28, visW * 1.18) : visH * 1.62;
    const stage1Y = isNarrow ? -visH * 0.305 : -visH * 0.398;

    // Stage 2 & Stage 3: Full upper-body confident smile with 3.8% bottom overscan so torso
    // ALWAYS bleeds 100% flush to the bottom edge (never floats at any cursor tilt or breath!)
    const stage2H = isNarrow ? Math.min(visH * 0.80, visW * 0.96) : visH * 0.935;
    const stage2Y = -visH * 0.5 + stage2H * 0.5 - visH * 0.038;

    const curH = THREE.MathUtils.lerp(stage1H, stage2H, smoothMorph);
    const curY = THREE.MathUtils.lerp(stage1Y, stage2Y, smoothMorph);
    const introLift = (1 - revealEase) * visH * 0.08;

    portraitMesh.scale.set(curH, curH, 1);

    const parX = REDUCED_MOTION ? 0 : mouseX * visH * (0.014 - 0.004 * smoothMorph);
    const parY = REDUCED_MOTION ? 0 : mouseY * visH * (0.005 * (1 - smoothMorph) + 0.0018 * smoothMorph);
    const breath = REDUCED_MOTION ? 0 : Math.sin(elapsed * 0.95) * visH * 0.0016;
    portraitMesh.position.set(parX, curY - introLift + parY + breath, 0);

    if (!REDUCED_MOTION) {
      portraitMesh.rotation.set(-mouseY * 0.010, mouseX * 0.034, 0);
    }

    uniforms.uMorph.value = smoothMorph;
    uniforms.uEye.value.set(eyeSmoothX, eyeSmoothY);
    uniforms.uBlink.value = blinkVal;
    uniforms.uReveal.value = revealEase;

    pRenderer.render(pScene, pCam);
  }

  return { update, resize };
}

/* ==========================================================================
   4. Continuous WebGL Layer 0: TTC Dark Blue Backdrop + Particles + TTC Glyphs
   ========================================================================== */
function initBizcomHero() {
  initDropdownNav();
  const { updateLiveCards, triggerHeroDataEntrance, pauseHeroData } = initLiveDataCards();
  const threePortrait = initThreePortrait();

  const container = document.getElementById("bzCanvasWrap");
  if (!container) return;

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const baseCamZ = 10.0;
  const fov = 34;
  const camera = new THREE.PerspectiveCamera(
    fov,
    window.innerWidth / window.innerHeight,
    0.1,
    60
  );
  camera.position.set(0, 0, baseCamZ);

  /* ---------------- Rich TTC Dark Blue Studio Gradient ---------------- */
  const bgUniforms = {
    uTime: { value: 0 },
    uMouse: { value: new THREE.Vector2(0, 0) },
    uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
    uHeroMix: { value: 0 },
  };

  const bgMaterial = new THREE.ShaderMaterial({
    uniforms: bgUniforms,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec2 uMouse;
      uniform vec2 uResolution;
      uniform float uHeroMix;
      varying vec2 vUv;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      void main() {
        vec2 uv = vUv;

        // Luminous airy Light-Blue Studio Gradient (curls blend seamlessly, crisp editorial contrast!)
        vec3 softSky    = vec3(0.735, 0.865, 0.985);
        vec3 midAiry    = vec3(0.845, 0.922, 0.992);
        vec3 iceCenter  = vec3(0.935, 0.972, 1.000);
        vec3 cornerTint = vec3(0.655, 0.818, 0.975);

        float diag = smoothstep(0.0, 1.0, uv.x * 0.68 + uv.y * 0.32);
        vec3 col = mix(softSky, midAiry, diag);

        vec2 lightPos = mix(vec2(0.50, 0.52), vec2(0.54, 0.48), uHeroMix);
        lightPos += vec2(uMouse.x * 0.026, uMouse.y * 0.018);
        float aspect = uResolution.x / max(uResolution.y, 1.0);
        vec2 d = (uv - lightPos) * vec2(min(aspect, 1.8), 1.0);
        float dist = length(d);

        float breath = 1.0 + sin(uTime * 0.45) * 0.015;
        float glowWide = exp(-dist * dist * 1.15) * breath;
        float glowCore = exp(-dist * dist * 3.10) * breath;

        col = mix(col, iceCenter, clamp(glowWide * 0.65 + glowCore * 0.42, 0.0, 1.0));

        float edgeTint = smoothstep(0.45, 1.28, length((uv - 0.5) * vec2(1.16, 1.04)));
        col = mix(col, cornerTint, edgeTint * 0.45);

        float grain = (hash21(gl_FragCoord.xy + fract(uTime)) - 0.5) * 0.006;
        col += grain;

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const bgPlane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), bgMaterial);
  bgPlane.position.set(0, 0, -12);
  scene.add(bgPlane);

  function updateBackdropScale() {
    const dist = baseCamZ - bgPlane.position.z;
    const h = 2 * Math.tan(THREE.MathUtils.degToRad(fov) * 0.5) * dist * 1.3;
    const w = h * (window.innerWidth / window.innerHeight);
    bgPlane.scale.set(w, h, 1);
  }
  updateBackdropScale();

  /* ---------------- Mild Floating Atmospheric Particles ---------------- */
  const PARTICLE_COUNT = 74;
  const particleGeo = new THREE.BufferGeometry();
  const pPositions = new Float32Array(PARTICLE_COUNT * 3);
  const pScales = new Float32Array(PARTICLE_COUNT);
  const pPhases = new Float32Array(PARTICLE_COUNT);
  const pSpeeds = new Float32Array(PARTICLE_COUNT);

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    pPositions[i * 3 + 0] = (Math.random() - 0.5) * 18.0;
    pPositions[i * 3 + 1] = (Math.random() - 0.5) * 8.4;
    pPositions[i * 3 + 2] = -1.6 - Math.random() * 4.0;
    pScales[i] = 0.5 + Math.random() * 1.1;
    pPhases[i] = Math.random() * Math.PI * 2;
    pSpeeds[i] = 0.055 + Math.random() * 0.095;
  }

  particleGeo.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
  particleGeo.setAttribute("aScale", new THREE.BufferAttribute(pScales, 1));
  particleGeo.setAttribute("aPhase", new THREE.BufferAttribute(pPhases, 1));
  particleGeo.setAttribute("aSpeed", new THREE.BufferAttribute(pSpeeds, 1));

  const particleUniforms = {
    uTime: { value: 0 },
    uReveal: { value: 0 },
    uDpr: { value: dpr },
    uReducedMotion: { value: REDUCED_MOTION ? 1.0 : 0.0 },
  };

  const particleMaterial = new THREE.ShaderMaterial({
    uniforms: particleUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute float aScale;
      attribute float aPhase;
      attribute float aSpeed;
      uniform float uTime;
      uniform float uReveal;
      uniform float uDpr;
      uniform float uReducedMotion;
      varying float vAlpha;
      varying float vTint;

      void main() {
        vec3 pos = position;
        if (uReducedMotion < 0.5) {
          float spanY = 8.4;
          pos.y = mod(pos.y + uTime * aSpeed + spanY * 0.5, spanY) - spanY * 0.5;
          pos.x += sin(uTime * (0.20 + aSpeed * 0.75) + aPhase) * 0.14;
        }
        float edgeFade = smoothstep(4.2, 2.5, abs(pos.y));
        float twinkle = 0.64 + 0.36 * sin(uTime * (0.62 + aSpeed * 2.0) + aPhase * 1.6);

        vTint = fract(aPhase * 1.37);
        vAlpha = edgeFade * twinkle * smoothstep(0.05, 1.0, uReveal);

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mvPosition;

        float distScale = 32.0 / max(1.0, -mvPosition.z);
        gl_PointSize = clamp(aScale * distScale * uDpr, 2.0 * uDpr, 6.2 * uDpr);
      }
    `,
    fragmentShader: /* glsl */ `
      varying float vAlpha;
      varying float vTint;

      void main() {
        if (vAlpha < 0.004) discard;
        vec2 c = gl_PointCoord - vec2(0.5);
        float d = length(c);
        if (d > 0.5) discard;

        float halo = smoothstep(0.5, 0.05, d);
        float core = smoothstep(0.24, 0.0, d);
        float shape = halo * 0.48 + core * 0.54;

        vec3 iceMote = vec3(0.08, 0.42, 0.82);
        vec3 whiteMote = vec3(1.0, 1.0, 1.0);
        vec3 col = mix(iceMote, whiteMote, smoothstep(0.2, 0.78, vTint));

        gl_FragColor = vec4(col, shape * vAlpha * 0.32);
      }
    `,
  });

  const particlesPoints = new THREE.Points(particleGeo, particleMaterial);
  particlesPoints.frustumCulled = false;
  scene.add(particlesPoints);

  /* ---------------- Subtle TTC Outline Glyphs Behind Stage ---------------- */
  const HERO_CIRCLES_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="608 485 243 245" width="1024" height="1032">
    <g fill="none" stroke="#ffffff" stroke-width="1.15" stroke-miterlimit="10">
      <circle cx="668.89" cy="546.03" r="57.75"/>
      <circle cx="789.42" cy="546.03" r="57.75"/>
      <circle cx="668.89" cy="669.13" r="57.75"/>
      <circle cx="789.42" cy="669.13" r="57.75"/>
    </g>
  </svg>`;

  const HERO_ARROWS_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="861 485 248 245" width="1044" height="1032">
    <g fill="none" stroke="#ffffff" stroke-width="1.15" stroke-miterlimit="10">
      <path d="M970.64,488.28h-86.56c-5.77,0-9.62,3.85-9.62,9.62s3.85,9.61,9.62,9.61h63.48l-79.83,79.83c-3.85,3.85-3.85,9.62,0,13.47,1.92,1.92,3.85,2.88,6.73,2.88s4.81-.96,6.74-2.88l79.82-79.83v63.48c0,5.77,3.85,9.61,9.62,9.61s9.62-3.84,9.62-9.61v-86.56C980.26,492.13,976.41,488.28,970.64,488.28"/>
      <path d="M970.64,611.47h-86.56c-5.77,0-9.62,3.85-9.62,9.62s3.85,9.62,9.62,9.62h63.48l-79.83,79.83c-3.85,3.84-3.85,9.61,0,13.46,1.92,1.93,3.85,2.89,6.73,2.89s4.81-.96,6.74-2.89l79.82-79.83v63.48c0,5.77,3.85,9.62,9.62,9.62s9.62-3.85,9.62-9.62v-86.56C980.26,615.32,976.41,611.47,970.64,611.47"/>
      <path d="M1095.36,488.28h-86.56c-5.77,0-9.62,3.85-9.62,9.62s3.85,9.61,9.62,9.61h63.47l-79.82,79.83c-3.85,3.85-3.85,9.62,0,13.47,1.92,1.92,3.84,2.88,6.73,2.88s4.81-.96,6.73-2.88l79.83-79.83v63.48c0,5.77,3.85,9.61,9.62,9.61s9.61-3.84,9.61-9.61v-86.56C1104.97,492.13,1101.13,488.28,1095.36,488.28"/>
      <path d="M1095.36,611.47h-86.56c-5.77,0-9.62,3.85-9.62,9.62s3.85,9.62,9.62,9.62h63.47l-79.82,79.83c-3.85,3.84-3.85,9.61,0,13.46,1.92,1.93,3.84,2.89,6.73,2.89s4.81-.96,6.73-2.89l79.83-79.83v63.48c0,5.77,3.85,9.62,9.62,9.62s9.61-3.85,9.61-9.62v-86.56C1104.97,615.32,1101.13,611.47,1095.36,611.47"/>
    </g>
  </svg>`;

  function createSvgCanvasTexture(svgMarkup, width, height) {
    const cvs = document.createElement("canvas");
    cvs.width = width;
    cvs.height = height;
    const tex = new THREE.CanvasTexture(cvs);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    const img = new Image();
    img.onload = () => {
      const ctx = cvs.getContext("2d");
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);
      tex.needsUpdate = true;
    };
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`;
    return tex;
  }

  function createGlyphShaderMaterial(tex) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTex: { value: tex },
        uReveal: { value: 0 },
        uOpacity: { value: 0.14 },
      },
      transparent: true,
      depthWrite: false,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uTex;
        uniform float uReveal;
        uniform float uOpacity;
        varying vec2 vUv;

        void main() {
          vec4 s = texture2D(uTex, vUv);
          if (s.a < 0.01 || uReveal < 0.005) discard;
          gl_FragColor = vec4(vec3(0.04, 0.28, 0.62), s.a * uOpacity * uReveal);
        }
      `,
    });
  }

  const circlesTex = createSvgCanvasTexture(HERO_CIRCLES_SVG, 1024, 1032);
  const arrowsTex = createSvgCanvasTexture(HERO_ARROWS_SVG, 1044, 1032);
  const circlesMat = createGlyphShaderMaterial(circlesTex);
  const arrowsMat = createGlyphShaderMaterial(arrowsTex);

  const circlesBaseZ = -2.0;
  const arrowsBaseZ = -2.15;
  const glyphCirclesMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), circlesMat);
  const glyphArrowsMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), arrowsMat);
  scene.add(glyphCirclesMesh);
  scene.add(glyphArrowsMesh);

  let circlesBaseX = 0;
  let arrowsBaseX = 0;
  let circlesBaseY = 0;
  let arrowsBaseY = 0;

  function updateGlyphLayout() {
    const visH = 2 * Math.tan(THREE.MathUtils.degToRad(fov) * 0.5) * baseCamZ;
    const baseHeightAtZero = visH * 0.37;
    const gapAtZero = baseHeightAtZero * 0.04;
    const centerYAtZero = -visH * 0.055;

    const pfLeft = (baseCamZ - circlesBaseZ) / baseCamZ;
    const hLeft = baseHeightAtZero * pfLeft;
    const wLeft = hLeft * (243 / 245);
    circlesBaseX = -(gapAtZero * 0.5 * pfLeft + wLeft * 0.5);
    circlesBaseY = centerYAtZero * pfLeft;
    glyphCirclesMesh.scale.set(wLeft, hLeft, 1);
    glyphCirclesMesh.position.set(circlesBaseX, circlesBaseY, circlesBaseZ);

    const pfRight = (baseCamZ - arrowsBaseZ) / baseCamZ;
    const hRight = baseHeightAtZero * pfRight;
    const wRight = hRight * (248 / 245);
    arrowsBaseX = gapAtZero * 0.5 * pfRight + wRight * 0.5;
    arrowsBaseY = centerYAtZero * pfRight;
    glyphArrowsMesh.scale.set(wRight, hRight, 1);
    glyphArrowsMesh.position.set(arrowsBaseX, arrowsBaseY, arrowsBaseZ);
  }
  updateGlyphLayout();

  /* ---------------- Stage Target Blend (0 = Intro, 1 = Hero/Designs) ---------------- */
  let targetHeroMix = 0;
  let currentHeroMix = 0;

  initStageChoreography({
    onScrollMorph: (m) => {
      targetHeroMix = m;
    },
    onStageChange: (stage) => {
      if (stage === "hero") {
        triggerHeroDataEntrance();
      } else {
        pauseHeroData();
      }
    },
  });

  /* ---------------- Mouse Parallax for Both Stage 1 & Stage 2 ---------------- */
  const parallaxSlots = Array.from(document.querySelectorAll(".bz-parallax-slot"));
  const targetMouse = { x: 0, y: 0 };
  const smoothMouse = { x: 0, y: 0 };

  window.addEventListener(
    "pointermove",
    (e) => {
      if (REDUCED_MOTION) return;
      targetMouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      targetMouse.y = -((e.clientY / window.innerHeight) * 2 - 1);
    },
    { passive: true }
  );

  window.addEventListener("pointerleave", () => {
    targetMouse.x = 0;
    targetMouse.y = 0;
  });

  /* ---------------- Resize Handler ---------------- */
  window.addEventListener("resize", () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    bgUniforms.uResolution.value.set(w, h);
    updateBackdropScale();
    updateGlyphLayout();
    threePortrait.resize();
  });

  /* ---------------- Main 60fps Animation Loop ---------------- */
  const clock = new THREE.Clock();
  let revealProgress = 0;

  function animate() {
    requestAnimationFrame(animate);

    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;
    const nowMs = performance.now();

    revealProgress = Math.min(1, revealProgress + dt * 1.15);
    const revealEase = 1 - Math.pow(1 - revealProgress, 3);

    currentHeroMix += (targetHeroMix - currentHeroMix) * Math.min(1, dt * 3.6);

    smoothMouse.x += (targetMouse.x - smoothMouse.x) * 0.055;
    smoothMouse.y += (targetMouse.y - smoothMouse.y) * 0.055;

    bgUniforms.uTime.value = elapsed;
    bgUniforms.uMouse.value.set(smoothMouse.x, smoothMouse.y);
    bgUniforms.uHeroMix.value = currentHeroMix;

    particleUniforms.uTime.value = elapsed;
    particleUniforms.uReveal.value = revealEase;

    const glyphOpacity = 0.13 + currentHeroMix * 0.11;
    circlesMat.uniforms.uReveal.value = revealEase;
    arrowsMat.uniforms.uReveal.value = revealEase;
    circlesMat.uniforms.uOpacity.value = glyphOpacity;
    arrowsMat.uniforms.uOpacity.value = glyphOpacity;

    // Gentle architectural 3D breathing & cursor drift on TTC outline glyphs
    if (!REDUCED_MOTION) {
      const swayX = Math.sin(elapsed * 0.42) * 0.05;
      const swayY = Math.cos(elapsed * 0.36) * 0.04;
      glyphCirclesMesh.position.set(
        circlesBaseX + swayX - smoothMouse.x * 0.14,
        circlesBaseY + swayY - smoothMouse.y * 0.10,
        circlesBaseZ
      );
      glyphCirclesMesh.rotation.set(
        Math.sin(elapsed * 0.32) * 0.018 + smoothMouse.y * 0.03,
        Math.cos(elapsed * 0.28) * 0.025 + smoothMouse.x * 0.04,
        0
      );

      glyphArrowsMesh.position.set(
        arrowsBaseX - swayX - smoothMouse.x * 0.16,
        arrowsBaseY - swayY - smoothMouse.y * 0.11,
        arrowsBaseZ
      );
      glyphArrowsMesh.rotation.set(
        -Math.sin(elapsed * 0.34) * 0.018 + smoothMouse.y * 0.03,
        -Math.cos(elapsed * 0.26) * 0.025 + smoothMouse.x * 0.04,
        0
      );

      // Ultra-mild mouse depth parallax on all floating slots (Stage 1 & Stage 2)
      for (let i = 0; i < parallaxSlots.length; i++) {
        const slot = parallaxSlots[i];
        const depth = parseFloat(slot.dataset.depth || "0.7");
        const px = smoothMouse.x * 9.5 * depth;
        const py = -smoothMouse.y * 7.5 * depth;
        slot.style.transform = `translate3d(${px.toFixed(2)}px, ${py.toFixed(2)}px, 0)`;
      }
    }

    updateLiveCards(nowMs, elapsed);
    threePortrait.update(dt, elapsed, revealEase, currentHeroMix, smoothMouse.x, smoothMouse.y);
    renderer.render(scene, camera);
  }

  animate();
}

initBizcomHero();
