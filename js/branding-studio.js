/**
 * Branding Studio — Unified Gesture-Choreographed Scroll Engine
 * - 2-Beat Monumental Hero -> Scroll-Driven 5-Phase 3D PRISM+ Cylinder
 * - Over-Zoom Fly-Through Gallery Dissolve -> Boxless Swiss Engagement Levels (L1-L3)
 * - Pure Flat TTC Grey (#262626) Full-Screen Closing CTA
 * - Mild 3D Ambient + Cursor Motion on ALL Glyphs, 3D PRISM Cylinder & All 7 Gallery Tiles
 */

// Chameleon now runs cleanly via ./assets/ttc-chameleon-embed.html inside #bsChameleonWrap

const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let bsChameleonCtrl = null;

/* ==========================================================================
   1. Data Models (Verbatim from tossthe.co.in/marketing-studio/branding/)
   ========================================================================== */
const PRISM_PHASES = [
  {
    letter: "P",
    phase: "Phase 01 · P",
    title: "Perception.",
    subtitle: "Audit & Market Analysis.",
    name: "Perception",
    desc: "We assess brand perception across customers, competitors, category dynamics, and internal stakeholders to identify gaps, risks, and opportunities.",
    accent: "#0060bd",
  },
  {
    letter: "R",
    phase: "Phase 02 · R",
    title: "Research.",
    subtitle: "Audience Intelligence.",
    name: "Research",
    desc: "Deep audience research to uncover decision drivers, motivations, buying journeys, and moments that influence trust and choice.",
    accent: "#7c3e96",
  },
  {
    letter: "I",
    phase: "Phase 03 · I",
    title: "Identity.",
    subtitle: "Positioning, Messaging, Naming.",
    name: "Identity",
    desc: "We define a clear positioning, value proposition, and messaging system that aligns leadership, sales, marketing, and product teams.",
    accent: "#f06924",
  },
  {
    letter: "S",
    phase: "Phase 04 · S",
    title: "Style.",
    subtitle: "Design & Expression.",
    name: "Style",
    desc: "Strategy translated into a distinctive, consistent visual and verbal identity — built to work across digital, sales, partnerships, and global markets.",
    accent: "#c98b00",
  },
  {
    letter: "M",
    phase: "Phase 05 · M",
    title: "Measurement.",
    subtitle: "Brand Health & Optimization.",
    name: "Measurement",
    desc: "We establish brand health metrics and continuously optimize to ensure relevance, consistency, and performance over time.",
    accent: "#00a66a",
  },
];

const FIELD_NOTES = [
  {
    title: "Brand Architecture",
    kicker: "Field Note 01 · Visual Systems",
    img: "./assets/BrandingStudio.jpg",
    desc: "Cohesive identity architecture built for complex enterprise portfolios—aligning master brands, product lines, and global touchpoints.",
  },
  {
    title: "Experience Systems",
    kicker: "Field Note 02 · Digital Touchpoints",
    img: "./assets/Experience%20Studio.jpg",
    desc: "Translating brand positioning into tactile web, product, and customer journey expressions that earn immediate buyer trust.",
  },
  {
    title: "Intelligence Identity",
    kicker: "Field Note 03 · Future-Ready Expression",
    img: "./assets/Ray-AI%20Studio.jpg",
    desc: "Distinctive visual and verbal language crafted for AI-native platforms and category-defining technology leaders.",
  },
  {
    title: "Executive Narratives",
    kicker: "Field Note 04 · Boardroom Craft",
    img: "./assets/Presentation%20Studio.jpg",
    desc: "High-stakes brand stories, investor narratives, and visual storytelling built to turn executive intent into commercial momentum.",
  },
  {
    title: "Leadership Presence",
    kicker: "Field Note 05 · Executive Voice",
    img: "./assets/Solution_Leadership%20Branding.jpg",
    desc: "Sharpening founder and CXO thought leadership so institutional credibility carries effortlessly into crowded B2B markets.",
  },
  {
    title: "Industrial Positioning",
    kicker: "Field Note 06 · Technical Depth",
    img: "./assets/Solution_Manufacturing.jpg",
    desc: "Modernizing manufacturing and industrial ecosystems with clear positioning that proves engineering depth before the first conversation.",
  },
  {
    title: "IPO Brand Readiness",
    kicker: "Field Note 07 · Public Market Trust",
    img: "./assets/Solution_Branding%20before%20the%20bell_2.jpg",
    desc: "Investor-grade brand systems and narrative clarity designed for organizations preparing to scale onto global public markets.",
  },
];

const ENGAGEMENT_LEVELS = [
  {
    code: "L1",
    name: "Brand Foundation",
    accent: "#0060bd",
    purpose: "Establish a clear and credible brand identity",
    fit: "Startups, MVPs, internal initiatives, or brands needing a fast, cost-effective identity",
    inclusions: [
      "Brand name",
      "Logo design",
      "Basic Brand Guidelines",
      "Core brand assets",
    ],
  },
  {
    code: "L2",
    name: "Brand Strategy & Identity",
    accent: "#00a66a",
    purpose: "Create a differentiated and strategically positioned brand",
    fit: "Growing businesses, product launches, or brands looking to professionalize and stand out",
    inclusions: [
      "Brand positioning framework",
      "Brand purpose, vision & values",
      "Brand personality & tone of voice",
      "Logo design",
      "Comprehensive brand guidelines (visual & verbal)",
      "Messaging Pillars",
    ],
  },
  {
    code: "L3",
    name: "Brand Experience & Transformation",
    accent: "#7c3e96",
    purpose: "Build a customer-centric, end-to-end brand ecosystem",
    fit: "Enterprises, scale-ups, rebrands, and experience-led or digital-first brands",
    inclusions: [
      "Brand research & competitive analysis",
      "Customer research & insights",
      "Customer journey mapping",
      "Brand positioning & narrative",
      "Brand personality & voice system",
      "Visual identity system & logo",
      "Website strategy, UX & design",
      "Comprehensive brand guidelines across touchpoints",
    ],
  },
];

/* ==========================================================================
   2. DOM References
   ========================================================================== */
const siteHeader = document.getElementById("siteHeader");
const heroTrackEl = document.getElementById("branding-hero");
const heroStickyEl = document.getElementById("bsHeroSticky");
const heroDot0 = document.getElementById("bsHeroDot0");
const heroDot1 = document.getElementById("bsHeroDot1");
const heroScrollCue = document.getElementById("bsHeroScrollCue");
const heroImg = document.getElementById("bsHeroImg");

const prismTrackEl = document.getElementById("prism");
const cylinderMotionEl = document.getElementById("bsCylinderMotion");
const prismCards = Array.from(document.querySelectorAll("[data-prism-card]"));
const prismTabs = Array.from(document.querySelectorAll("[data-prism-tab]"));
const prismCopyWrap = document.getElementById("bsPrismCopyWrap");
const prismPhaseTag = document.getElementById("bsPrismPhaseTag");
const prismTitlePrimary = document.getElementById("bsPrismTitlePrimary");
const prismTitleSecondary = document.getElementById("bsPrismTitleSecondary");
const prismDescEl = document.getElementById("bsPrismDesc");
const prismCounterEl = document.getElementById("bsPrismCounter");
const prismPrevBtn = document.getElementById("bsPrismPrev");
const prismNextBtn = document.getElementById("bsPrismNext");

