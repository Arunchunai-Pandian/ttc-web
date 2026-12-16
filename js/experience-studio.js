import { createAuroraJellyfish } from "./aurora-jellyfish.js?v=20261216b";
import { createChameleonVfx } from "./chameleon-vfx.js?v=20261216c";

/**
 * Experience Studio — 2-Step Hero + TTC Aurora Sea Nettle Jellyfish + Clean Masonry Gallery
 * --------------------------------------------------------------------------
 * - Section 1: Sticky 2-Beat Full-Bleed Hero (Beat 1 <-> Beat 2) with subtle
 *              TTC outline glyph + TTC-colored Parametric Aurora Sea Nettle Jellyfish
 * - Section 2: Simple, clean 3-column Studio Finity–style Works Gallery on pure
 *              white (#FFFFFF) with category filtering & Unified Smooth Scroll Engine
 * - Automatic dark/light fixed header theme sync (.is-on-light over Section 2)
 */

const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Curated Works Gallery Items (Using existing assets/ images — easy to swap later) */
const WORKS_ITEMS = [
  {
    title: "Digital Ecosystem",
    img: "./assets/Experience Studio.jpg",
    ratio: "es-ratio-wide",
    categories: ["strategy", "web", "product"],
    tags: ["Experience Strategy", "Web", "Product UX"],
  },
  {
    title: "Ray-AI Intelligence",
    img: "./assets/Ray-AI Studio.jpg",
    ratio: "es-ratio-square",
    categories: ["product", "web"],
    tags: ["Product UX", "Web"],
  },
  {
    title: "Executive Horizons",
    img: "./assets/BiZcomm/design-2.webp",
    ratio: "es-ratio-port",
    categories: ["brand", "experiential"],
    tags: ["Brand", "Experiential"],
  },
  {
    title: "Brand Architecture",
    img: "./assets/BrandingStudio.jpg",
    ratio: "es-ratio-land",
    categories: ["brand", "strategy"],
    tags: ["Brand", "Experience Strategy"],
  },
  {
    title: "Perception Audit",
    img: "./assets/PRISM_Perception.jpg",
    ratio: "es-ratio-tall",
    categories: ["strategy", "brand"],
    tags: ["Experience Strategy", "Brand"],
  },
  {
    title: "Enterprise Capabilities",
    img: "./assets/BiZcomm/design-3.webp",
    ratio: "es-ratio-wide",
    categories: ["web", "product"],
    tags: ["Web", "Product UX"],
  },
  {
    title: "Leadership Presence",
    img: "./assets/Solution_Leadership Branding.jpg",
    ratio: "es-ratio-square",
    categories: ["experiential", "brand"],
    tags: ["Experiential", "Brand"],
  },
  {
    title: "Identity Systems",
    img: "./assets/PRISM_Identity.jpg",
    ratio: "es-ratio-land",
    categories: ["brand", "strategy"],
    tags: ["Brand", "Experience Strategy"],
  },
  {
    title: "Creative Direction",
    img: "./assets/Creative Content Studio.jpg",
    ratio: "es-ratio-tall",
    categories: ["experiential", "brand"],
    tags: ["Experiential", "Brand"],
  },
  {
    title: "Industrial Journeys",
    img: "./assets/Solution_Manufacturing.jpg",
    ratio: "es-ratio-wide",
    categories: ["strategy", "product"],
    tags: ["Experience Strategy", "Product UX"],
  },
  {
    title: "Public Market Readiness",
    img: "./assets/Solution_Branding before the bell_2.jpg",
    ratio: "es-ratio-square",
    categories: ["brand", "experiential"],
    tags: ["Brand", "Experiential"],
  },
  {
    title: "Sustainability Systems",
    img: "./assets/BiZcomm/design-5.webp",
    ratio: "es-ratio-land",
    categories: ["web", "strategy"],
    tags: ["Web", "Experience Strategy"],
  },
];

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
      if (document.activeElement?.closest?.(".nav-item.has-dropdown")) {
        document.activeElement.blur();
      }
    }
  });
}

