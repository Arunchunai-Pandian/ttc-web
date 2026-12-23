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
   3. 3-Stage Scroll-Choreographed Sequencer (Intro Constellation -> Hero -> Designs)
      - Stage 1 ("intro"): 7-point editorial constellation around ModelBack.webp
        with mild hover zoom and crisp scroll handoff to Stage 2
      - Stage 2 ("hero") <-> Stage 3 ("designs"): 3-scroll pull-in & fan-out
   ========================================================================== */
function initStageChoreography({ onStageChange }) {
  const heroRoot = document.getElementById("bizcom-hero");
  const introStage = document.getElementById("bzIntroStage");
  const mainStage = document.getElementById("bzMainStage");
  const introModelImg = document.getElementById("bzIntroModelImg");
  const scrollCue = document.getElementById("bzScrollCue");
  const designsHeader = document.getElementById("bzDesignsHeader");
  const designsLayer = document.getElementById("bzDesignsLayer");

  const constItems = Array.from(document.querySelectorAll(".bz-const-item")).sort(
    (a, b) => Number(a.dataset.cIndex) - Number(b.dataset.cIndex)
  );
  const pullSlots = Array.from(document.querySelectorAll(".bz-hero-slot, .bz-design-slot"));

  let currentStage = "intro"; // "intro" | "hero" | "pull-mid" | "pull-in" | "designs"
  let isTransitioning = false;
  let pendingTimers = [];
  let gestureCooldownUntil = 0;

  function clearPendingTimers() {
    pendingTimers.forEach((id) => window.clearTimeout(id));
    pendingTimers = [];
  }

  function schedule(fn, delayMs) {
    const id = window.setTimeout(fn, delayMs);
    pendingTimers.push(id);
    return id;
  }

  /* Compute exact pixel vector from each Stage 2 / Stage 3 card to behind DO_Hero.webp's torso */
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

  /* --- Play Stage 1 Intro Entrance (ModelBack.webp rises + 7 constellation items appear) --- */
  function playIntroEntrance(initialDelay = 60, onSettled = null) {
    clearPendingTimers();
    heroRoot.dataset.stage = "intro";
    introStage?.setAttribute("aria-hidden", "false");
    mainStage?.setAttribute("aria-hidden", "true");
    designsHeader?.setAttribute("aria-hidden", "true");
    designsLayer?.setAttribute("aria-hidden", "true");
    designsHeader?.classList.remove("is-revealed");
    designsLayer?.classList.remove("is-fanned");

    introModelImg?.classList.remove("is-exiting", "is-visible");
    scrollCue?.classList.remove("is-hidden");
    constItems.forEach((item) => item.classList.remove("is-exiting", "is-shown"));

    if (REDUCED_MOTION) {
      introModelImg?.classList.add("is-visible");
      constItems.forEach((item) => item.classList.add("is-shown"));
      scrollCue?.classList.add("is-visible");
      onStageChange("intro");
      if (onSettled) onSettled();
      return;
    }

    schedule(() => {
      introModelImg?.classList.add("is-visible");
    }, initialDelay);

    const itemStagger = 85;
    constItems.forEach((item, idx) => {
      schedule(() => {
        item.classList.add("is-shown");
      }, initialDelay + 120 + idx * itemStagger);
    });

    const totalIntroMs = initialDelay + 120 + constItems.length * itemStagger;
    schedule(() => {
      scrollCue?.classList.add("is-visible");
    }, totalIntroMs - 140);

    if (onSettled) {
      schedule(onSettled, Math.min(720, totalIntroMs - 100));
    }

    onStageChange("intro");
  }

  /* --- Stage 1 -> Stage 2: Constellation exits -> ModelBack turns into DO_Hero.webp --- */
  function goIntroToHero() {
    if (currentStage !== "intro" || isTransitioning) return;
    currentStage = "hero";
    isTransitioning = true;
    gestureCooldownUntil = performance.now() + 1250;
    clearPendingTimers();
    computeBehindWomanVectors();

    scrollCue?.classList.remove("is-visible");
    scrollCue?.classList.add("is-hidden");
    introModelImg?.classList.remove("is-visible");
    introModelImg?.classList.add("is-exiting");

    if (REDUCED_MOTION) {
      constItems.forEach((item) => {
        item.classList.remove("is-shown");
        item.classList.add("is-exiting");
      });
      heroRoot.dataset.stage = "hero";
      introStage?.setAttribute("aria-hidden", "true");
      mainStage?.setAttribute("aria-hidden", "false");
      onStageChange("hero");
      isTransitioning = false;
      return;
    }

    const exitStagger = 45;
    constItems.forEach((item, idx) => {
      schedule(() => {
        item.classList.remove("is-shown");
        item.classList.add("is-exiting");
      }, idx * exitStagger);
    });

    const heroRevealAt = constItems.length * exitStagger + 80;
    schedule(() => {
      heroRoot.dataset.stage = "hero";
      introStage?.setAttribute("aria-hidden", "true");
      mainStage?.setAttribute("aria-hidden", "false");
      onStageChange("hero");
    }, heroRevealAt);

    schedule(() => {
      isTransitioning = false;
    }, heroRevealAt + 860);
  }

  /* --- 3-Scroll Smooth In & Out Choreography (hero <-> pull-mid <-> pull-in <-> designs) --- */
  function setPullStep(nextStage, cooldownMs = 760) {
    currentStage = nextStage;
    isTransitioning = true;
    gestureCooldownUntil = performance.now() + cooldownMs;
    clearPendingTimers();
    computeBehindWomanVectors();

    heroRoot.dataset.stage = nextStage;

    if (nextStage === "designs") {
      designsHeader?.setAttribute("aria-hidden", "false");
      designsLayer?.setAttribute("aria-hidden", "false");
      schedule(() => {
        designsHeader?.classList.add("is-revealed");
        designsLayer?.classList.add("is-fanned");
      }, REDUCED_MOTION ? 0 : 40);
      onStageChange("designs");
    } else {
      designsHeader?.classList.remove("is-revealed");
      designsLayer?.classList.remove("is-fanned");
      designsHeader?.setAttribute("aria-hidden", "true");
      designsLayer?.setAttribute("aria-hidden", "true");
      onStageChange(nextStage === "hero" ? "hero" : "designs");
    }

    schedule(() => {
      isTransitioning = false;
    }, REDUCED_MOTION ? 0 : cooldownMs);
  }

  /* --- Stage 2 -> Stage 1: Reversible handoff back to Intro Constellation + ModelBack.webp --- */
  function goHeroToIntro() {
    if (currentStage !== "hero" || isTransitioning) return;
    currentStage = "intro";
    isTransitioning = true;
    gestureCooldownUntil = performance.now() + 1150;
    clearPendingTimers();

    heroRoot.dataset.stage = "intro";
    mainStage?.setAttribute("aria-hidden", "true");
    onStageChange("intro");

    const waitBeforeIntro = REDUCED_MOTION ? 0 : 320;
    schedule(() => {
      playIntroEntrance(20, () => {
        isTransitioning = false;
      });
    }, waitBeforeIntro);
  }

  let pageIdx = 0; // 0 = hero stages, 1 = footer CTA
  let pageScrollRaf = null;

  function glideToPage(nextPageIdx, durationMs = 820) {
    const targetPage = nextPageIdx === 1 ? 1 : 0;
    if (targetPage === pageIdx && Math.abs(window.scrollY - targetPage * window.innerHeight) < 8) return;
    pageIdx = targetPage;
    isTransitioning = true;
    gestureCooldownUntil = performance.now() + 920;

    const targetY = pageIdx * window.innerHeight;
    if (pageScrollRaf !== null) cancelAnimationFrame(pageScrollRaf);

    const startY = window.scrollY;
    const dist = targetY - startY;
    if (Math.abs(dist) < 2 || REDUCED_MOTION) {
      window.scrollTo({ top: targetY, behavior: "instant" });
      pageScrollRaf = null;
      isTransitioning = false;
      return;
    }

    const t0 = performance.now();
    function step(now) {
      const t = Math.min(1, (now - t0) / durationMs);
      const eased = 1 - Math.pow(1 - t, 4);
      window.scrollTo({ top: startY + dist * eased, behavior: "instant" });
      if (t < 1) {
        pageScrollRaf = requestAnimationFrame(step);
      } else {
        pageScrollRaf = null;
        isTransitioning = false;
      }
    }
    pageScrollRaf = requestAnimationFrame(step);
  }

  function stepForwardDiscrete() {
    if (pageIdx === 1) return;
    if (currentStage === "intro") goIntroToHero();
    else if (currentStage === "hero") setPullStep("pull-mid", 740);
    else if (currentStage === "pull-mid") setPullStep("pull-in", 740);
    else if (currentStage === "pull-in") setPullStep("designs", 960);
    else if (currentStage === "designs") glideToPage(1);
  }

  function stepBackwardDiscrete() {
    if (pageIdx === 1) {
      glideToPage(0);
      return;
    }
    if (currentStage === "designs") setPullStep("pull-in", 820);
    else if (currentStage === "pull-in") setPullStep("pull-mid", 740);
    else if (currentStage === "pull-mid") setPullStep("hero", 820);
    else if (currentStage === "hero") goHeroToIntro();
  }

  /* --- Unified Gesture Listeners (Wheel, Touch Swipe, Keyboard, Scroll Cue) --- */
  window.addEventListener(
    "scroll",
    () => {
      if (pageScrollRaf !== null) return;
      pageIdx = window.scrollY > 16 ? 1 : 0;
    },
    { passive: true }
  );

  window.addEventListener(
    "wheel",
    (e) => {
      if (e.target.closest(".nav-dropdown")) return;
      // Allow free native scrolling inside Design Outcomes & footer below the hero
      if (pageIdx === 1) {
        if (window.scrollY <= 8 && e.deltaY < -6 && !isTransitioning && performance.now() >= gestureCooldownUntil) {
          e.preventDefault();
          glideToPage(0);
        }
        return;
      }
      e.preventDefault();
      if (isTransitioning || performance.now() < gestureCooldownUntil) return;
      if (Math.abs(e.deltaY) < 6) return;

      if (e.deltaY > 0) stepForwardDiscrete();
      else if (e.deltaY < 0) stepBackwardDiscrete();
    },
    { passive: false }
  );

  let touchStartY = 0;
  window.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches.length) touchStartY = e.touches[0].clientY;
    },
    { passive: true }
  );

  window.addEventListener(
    "touchend",
    (e) => {
      if (!e.changedTouches.length) return;
      if (pageIdx === 1) return;
      if (isTransitioning || performance.now() < gestureCooldownUntil) return;
      const dy = touchStartY - e.changedTouches[0].clientY;
      if (Math.abs(dy) < 28) return;
      if (dy > 0) stepForwardDiscrete();
      else if (dy < 0) stepBackwardDiscrete();
    },
    { passive: true }
  );

  window.addEventListener("keydown", (e) => {
    if (e.target.closest("input, textarea, select")) return;
    if (pageIdx === 1) return;
    if (isTransitioning || performance.now() < gestureCooldownUntil) return;

    if (e.key === "ArrowDown" || e.key === "PageDown" || e.key === " ") {
      e.preventDefault();
      stepForwardDiscrete();
    } else if (e.key === "ArrowUp" || e.key === "PageUp") {
      e.preventDefault();
      stepBackwardDiscrete();
    }
  });

  scrollCue?.addEventListener("click", () => {
    stepForwardDiscrete();
  });

  document.querySelectorAll("[data-bz-jump]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-bz-jump");
      glideToPage(0, 760);
      if (target === "intro" && currentStage !== "intro") {
        setTimeout(() => {
          currentStage = "hero";
          goHeroToIntro();
        }, 420);
      }
    });
  });

  window.addEventListener(
    "resize",
    () => {
      if (pageIdx > 0 && window.scrollY < window.innerHeight * 0.9) {
        window.scrollTo({ top: pageIdx * window.innerHeight, behavior: "instant" });
      }
    },
    { passive: true }
  );

  // Kick off Stage 1 immediately on load
  playIntroEntrance(90);

  return {
    stepForward: stepForwardDiscrete,
    stepBackward: stepBackwardDiscrete,
  };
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
   4. Continuous WebGL Layer 0: TTC Dark Blue Backdrop + Particles + TTC Glyphs
   ========================================================================== */
