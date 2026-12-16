import { initNocturneOwl } from "./nocturne-owl.js?v=20261215f";

/**
 * AI SEO Visibility — 2-Stage Nocturne Owl Hero + KEYSTONE 36 + What We Deliver
 * --------------------------------------------------------------------------
 * - Section 1 (Hero): WebGL 2 Nocturne II Owl Stage 1 -> Enterprise AI Discovery Stage 2
 * - Section 2 (KEYSTONE 36): Homepage Section 2 split layout (pastel TTC glyphs +
 *                            3 stacked headings on left / verbatim framework stages on right)
 * - Section 3 (What We Deliver): Clean 7-card grid showcasing AI visibility outcomes
 * - Section 4 (Footer): Flat TTC Charcoal CTA & navigation footer
 * - Unified Inertia-Rejecting Gesture-Choreographed Scroll Engine (matches Branding & Home)
 */

const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const KEYSTONE_STAGES = [
  {
    desc: "We build the knowledge base that AI models use to train their answers. By deploying a 36-piece content architecture (6 Pillars + 30 Spokes), we define the relationships between your data points, making it effortless for AI to synthesize a coherent, brand-aligned response.",
    points: [
      "36-piece content architecture: 6 Pillars + 30 Spokes",
      "Entity relationships structured for coherent AI synthesis",
      "Primary source-of-truth knowledge base for leading LLMs",
    ],
  },
  {
    desc: "AI models prioritize trusted entities. This stage focuses on getting your brand mentioned by high-authority experts and third-party platforms. We determine the order of operations based on which citations will move the needle fastest for AI inclusion and Share of Model.",
    points: [
      "High-authority third-party & expert brand mentions",
      "Prioritized citation roadmap for fastest AI inclusion",
      "Compounding Share of Model expansion across trusted ecosystems",
    ],
  },
  {
    desc: "Traditional metrics like CTR are replaced by AI-centric KPIs. We track Share of Voice, Citation Frequency, and Sentiment Scores across Gemini, ChatGPT, and Perplexity, integrating AEO execution directly into your daily enterprise workflows.",
    points: [
      "Track Share of Voice, Citation Frequency & Sentiment Scores",
      "Cross-platform monitoring across Gemini, ChatGPT & Perplexity",
      "AEO execution integrated into daily enterprise workflows",
    ],
  },
];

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
   2. AI SEO Controller + Unified Gesture-Choreographed Scroll Engine
   ========================================================================== */