const notesTrackEl = document.getElementById("gallery");
const notesStickyEl = document.getElementById("bsNotesSticky");
const notesHeadingWrap = document.getElementById("bsNotesHeadingWrap");
const galleryTiles = Array.from(document.querySelectorAll(".bs-gallery-tile"));
const tile3dNodes = Array.from(document.querySelectorAll(".bs-tile-3d"));

const engagementTrackEl = document.getElementById("engagement");
const engTitleBtns = Array.from(document.querySelectorAll("[data-eng]"));
const engCallout = document.getElementById("bsEngCallout");
const engPurposeEl = document.getElementById("bsEngPurpose");
const engFitEl = document.getElementById("bsEngFit");
const engLedgerKicker = document.getElementById("bsEngLedgerKicker");
const engInclusionsEl = document.getElementById("bsEngInclusions");

const ctaSectionEl = document.getElementById("contact");

/* ==========================================================================
   3. Shared Monochrome Dropdown Navigation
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
   4. Section Visual Controllers (Hero Beats, PRISM 3D Cylinder, Gallery, Engagement)
   ========================================================================== */
let activeHeroBeat = 0;
let activePrismIdx = -1;
let prismSwapTimer = null;
let galleryStage = 0; // 0 = rest collage, 1 = mid dispersion, 2 = over-zoom dissolved
let activeEngIdx = -1;
let engSwapTimer = null;

function setHeroBeat(beatIdx) {
  activeHeroBeat = beatIdx === 1 ? 1 : 0;
  heroStickyEl?.classList.toggle("is-beat-1", activeHeroBeat === 0);
  heroStickyEl?.classList.toggle("is-beat-2", activeHeroBeat === 1);
  heroDot0?.classList.toggle("is-active", activeHeroBeat === 0);
  heroDot1?.classList.toggle("is-active", activeHeroBeat === 1);
  if (heroScrollCue) {
    heroScrollCue.textContent =
      activeHeroBeat === 0 ? "Scroll to discover ↓" : "Scroll to PRISM+ ↓";
  }
  bsChameleonCtrl?.setBeatTarget(activeHeroBeat);
}

function getCylinderRadius() {
  return Math.max(195, Math.min(286, window.innerWidth * 0.215));
}