/* ==========================================================================
   2. Section 1: TTC-Colored Parametric Aurora Sea Nettle Jellyfish Scene
   ========================================================================== */
function initHeroVisuals() {
  const jellyContainer = document.getElementById("esJellyCanvasWrap");
  const chameleonContainer = document.getElementById("esChameleonWrap");
  const heroTrack = document.getElementById("experience-hero");
  const heroSticky = document.getElementById("esHeroSticky");
  const switchBtns = Array.from(document.querySelectorAll("[data-hero-opt]"));

  const jellyScene = createAuroraJellyfish({
    container: jellyContainer,
    heroTrack,
    interactionHost: heroSticky,
    reducedMotion: REDUCED_MOTION,
  });

  const chameleonScene = createChameleonVfx({
    container: chameleonContainer,
    heroTrack,
    interactionHost: heroSticky,
    reducedMotion: REDUCED_MOTION,
  });

  const initialOpt = new URLSearchParams(window.location.search).get("hero") === "2" ? 2 : 1;
  let activeOption = initialOpt;

  function setOption(opt) {
    activeOption = opt === 2 ? 2 : 1;
    heroSticky?.classList.toggle("is-hero-opt-2", activeOption === 2);
    switchBtns.forEach((btn) => {
      const isOn = parseInt(btn.getAttribute("data-hero-opt") || "1", 10) === activeOption;
      btn.classList.toggle("is-active", isOn);
      btn.setAttribute("aria-pressed", String(isOn));
    });
    jellyScene.setActive(activeOption === 1);
    chameleonScene.setActive(activeOption === 2);
  }

  switchBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const opt = parseInt(btn.getAttribute("data-hero-opt") || "1", 10);
      setOption(opt);
    });
  });

  setOption(initialOpt);

  return {
    setBeatTarget(beatIdx) {
      jellyScene.setBeatTarget(beatIdx);
      chameleonScene.setBeatTarget(beatIdx);
    },
    setOption,
  };
}

/* ==========================================================================
   3. Section 2: Clean 3-Column Studio Finity–Style Works Masonry + Filter Bar
   ========================================================================== */
function initWorksGallery(onLayoutChange = null) {
  const cols = Array.from(document.querySelectorAll(".es-works-col"));
  const filterBtns = Array.from(document.querySelectorAll(".es-filter-pill"));
  if (!cols.length) return;

  let activeFilter = "all";

  function getActiveColCount() {
    if (window.innerWidth <= 640) return 1;
    if (window.innerWidth <= 1024) return 2;
    return 3;
  }

  function renderMasonry(filterKey) {
    const colCount = getActiveColCount();
    const filtered =
      filterKey === "all"
        ? WORKS_ITEMS
        : WORKS_ITEMS.filter((item) => item.categories.includes(filterKey));

    cols.forEach((col) => {
      col.innerHTML = "";
    });

    filtered.forEach((item, idx) => {
      const colEl = cols[idx % colCount];
      if (!colEl) return;

      const card = document.createElement("article");
      card.className = "es-work-card";

      const tagsHtml = item.tags
        .map((t) => `<span class="es-work-tag">${t}</span>`)
        .join("");

      card.innerHTML = `
        <div class="es-work-thumb ${item.ratio}">
          <img src="${item.img}" alt="${item.title}" loading="lazy" />
        </div>
        <div class="es-work-meta">
          <h3 class="es-work-title">${item.title}</h3>
          <div class="es-work-tags">${tagsHtml}</div>
        </div>
      `;

      colEl.appendChild(card);
    });

    if (typeof onLayoutChange === "function") {
      requestAnimationFrame(() => onLayoutChange());
    }
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = btn.dataset.filter || "all";
      if (next === activeFilter) return;
      activeFilter = next;
      filterBtns.forEach((b) => {
        const isOn = b === btn;
        b.classList.toggle("is-active", isOn);
        b.setAttribute("aria-selected", String(isOn));
      });
      renderMasonry(activeFilter);
    });
  });

  renderMasonry(activeFilter);

  let lastCols = getActiveColCount();
  window.addEventListener(
    "resize",
    () => {
      const nowCols = getActiveColCount();
      if (nowCols !== lastCols) {
        lastCols = nowCols;
        renderMasonry(activeFilter);
      }
    },
    { passive: true }
  );
}