function initAiSeoPage() {
  const siteHeader = document.getElementById("siteHeader");
  const heroTrackEl = document.getElementById("ai-seo-hero");
  const heroStickyEl = document.getElementById("asHeroSticky");
  const owlWrapEl = document.getElementById("asOwlWrap");
  const owlCanvasEl = document.getElementById("asOwlCanvas");
  const stage1CopyEl = document.getElementById("asStage1Copy");
  const stage2CopyEl = document.getElementById("asStage2Copy");
  const stage2GlyphsEl = document.getElementById("asStage2Glyphs");
  const dot0 = document.getElementById("asHeroDot0");
  const dot1 = document.getElementById("asHeroDot1");
  const scrollCue = document.getElementById("asHeroScrollCue");

  const keystoneTrackEl = document.getElementById("keystone");
  const bgGlyphsEl = document.getElementById("asBgGlyphs");
  const ksTitleBtns = Array.from(document.querySelectorAll(".as-ks-title-btn"));
  const ksDescEl = document.getElementById("asKsDesc");
  const ksPointsEl = document.getElementById("asKsPoints");

  const deliverSectionEl = document.getElementById("deliver");
  const ctaSectionEl = document.getElementById("contact");

  // Initialize Nocturne II WebGL 2 Procedural Owl in Stage 1 center
  const owlCtrl = initNocturneOwl({
    stageEl: heroStickyEl,
    canvasEl: owlCanvasEl,
    observeEl: heroTrackEl,
  });

  const AS_STOPS = [
    { section: "hero", type: "hero", step: 0, zoom: 0.0, header: "dark", holdMs: 680 },
    { section: "hero", type: "hero", step: 1, zoom: 0.38, header: "dark", holdMs: 520 },
    { section: "hero", type: "hero", step: 2, zoom: 0.70, header: "dark", holdMs: 520 },
    { section: "hero", type: "hero", step: 3, zoom: 1.0, header: "dark", holdMs: 1050 },
    { section: "keystone", type: "keystone", idx: 0, header: "light", holdMs: 620 },
    { section: "keystone", type: "keystone", idx: 1, header: "light", holdMs: 520 },
    { section: "keystone", type: "keystone", idx: 2, header: "light", holdMs: 680 },
    { section: "deliver", type: "deliver", header: "light", holdMs: 700 },
    { section: "contact", type: "contact", header: "dark", holdMs: 680 },
  ];

  const STOP_HERO_STAGE2 = 3;
  const STOP_KEYSTONE_START = 4;
  const STOP_DELIVER = 7;

  let activeBeat = 0;
  let activeKsIdx = -1;
  let currentStopIdx = 0;
  let heroZoomProgress = 0;
  let heroZoomTarget = 0;
  let heroZoomVelocity = 0;
  let heroZoomRafId = null;
  let heroZoomLastTime = 0;
  const HERO_SPRING_OMEGA = 5.4;
  let stage2GlyphOpacity = 0;
  let stage2GlyphScale = 0.86;
  let stage2GlyphTransformCache = "";
  let smoothScrollRafId = null;
  let scrollSettleTimer = null;
  let isProgrammaticScroll = false;

  function clamp01(v) {
    return Math.min(1, Math.max(0, v));
  }

  function smoothstep(a, b, x) {
    const t = clamp01((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  }

  function applyStage2GlyphTransform(extraTransform = "") {
    if (!stage2GlyphsEl) return;
    const scalePart = `scale(${stage2GlyphScale.toFixed(4)})`;
    const nextTransform = extraTransform ? `${extraTransform} ${scalePart}` : scalePart;
    if (nextTransform !== stage2GlyphTransformCache) {
      stage2GlyphTransformCache = nextTransform;
      stage2GlyphsEl.style.transform = nextTransform;
    }
  }

  function applyHeroTransition(z) {
    heroZoomProgress = clamp01(z);
    owlCtrl.setZoomProgress(heroZoomProgress);

    // 1. Owl fades completely to hidden inside the dark pupil by z = 0.81 (zero owl shown on Stage 2)
    const owlOpacity =
      heroZoomProgress < 0.68 ? 1 : Math.max(0, 1 - (heroZoomProgress - 0.68) / 0.13);
    if (owlWrapEl) {
      owlWrapEl.style.opacity = owlOpacity.toFixed(4);
      owlWrapEl.style.visibility = owlOpacity <= 0.002 ? "hidden" : "visible";
    }

    // 2. Stage 1 bottom copy exits cleanly during Scroll 1 (clear before z = 0.38)
    const s1Raw = clamp01(heroZoomProgress / 0.32);
    const s1Out = 1 - Math.pow(1 - s1Raw, 3);
    const s1Opacity = 1 - s1Out;
    if (stage1CopyEl) {
      const s1Scale = 1 + 0.08 * s1Out;
      const s1Ty = 20 * s1Out;
      stage1CopyEl.style.opacity = s1Opacity.toFixed(4);
      stage1CopyEl.style.transform = `translate3d(-50%, ${s1Ty.toFixed(1)}px, 0) scale(${s1Scale.toFixed(4)})`;
      stage1CopyEl.style.visibility = s1Opacity <= 0.002 ? "hidden" : "visible";
    }

    // 3. Stage 2 editorial content reveals strictly AFTER the Stage 1 eye zoom & owl fade finish
    const s2Smooth = smoothstep(0.83, 1.0, heroZoomProgress);
    const s2In = 1 - Math.pow(1 - s2Smooth, 2.0);
    if (stage2CopyEl) {
      const s2Scale = 0.90 + 0.10 * s2In;
      stage2CopyEl.style.opacity = s2In.toFixed(4);
      stage2CopyEl.style.transform = `scale(${s2Scale.toFixed(4)})`;
      stage2CopyEl.style.visibility = s2In <= 0.002 ? "hidden" : "visible";
    }

    // 4. Stage 2 top-right TTC outline glyphs emerge alongside Stage 2 copy
    const gIn = smoothstep(0.85, 1.0, heroZoomProgress);
    stage2GlyphOpacity = gIn;
    stage2GlyphScale = 0.86 + 0.14 * gIn;
    if (stage2GlyphsEl) {
      stage2GlyphsEl.style.opacity = gIn.toFixed(4);
      stage2GlyphsEl.style.visibility = gIn <= 0.002 ? "hidden" : "visible";
      if (REDUCED_MOTION || gIn <= 0.002) {
        applyStage2GlyphTransform("");
      }
    }

    syncHeroUiBeat(heroZoomProgress >= 0.85 ? 1 : 0);
  }

  function cancelHeroZoom() {
    if (heroZoomRafId !== null) {
      cancelAnimationFrame(heroZoomRafId);
      heroZoomRafId = null;
    }
  }

  function stepHeroSpring(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - heroZoomLastTime) / 1000));
    heroZoomLastTime = now;

    const diff = heroZoomProgress - heroZoomTarget;
    const omega = HERO_SPRING_OMEGA;
    const decay = Math.exp(-omega * dt);
    const nextDiff = (diff + (heroZoomVelocity + omega * diff) * dt) * decay;
    heroZoomVelocity = (heroZoomVelocity - (heroZoomVelocity + omega * diff) * omega * dt) * decay;

    applyHeroTransition(heroZoomTarget + nextDiff);

    if (
      Math.abs(heroZoomTarget - heroZoomProgress) < 0.0007 &&
      Math.abs(heroZoomVelocity) < 0.002
    ) {
      heroZoomVelocity = 0;
      heroZoomRafId = null;
      applyHeroTransition(heroZoomTarget);
      return;
    }

    heroZoomRafId = requestAnimationFrame(stepHeroSpring);
  }

  function setHeroZoomTarget(targetZ, { instant = false } = {}) {
    const goalZ = clamp01(targetZ);
    heroZoomTarget = goalZ;

    if (instant || REDUCED_MOTION || Math.abs(goalZ - heroZoomProgress) < 0.0007) {
      cancelHeroZoom();
      heroZoomVelocity = 0;
      applyHeroTransition(goalZ);
      return;
    }

    if (heroZoomRafId === null) {
      heroZoomLastTime = performance.now();
      heroZoomRafId = requestAnimationFrame(stepHeroSpring);
    }
  }

  // Strict single-gesture momentum filter (1 flick = 1 step)
  let wheelLockUntil = 0;
  let lastWheelAt = 0;
  let lastWheelAbsDelta = 0;
  let lastWheelDir = 0;
  let gestureConsumed = false;
  let gesturePeakDelta = 0;

  function isDesktopChoreographed() {
    return window.innerWidth > 640 && !REDUCED_MOTION;
  }

  function getDocTop(el) {
    return el ? Math.round(el.getBoundingClientRect().top + window.scrollY) : 0;
  }

  function getMaxScrollY() {
    return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  }

  function syncHeaderPolarity() {
    if (!siteHeader) return;
    const probeY = 42;
    const sections = [heroTrackEl, keystoneTrackEl, deliverSectionEl, ctaSectionEl].filter(Boolean);
    for (const sec of sections) {
      const rect = sec.getBoundingClientRect();
      if (rect.top <= probeY && rect.bottom > probeY) {
        const theme = sec.getAttribute("data-header-theme") || "dark";
        siteHeader.classList.toggle("is-on-light", theme === "light");
        break;
      }
    }
  }

  function syncHeroUiBeat(beatIdx) {
    const next = beatIdx === 1 ? 1 : 0;
    const alreadySynced =
      next === activeBeat &&
      heroStickyEl?.classList.contains(next === 0 ? "is-beat-1" : "is-beat-2");
    if (alreadySynced) return;

    activeBeat = next;
    heroStickyEl?.classList.toggle("is-beat-1", activeBeat === 0);
    heroStickyEl?.classList.toggle("is-beat-2", activeBeat === 1);
    stage2CopyEl?.setAttribute("aria-hidden", String(activeBeat === 0));
    dot0?.classList.toggle("is-active", activeBeat === 0);
    dot1?.classList.toggle("is-active", activeBeat === 1);

    if (scrollCue) {
      scrollCue.innerHTML =
        activeBeat === 0 ? "Scroll to discover &darr;" : "Scroll to Keystone 36 &darr;";
    }
  }

  /* Legacy beat setter preserved only for non-hero sync callers */

  function renderKeystoneStage(idx, animate = true) {
    const targetIdx = Math.max(0, Math.min(KEYSTONE_STAGES.length - 1, idx));
    if (targetIdx === activeKsIdx && ksPointsEl?.children.length) return;
    activeKsIdx = targetIdx;

    ksTitleBtns.forEach((btn, i) => {
      const isOn = i === targetIdx;
      btn.classList.toggle("is-active", isOn);
      btn.setAttribute("aria-selected", String(isOn));
    });

    const stage = KEYSTONE_STAGES[targetIdx];
    if (!stage) return;

    if (ksDescEl) {
      ksDescEl.textContent = stage.desc;
    }

    if (ksPointsEl) {
      ksPointsEl.innerHTML = "";
      stage.points.forEach((label, i) => {
        const li = document.createElement("li");
        li.className = animate && !REDUCED_MOTION ? "as-ks-point-row is-entering" : "as-ks-point-row";
        if (animate && !REDUCED_MOTION) {
          li.style.animationDelay = `${i * 55}ms`;
        }
        li.innerHTML = `
          <span class="as-ks-point-num">0${i + 1}</span>
          <span class="as-ks-point-label">${label}</span>
        `;
        ksPointsEl.appendChild(li);
      });
    }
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
    isProgrammaticScroll = false;
  }

  function scheduleScrollRelease(delayMs = 90) {
    if (scrollSettleTimer !== null) clearTimeout(scrollSettleTimer);
    scrollSettleTimer = setTimeout(() => {
      scrollSettleTimer = null;
      isProgrammaticScroll = false;
    }, delayMs);
  }

  /* Atomic single-frame scroll sync for pinned sticky stops (zero 1px sticky jitter) */
  function snapScrollAtomic(targetY) {
    const destY = Math.max(0, Math.min(getMaxScrollY(), Math.round(targetY)));
    cancelSmoothScroll();
    isProgrammaticScroll = true;
    window.scrollTo({ top: destY, behavior: "instant" });
    syncHeaderPolarity();
    scheduleScrollRelease(90);
  }

  function smoothScrollTo(targetY, durationMs = 760) {
    const destY = Math.max(0, Math.min(getMaxScrollY(), Math.round(targetY)));
    const startY = window.scrollY;
    const dist = destY - startY;

    cancelSmoothScroll();
    if (Math.abs(dist) < 2 || REDUCED_MOTION) {
      isProgrammaticScroll = true;
      window.scrollTo({ top: destY, behavior: "instant" });
      syncHeaderPolarity();
      scheduleScrollRelease(90);
      return;
    }

    isProgrammaticScroll = true;
    const startTime = performance.now();

    function step(now) {
      const t = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - t, 4);
      window.scrollTo({ top: startY + dist * eased, behavior: "instant" });
      syncHeaderPolarity();

      if (t < 1) {
        smoothScrollRafId = requestAnimationFrame(step);
      } else {
        smoothScrollRafId = null;
        scheduleScrollRelease(90);
      }
    }

    smoothScrollRafId = requestAnimationFrame(step);
  }

  function computeStopScrollY(stop) {
    const vh = window.innerHeight;

    if (stop.type === "hero") {
      if (stop.step === 0) return 0;
      const heroSpan = Math.max(1, (heroTrackEl?.offsetHeight || vh * 2.6) - vh);
      return Math.round(heroSpan * (stop.zoom * 0.78));
    }

    if (stop.type === "keystone" && keystoneTrackEl) {
      const top = getDocTop(keystoneTrackEl);
      const span = Math.max(1, keystoneTrackEl.offsetHeight - vh);
      return Math.round(top + (stop.idx / Math.max(1, KEYSTONE_STAGES.length - 1)) * 0.82 * span);
    }

    if (stop.type === "deliver" && deliverSectionEl) {
      return getDocTop(deliverSectionEl);
    }

    if (stop.type === "contact" && ctaSectionEl) {
      return getDocTop(ctaSectionEl);
    }

    return window.scrollY;
  }

  function goToStop(nextIdx, customDuration = null) {
    const targetIdx = Math.max(0, Math.min(AS_STOPS.length - 1, nextIdx));
    const prevStop = AS_STOPS[currentStopIdx] || AS_STOPS[0];
    const stop = AS_STOPS[targetIdx];
    const sectionChanged = prevStop.section !== stop.section;
    currentStopIdx = targetIdx;

    const duration =
      customDuration !== null
        ? customDuration
        : sectionChanged
          ? 760
          : 440;

    wheelLockUntil =
      performance.now() +
      (sectionChanged ? Math.max(duration + 200, stop.holdMs + 180) : stop.holdMs);

    siteHeader?.classList.toggle("is-on-light", stop.header === "light");

    if (stop.type === "hero") {
      setHeroZoomTarget(stop.zoom, { instant: sectionChanged });
    } else if (stop.type === "keystone") {
      setHeroZoomTarget(1, { instant: true });
      renderKeystoneStage(stop.idx, !sectionChanged);
    } else if (stop.type === "deliver") {
      setHeroZoomTarget(1, { instant: true });
      renderKeystoneStage(KEYSTONE_STAGES.length - 1, false);
    } else if (stop.type === "contact") {
      setHeroZoomTarget(1, { instant: true });
    }

    const destY = computeStopScrollY(stop);
    if (sectionChanged) {
      smoothScrollTo(destY, duration);
    } else {
      snapScrollAtomic(destY);
    }
  }

  /* Native scrollbar fallback & mobile sync */
  function handleNativeScrollSync() {
    if (isProgrammaticScroll) return;

    const vh = window.innerHeight;
    syncHeaderPolarity();

    if (!isDesktopChoreographed()) {
      if (heroTrackEl && heroZoomRafId === null) {
        const r = heroTrackEl.getBoundingClientRect();
        const heroSpan = Math.max(1, heroTrackEl.offsetHeight - vh);
        if (r.top <= 10 && r.bottom >= vh * 0.4) {
          const p = clamp01(-r.top / heroSpan);
          const z = clamp01(p / 0.78);
          setHeroZoomTarget(z, { instant: true });
        } else if (r.bottom < vh * 0.4) {
          setHeroZoomTarget(1, { instant: true });
        }
      }
      return;
    }

    if (heroTrackEl) {
      const r = heroTrackEl.getBoundingClientRect();
      if (r.top <= 10 && r.bottom >= vh - 10) {
        if (heroZoomRafId !== null) return;
        const heroSpan = Math.max(1, heroTrackEl.offsetHeight - vh);
        const p = clamp01(-r.top / heroSpan);
        const z = clamp01(p / 0.78);
        setHeroZoomTarget(z, { instant: true });
        let nearest = 0;
        let bestDist = Infinity;
        for (let i = 0; i <= STOP_HERO_STAGE2; i++) {
          const d = Math.abs(AS_STOPS[i].zoom - z);
          if (d < bestDist) {
            bestDist = d;
            nearest = i;
          }
        }
        currentStopIdx = nearest;
        return;
      }
    }

    if (keystoneTrackEl) {
      const r = keystoneTrackEl.getBoundingClientRect();
      if (r.top <= 10 && r.bottom >= vh - 10) {
        const p = Math.max(0, Math.min(1, -r.top / Math.max(1, keystoneTrackEl.offsetHeight - vh)));
        const idx = Math.min(KEYSTONE_STAGES.length - 1, Math.floor((p / 0.86) * KEYSTONE_STAGES.length));
        if (idx !== activeKsIdx) renderKeystoneStage(idx, true);
        currentStopIdx = STOP_KEYSTONE_START + idx;
        return;
      }
    }

    if (deliverSectionEl) {
      const r = deliverSectionEl.getBoundingClientRect();
      if (r.top <= vh * 0.45 && r.bottom > vh * 0.45) {
        currentStopIdx = STOP_DELIVER;
        return;
      }
    }

    if (ctaSectionEl) {
      const r = ctaSectionEl.getBoundingClientRect();
      if (r.top <= vh * 0.45) {
        currentStopIdx = AS_STOPS.length - 1;
      }
    }
  }

  function handleResizeSync() {
    if (!isDesktopChoreographed()) {
      handleNativeScrollSync();
      return;
    }
    if (isProgrammaticScroll || heroZoomRafId !== null) return;
    const stop = AS_STOPS[currentStopIdx] || AS_STOPS[0];
    setHeroZoomTarget(stop.type === "hero" ? stop.zoom : 1, { instant: true });
    snapScrollAtomic(computeStopScrollY(stop));
  }

  window.addEventListener("scroll", handleNativeScrollSync, { passive: true });
  window.addEventListener("resize", handleResizeSync, { passive: true });

  /* Strict Gesture-Gated Inertia-Rejecting Wheel Controller */
  window.addEventListener(
    "wheel",
    (e) => {
      if (!isDesktopChoreographed()) return;
      if (e.target.closest(".nav-dropdown")) return;

      const absDelta = Math.abs(e.deltaY);
      const dir = e.deltaY > 0 ? 1 : e.deltaY < 0 ? -1 : 0;
      if (!dir) return;

      e.preventDefault();

      const now = performance.now();
      const gap = now - lastWheelAt;
      const sameDir = dir === lastWheelDir;
      const prevAbs = lastWheelAbsDelta;
      lastWheelAt = now;
      lastWheelAbsDelta = absDelta;
      lastWheelDir = dir;

      if (!sameDir || gap > 150) {
        gestureConsumed = false;
        gesturePeakDelta = absDelta;
      } else if (absDelta > gesturePeakDelta) {
        gesturePeakDelta = absDelta;
      }

      if (absDelta < 6) return;

      if (now < wheelLockUntil) {
        if (sameDir && gap <= 150) {
          gestureConsumed = true;
        }
        return;
      }

      if (gestureConsumed) {
        const isFreshPush = sameDir && absDelta >= 28 && absDelta > prevAbs * 1.45 + 8;
        if (!isFreshPush) return;
      }

      const isInertiaTail =
        sameDir && gap < 120 && absDelta <= prevAbs + 1 && absDelta < 48;
      if (isInertiaTail) return;
      if (absDelta < 14 && gap < 160) return;

      // If #deliver is slightly taller than 100vh on a compact screen, let down-scroll reveal its bottom first
      if (currentStopIdx === STOP_DELIVER && deliverSectionEl && ctaSectionEl) {
        const dTop = getDocTop(deliverSectionEl);
        const cTop = getDocTop(ctaSectionEl);
        const maxDeliverScroll = cTop - window.innerHeight;
        if (dir > 0 && window.scrollY < maxDeliverScroll - 12) {
          gestureConsumed = true;
          wheelLockUntil = now + 560;
          smoothScrollTo(maxDeliverScroll, 460);
          return;
        }
        if (dir < 0 && window.scrollY > dTop + 12) {
          gestureConsumed = true;
          wheelLockUntil = now + 560;
          smoothScrollTo(dTop, 460);
          return;
        }
      }

      const nextIdx = currentStopIdx + dir;
      if (nextIdx >= 0 && nextIdx < AS_STOPS.length) {
        gestureConsumed = true;
        goToStop(nextIdx);
      }
    },
    { passive: false }
  );

  /* Keyboard Navigation Aligned to the Exact Same Stops */
  window.addEventListener("keydown", (e) => {
    if (!isDesktopChoreographed()) return;
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;

    const isDown = e.key === "ArrowDown" || e.key === "PageDown" || e.key === " ";
    const isUp = e.key === "ArrowUp" || e.key === "PageUp";

    if (isDown) {
      e.preventDefault();
      if (performance.now() >= wheelLockUntil - 120) goToStop(currentStopIdx + 1);
    } else if (isUp) {
      e.preventDefault();
      if (performance.now() >= wheelLockUntil - 120) goToStop(currentStopIdx - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      goToStop(0, 740);
    } else if (e.key === "End") {
      e.preventDefault();
      goToStop(AS_STOPS.length - 1, 740);
    }
  });

  /* Clickable Hero Controls, Keystone Stage Tabs & Footer Jumps */
  dot0?.addEventListener("click", () => {
    if (isDesktopChoreographed()) goToStop(0);
    else window.scrollTo({ top: 0, behavior: REDUCED_MOTION ? "auto" : "smooth" });
  });

  dot1?.addEventListener("click", () => {
    if (isDesktopChoreographed()) goToStop(STOP_HERO_STAGE2);
    else {
      const heroSpan = Math.max(1, (heroTrackEl?.offsetHeight || window.innerHeight * 2.1) - window.innerHeight);
      window.scrollTo({ top: Math.round(heroSpan * 0.78), behavior: REDUCED_MOTION ? "auto" : "smooth" });
    }
  });

  scrollCue?.addEventListener("click", () => {
    if (isDesktopChoreographed()) {
      goToStop(currentStopIdx < STOP_HERO_STAGE2 ? STOP_HERO_STAGE2 : STOP_KEYSTONE_START);
    } else if (activeBeat === 0) {
      const heroSpan = Math.max(1, (heroTrackEl?.offsetHeight || window.innerHeight * 2.1) - window.innerHeight);
      window.scrollTo({ top: Math.round(heroSpan * 0.78), behavior: REDUCED_MOTION ? "auto" : "smooth" });
    } else {
      keystoneTrackEl?.scrollIntoView({ behavior: REDUCED_MOTION ? "auto" : "smooth" });
    }
  });

  ksTitleBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = parseInt(btn.getAttribute("data-ks") || "0", 10);
      if (isDesktopChoreographed()) {
        goToStop(STOP_KEYSTONE_START + idx, 440);
      } else {
        renderKeystoneStage(idx, true);
      }
    });
  });

  document.querySelectorAll("[data-jump-stop]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = parseInt(btn.getAttribute("data-jump-stop") || "0", 10);
      if (isDesktopChoreographed()) {
        goToStop(idx, 760);
      } else {
        const stop = AS_STOPS[idx];
        const map = {
          hero: heroTrackEl,
          keystone: keystoneTrackEl,
          deliver: deliverSectionEl,
          contact: ctaSectionEl,
        };
        map[stop?.section]?.scrollIntoView({ behavior: "smooth" });
      }
    });
  });

  /* Subtle 3D Ambient + Cursor Float on Stage 2 & KEYSTONE 36 TTC Glyphs */
  const targetMouse = { x: 0, y: 0 };
  const smoothMouse = { x: 0, y: 0 };

  if (!REDUCED_MOTION && (bgGlyphsEl || stage2GlyphsEl)) {
    window.addEventListener(
      "pointermove",
      (e) => {
        targetMouse.x = (e.clientX / window.innerWidth) * 2 - 1;
        targetMouse.y = -((e.clientY / window.innerHeight) * 2 - 1);
      },
      { passive: true }
    );

    const startMs = performance.now();
    function tickGlyphs(nowMs) {
      requestAnimationFrame(tickGlyphs);
      const ksRect = keystoneTrackEl?.getBoundingClientRect();
      const heroRect = heroTrackEl?.getBoundingClientRect();
      const ksVisible = Boolean(
        ksRect && ksRect.bottom >= -40 && ksRect.top <= window.innerHeight + 40
      );
      const heroGlyphVisible = Boolean(
        heroRect &&
          heroRect.bottom >= -40 &&
          heroRect.top <= window.innerHeight + 40 &&
          stage2GlyphOpacity > 0.01
      );

      if (!ksVisible && !heroGlyphVisible) return;

      const t = (nowMs - startMs) / 1000;
      smoothMouse.x += (targetMouse.x - smoothMouse.x) * 0.065;
      smoothMouse.y += (targetMouse.y - smoothMouse.y) * 0.065;

      const driftX = -smoothMouse.x * 7 + Math.sin(t * 0.42) * 3.5;
      const floatY = Math.cos(t * 0.36) * 4.5 + smoothMouse.y * 5;
      const rotY = Math.sin(t * 0.38) * 4.2 + smoothMouse.x * 4.8;
      const rotX = Math.cos(t * 0.32) * 2.8 - smoothMouse.y * 3.2;
      const rotZ = Math.sin(t * 0.28) * 0.9;
      const floatTransform = `perspective(920px) translate3d(${driftX.toFixed(1)}px, ${floatY.toFixed(1)}px, 0) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg)`;

      if (ksVisible && bgGlyphsEl) {
        bgGlyphsEl.style.transform = floatTransform;
      }
      if (heroGlyphVisible && stage2GlyphsEl) {
        applyStage2GlyphTransform(floatTransform);
      }
    }
    requestAnimationFrame(tickGlyphs);
  }

  applyHeroTransition(0);
  renderKeystoneStage(0, false);
  handleNativeScrollSync();
}

initDropdownNav();
initAiSeoPage();