function initBizcomHero() {
  initDropdownNav();
  const { updateLiveCards, triggerHeroDataEntrance, pauseHeroData } = initLiveDataCards();
  const laptopFx = initLaptopGenerativeFx();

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

        // Same vibrant TTC royal-blue studio palette seamlessly shared across Stage 1 & Stage 2
        vec3 deepNavy   = vec3(0.012, 0.145, 0.365);
        vec3 midRoyal   = vec3(0.022, 0.285, 0.635);
        vec3 ttcBlue    = vec3(0.032, 0.390, 0.785);
        vec3 studioGlow = vec3(0.118, 0.505, 0.890);

        float diag = smoothstep(0.0, 1.0, uv.x * 0.74 + uv.y * 0.26);
        vec3 col = mix(deepNavy, midRoyal, diag);

        vec2 lightPos = mix(vec2(0.50, 0.50), vec2(0.58, 0.47), uHeroMix);
        lightPos += vec2(uMouse.x * 0.028, uMouse.y * 0.020);
        float aspect = uResolution.x / max(uResolution.y, 1.0);
        vec2 d = (uv - lightPos) * vec2(min(aspect, 1.8), 1.0);
        float dist = length(d);

        float breath = 1.0 + sin(uTime * 0.45) * 0.018;
        float glowWide = exp(-dist * dist * 1.18) * breath;
        float glowCore = exp(-dist * dist * 3.40) * breath;
        float centerAura = exp(-length((uv - vec2(0.50, 0.44)) * vec2(1.45, 1.05)) * 1.65) * breath;

        col = mix(col, ttcBlue, clamp(glowWide * 0.86 + centerAura * 0.32, 0.0, 1.0));
        col = mix(col, studioGlow, clamp(glowCore * mix(0.42, 0.54, uHeroMix), 0.0, 1.0));

        float leftShadow = smoothstep(0.42, 0.0, uv.x);
        col = mix(col, deepNavy * 0.82, leftShadow * 0.46);

        float vig = smoothstep(1.30, 0.36, length((uv - 0.5) * vec2(1.16, 1.02)));
        col *= mix(0.84, 1.0, vig);

        float grain = (hash21(gl_FragCoord.xy + fract(uTime)) - 0.5) * 0.009;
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

        vec3 iceMote = vec3(0.66, 0.88, 1.0);
        vec3 whiteMote = vec3(0.96, 0.99, 1.0);
        vec3 col = mix(iceMote, whiteMote, smoothstep(0.2, 0.78, vTint));

        gl_FragColor = vec4(col, shape * vAlpha * 0.42);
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
          gl_FragColor = vec4(vec3(0.86, 0.95, 1.0), s.a * uOpacity * uReveal);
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
    onStageChange: (stage) => {
      if (stage === "hero") {
        targetHeroMix = 1;
        triggerHeroDataEntrance();
      } else if (stage === "designs") {
        targetHeroMix = 1;
        pauseHeroData();
      } else {
        targetHeroMix = 0;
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
    laptopFx.update(dt, elapsed);
    renderer.render(scene, camera);
  }

  animate();
}

initBizcomHero();