/* ==========================================================================
   4. Unified Gesture-Choreographed Scroll Engine (Matches Homepage & Branding Studio)
      - Section 1 (Hero): Inertia-rejecting discrete stops (Beat 1 <-> Beat 2 <-> Works)
        with atomic sticky-safe transitions (zero 1px text jitter) & quartic ease-out glides
      - Section 2 (#works): Frame-rate-independent damped smooth inertial scrolling
        through the 3-column masonry grid with clean edge-stop handoff back to Hero Beat 2
      - Native scrollbar drag & mobile/touch fallback + full keyboard support
   ========================================================================== */
function initScrollAndHeaderSync(heroVisuals) {
  const siteHeader = document.getElementById("siteHeader");
  const heroTrack = document.getElementById("experience-hero");
  const heroSticky = document.getElementById("esHeroSticky");
  const worksSection = document.getElementById("works");
  const contactSection = document.getElementById("contact");
  const dot0 = document.getElementById("esHeroDot0");
  const dot1 = document.getElementById("esHeroDot1");
  const scrollCue = document.getElementById("esHeroScrollCue");

  const ES_STOPS = [
    { section: "hero", type: "hero", beat: 0, header: "dark", holdMs: 580 },
    { section: "hero", type: "hero", beat: 1, header: "dark", holdMs: 620 },
    { section: "works", type: "works", header: "light", holdMs: 540 },
  ];

  const STOP_WORKS = 2;

  let activeBeat = 0;
  let currentStopIdx = 0;

  // Choreographed stop-to-stop smooth scroll state
  let smoothScrollRafId = null;
  let scrollSettleTimer = null;
  let isProgrammaticScroll = false;

  // Damped inertial smooth scroll state inside Section 2 (#works)
  let worksRafId = null;
  let worksSettleTimer = null;
  let isWorksSettling = false;
  let worksLastFrameTime = 0;
  let worksCurrentY = 0;
  let worksTargetY = 0;
  let worksTopEdgeLockUntil = 0;

  // Inertia-rejecting wheel gesture classifier (same as Branding Studio & Homepage)
  let wheelLockUntil = 0;
  let lastWheelAt = 0;
  let lastWheelAbsDelta = 0;
  let lastWheelDir = 0;

  function isDesktopChoreographed() {
    return window.innerWidth > 860 && !REDUCED_MOTION;
  }

  function getDocTop(el) {
    return el ? Math.round(el.getBoundingClientRect().top + window.scrollY) : 0;
  }

  function getMaxScrollY() {
    return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  }

  function getWorksTop() {
    return worksSection ? getDocTop(worksSection) : window.innerHeight * 1.7;
  }

  function syncHeaderTheme() {
    if (!siteHeader || !worksSection) return;
    const worksRectTop = worksSection.getBoundingClientRect().top;
    const inContactDark = contactSection
      ? contactSection.getBoundingClientRect().top <= 72
      : false;
    siteHeader.classList.toggle("is-on-light", worksRectTop <= 72 && !inContactDark);
  }

  function applyHeroBeat(beatIdx) {
    const next = beatIdx === 1 ? 1 : 0;
    const alreadySynced =
      next === activeBeat &&
      heroSticky?.classList.contains(next === 0 ? "is-beat-1" : "is-beat-2");
    if (alreadySynced) return;

    activeBeat = next;
    heroSticky?.classList.toggle("is-beat-1", activeBeat === 0);
    heroSticky?.classList.toggle("is-beat-2", activeBeat === 1);
    dot0?.classList.toggle("is-active", activeBeat === 0);
    dot1?.classList.toggle("is-active", activeBeat === 1);
    heroVisuals.setBeatTarget(activeBeat);

    if (scrollCue) {
      scrollCue.innerHTML =
        activeBeat === 0 ? "Scroll to discover &darr;" : "Scroll to works &darr;";
    }
  }

  function stopWorksSmooth() {
    if (worksRafId !== null) {
      cancelAnimationFrame(worksRafId);
      worksRafId = null;
    }
    if (worksSettleTimer !== null) {
      clearTimeout(worksSettleTimer);
      worksSettleTimer = null;
    }
    isWorksSettling = false;
  }

  function scheduleWorksRelease(delayMs = 90) {
    if (worksSettleTimer !== null) clearTimeout(worksSettleTimer);
    isWorksSettling = true;
    worksSettleTimer = setTimeout(() => {
      worksSettleTimer = null;
      isWorksSettling = false;
    }, delayMs);
  }

  function cancelSmoothScroll() {
    if (smoothScrollRafId !== null) {
      cancelAnimationFrame(smoothScrollRafId);
      smoothScrollRafId = null;
    }
    if (scrollSettleTimer !== null) {
      clearTimeout(scrollSettleTimer);
      scrollSettleTimer = null;
    }
    stopWorksSmooth();
    isProgrammaticScroll = false;
  }

  function scheduleScrollRelease(delayMs = 90) {
    if (scrollSettleTimer !== null) clearTimeout(scrollSettleTimer);
    scrollSettleTimer = setTimeout(() => {
      scrollSettleTimer = null;
      isProgrammaticScroll = false;
    }, delayMs);
  }

  /* Atomic single-frame scroll sync for pinned sticky Hero Beat 1 <-> Beat 2 (zero sticky jitter) */
  function snapScrollAtomic(targetY) {
    const destY = Math.max(0, Math.min(getMaxScrollY(), Math.round(targetY)));
    cancelSmoothScroll();
    isProgrammaticScroll = true;
    window.scrollTo({ top: destY, behavior: "instant" });
    syncHeaderTheme();
    scheduleScrollRelease(90);
  }

  /* Quartic ease-out choreographed section-to-section glide (matches Branding Studio) */
  function smoothScrollTo(targetY, durationMs = 740, onDone = null) {
    const destY = Math.max(0, Math.min(getMaxScrollY(), Math.round(targetY)));
    const startY = window.scrollY;
    const dist = destY - startY;

    cancelSmoothScroll();
    if (Math.abs(dist) < 2 || REDUCED_MOTION) {
      isProgrammaticScroll = true;
      window.scrollTo({ top: destY, behavior: "instant" });
      syncHeaderTheme();
      scheduleScrollRelease(90);
      if (typeof onDone === "function") onDone();
      return;
    }

    isProgrammaticScroll = true;
    const startTime = performance.now();

    function step(now) {
      const t = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - t, 4);
      window.scrollTo({ top: startY + dist * eased, behavior: "instant" });
      syncHeaderTheme();

      if (t < 1) {
        smoothScrollRafId = requestAnimationFrame(step);
      } else {
        smoothScrollRafId = null;
        scheduleScrollRelease(90);
        if (typeof onDone === "function") onDone();
      }
    }

    smoothScrollRafId = requestAnimationFrame(step);
  }

  function computeStopScrollY(stop) {
    const vh = window.innerHeight;
    if (stop.type === "hero") {
      if (stop.beat === 0) return 0;
      const heroSpan = Math.max(1, (heroTrack?.offsetHeight || vh * 1.7) - vh);
      return Math.round(heroSpan * 0.55);
    }
    if (stop.type === "works") {
      return getWorksTop();
    }
    return window.scrollY;
  }

  function goToStop(nextIdx, customDuration = null) {
    const targetIdx = Math.max(0, Math.min(ES_STOPS.length - 1, nextIdx));
    const prevStop = ES_STOPS[currentStopIdx] || ES_STOPS[0];
    const stop = ES_STOPS[targetIdx];
    const sectionChanged = prevStop.section !== stop.section;
    currentStopIdx = targetIdx;

    const duration =
      customDuration !== null
        ? customDuration
        : sectionChanged
          ? 740
          : 440;

    wheelLockUntil =
      performance.now() +
      (sectionChanged ? Math.max(duration + 140, stop.holdMs + 140) : stop.holdMs);

    if (stop.type === "hero") {
      applyHeroBeat(stop.beat);
    } else if (stop.type === "works") {
      applyHeroBeat(1);
    }

    const destY = computeStopScrollY(stop);
    if (sectionChanged) {
      smoothScrollTo(destY, duration, () => {
        if (stop.type === "works") {
          worksCurrentY = destY;
          worksTargetY = destY;
        }
      });
    } else {
      snapScrollAtomic(destY);
    }
  }

  /* Frame-rate-independent Lenis-style damped smooth scroll inside #works */
  function startWorksSmoothLoop() {
    if (worksSettleTimer !== null) {
      clearTimeout(worksSettleTimer);
      worksSettleTimer = null;
    }
    isWorksSettling = false;
    if (worksRafId !== null) return;
    worksLastFrameTime = performance.now();

    function tick(now) {
      const dt = Math.min(0.05, Math.max(0.001, (now - worksLastFrameTime) / 1000));
      worksLastFrameTime = now;

      const worksTop = getWorksTop();
      const maxY = getMaxScrollY();
      worksTargetY = Math.max(worksTop, Math.min(maxY, worksTargetY));

      // Exponential smoothing factor (~9.5 rad/s gives silky momentum with crisp settle)
      const alpha = 1 - Math.exp(-dt * 9.5);
      const diff = worksTargetY - worksCurrentY;

      if (Math.abs(diff) < 0.5) {
        worksCurrentY = worksTargetY;
        window.scrollTo({ top: worksCurrentY, behavior: "instant" });
        syncHeaderTheme();
        worksRafId = null;
        scheduleWorksRelease(90);
        return;
      }

      worksCurrentY += diff * alpha;
      window.scrollTo({ top: worksCurrentY, behavior: "instant" });
      syncHeaderTheme();

      worksRafId = requestAnimationFrame(tick);
    }

    worksRafId = requestAnimationFrame(tick);
  }

  function nudgeWorksSmooth(deltaPx) {
    const worksTop = getWorksTop();
    const maxY = getMaxScrollY();

    if (worksRafId === null && !isWorksSettling) {
      worksCurrentY = Math.max(worksTop, window.scrollY);
      worksTargetY = worksCurrentY;
    }

    const wasBelowTop = worksTargetY > worksTop + 6 || worksCurrentY > worksTop + 6;
    const nextTarget = Math.max(worksTop, Math.min(maxY, worksTargetY + deltaPx));

    // If an upward gesture reaches the top edge of #works from deeper down,
    // rest cleanly at the OUR WORKS header before allowing return into Hero Beat 2
    if (wasBelowTop && deltaPx < 0 && nextTarget <= worksTop + 2) {
      worksTopEdgeLockUntil = performance.now() + 280;
    }

    worksTargetY = nextTarget;
    startWorksSmoothLoop();
  }

  /* Normalize wheel delta across mouse wheels, trackpads, and line/page modes */
  function normalizeWheelDeltaY(e) {
    let dy = e.deltaY;
    if (e.deltaMode === 1) dy *= 34;
    else if (e.deltaMode === 2) dy *= window.innerHeight * 0.85;
    return Math.max(-280, Math.min(280, dy));
  }

  /* Cancel damped loop immediately if user grabs native scrollbar or touches screen */
  window.addEventListener(
    "pointerdown",
    (e) => {
      if (e.pointerType === "touch" || e.clientX >= document.documentElement.clientWidth - 2) {
        stopWorksSmooth();
      }
    },
    { passive: true }
  );

  /* Native scrollbar drag / touch / mobile fallback sync */
  function handleNativeScrollSync() {
    if (isProgrammaticScroll || worksRafId !== null || isWorksSettling) return;

    const y = window.scrollY || window.pageYOffset || 0;
    const vh = window.innerHeight;
    const heroSpan = Math.max(1, (heroTrack?.offsetHeight || vh * 1.7) - vh);
    const worksTop = getWorksTop();

    syncHeaderTheme();

    if (y >= worksTop - 16) {
      applyHeroBeat(1);
      currentStopIdx = STOP_WORKS;
      worksCurrentY = y;
      worksTargetY = y;
    } else {
      const p = Math.max(0, Math.min(1, y / heroSpan));
      const beat = p > 0.34 ? 1 : 0;
      applyHeroBeat(beat);
      currentStopIdx = beat;
    }
  }

  window.addEventListener("scroll", handleNativeScrollSync, { passive: true });
  window.addEventListener("resize", () => {
    const worksTop = getWorksTop();
    const maxY = getMaxScrollY();
    if (currentStopIdx === STOP_WORKS) {
      worksCurrentY = Math.max(worksTop, Math.min(maxY, window.scrollY));
      worksTargetY = Math.max(worksTop, Math.min(maxY, worksTargetY));
    }
    handleNativeScrollSync();
  }, { passive: true });

  /* Unified Inertia-Rejecting Wheel Controller (Desktop > 860px) */
  window.addEventListener(
    "wheel",
    (e) => {
      if (!isDesktopChoreographed()) return;

      const absDelta = Math.abs(e.deltaY);
      if (absDelta < 2) return;
      const dir = e.deltaY > 0 ? 1 : -1;
      const now = performance.now();

      e.preventDefault();

      const timeSinceLast = now - lastWheelAt;
      const sameDir = dir === lastWheelDir;
      const prevAbs = lastWheelAbsDelta;
      lastWheelAt = now;
      lastWheelAbsDelta = absDelta;
      lastWheelDir = dir;

      // Wait out active choreographed transitions
      if (now < wheelLockUntil) return;

      const worksTop = getWorksTop();
      const inWorks = currentStopIdx === STOP_WORKS || window.scrollY >= worksTop - 6;

      if (inWorks) {
        currentStopIdx = STOP_WORKS;
        const atWorksTop = window.scrollY <= worksTop + 8 && (worksRafId === null || worksTargetY <= worksTop + 4);

        if (dir < 0 && atWorksTop) {
          // Returning UP from the very top of #works -> Hero Beat 2 (with inertia rejection)
          if (now < worksTopEdgeLockUntil) return;
          const isInertiaTail =
            sameDir && timeSinceLast < 120 && absDelta <= prevAbs + 2 && absDelta < 52;
          if (isInertiaTail) return;
          if (absDelta < 14 && timeSinceLast < 160) return;

          goToStop(1, 720);
          return;
        }

        // Smooth inertial scroll anywhere inside Section 2 (#works)
        nudgeWorksSmooth(normalizeWheelDeltaY(e) * 1.15);
        return;
      }

      // Inside Section 1 (Hero Beat 1 <-> Beat 2 <-> Works Top): discrete inertia-rejecting stops
      if (absDelta < 4) return;
      const isInertiaTail =
        sameDir && timeSinceLast < 120 && absDelta <= prevAbs + 2 && absDelta < 52;
      if (isInertiaTail) return;
      if (absDelta < 14 && timeSinceLast < 160) return;

      const nextIdx = currentStopIdx + dir;
      if (nextIdx >= 0 && nextIdx < ES_STOPS.length) {
        goToStop(nextIdx);
      }
    },
    { passive: false }
  );

  /* Keyboard Navigation Aligned to the Exact Same Scroll Engine */
  window.addEventListener("keydown", (e) => {
    if (!isDesktopChoreographed()) return;
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;

    const isDown = e.key === "ArrowDown" || e.key === "PageDown" || e.key === " ";
    const isUp = e.key === "ArrowUp" || e.key === "PageUp";
    const worksTop = getWorksTop();

    if (isDown) {
      e.preventDefault();
      if (performance.now() < wheelLockUntil - 120) return;
      if (currentStopIdx < STOP_WORKS) {
        goToStop(currentStopIdx + 1);
      } else {
        const stepPx = e.key === "ArrowDown" ? 220 : Math.round(window.innerHeight * 0.78);
        nudgeWorksSmooth(stepPx);
      }
    } else if (isUp) {
      e.preventDefault();
      if (performance.now() < wheelLockUntil - 120) return;
      if (currentStopIdx === STOP_WORKS && window.scrollY > worksTop + 10) {
        const stepPx = e.key === "ArrowUp" ? -220 : -Math.round(window.innerHeight * 0.78);
        nudgeWorksSmooth(stepPx);
      } else if (currentStopIdx > 0) {
        goToStop(currentStopIdx - 1);
      }
    } else if (e.key === "Home") {
      e.preventDefault();
      goToStop(0, 740);
    } else if (e.key === "End") {
      e.preventDefault();
      currentStopIdx = STOP_WORKS;
      applyHeroBeat(1);
      const maxY = getMaxScrollY();
      smoothScrollTo(maxY, 820, () => {
        worksCurrentY = maxY;
        worksTargetY = maxY;
      });
    }
  });

  /* Clickable Beat Dots & Scroll Cue Wired Directly Into Unified Stops */
  dot0?.addEventListener("click", () => {
    if (isDesktopChoreographed()) goToStop(0, 620);
    else window.scrollTo({ top: 0, behavior: REDUCED_MOTION ? "auto" : "smooth" });
  });

  dot1?.addEventListener("click", () => {
    if (isDesktopChoreographed()) {
      goToStop(1, 620);
    } else {
      const heroSpan = Math.max(1, (heroTrack?.offsetHeight || window.innerHeight * 1.7) - window.innerHeight);
      window.scrollTo({ top: Math.round(heroSpan * 0.55), behavior: REDUCED_MOTION ? "auto" : "smooth" });
    }
  });

  scrollCue?.addEventListener("click", () => {
    if (isDesktopChoreographed()) {
      goToStop(activeBeat === 0 ? 1 : STOP_WORKS);
    } else if (activeBeat === 0) {
      const heroSpan = Math.max(1, (heroTrack?.offsetHeight || window.innerHeight * 1.7) - window.innerHeight);
      window.scrollTo({ top: Math.round(heroSpan * 0.55), behavior: REDUCED_MOTION ? "auto" : "smooth" });
    } else if (worksSection) {
      worksSection.scrollIntoView({ behavior: REDUCED_MOTION ? "auto" : "smooth" });
    }
  });

  /* Clamp smooth scroll bounds cleanly whenever category filters change #works height */
  function onLayoutHeightChange() {
    if (currentStopIdx !== STOP_WORKS) return;
    const worksTop = getWorksTop();
    const maxY = getMaxScrollY();
    worksTargetY = Math.max(worksTop, Math.min(maxY, worksTargetY));
    worksCurrentY = Math.max(worksTop, Math.min(maxY, window.scrollY));
    if (window.scrollY > maxY) {
      startWorksSmoothLoop();
    }
  }

  document.querySelectorAll("[data-jump-stop]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = parseInt(btn.getAttribute("data-jump-stop") || "0", 10);
      if (isDesktopChoreographed()) {
        goToStop(idx, 760);
      } else if (idx === STOP_WORKS && worksSection) {
        worksSection.scrollIntoView({ behavior: REDUCED_MOTION ? "auto" : "smooth" });
      } else {
        window.scrollTo({ top: 0, behavior: REDUCED_MOTION ? "auto" : "smooth" });
      }
    });
  });

  document.querySelectorAll("[data-nav-works]").forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      if (isDesktopChoreographed()) {
        goToStop(STOP_WORKS, 760);
      } else if (worksSection) {
        worksSection.scrollIntoView({ behavior: REDUCED_MOTION ? "auto" : "smooth" });
      }
    });
  });

  if (window.location.hash === "#works") {
    requestAnimationFrame(() => {
      if (isDesktopChoreographed()) goToStop(STOP_WORKS, 760);
      else worksSection?.scrollIntoView({ behavior: "auto" });
    });
  }

  handleNativeScrollSync();

  return { onLayoutHeightChange };
}

/* ==========================================================================
   Bootstrap Experience Studio Page
   ========================================================================== */
initDropdownNav();
const heroVisuals = initHeroVisuals();
const scrollEngine = initScrollAndHeaderSync(heroVisuals);
initWorksGallery(() => scrollEngine.onLayoutHeightChange());