function layoutPrismCylinder() {
  const count = prismCards.length;
  if (!count) return;
  const R = getCylinderRadius();

  prismCards.forEach((card, i) => {
    let rel = (i - activePrismIdx) % count;
    if (rel > count / 2) rel -= count;
    if (rel < -count / 2) rel += count;

    const angleDeg = rel * 72;
    const rad = (angleDeg * Math.PI) / 180;
    const x = Math.sin(rad) * R;
    const z = Math.cos(rad) * R - R;
    const y = -0.046 * x;

    const isFront = rel === 0;
    const absRel = Math.abs(rel);

    card.classList.toggle("is-active", isFront);
    card.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${angleDeg}deg)`;
    card.style.opacity = isFront ? "1" : absRel === 1 ? "0.88" : "0.24";
    card.style.zIndex = isFront ? "10" : absRel === 1 ? "6" : "2";
  });
}

function renderPrismPhase(nextIndex, animateCopy = true) {
  const count = PRISM_PHASES.length;
  const target = ((nextIndex % count) + count) % count;
  if (target === activePrismIdx) return;
  const isInitial = activePrismIdx === -1;
  activePrismIdx = target;

  const item = PRISM_PHASES[target];
  if (prismTrackEl) {
    prismTrackEl.style.setProperty("--prism-active-accent", item.accent);
  }

  prismTabs.forEach((tab, idx) => {
    const isAct = idx === target;
    tab.classList.toggle("is-active", isAct);
    tab.setAttribute("aria-selected", String(isAct));
  });

  if (prismCounterEl) {
    prismCounterEl.textContent = `${item.name} · ${target + 1} of ${count}`;
  }

  layoutPrismCylinder();

  const writeCopy = () => {
    if (prismPhaseTag) prismPhaseTag.textContent = item.phase;
    if (prismTitlePrimary) prismTitlePrimary.textContent = item.title;
    if (prismTitleSecondary) prismTitleSecondary.textContent = item.subtitle;
    if (prismDescEl) prismDescEl.textContent = item.desc;
  };

  if (!animateCopy || isInitial || REDUCED_MOTION || !prismCopyWrap) {
    writeCopy();
    return;
  }

  if (prismSwapTimer) clearTimeout(prismSwapTimer);
  prismCopyWrap.classList.add("is-swapping");
  prismSwapTimer = setTimeout(() => {
    writeCopy();
    prismCopyWrap.classList.remove("is-swapping");
  }, 150);
}

/* Gallery 3-Stage Choreography:
   stage 0 = Rest Collage on dark TTC Charcoal (#262626)
   stage 1 = Mid Radial Dispersion & gentle zoom
   stage 2 = Over-Zoom Fly-Through Portal (tiles rush past edges + dark bg dissolves to white!) */
function applyGalleryStage(stage) {
  galleryStage = stage;
  if (!notesStickyEl) return;

  const isDissolved = stage === 2;
  notesStickyEl.classList.toggle("is-dissolved", isDissolved);

  if (notesHeadingWrap) {
    if (stage === 0) {
      notesHeadingWrap.style.opacity = "1";
      notesHeadingWrap.style.transform = "scale(1)";
    } else if (stage === 1) {
      notesHeadingWrap.style.opacity = "0.28";
      notesHeadingWrap.style.transform = "scale(0.94)";
    } else {
      notesHeadingWrap.style.opacity = "0";
      notesHeadingWrap.style.transform = "scale(0.84)";
    }
  }

  galleryTiles.forEach((tile) => {
    const baseDx = parseFloat(tile.getAttribute("data-dx") || "0");
    const baseDy = parseFloat(tile.getAttribute("data-dy") || "0");
    const midScale = parseFloat(tile.getAttribute("data-scale") || "1.34");

    if (stage === 0) {
      tile.style.transform = "translate3d(0px, 0px, 0) scale(1)";
      tile.style.opacity = "1";
    } else if (stage === 1) {
      tile.style.transform = `translate3d(${(baseDx * 0.62).toFixed(1)}px, ${(baseDy * 0.62).toFixed(1)}px, 0) scale(${midScale.toFixed(3)})`;
      tile.style.opacity = "1";
    } else {
      // Over-zoom past viewport edges & fade out as the dark backdrop dissolves into Section 4!
      const overDx = baseDx * 2.15;
      const overDy = baseDy * 2.15;
      const overScale = midScale * 1.85;
      tile.style.transform = `translate3d(${overDx.toFixed(1)}px, ${overDy.toFixed(1)}px, 0) scale(${overScale.toFixed(3)})`;
      tile.style.opacity = "0";
    }
  });
}

function renderEngagementLevel(index, animateSwap = true) {
  const clamped = Math.max(0, Math.min(ENGAGEMENT_LEVELS.length - 1, index));
  if (clamped === activeEngIdx) return;
  const isInitial = activeEngIdx === -1;
  activeEngIdx = clamped;

  const level = ENGAGEMENT_LEVELS[clamped];

  if (engagementTrackEl) {
    engagementTrackEl.style.setProperty("--eng-active-accent", level.accent);
  }

  engTitleBtns.forEach((btn, idx) => {
    const isAct = idx === clamped;
    btn.classList.toggle("is-active", isAct);
    btn.setAttribute("aria-selected", String(isAct));
  });

  if (engLedgerKicker) {
    engLedgerKicker.textContent = `Key Inclusions · ${level.code}`;
  }

  if (engInclusionsEl) {
    engInclusionsEl.innerHTML = "";
    level.inclusions.forEach((text, i) => {
      const li = document.createElement("li");
      li.className = "bs-eng-inc-row";
      if (!REDUCED_MOTION) {
        li.style.animationDelay = `${i * 38}ms`;
      }
      const num = document.createElement("span");
      num.className = "bs-eng-inc-num";
      num.textContent = `0${i + 1}`;
      const label = document.createElement("span");
      label.className = "bs-eng-inc-text";
      label.textContent = text;
      li.appendChild(num);
      li.appendChild(label);
      engInclusionsEl.appendChild(li);
    });
  }

  const writeCallout = () => {
    if (engPurposeEl) engPurposeEl.textContent = level.purpose;
    if (engFitEl) engFitEl.textContent = level.fit;
  };

  if (!animateSwap || isInitial || REDUCED_MOTION || !engCallout) {
    writeCallout();
    return;
  }

  if (engSwapTimer) clearTimeout(engSwapTimer);
  engCallout.classList.add("is-swapping");
  engSwapTimer = setTimeout(() => {
    writeCallout();
    engCallout.classList.remove("is-swapping");
  }, 145);
}

/* ==========================================================================
   5. Unified Gesture-Choreographed Scroll Engine (Matches Homepage Architecture)
      13 clean discrete stops with inertia-rejecting wheel classifier + exact
      section scroll locks and Over-Zoom Gallery Dissolve -> Engagement Levels!
   ========================================================================== */
const BS_STOPS = [
  { section: "hero", type: "hero", beat: 0, header: "dark", holdMs: 620 },
  { section: "hero", type: "hero", beat: 1, header: "dark", holdMs: 560 },
  ...PRISM_PHASES.map((_, i) => ({
    section: "prism",
    type: "prism",
    idx: i,
    header: "light",
    holdMs: i === PRISM_PHASES.length - 1 ? 560 : 420,
  })),
  { section: "gallery", type: "gallery", stage: 0, header: "dark", holdMs: 520 },
  { section: "gallery", type: "gallery", stage: 1, header: "dark", holdMs: 480 },
  ...ENGAGEMENT_LEVELS.map((_, i) => ({
    section: "engagement",
    type: "engagement",
    idx: i,
    header: "light",
    holdMs: i === ENGAGEMENT_LEVELS.length - 1 ? 560 : 420,
  })),
  { section: "contact", type: "contact", header: "dark", holdMs: 500 },
];

const STOP_PRISM_START = 2;
const STOP_GALLERY_REST = 7;
const STOP_GALLERY_MID = 8;
const STOP_ENG_START = 9;

let currentStopIdx = 0;
let smoothScrollRafId = null;
let scrollSettleTimer = null;
let isProgrammaticScroll = false;
let galleryDissolveTimer = null;

// Inertia-rejecting wheel gesture classifier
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

/* Atomic single-frame scroll sync for pinned sticky stops (ZERO 1px sticky text jitter!) */
function snapScrollAtomic(targetY) {
  const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const destY = Math.max(0, Math.min(maxY, Math.round(targetY)));
  cancelSmoothScroll();
  isProgrammaticScroll = true;
  window.scrollTo({ top: destY, behavior: "instant" });
  scheduleScrollRelease(90);
}

function smoothScrollTo(targetY, durationMs = 680) {
  const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const destY = Math.max(0, Math.min(maxY, Math.round(targetY)));
  const startY = window.scrollY;
  const dist = destY - startY;

  cancelSmoothScroll();
  if (Math.abs(dist) < 2 || REDUCED_MOTION) {
    isProgrammaticScroll = true;
    window.scrollTo({ top: destY, behavior: "instant" });
    scheduleScrollRelease(90);
    return;
  }

  isProgrammaticScroll = true;
  const startTime = performance.now();

  function step(now) {
    const t = Math.min(1, (now - startTime) / durationMs);
    const eased = 1 - Math.pow(1 - t, 4);
    window.scrollTo({ top: startY + dist * eased, behavior: "instant" });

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
    if (stop.beat === 0) return 0;
    const heroSpan = Math.max(1, (heroTrackEl?.offsetHeight || vh) - vh);
    return Math.round(heroSpan * 0.55);
  }

  if (stop.type === "prism" && prismTrackEl) {
    const top = getDocTop(prismTrackEl);
    const span = Math.max(1, prismTrackEl.offsetHeight - vh);
    return Math.round(top + (stop.idx / Math.max(1, PRISM_PHASES.length - 1)) * 0.84 * span);
  }

  if (stop.type === "gallery" && notesTrackEl) {
    const top = getDocTop(notesTrackEl);
    const span = Math.max(1, notesTrackEl.offsetHeight - vh);
    return Math.round(top + (stop.stage === 0 ? 0 : span * 0.52));
  }

  if (stop.type === "engagement" && engagementTrackEl) {
    const top = getDocTop(engagementTrackEl);
    const span = Math.max(1, engagementTrackEl.offsetHeight - vh);
    return Math.round(top + (stop.idx / Math.max(1, ENGAGEMENT_LEVELS.length - 1)) * 0.82 * span);
  }

  if (stop.type === "contact" && ctaSectionEl) {
    return getDocTop(ctaSectionEl);
  }

  return window.scrollY;
}

function goToStop(nextIdx, customDuration = null) {
  const targetIdx = Math.max(0, Math.min(BS_STOPS.length - 1, nextIdx));
  const prevStop = BS_STOPS[currentStopIdx] || BS_STOPS[0];
  const stop = BS_STOPS[targetIdx];
  const sectionChanged = prevStop.section !== stop.section;
  currentStopIdx = targetIdx;

  if (galleryDissolveTimer) {
    clearTimeout(galleryDissolveTimer);
    galleryDissolveTimer = null;
  }

  // SPECIAL TRANSITION: Gallery Over-Zoom Fly-Through -> Background Dissolves -> Reveals Engagement Levels!
  const isGalleryFlyThroughOut =
    prevStop.section === "gallery" &&
    stop.section === "engagement" &&
    !REDUCED_MOTION;

  if (isGalleryFlyThroughOut) {
    wheelLockUntil = performance.now() + 1080;
    cancelSmoothScroll();
    isProgrammaticScroll = true;
    // Step A: Immediately over-zoom all 7 gallery tiles out past screen edges & dissolve dark backdrop!
    applyGalleryStage(2);
    renderEngagementLevel(stop.idx, false);
    siteHeader?.classList.add("is-on-light");

    // Step B: Once dark backdrop dissolves cleanly into white, glide seamlessly onto locked Engagement Levels!
    galleryDissolveTimer = setTimeout(() => {
      smoothScrollTo(computeStopScrollY(stop), 560);
    }, 340);
    return;
  }

  // SPECIAL REVERSE TRANSITION: Returning UP from Engagement Levels -> Reforms Gallery from Over-Zoom!
  const isGalleryReformIn =
    prevStop.section === "engagement" &&
    stop.section === "gallery" &&
    !REDUCED_MOTION;

  const duration =
    customDuration !== null
      ? customDuration
      : sectionChanged
        ? 720
        : stop.type === "gallery"
          ? 620
          : 440;

  wheelLockUntil =
    performance.now() + (sectionChanged ? Math.max(duration + 140, stop.holdMs + 140) : stop.holdMs);

  siteHeader?.classList.toggle("is-on-light", stop.header === "light");

  if (stop.type === "hero") {
    setHeroBeat(stop.beat);
  } else if (stop.type === "prism") {
    renderPrismPhase(stop.idx, !sectionChanged);
  } else if (stop.type === "gallery") {
    if (isGalleryReformIn) {
      cancelSmoothScroll();
      isProgrammaticScroll = true;
      applyGalleryStage(2);
      smoothScrollTo(computeStopScrollY(stop), 560);
      galleryDissolveTimer = setTimeout(() => {
        applyGalleryStage(stop.stage);
      }, 160);
      return;
    }
    applyGalleryStage(stop.stage);
  } else if (stop.type === "engagement") {
    applyGalleryStage(2);
    renderEngagementLevel(stop.idx, !sectionChanged);
  }

  const destY = computeStopScrollY(stop);
  if (sectionChanged) {
    smoothScrollTo(destY, duration);
  } else {
    // Inside a pinned sticky section, update scrollY in one atomic frame so
    // position: sticky never experiences 1px compositor text jitter!
    snapScrollAtomic(destY);
  }
}

/* Direct native scrollbar fallback & adaptive header polarity sync */
function handleNativeScrollSync() {
  if (isProgrammaticScroll) return;

  const vh = window.innerHeight;
  const probeY = 42;
  const sections = [heroTrackEl, prismTrackEl, notesTrackEl, engagementTrackEl, ctaSectionEl].filter(Boolean);

  for (const sec of sections) {
    const rect = sec.getBoundingClientRect();
    if (rect.top <= probeY && rect.bottom > probeY) {
      const theme = sec.getAttribute("data-header-theme") || "dark";
      const galleryDissolvedNow = sec === notesTrackEl && galleryStage === 2;
      siteHeader?.classList.toggle("is-on-light", theme === "light" || galleryDissolvedNow);
      break;
    }
  }

  if (!isDesktopChoreographed()) return;

  // Keep discrete state in sync if the user manually drags the scrollbar
  if (heroTrackEl) {
    const r = heroTrackEl.getBoundingClientRect();
    if (r.top <= 10 && r.bottom >= vh - 10) {
      const p = Math.max(0, Math.min(1, -r.top / Math.max(1, heroTrackEl.offsetHeight - vh)));
      const beat = p > 0.35 ? 1 : 0;
      setHeroBeat(beat);
      currentStopIdx = beat;
      return;
    }
  }

  if (prismTrackEl) {
    const r = prismTrackEl.getBoundingClientRect();
    if (r.top <= 10 && r.bottom >= vh - 10) {
      const p = Math.max(0, Math.min(1, -r.top / Math.max(1, prismTrackEl.offsetHeight - vh)));
      const idx = Math.min(PRISM_PHASES.length - 1, Math.floor((p / 0.88) * PRISM_PHASES.length));
      if (idx !== activePrismIdx) renderPrismPhase(idx, true);
      currentStopIdx = STOP_PRISM_START + idx;
      return;
    }
  }

  if (notesTrackEl) {
    const r = notesTrackEl.getBoundingClientRect();
    if (r.top <= 10 && r.bottom >= vh - 10) {
      const p = Math.max(0, Math.min(1, -r.top / Math.max(1, notesTrackEl.offsetHeight - vh)));
      const st = p > 0.8 ? 2 : p > 0.3 ? 1 : 0;
      if (st !== galleryStage) applyGalleryStage(st);
      currentStopIdx = st === 0 ? STOP_GALLERY_REST : STOP_GALLERY_MID;
      return;
    }
  }

  if (engagementTrackEl) {
    const r = engagementTrackEl.getBoundingClientRect();
    if (r.top <= 10 && r.bottom >= vh - 10) {
      const p = Math.max(0, Math.min(1, -r.top / Math.max(1, engagementTrackEl.offsetHeight - vh)));
      const idx = Math.min(ENGAGEMENT_LEVELS.length - 1, Math.floor((p / 0.88) * ENGAGEMENT_LEVELS.length));
      if (idx !== activeEngIdx) renderEngagementLevel(idx, true);
      currentStopIdx = STOP_ENG_START + idx;
      return;
    }
  }

  if (ctaSectionEl) {
    const r = ctaSectionEl.getBoundingClientRect();
    if (r.top <= vh * 0.4) {
      currentStopIdx = BS_STOPS.length - 1;
    }
  }
}

window.addEventListener("scroll", handleNativeScrollSync, { passive: true });

/* Unified Inertia-Rejecting Wheel Controller (Desktop > 860px) */
window.addEventListener(
  "wheel",
  (e) => {
    if (!isDesktopChoreographed()) return;
    const lightbox = document.getElementById("bsLightbox");
    if (lightbox && !lightbox.hidden) return;

    const absDelta = Math.abs(e.deltaY);
    if (absDelta < 4) return;
    const dir = e.deltaY > 0 ? 1 : -1;
    const now = performance.now();

    e.preventDefault();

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

    const nextIdx = currentStopIdx + dir;
    if (nextIdx >= 0 && nextIdx < BS_STOPS.length) {
      goToStop(nextIdx);
    }
  },
  { passive: false }
);

/* Keyboard Navigation Aligned to the Exact Same Choreographed Stops */
window.addEventListener("keydown", (e) => {
  const lightbox = document.getElementById("bsLightbox");
  if (lightbox && !lightbox.hidden) return;
  if (!isDesktopChoreographed()) return;

  const isDown = e.key === "ArrowDown" || e.key === "PageDown" || e.key === " ";
  const isUp = e.key === "ArrowUp" || e.key === "PageUp";

  if (isDown) {
    e.preventDefault();
    if (performance.now() >= wheelLockUntil - 120) goToStop(currentStopIdx + 1);
  } else if (isUp) {
    e.preventDefault();
    if (performance.now() >= wheelLockUntil - 120) goToStop(currentStopIdx - 1);
  } else if (e.key === "ArrowRight" && BS_STOPS[currentStopIdx]?.type === "prism") {
    e.preventDefault();
    goToStop(STOP_PRISM_START + ((activePrismIdx + 1) % PRISM_PHASES.length), 420);
  } else if (e.key === "ArrowLeft" && BS_STOPS[currentStopIdx]?.type === "prism") {
    e.preventDefault();
    goToStop(STOP_PRISM_START + ((activePrismIdx - 1 + PRISM_PHASES.length) % PRISM_PHASES.length), 420);
  } else if (e.key === "Home") {
    e.preventDefault();
    goToStop(0, 740);
  } else if (e.key === "End") {
    e.preventDefault();
    goToStop(BS_STOPS.length - 1, 740);
  }
});

/* ==========================================================================
   6. Wire Interactive Controls Directly Into the Unified State Machine
   ========================================================================== */
prismCards.forEach((card) => {
  const btn = card.querySelector(".bs-prism-card-btn");
  btn?.addEventListener("click", () => {
    const idx = parseInt(card.getAttribute("data-prism-card") || "0", 10);
    const next = idx !== activePrismIdx ? idx : (activePrismIdx + 1) % PRISM_PHASES.length;
    if (isDesktopChoreographed()) {
      goToStop(STOP_PRISM_START + next, 420);
    } else {
      renderPrismPhase(next, true);
    }
  });
});

prismTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    const idx = parseInt(tab.getAttribute("data-prism-tab") || "0", 10);
    if (isDesktopChoreographed()) {
      goToStop(STOP_PRISM_START + idx, 420);
    } else {
      renderPrismPhase(idx, true);
    }
  });
});

prismPrevBtn?.addEventListener("click", () => {
  const prev = (activePrismIdx - 1 + PRISM_PHASES.length) % PRISM_PHASES.length;
  if (isDesktopChoreographed()) goToStop(STOP_PRISM_START + prev, 420);
  else renderPrismPhase(prev, true);
});

prismNextBtn?.addEventListener("click", () => {
  const next = (activePrismIdx + 1) % PRISM_PHASES.length;
  if (isDesktopChoreographed()) goToStop(STOP_PRISM_START + next, 420);
  else renderPrismPhase(next, true);
});

engTitleBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const idx = parseInt(btn.getAttribute("data-eng") || "0", 10);
    if (isDesktopChoreographed()) {
      goToStop(STOP_ENG_START + idx, 420);
    } else {
      renderEngagementLevel(idx, true);
    }
  });
});

document.querySelectorAll("[data-jump-stop]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const idx = parseInt(btn.getAttribute("data-jump-stop") || "0", 10);
    if (isDesktopChoreographed()) {
      goToStop(idx, 760);
    } else {
      const targetStop = BS_STOPS[idx];
      const map = {
        hero: heroTrackEl,
        prism: prismTrackEl,
        gallery: notesTrackEl,
        engagement: engagementTrackEl,
        contact: ctaSectionEl,
      };
      map[targetStop?.section]?.scrollIntoView({ behavior: "smooth" });
    }
  });
});

/* Lightbox Modal for Gallery Tiles */
function initLightbox() {
  const lightbox = document.getElementById("bsLightbox");
  const lbBackdrop = document.getElementById("bsLbBackdrop");
  const lbClose = document.getElementById("bsLbClose");
  const lbImg = document.getElementById("bsLbImg");
  const lbKicker = document.getElementById("bsLbKicker");
  const lbTitle = document.getElementById("bsLbTitle");
  const lbDesc = document.getElementById("bsLbDesc");

  function openLightbox(idx) {
    const item = FIELD_NOTES[idx];
    if (!item || !lightbox) return;
    if (lbImg) {
      lbImg.src = item.img;
      lbImg.alt = item.title;
    }
    if (lbKicker) lbKicker.textContent = item.kicker;
    if (lbTitle) lbTitle.textContent = item.title;
    if (lbDesc) lbDesc.textContent = item.desc;
    lightbox.hidden = false;
    lbClose?.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
  }

  document.querySelectorAll("[data-lightbox-idx]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = parseInt(btn.getAttribute("data-lightbox-idx") || "0", 10);
      openLightbox(idx);
    });
  });

  lbBackdrop?.addEventListener("click", closeLightbox);
  lbClose?.addEventListener("click", closeLightbox);
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeLightbox();
  });
}

/* ==========================================================================
   7. Mild 3D Ambient + Cursor Motion Loop
      Animates ALL Glyphs (Hero, PRISM, Gallery, Engagement, CTA),
      the 3D PRISM Pentagonal Cylinder, and ALL 7 Gallery Tiles!
   ========================================================================== */
function initMild3DMotionLoop() {
  if (REDUCED_MOTION) return;

  let mx = 0;
  let my = 0;
  let smx = 0;
  let smy = 0;

  window.addEventListener("pointermove", (e) => {
    mx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    my = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
  });

  function isInViewport(el) {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    return r.top < window.innerHeight + 60 && r.bottom > -60;
  }

  function animate(now) {
    requestAnimationFrame(animate);
    const t = now * 0.001;
    smx += (mx - smx) * 0.06;
    smy += (my - smy) * 0.06;

    // 1. Section 1 Hero Background Parallax
    if (isInViewport(heroTrackEl) && heroImg) {
      const sc = activeHeroBeat === 1 ? 1.07 : 1.04;
      const hx = -smx * 8;
      const hy = -smy * 5 + (activeHeroBeat === 1 ? -10 : 0);
      heroImg.style.transform = `translate3d(${hx.toFixed(1)}px, ${hy.toFixed(1)}px, 0) scale(${sc})`;
    }

    // 2. Section 3 Field Notes Mild 3D Motion on All 7 Gallery Images
    if (isInViewport(notesTrackEl) && window.innerWidth > 860 && galleryStage < 2) {
      tile3dNodes.forEach((node, i) => {
        const ph = i * 1.08;
        const depthMul = 0.72 + (i % 3) * 0.24;
        const tx = (Math.sin(t * 0.44 + ph) * 3.2 - smx * 7.5) * depthMul;
        const ty = (Math.cos(t * 0.39 + ph) * 4.2 - smy * 6.0) * depthMul;
        const rotY = Math.sin(t * 0.37 + ph) * 3.2 + smx * 4.2 * depthMul;
        const rotX = Math.cos(t * 0.33 + ph) * 2.4 - smy * 3.4 * depthMul;
        const rotZ = Math.sin(t * 0.26 + ph) * 0.75;
        node.style.transform = `perspective(920px) translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg)`;
      });
    }
  }

  requestAnimationFrame(animate);
}

/* Re-lock cylinder radius & current choreographed section cleanly on window resize */
window.addEventListener("resize", () => {
  layoutPrismCylinder();
  if (isDesktopChoreographed()) {
    snapScrollAtomic(computeStopScrollY(BS_STOPS[currentStopIdx]));
  }
});

/* ==========================================================================
   8. Real-Time Generative "DesignStudio.webp" Digital Scanner & Particle Engine
      Layered cleanly over the existing Ray_AI_section4_landscape.webp background:
      - Color-sampled organic particle cloud + vertical pixel-stretch dispersion
      - 7 autonomous shifting crisp hairline focus windows revealing sharp photo crops
      - Full-span architectural hairline axis lines + JetBrains Mono decimal readouts
      - Interactive cursor-guided focus window + gentle 3D parallax (pauses off-screen)
   ========================================================================== */
function initHeroGenerativeFlower() {
  const canvas = document.getElementById("bsHeroGenCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const img = new Image();
  img.crossOrigin = "anonymous";
  img.src = "./assets/DesignStudio.webp";

  let vw = 0;
  let vh = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  // Flower bounding box inside viewport
  let flowerX = 0;
  let flowerY = 0;
  let flowerW = 0;
  let flowerH = 0;
  let curCenterXFrac = 0.74;

  // Pre-rendered crisp downscaled offscreen image for blazing-fast sharp window clips
  const crispCanvas = document.createElement("canvas");
  const crispCtx = crispCanvas.getContext("2d");

  // Color-sampled organic particles (normalized 0..1 inside flower box)
  let particles = [];
  let dust = [];
  let windows = [];

  // Interactive pointer tracking
  let ptrX = -999;
  let ptrY = -999;
  let smPtrX = -999;
  let smPtrY = -999;
  let ptrInside = false;

  // Curated botanical focal points on DesignStudio.webp:
  // 2 prominent large clarity windows (index 0 & 1) + 7 compact varied micro-boxes!
  const LARGE_ANCHORS = [
    { u: 0.44, v: 0.34, w: 0.25, h: 0.23 }, // Large clarity frame — vibrant orange crown petals
    { u: 0.58, v: 0.56, w: 0.24, h: 0.19 }, // Large clarity frame — cobalt-blue tongue & spathe
    { u: 0.34, v: 0.44, w: 0.22, h: 0.20 }, // Alternate large clarity frame — left petal & heart
  ];

  const SMALL_ANCHORS = [
    { u: 0.44, v: 0.26, w: 0.062, h: 0.062 }, // Compact square — crown tips
    { u: 0.28, v: 0.41, w: 0.086, h: 0.046 }, // Sleek wide rectangle — left petal
    { u: 0.64, v: 0.50, w: 0.050, h: 0.070 }, // Tall micro-frame — cobalt accent
    { u: 0.52, v: 0.66, w: 0.090, h: 0.050 }, // Horizontal scanner — spathe
    { u: 0.39, v: 0.20, w: 0.042, h: 0.042 }, // Tiny precision square — petal tip
    { u: 0.75, v: 0.65, w: 0.056, h: 0.040 }, // Small horizontal — beak tip
    { u: 0.26, v: 0.80, w: 0.048, h: 0.078 }, // Vertical micro-frame — emerald stem
  ];

  function createFocusWindow(idx, stagger = false) {
    const isLarge = idx < 2;
    const pool = isLarge ? LARGE_ANCHORS : SMALL_ANCHORS;
    const a = pool[(isLarge ? idx : idx - 2) % pool.length];
    const jitterU = (Math.random() - 0.5) * (isLarge ? 0.08 : 0.14);
    const jitterV = (Math.random() - 0.5) * (isLarge ? 0.08 : 0.12);
    const w = a.w * (isLarge ? 0.90 + Math.random() * 0.22 : 0.76 + Math.random() * 0.50);
    const h = a.h * (isLarge ? 0.90 + Math.random() * 0.22 : 0.76 + Math.random() * 0.50);
    const u = Math.max(0.08, Math.min(0.90 - w, a.u - w * 0.5 + jitterU));
    const v = Math.max(0.06, Math.min(0.92 - h, a.v - h * 0.5 + jitterV));
    const maxLife = isLarge ? 5.2 + Math.random() * 2.6 : 3.4 + Math.random() * 2.8;

    return {
      isLarge,
      u,
      v,
      w,
      h,
      tu: u,
      tv: v,
      tw: w,
      th: h,
      age: stagger ? Math.random() * maxLife : 0,
      maxLife,
      zoom: isLarge ? 1.02 + Math.random() * 0.04 : 1.05 + Math.random() * 0.10,
      hasGrid: isLarge || idx < 5,
      coord: (0.15 + Math.floor(Math.random() * 12) * 0.1).toFixed(2),
    };
  }

  function retargetWindow(win, idx) {
    const pool = win.isLarge ? LARGE_ANCHORS : SMALL_ANCHORS;
    const pick = Math.floor(Math.random() * pool.length);
    const a = pool[pick];
    const jitterU = (Math.random() - 0.5) * (win.isLarge ? 0.08 : 0.14);
    const jitterV = (Math.random() - 0.5) * (win.isLarge ? 0.08 : 0.12);
    const w = a.w * (win.isLarge ? 0.90 + Math.random() * 0.22 : 0.76 + Math.random() * 0.50);
    const h = a.h * (win.isLarge ? 0.90 + Math.random() * 0.22 : 0.76 + Math.random() * 0.50);
    win.tu = Math.max(0.08, Math.min(0.90 - w, a.u - w * 0.5 + jitterU));
    win.tv = Math.max(0.06, Math.min(0.92 - h, a.v - h * 0.5 + jitterV));
    win.tw = w;
    win.th = h;
    win.age = 0;
    win.maxLife = win.isLarge ? 5.2 + Math.random() * 2.6 : 3.4 + Math.random() * 2.8;
    win.zoom = win.isLarge ? 1.02 + Math.random() * 0.04 : 1.05 + Math.random() * 0.10;
    win.coord = (0.15 + Math.floor(Math.random() * 12) * 0.1).toFixed(2);
  }

  function sampleFlowerPixels() {
    const sampleW = 190;
    const sampleH = Math.round(sampleW * (img.naturalHeight / Math.max(1, img.naturalWidth)));
    const sCanvas = document.createElement("canvas");
    sCanvas.width = sampleW;
    sCanvas.height = sampleH;
    const sCtx = sCanvas.getContext("2d", { willReadFrequently: true });
    sCtx.drawImage(img, 0, 0, sampleW, sampleH);
    const data = sCtx.getImageData(0, 0, sampleW, sampleH).data;

    const candidates = [];
    for (let y = 0; y < sampleH; y++) {
      for (let x = 0; x < sampleW; x++) {
        const idx = (y * sampleW + x) * 4;
        const a = data[idx + 3];
        if (a > 38) {
          candidates.push({
            u: x / sampleW,
            v: y / sampleH,
            r: data[idx],
            g: data[idx + 1],
            b: data[idx + 2],
            a: a / 255,
          });
        }
      }
    }

    // Evenly subsample ~2,650 authentic color particles for silky 60fps
    const TARGET_COUNT = 2650;
    const step = Math.max(1, Math.floor(candidates.length / TARGET_COUNT));
    particles = [];
    for (let i = 0; i < candidates.length; i += step) {
      const c = candidates[i];
      const isStreak = Math.random() > 0.66;
      particles.push({
        u: c.u,
        v: c.v,
        rgb: `${c.r},${c.g},${c.b}`,
        baseA: c.a,
        phase: Math.random() * Math.PI * 2,
        speed: 0.45 + Math.random() * 0.85,
        driftX: (Math.random() - 0.5) * 34,
        driftY: (Math.random() - 0.56) * 58,
        size: isStreak ? 1.35 + Math.random() * 1.15 : 1.3 + Math.random() * 1.65,
        streakH: isStreak ? 6 + Math.random() * 20 : 0,
      });
    }

    // Sparse ambient micro-dust drifting around the flower
    dust = Array.from({ length: 72 }, () => ({
      u: -0.15 + Math.random() * 1.3,
      v: -0.05 + Math.random() * 1.1,
      size: 0.9 + Math.random() * 1.5,
      phase: Math.random() * Math.PI * 2,
      speed: 0.015 + Math.random() * 0.025,
      alpha: 0.16 + Math.random() * 0.36,
    }));

    windows = Array.from({ length: 9 }, (_, i) => createFocusWindow(i, true));
  }

  function resizeCanvas() {
    vw = window.innerWidth;
    vh = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(vw * dpr);
    canvas.height = Math.round(vh * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (!img.naturalWidth) return;
    const aspect = img.naturalWidth / img.naturalHeight;
    const isMobile = vw <= 860;
    flowerH = Math.min(vh * (isMobile ? 0.56 : 0.79), vw * (isMobile ? 0.81 : 0.56));
    flowerW = flowerH * aspect;
    // Anchor the diagonal stem cleanly to the bottom edge so the cut never floats in mid-air
    flowerY = vh - flowerH + 18;

    // Pre-scale crisp image once per resize + feather the very bottom 5% cleanly into transparency
    crispCanvas.width = Math.max(1, Math.round(flowerW * dpr));
    crispCanvas.height = Math.max(1, Math.round(flowerH * dpr));
    crispCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    crispCtx.clearRect(0, 0, flowerW, flowerH);
    crispCtx.drawImage(img, 0, 0, flowerW, flowerH);
    crispCtx.globalCompositeOperation = "destination-in";
    const stemFade = crispCtx.createLinearGradient(0, flowerH * 0.88, 0, flowerH);
    stemFade.addColorStop(0, "rgba(0,0,0,1)");
    stemFade.addColorStop(1, "rgba(0,0,0,0)");
    crispCtx.fillStyle = stemFade;
    crispCtx.fillRect(0, 0, flowerW, flowerH);
    crispCtx.globalCompositeOperation = "source-over";
  }

  window.addEventListener("pointermove", (e) => {
    ptrX = e.clientX;
    ptrY = e.clientY;
    ptrInside = true;
  });
  window.addEventListener("pointerleave", () => {
    ptrInside = false;
  });

  function drawGridLine(x1, y1, x2, y2, alpha) {
    const grad = ctx.createLinearGradient(x1, y1, x2, y2);
    grad.addColorStop(0, "rgba(255,255,255,0)");
    grad.addColorStop(0.16, `rgba(255,255,255,${alpha.toFixed(3)})`);
    grad.addColorStop(0.84, `rgba(255,255,255,${alpha.toFixed(3)})`);
    grad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.strokeStyle = grad;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  function drawCrispFocusWindow(wx, wy, ww, wh, zoom, alpha, fx, fy, coordText, withGrid) {
    if (alpha < 0.02) return;

    // 1. Optional extending architectural axis hairlines + decimal coordinate tag
    if (withGrid) {
      const gAlpha = alpha * 0.22;
      const padV = Math.max(70, flowerH * 0.18);
      const padH = Math.max(90, flowerW * 0.24);
      const lineTop = Math.max(24, fy - padV * 0.45);
      const lineBot = Math.min(vh - 20, fy + flowerH + padV * 0.35);
      const lineLeft = Math.max(24, fx - padH);
      const lineRight = Math.min(vw - 24, fx + flowerW + padH);

      drawGridLine(wx, lineTop, wx, lineBot, gAlpha);
      drawGridLine(wx + ww, lineTop, wx + ww, lineBot, gAlpha * 0.85);
      drawGridLine(lineLeft, wy, lineRight, wy, gAlpha);
      drawGridLine(lineLeft, wy + wh, lineRight, wy + wh, gAlpha * 0.85);

      // Tiny intersection corner ticks + crisp monospace coordinate decimal
      ctx.fillStyle = `rgba(255,255,255,${(alpha * 0.72).toFixed(3)})`;
      ctx.fillRect(wx - 1.25, wy - 1.25, 2.5, 2.5);
      ctx.fillRect(wx + ww - 1.25, wy + wh - 1.25, 2.5, 2.5);

      ctx.font = '400 8.5px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillStyle = `rgba(255,255,255,${(alpha * 0.66).toFixed(3)})`;
      ctx.fillText(coordText, wx + 4, wy - 5);
    }

    // 2. Clipped Razor-Sharp Photographic Reveal Inside the Focus Box (with subtle lens zoom)
    ctx.save();
    ctx.beginPath();
    ctx.rect(wx, wy, ww, wh);
    ctx.clip();

    // Subtle dark editorial glass backing inside frame so sharp flower pops cleanly
    ctx.fillStyle = `rgba(7, 9, 15, ${(alpha * 0.26).toFixed(3)})`;
    ctx.fillRect(wx, wy, ww, wh);

    const cx = wx + ww * 0.5;
    const cy = wy + wh * 0.5;
    const drawW = flowerW * zoom;
    const drawH = flowerH * zoom;
    const drawX = cx - (cx - fx) * zoom;
    const drawY = cy - (cy - fy) * zoom;

    ctx.globalAlpha = Math.min(0.96, alpha * 0.96);
    ctx.drawImage(crispCanvas, drawX, drawY, drawW, drawH);
    ctx.restore();

    // 3. Crisp 1px White Hairline Bounding Frame
    ctx.strokeStyle = `rgba(255,255,255,${(alpha * 0.62).toFixed(3)})`;
    ctx.lineWidth = 0.85;
    ctx.strokeRect(wx + 0.5, wy + 0.5, ww - 1, wh - 1);
  }

  let lastAt = 0;

  function renderFrame(now) {
    requestAnimationFrame(renderFrame);

    // Pause completely when Hero is scrolled off-screen
    if (heroTrackEl) {
      const r = heroTrackEl.getBoundingClientRect();
      if (r.bottom < -40 || r.top > vh + 40) return;
    }

    const dt = Math.min(0.05, lastAt ? (now - lastAt) / 1000 : 0.016);
    lastAt = now;
    const t = now * 0.001;

    // Smooth Beat 1 (74% right — zero overlap with title) <-> Beat 2 (77% right) framing + gentle cursor parallax
    const targetFrac = vw <= 860 ? 0.52 : activeHeroBeat === 1 ? 0.77 : 0.74;
    curCenterXFrac += (targetFrac - curCenterXFrac) * Math.min(1, dt * 4.5);

    if (ptrInside) {
      if (smPtrX < -100) {
        smPtrX = ptrX;
        smPtrY = ptrY;
      } else {
        smPtrX += (ptrX - smPtrX) * Math.min(1, dt * 8);
        smPtrY += (ptrY - smPtrY) * Math.min(1, dt * 8);
      }
    }

    const normMouseX = ptrInside ? (smPtrX / Math.max(1, vw)) * 2 - 1 : 0;
    const normMouseY = ptrInside ? (smPtrY / Math.max(1, vh)) * 2 - 1 : 0;
    const parX = REDUCED_MOTION ? 0 : -normMouseX * 14;
    const parY = REDUCED_MOTION ? 0 : -normMouseY * 10;

    flowerX = vw * curCenterXFrac - flowerW * 0.5 + parX;
    const fy = flowerY + parY;

    ctx.clearRect(0, 0, vw, vh);

    // LAYER A: Soft Atmospheric Base Silhouette of DesignStudio.webp (Clear & unmistakable!)
    ctx.save();
    ctx.globalAlpha = 0.44;
    ctx.drawImage(crispCanvas, flowerX, fy, flowerW, flowerH);
    ctx.restore();

    // LAYER B: Ambient Void Dust Specks
    for (let i = 0; i < dust.length; i++) {
      const d = dust[i];
      const dv = REDUCED_MOTION ? d.v : (d.v - t * d.speed + 2) % 1.15 - 0.05;
      const dx = flowerX + d.u * flowerW + Math.sin(t * 0.6 + d.phase) * 8;
      const dy = fy + dv * flowerH;
      const tw = 0.55 + 0.45 * Math.sin(t * 1.4 + d.phase);
      ctx.fillStyle = `rgba(255,255,255,${(d.alpha * tw).toFixed(3)})`;
      ctx.fillRect(dx, dy, d.size, d.size);
    }

    // LAYER C: Color-Sampled Organic Particle Cloud + Vertical Pixel-Stretch Wisps
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const wave = REDUCED_MOTION
        ? 0.25
        : 0.5 + 0.5 * Math.sin(t * p.speed + p.phase + p.u * 7.2 - p.v * 4.5);
      // Erosion intensity: parts stay anchored while active waves dissolve outward into wisps
      const erode = Math.pow(wave, 2.2);

      const px = flowerX + p.u * flowerW + p.driftX * erode;
      const py = fy + p.v * flowerH + p.driftY * erode;
      const alpha = p.baseA * (0.28 + (1 - erode * 0.45) * 0.56);

      ctx.fillStyle = `rgba(${p.rgb},${alpha.toFixed(3)})`;
      if (p.streakH > 0 && erode > 0.28) {
        const h = p.streakH * erode;
        ctx.fillRect(px, py - h * 0.5, p.size * 0.85, h);
      } else {
        ctx.fillRect(px, py, p.size, p.size);
      }
    }

    // LAYER D: 7 Autonomous Shifting Crisp Hairline Focus Windows + Architectural Axis Lines
    for (let i = 0; i < windows.length; i++) {
      const w = windows[i];
      if (!REDUCED_MOTION) {
        w.age += dt;
        if (w.age >= w.maxLife) {
          retargetWindow(w, i);
        }
        const ease = Math.min(1, dt * 1.65);
        w.u += (w.tu - w.u) * ease;
        w.v += (w.tv - w.v) * ease;
        w.w += (w.tw - w.w) * ease;
        w.h += (w.th - w.h) * ease;
      }

      const lifeFrac = w.age / w.maxLife;
      const fadeIn = Math.min(1, lifeFrac / 0.18);
      const fadeOut = Math.min(1, (1 - lifeFrac) / 0.22);
      const env = REDUCED_MOTION ? 0.85 : Math.max(0, Math.min(fadeIn, fadeOut));

      const wx = flowerX + w.u * flowerW;
      const wy = fy + w.v * flowerH;
      const ww = w.w * flowerW;
      const wh = w.h * flowerH;

      drawCrispFocusWindow(wx, wy, ww, wh, w.zoom, env, flowerX, fy, w.coord, w.hasGrid);
    }

    // LAYER E: Compact Interactive Cursor Scanner Focus Window when Hovering Over the Flower
    if (ptrInside && !REDUCED_MOTION) {
      const inFlowerX = smPtrX > flowerX - 40 && smPtrX < flowerX + flowerW + 40;
      const inFlowerY = smPtrY > fy - 40 && smPtrY < fy + flowerH + 40;
      if (inFlowerX && inFlowerY) {
        const cw = Math.max(42, flowerW * 0.062);
        const ch = Math.max(42, flowerH * 0.062);
        const cx = smPtrX - cw * 0.5;
        const cy = smPtrY - ch * 0.5;
        const liveCoord = `${((smPtrX - flowerX) / Math.max(1, flowerW)).toFixed(2)}`;
        drawCrispFocusWindow(cx, cy, cw, ch, 1.09, 0.92, flowerX, fy, liveCoord, true);
      }
    }
  }

  img.onload = () => {
    sampleFlowerPixels();
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    requestAnimationFrame(renderFrame);
  };
}

/* ==========================================================================
   Initialize Branding Studio Page
   ========================================================================== */
initDropdownNav();
initLightbox();
setHeroBeat(0);
renderPrismPhase(0, false);
applyGalleryStage(0);
renderEngagementLevel(0, false);
initMild3DMotionLoop();
// Chameleon runs via ./assets/ttc-chameleon-embed.html inside #bsChameleonWrap.
// Forward hero pointer tracking so eye gaze & hover brush respond seamlessly across the full hero.
const bsChameleonFrame = document.querySelector("#bsChameleonWrap iframe");
if (bsChameleonFrame && heroStickyEl) {
  heroStickyEl.addEventListener(
    "pointermove",
    (e) => {
      if (!bsChameleonFrame.contentWindow) return;
      const rect = bsChameleonFrame.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      bsChameleonFrame.contentWindow.postMessage(
        {
          type: "ttc-cham-pointer",
          nx: (e.clientX - rect.left) / rect.width,
          ny: (e.clientY - rect.top) / rect.height,
        },
        "*"
      );
    },
    { passive: true }
  );
  heroStickyEl.addEventListener("pointerleave", () => {
    bsChameleonFrame.contentWindow?.postMessage({ type: "ttc-cham-leave" }, "*");
  });
}
bsChameleonCtrl = null;
