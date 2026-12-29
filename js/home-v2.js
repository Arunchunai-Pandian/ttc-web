import { createJellyGuide } from "./ocean-details.js?v=20261220h";
import { createOceanStage } from "./home-v2-ocean.js?v=20261223v3final";
import { createManifestJellyfish } from "./manifest-jellyfish.js?v=20261223n";

if ("scrollRestoration" in history) {
  history.scrollRestoration = "manual";
}
/**
 * Home v2 — Continuous 3D Ocean Story + Unified TTC Inertia-Rejecting Scroll Engine
 * ----------------------------------------------------------------------------------
 * Pinned 4-Beat Underwater Journey (Discrete Stops 0..3):
 *   Stop 0: Dark Ocean (0° yaw, unlit, unobstructed)
 *   Stop 1: Illuminated Ocean + Fishes Gather FIRST -> Hero Copy Reveals (forward scroll holds until text appears)
 *   Stop 2: The Idea — Soft 90° Camera Rotation into Stingray Cavern (3 Pillars Side-by-Side)
 *   Stop 3: Three Audiences — 180° Abyssal Sea + 3 Audience Columns (all highlighted at once) + 2 Jellyfish
 * Free Smooth Inertia Scroll (Stop 6+):
 *   #hv2-split-water ("20% WEIRD." on white / "80% CREATIVE." inside water, very close)
 *   -> #hv2-underwater ("We speak tech. And human." + Portfolio + Jellyfish)
 *   -> #expertise (Home v1 "Our expertise" — 6 Marketing Studios Circular Showcase)
 *   -> #solutions (Home v1 "Solutions" — Video-Masked Soluti[O]ns + Circular Portal)
 *   -> #hv2-proof (Client Logos & Testimonials)
 *   -> #contact (Standard TTC Charcoal Footer)
 */

const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const RAIL_LABELS = [
  "Scroll to illuminate ↓",
  "",
  "",
  "",
  "",
  "",
];

const EXPERTISE_STUDIOS = [
  {
    name: "Branding Studio",
    brief:
      "Building distinctive brand identities, positioning, and narrative systems for ambitious B2B enterprises and digital transformations.",
    url: "./branding-studio.html",
    accent: "#f06924",
  },
  {
    name: "Ray-AI Studio",
    brief:
      "Toss The Coin’s intelligence-led automation layer—encoding institutional marketing judgment to accelerate strategy and scale execution.",
    url: "./ray-ai-studio.html",
    accent: "#0060bd",
  },
  {
    name: "Experience Studio",
    brief:
      "Designing seamless customer journeys, digital touchpoints, and interactive brand experiences that turn attention into trust.",
    url: "./experience-studio.html",
    accent: "#7c3e96",
  },
  {
    name: "Creative Content Studio",
    brief:
      "Combining senior B2B storytelling with AI-structured playbooks to ship thought leadership, campaigns, and high-impact content at scale.",
    url: "./creative-content-studio.html",
    accent: "#00a66a",
  },
  {
    name: "Bizcom Studio",
    brief:
      "Crafting high-stakes business communication, executive narratives, and visual storytelling built to win boardrooms and enterprise deals.",
    url: "./bizcom-studio.html",
    accent: "#0060bd",
  },
  {
    name: "AI SEO Visibility",
    brief:
      "Engineering modern search and answer-engine visibility across Google and AI platforms through integrated SEO, AEO, and GEO.",
    url: "./ai-seo-visibility.html",
    accent: "#0060bd",
  },
];

const SOLUTIONS_ITEMS = [
  {
    title: "Creative Strategy Office",
    brief:
      "The strategic layer between business ambition and market action—translating complex B2B offers into clear buyer value and aligned campaigns.",
    url: "./solutions.html#sol-cso",
  },
  {
    title: "CMO",
    brief:
      "A shared CMO on demand backed by an embedded team of specialists—giving growing B2B teams strategic direction and execution at scale.",
    url: "./solutions.html#sol-cmo",
  },
  {
    title: "GMO for PE",
    brief:
      "A dedicated offshore marketing pod for PE-backed IT services firms—cutting marketing SG&A by 65% without compromising pipeline or velocity.",
    url: "./solutions.html#sol-gmo",
  },
  {
    title: "GTM for Manufacturing",
    brief:
      "Turns your brand, website, and sales narrative into an industrial growth engine—proving technical depth early to attract higher-value RFQs.",
    url: "./solutions.html#sol-mfg",
  },
  {
    title: "Leadership Branding",
    brief:
      "Executive LinkedIn branding through etch—building authentic thought leadership and influence with a dedicated team and zero password sharing.",
    url: "./solutions.html#sol-leadership",
  },
  {
    title: "Branding Before the Bell",
    brief:
      "Structured, SEBI-aligned IPO marketing readiness—building investor-grade websites, financial PR, founder capital, and trust ahead of listing.",
    url: "./solutions.html#sol-bell",
  },
];

/* ==========================================================================
   1. Shared Dropdown Navigation
   ========================================================================== */
function initDropdownNav() {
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
}

/* ==========================================================================
   2. Initialize WebGL Scenes + Viewport Visibility Power Management
   ========================================================================== */
function initVisualStages(onHeroCopyChanged) {
  const host = document.getElementById("hv2OceanSticky");
  const canvas = document.getElementById("hv2OceanCanvas");
  const guide = createJellyGuide(host, REDUCED_MOTION);
  const fx = document.getElementById("hv2OceanFx");
  const water = document.getElementById("hv2WaterSurfaceWrap");
  let stage, beat = 0, visible = true, below, loading, inView = false, lightMode = false;
  const gate = (name, cb) => (value) => {
    host.classList.toggle(name, value);
    cb?.(value);
  };
  async function fallback(){
    if(lightMode)return;
    lightMode=true;
    stage?.setActive(false);
    host.classList.add('software','is-stage2-ready','is-hero-copy-ready');
    onHeroCopyChanged?.(true);
    const next=canvas.cloneNode(false);
    canvas.replaceWith(next); fx.hidden=true;
    try{
      const {software}=await import("./lite.js?v=20261220e");
      stage=software(next,host,REDUCED_MOTION,guide);
      stage.setBeat(beat);stage.setActive(visible);
    }catch(err){console.warn("Ocean preview unavailable",err)}
  }
  try{
    if(!window.WebGL2RenderingContext) fallback();
    else {
      stage=createOceanStage({oceanCanvas:canvas,effectsCanvas:fx,hostEl:host,guide,
        onHeroCopyReady:gate("is-hero-copy-ready", onHeroCopyChanged),onStage2Ready:gate("is-stage2-ready")});
      canvas.addEventListener('webglcontextlost',fallback,{once:true});
    }
  }catch(error){fallback()}
  const observer=new IntersectionObserver(entries=>{
    for (const entry of entries) {
      if(entry.target===host){
        visible=entry.isIntersecting;stage?.setActive(visible);
      } else {
        inView=entry.isIntersecting;
        if(inView&&!loading&&!REDUCED_MOTION){
          loading=import('./home-v2-underwater.js?v=20261220e').then(mod=>{
            below=mod.createWaterSurfaceScene(water);
            below.setActive(inView);
          }).catch(()=>water.querySelector('canvas')?.remove());
        }
        below?.setActive(inView);
      }
    }
  },{rootMargin:"180px 0px"});
  observer.observe(host);
  if (water) observer.observe(water);
  return {
    oceanStage: {
      setBeat(b, opts) { beat = b; stage?.setBeat(b, opts); },
    },
  };
}

/* ==========================================================================
   3. Home v1 Sections Ported Cleanly: #expertise & #solutions
   ========================================================================== */
function initV1Sections(scrollToY) {
  /* --- #expertise: Circular-Mask Studio Marquee --- */
  const expertiseTrackEl = document.getElementById("expertise");
  const expTrackBack = document.getElementById("expTrackBack");
  const expTrackFront = document.getElementById("expTrackFront");
  const expBackItems = Array.from(document.querySelectorAll("[data-exp]"));
  const expFrontItems = Array.from(document.querySelectorAll("[data-exp-front]"));
  const expCircleImgs = Array.from(document.querySelectorAll("[data-exp-img]"));
  const expDots = Array.from(document.querySelectorAll("[data-exp-dot]"));
  const expExploreLink = document.getElementById("expExploreLink");
  const expExploreLabel = document.getElementById("expExploreLabel");
  const expStudioBrief = document.getElementById("expStudioBrief");

  let activeExpertiseIdx = -1;
  let expBriefSwapTimer = null;
  let expItemCenters = [];
  let expStartTx = 0;
  let expEndTx = 0;
  let expTargetTx = 0;
  let expCurrentTx = 0;
  let expMeasured = false;
  let expRafId = null;

  function setActiveExpertise(index) {
    const clamped = Math.max(0, Math.min(EXPERTISE_STUDIOS.length - 1, index));
    if (clamped === activeExpertiseIdx) return;
    const isInitial = activeExpertiseIdx === -1;
    activeExpertiseIdx = clamped;

    const studio = EXPERTISE_STUDIOS[clamped];

    expCircleImgs.forEach((img, idx) => img.classList.toggle("is-active", idx === clamped));
    expBackItems.forEach((item, idx) => item.classList.toggle("is-active", idx === clamped));
    expFrontItems.forEach((item, idx) => item.classList.toggle("is-active", idx === clamped));
    expDots.forEach((dot, idx) => {
      const isAct = idx === clamped;
      dot.classList.toggle("is-active", isAct);
      dot.setAttribute("aria-selected", String(isAct));
    });

    if (expertiseTrackEl) {
      expertiseTrackEl.style.setProperty("--exp-active-accent", studio.accent);
    }
    if (expExploreLink) {
      expExploreLink.href = studio.url;
      if (studio.url.startsWith("http")) {
        expExploreLink.setAttribute("target", "_blank");
        expExploreLink.setAttribute("rel", "noopener noreferrer");
      } else {
        expExploreLink.removeAttribute("target");
        expExploreLink.removeAttribute("rel");
      }
    }
    if (expExploreLabel) expExploreLabel.textContent = `Explore ${studio.name}`;
    if (expStudioBrief) {
      if (isInitial || REDUCED_MOTION) {
        expStudioBrief.textContent = studio.brief;
      } else {
        if (expBriefSwapTimer) clearTimeout(expBriefSwapTimer);
        expStudioBrief.classList.add("is-swapping");
        expBriefSwapTimer = setTimeout(() => {
          expStudioBrief.textContent = studio.brief;
          expStudioBrief.classList.remove("is-swapping");
        }, 150);
      }
    }
  }

  function applyExpertiseTrackX(tx) {
    const t = `translate3d(${tx.toFixed(2)}px, 0, 0)`;
    if (expTrackBack) expTrackBack.style.transform = t;
    if (expTrackFront) expTrackFront.style.transform = t;
  }

  function updateExpertiseOverlapForTx(tx) {
    if (!expItemCenters.length) return;
    const screenCenterTrackX = window.innerWidth * 0.5 - tx;
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < expItemCenters.length; i++) {
      const d = Math.abs(expItemCenters[i] - screenCenterTrackX);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    setActiveExpertise(bestIdx);
  }

  function getExpertiseProgress() {
    if (!expertiseTrackEl) return 0;
    const rect = expertiseTrackEl.getBoundingClientRect();
    const scrollable = Math.max(1, rect.height - window.innerHeight);
    return Math.max(0, Math.min(1, -rect.top / scrollable));
  }

  function tickExpertiseLerp() {
    const diff = expTargetTx - expCurrentTx;
    if (Math.abs(diff) < 0.35 || REDUCED_MOTION) {
      expCurrentTx = expTargetTx;
      applyExpertiseTrackX(expCurrentTx);
      updateExpertiseOverlapForTx(expCurrentTx);
      expRafId = null;
      return;
    }
    expCurrentTx += diff * 0.16;
    applyExpertiseTrackX(expCurrentTx);
    updateExpertiseOverlapForTx(expCurrentTx);
    expRafId = requestAnimationFrame(tickExpertiseLerp);
  }

  function measureExpertiseTrack(snapCurrent = false) {
    if (!expTrackBack || !expBackItems.length) return;
    expItemCenters = expBackItems.map((el) => el.offsetLeft + el.offsetWidth * 0.5);
    const halfW = window.innerWidth * 0.5;
    expStartTx = halfW - expItemCenters[0];
    expEndTx = halfW - expItemCenters[expItemCenters.length - 1];
    expTargetTx = expStartTx + getExpertiseProgress() * (expEndTx - expStartTx);
    if (!expMeasured || snapCurrent || REDUCED_MOTION) {
      expCurrentTx = expTargetTx;
      expMeasured = true;
      applyExpertiseTrackX(expCurrentTx);
      updateExpertiseOverlapForTx(expCurrentTx);
    }
  }

  expDots.forEach((dot) => {
    dot.addEventListener("click", () => {
      const idx = parseInt(dot.getAttribute("data-exp-dot") || "0", 10);
      if (!expertiseTrackEl) {
        setActiveExpertise(idx);
        return;
      }
      const trackTop = expertiseTrackEl.getBoundingClientRect().top + window.scrollY;
      const scrollable = Math.max(1, expertiseTrackEl.offsetHeight - window.innerHeight);
      const frac = EXPERTISE_STUDIOS.length > 1 ? idx / (EXPERTISE_STUDIOS.length - 1) : 0;
      scrollToY(Math.round(trackTop + scrollable * frac), 640);
    });
  });

  /* --- #solutions: Video-Masked "Soluti[O]ns" + Circular Portal + Arrow Glyph --- */
  const solutionsTrackEl = document.getElementById("solutions");
  const solutionsStickyEl = document.getElementById("solutionsSticky");
  const solutionsContainerEl = solutionsStickyEl?.querySelector(".solutions-container");
  const solBandTopEl = solutionsStickyEl?.querySelector(".sol-band-top");
  const solBandBottomEl = solutionsStickyEl?.querySelector(".sol-band-bottom");
  const solWordmarkStageEl = document.getElementById("solWordmarkStage");
  const solTitleBtns = Array.from(document.querySelectorAll(".sol-title-btn"));
  const solPortalImgs = Array.from(document.querySelectorAll("[data-sol-img]"));
  const solBriefTop = document.getElementById("solBriefTop");
  const solBriefTopText = document.getElementById("solBriefTopText");
  const solBriefTopLink = document.getElementById("solBriefTopLink");
  const solBriefBottom = document.getElementById("solBriefBottom");
  const solBriefBottomText = document.getElementById("solBriefBottomText");
  const solBriefBottomLink = document.getElementById("solBriefBottomLink");
  const solTravelGlyphWrap = document.getElementById("solTravelGlyphWrap");
  const solutionsVideo = document.getElementById("solutionsVideo");
  const solSvgLeftText = document.getElementById("solSvgLeftText");
  const solSvgRightText = document.getElementById("solSvgRightText");
  const solCirclePortal = document.getElementById("solCirclePortal");

  let activeSolutionIdx = -1;
  let solBriefSwapTimer = null;
  let solGlyphGlideTimer = null;

  function calibrateSolutionsWordmark() {
    if (!solSvgLeftText || !solSvgRightText || !solCirclePortal) return;
    const leftLen = solSvgLeftText.getComputedTextLength();
    const rightLen = solSvgRightText.getComputedTextLength();
    if (!leftLen || leftLen < 100 || !rightLen) return;

    const leftEnd = -4 + leftLen;
    const rightStart = 1200 - rightLen;
    const availableSpace = rightStart - leftEnd;
    const opticalGap = 14;
    const circleDiam = Math.max(255, Math.min(304, availableSpace - opticalGap * 2));
    const circleCenterX = leftEnd + availableSpace * 0.5;

    solSvgRightText.setAttribute("x", rightStart.toFixed(1));
    solCirclePortal.style.left = `${((circleCenterX / 1200) * 100).toFixed(3)}%`;
    solCirclePortal.style.width = `${((circleDiam / 1200) * 100).toFixed(3)}%`;

    if (solutionsStickyEl && solutionsContainerEl && solWordmarkStageEl) {
      const containerRect = solutionsContainerEl.getBoundingClientRect();
      const stageRect = solWordmarkStageEl.getBoundingClientRect();
      const circleRect = solCirclePortal.getBoundingClientRect();

      if (containerRect.width > 0 && circleRect.width > 0) {
        const relCenterX = circleRect.left - containerRect.left + circleRect.width * 0.5;
        const glyphWidth = circleRect.width;
        const glyphHeight = glyphWidth * (122 / 248);

        solutionsStickyEl.style.setProperty("--sol-circle-left", `${relCenterX.toFixed(2)}px`);
        solutionsStickyEl.style.setProperty("--sol-circle-width", `${glyphWidth.toFixed(2)}px`);

        const stageTop = stageRect.top - containerRect.top;
        const stageBottom = stageRect.bottom - containerRect.top;
        const topBandRect = solBandTopEl?.getBoundingClientRect();
        const bottomBandRect = solBandBottomEl?.getBoundingClientRect();

        const idealTopY = topBandRect
          ? topBandRect.top - containerRect.top + topBandRect.height * 0.5
          : stageTop * 0.5;
        const topY = Math.min(idealTopY, stageTop - glyphHeight * 0.5 - 6);

        const idealBottomY = bottomBandRect
          ? bottomBandRect.top - containerRect.top + bottomBandRect.height * 0.5
          : stageBottom + glyphHeight * 0.5 + 10;
        const bottomY = Math.max(idealBottomY, stageBottom + glyphHeight * 0.5 + 6);

        solutionsStickyEl.style.setProperty("--sol-glyph-y-top", `${topY.toFixed(2)}px`);
        solutionsStickyEl.style.setProperty("--sol-glyph-y-bottom", `${bottomY.toFixed(2)}px`);
      }
    }
  }

  function applySolutionBrief(item, isTopHalf, animateSwap) {
    const cardEl = isTopHalf ? solBriefTop : solBriefBottom;
    const textEl = isTopHalf ? solBriefTopText : solBriefBottomText;
    const linkEl = isTopHalf ? solBriefTopLink : solBriefBottomLink;

    const writeContent = () => {
      if (textEl) textEl.textContent = item.brief;
      if (linkEl) linkEl.href = item.url;
    };

    if (!animateSwap || REDUCED_MOTION || !cardEl) {
      writeContent();
      return;
    }

    if (solBriefSwapTimer) clearTimeout(solBriefSwapTimer);
    cardEl.classList.add("is-swapping");
    solBriefSwapTimer = setTimeout(() => {
      writeContent();
      cardEl.classList.remove("is-swapping");
    }, 145);
  }

  function renderSolution(index, animateSwap = true) {
    const clamped = Math.max(0, Math.min(SOLUTIONS_ITEMS.length - 1, index));
    if (clamped === activeSolutionIdx) return;

    const prevHalfWasTop = activeSolutionIdx === -1 ? true : activeSolutionIdx < 3;
    const isTopHalf = clamped < 3;
    const sameHalf = activeSolutionIdx !== -1 && prevHalfWasTop === isTopHalf;
    activeSolutionIdx = clamped;

    const item = SOLUTIONS_ITEMS[clamped];

    solTitleBtns.forEach((btn, idx) => {
      const isActive = idx === clamped;
      btn.classList.toggle("is-active", isActive);
      btn.setAttribute("aria-selected", String(isActive));
    });

    solPortalImgs.forEach((img, idx) => img.classList.toggle("is-active", idx === clamped));

    if (solutionsStickyEl) {
      solutionsStickyEl.classList.toggle("is-top-active", isTopHalf);
      solutionsStickyEl.classList.toggle("is-bottom-active", !isTopHalf);
    }

    if (solTravelGlyphWrap && !sameHalf && animateSwap && !REDUCED_MOTION) {
      if (solGlyphGlideTimer) clearTimeout(solGlyphGlideTimer);
      solTravelGlyphWrap.classList.remove("is-gliding-up", "is-gliding-down");
      void solTravelGlyphWrap.offsetWidth;
      solTravelGlyphWrap.classList.add(isTopHalf ? "is-gliding-down" : "is-gliding-up");
      solGlyphGlideTimer = setTimeout(() => {
        solTravelGlyphWrap.classList.remove("is-gliding-up", "is-gliding-down");
      }, 940);
    }

    applySolutionBrief(item, isTopHalf, animateSwap && sameHalf);
  }

  solTitleBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = parseInt(btn.getAttribute("data-sol") || "0", 10);
      if (!solutionsTrackEl) {
        renderSolution(idx, true);
        return;
      }
      const trackTop = solutionsTrackEl.getBoundingClientRect().top + window.scrollY;
      const scrollable = Math.max(1, solutionsTrackEl.offsetHeight - window.innerHeight);
      const frac = (idx + 0.35) / SOLUTIONS_ITEMS.length;
      scrollToY(Math.round(trackTop + scrollable * Math.min(0.98, frac)), 580);
    });
  });

  // Play/pause background video cleanly based on viewport visibility
  if (!REDUCED_MOTION && solutionsVideo && solutionsTrackEl) {
    const vidIo = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            solutionsVideo.play().catch(() => {});
          } else {
            solutionsVideo.pause();
          }
        });
      },
      { rootMargin: "200px 0px 200px 0px", threshold: 0.01 }
    );
    vidIo.observe(solutionsTrackEl);
  }

  // Initial measurement + font-ready calibration
  setActiveExpertise(0);
  measureExpertiseTrack(true);
  renderSolution(0, false);
  calibrateSolutionsWordmark();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      measureExpertiseTrack(true);
      calibrateSolutionsWordmark();
    });
  }

  function sync() {
    if (expMeasured && expItemCenters.length) {
      expTargetTx = expStartTx + getExpertiseProgress() * (expEndTx - expStartTx);
      if (REDUCED_MOTION) {
        expCurrentTx = expTargetTx;
        applyExpertiseTrackX(expCurrentTx);
        updateExpertiseOverlapForTx(expCurrentTx);
      } else if (expRafId === null) {
        expRafId = requestAnimationFrame(tickExpertiseLerp);
      }
    }

    if (solutionsTrackEl) {
      const rect = solutionsTrackEl.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - window.innerHeight);
      const p = Math.max(0, Math.min(1, -rect.top / scrollable));
      const idx = Math.min(SOLUTIONS_ITEMS.length - 1, Math.floor(p * SOLUTIONS_ITEMS.length));
      renderSolution(idx, true);
    }
  }

  function onResize() {
    measureExpertiseTrack(true);
    calibrateSolutionsWordmark();
    sync();
  }

  return { sync, onResize, solutionsTrackEl };
}

/* ==========================================================================
   4. Unified TTC Section-Locked & Inertia-Rejecting Scroll Engine
   ========================================================================== */
function initScrollEngine(stages) {
  const siteHeader = document.getElementById("siteHeader");
  const verSwitcher = document.getElementById("homeVerSwitcher");
  const themedSections = Array.from(document.querySelectorAll("[data-header-theme]"));

  const oceanTrack = document.getElementById("hv2-ocean");
  const oceanSticky = document.getElementById("hv2OceanSticky");
  const waterSection = document.getElementById("hv2-split-water");
  const humanSection = document.getElementById("hv2-underwater");
  const workSection = document.getElementById("work");
  const expertiseSection = document.getElementById("expertise");
  const solutionsSection = document.getElementById("solutions");
  const proofSection = document.getElementById("hv2-proof");
  const contactSection = document.getElementById("contact");

  const railDots = Array.from(document.querySelectorAll(".hv2-rail-dot"));
  const railLabel = document.getElementById("hv2RailLabel");
  const jumpButtons = Array.from(document.querySelectorAll("[data-jump-beat]"));

  // Ordered discrete page stops across the ENTIRE site:
  //   0..3   : Pinned 3D Ocean Hero (0=Dark, 1=Hero, 2=The Idea, 3=Three Audiences all highlighted at once)
  //   4      : #hv2-split-water ("ONE CREATIVE PARTNER." / "80% CREATIVE. 20% WEIRD. 100% B2B.")
  //   5      : #hv2-underwater ("WE SPEAK TECH. AND HUMAN.")
  //   6..11  : #expertise (6 Marketing Studios)
  //   12..17 : #solutions (6 Solutions)
  //   18     : #work ("Selected Work")
  //   19     : #hv2-proof (Client Logos & Testimonials)
  //   20     : #contact (TTC Footer)
  const HERO_BEATS = [0, 1, 2];
  const HERO_STOP_COUNT = HERO_BEATS.length; // 3

  const PAGE_STOPS = [
    ...HERO_BEATS.map((beat) => ({ type: "hero", beat })),
    { type: "section", el: waterSection, id: "#hv2-split-water" },
    { type: "section", el: humanSection, id: "#hv2-underwater" },
    ...EXPERTISE_STUDIOS.map((_, idx) => ({ type: "expertise", idx, el: expertiseSection })),
    ...SOLUTIONS_ITEMS.map((_, idx) => ({ type: "solutions", idx, el: solutionsSection })),
    { type: "section", el: workSection, id: "#work" },
    { type: "section", el: proofSection, id: "#hv2-proof" },
    { type: "footer", el: contactSection, id: "#contact" },
  ];

  const audSlides = Array.from(document.querySelectorAll(".hv2-aud-slide"));

  let currentStopIdx = 0;
  let activeBeat = -1;
  let isProgrammaticScroll = false;
  let wheelLockUntil = 0;
  let wheelAccum = 0;
  let lastWheelAt = 0;
  let lastWheelDir = 0;
  let lastWheelAbsDelta = 0;
  let v1Sections = null;
  let autoBeatTimer = null;

  function cancelAutoBeat() {
    if (autoBeatTimer !== null) {
      clearTimeout(autoBeatTimer);
      autoBeatTimer = null;
    }
  }

  function scheduleAutoBeatToOne() {
    cancelAutoBeat();
    autoBeatTimer = setTimeout(() => {
      autoBeatTimer = null;
      if (currentStopIdx === 0 && activeBeat === 0 && (window.scrollY || 0) < 40) {
        goToStop(1);
      }
    }, 2000);
  }

  const isStage1ForwardHeld = (stepDir) => {
    if (stepDir <= 0 || currentStopIdx !== 1 || REDUCED_MOTION) return false;
    const state = stages.getHeroCopyState?.();
    if (!state || !state.ready) return true;
    return performance.now() < state.readyAt + 850;
  };

  const isDesktopChoreographed = () => !REDUCED_MOTION && window.innerWidth > 860;

  function getMaxScrollY() {
    return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  }

  function getSectionTop(el) {
    if (!el) return 0;
    return Math.round(el.getBoundingClientRect().top + window.scrollY);
  }

  function getWaterTop() {
    return waterSection ? getSectionTop(waterSection) : window.innerHeight * 6;
  }

  function getStopY(stopIdx) {
    const idx = Math.max(0, Math.min(PAGE_STOPS.length - 1, stopIdx));
    const stop = PAGE_STOPS[idx];
    const vh = window.innerHeight || 800;

    if (stop.type === "hero") {
      if (idx === 0) return 0;
      const span = Math.max(1, (oceanTrack?.offsetHeight || vh * 6) - vh);
      return Math.round((span * (idx + 0.44)) / HERO_STOP_COUNT);
    }

    if (stop.type === "section") {
      return Math.max(0, Math.min(getMaxScrollY(), getSectionTop(stop.el)));
    }

    if (stop.type === "expertise" && stop.el) {
      const top = getSectionTop(stop.el);
      const scrollable = Math.max(1, stop.el.offsetHeight - vh);
      const frac = EXPERTISE_STUDIOS.length > 1 ? stop.idx / (EXPERTISE_STUDIOS.length - 1) : 0;
      return Math.max(0, Math.min(getMaxScrollY(), Math.round(top + scrollable * frac)));
    }

    if (stop.type === "solutions" && stop.el) {
      const top = getSectionTop(stop.el);
      const scrollable = Math.max(1, stop.el.offsetHeight - vh);
      const frac = (stop.idx + 0.35) / SOLUTIONS_ITEMS.length;
      return Math.max(0, Math.min(getMaxScrollY(), Math.round(top + scrollable * Math.min(0.98, frac))));
    }

    if (stop.type === "footer") {
      return getMaxScrollY();
    }

    return 0;
  }

  function findNearestStopForY(y) {
    const waterTop = getWaterTop();
    if (y < waterTop - 24) {
      const vh = window.innerHeight || 800;
      const span = Math.max(1, (oceanTrack?.offsetHeight || vh * 6) - vh);
      const p = Math.max(0, Math.min(1, y / span));
      return Math.min(HERO_STOP_COUNT - 1, Math.floor(p * HERO_STOP_COUNT));
    }
    let bestIdx = HERO_STOP_COUNT;
    let bestDist = Infinity;
    for (let i = HERO_STOP_COUNT; i < PAGE_STOPS.length; i++) {
      const d = Math.abs(getStopY(i) - y);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    return bestIdx;
  }

  function showHeroStop(stopIdx) {
    const stop = PAGE_STOPS[Math.max(0, Math.min(HERO_STOP_COUNT - 1, stopIdx))];
    applyBeat(stop.beat);
  }

  function applyBeat(beatIdx) {
    const b = Math.max(0, Math.min(2, beatIdx));
    if (b === activeBeat) return;
    activeBeat = b;
    const availability = (el, show) => {
      el.inert = !show;
      el.setAttribute("aria-hidden", String(!show));
    };
    document.querySelectorAll(".hv2-stage-layer").forEach((layer, i) => availability(layer, b === i + 1));
    audSlides.forEach((slide) => slide.classList.toggle("is-focused", b >= 3));
    jumpButtons.forEach((btn) => btn.setAttribute("aria-current", Number(btn.dataset.jumpBeat) === b ? "step" : "false"));
    if (railLabel) {
      railLabel.textContent = RAIL_LABELS[b] || "";
      railLabel.style.display = b === 0 ? "" : "none";
      railLabel.setAttribute("aria-label", b === 0 ? "Scroll to illuminate. Next section" : "");
    }

    if (oceanSticky) {
      oceanSticky.classList.remove("is-beat-0", "is-beat-1", "is-beat-2", "is-beat-3", "is-beat-4", "is-beat-5");
      oceanSticky.classList.add(`is-beat-${b}`);
    }

    railDots.forEach((dot, i) => {
      dot.classList.toggle("is-active", i === b);
    });

    stages.oceanStage?.setBeat(b);
  }

  function syncHeaderTheme() {
    const probeY = 48;
    let onLight = false;
    for (let i = 0; i < themedSections.length; i++) {
      const sec = themedSections[i];
      const rect = sec.getBoundingClientRect();
      if (rect.top <= probeY && rect.bottom > probeY) {
        onLight = sec.getAttribute("data-header-theme") === "light";
        break;
      }
    }
    siteHeader?.classList.toggle("is-on-light", onLight);
    siteHeader?.classList.toggle("beyond-ocean", window.scrollY >= getWaterTop() - 64);
    verSwitcher?.classList.toggle("is-on-light", onLight);
  }

  let sequence = 0;
  let bookmarkTimer = null;
  function smoothScrollTo(targetY, duration = 720, onDone = null) {
    if (bookmarkTimer) {
      clearTimeout(bookmarkTimer);
      bookmarkTimer = null;
    }
    const generation = ++sequence;
    const clamped = Math.max(0, Math.min(getMaxScrollY(), targetY));
    if (REDUCED_MOTION) {
      window.scrollTo(0, clamped);
      syncHeaderTheme();
      v1Sections?.sync();
      onDone?.();
      return;
    }
    isProgrammaticScroll = true;
    const startY = window.scrollY || 0;
    const dist = clamped - startY;
    if (Math.abs(dist) < 1) {
      isProgrammaticScroll = false;
      syncHeaderTheme();
      v1Sections?.sync();
      onDone?.();
      return;
    }
    const startTime = performance.now();

    function step(now) {
      if (generation !== sequence) return;
      const p = Math.min(1, (now - startTime) / duration);
      const ease = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      window.scrollTo(0, startY + dist * ease);
      syncHeaderTheme();
      v1Sections?.sync();
      if (p < 1) {
        requestAnimationFrame(step);
      } else {
        window.scrollTo(0, clamped);
        isProgrammaticScroll = false;
        syncHeaderTheme();
        v1Sections?.sync();
        onDone?.();
      }
    }
    requestAnimationFrame(step);
  }

  function goToStop(stopIdx, duration = null) {
    cancelAutoBeat();
    const prevIdx = currentStopIdx;
    const targetIdx = Math.max(0, Math.min(PAGE_STOPS.length - 1, stopIdx));
    const prevStop = PAGE_STOPS[prevIdx];
    const nextStop = PAGE_STOPS[targetIdx];

    const fromHero = prevStop.type === "hero";
    const toHero = nextStop.type === "hero";
    const isCameraTurn = fromHero && toHero && prevStop.beat !== nextStop.beat && (prevStop.beat === 2 || nextStop.beat === 2);
    const sameTrackStep =
      (prevStop.type === "expertise" && nextStop.type === "expertise") ||
      (prevStop.type === "solutions" && nextStop.type === "solutions");

    const dur =
      duration ??
      (isCameraTurn
        ? 760
        : toHero && nextStop.beat === 1 && prevStop.beat === 0
        ? 640
        : fromHero && toHero && prevStop.beat === 2 && nextStop.beat === 2
        ? 440
        : sameTrackStep
        ? 480
        : 680);

    currentStopIdx = targetIdx;
    wheelAccum = 0;
    wheelLockUntil = performance.now() + dur + 80;

    if (toHero) {
      showHeroStop(targetIdx);
      if (fromHero) {
        // Pinned 3D ocean camera owns the visible motion; jump scroll bookmark cleanly
        sequence++;
        if (bookmarkTimer) {
          clearTimeout(bookmarkTimer);
          bookmarkTimer = null;
        }
        isProgrammaticScroll = true;
        window.scrollTo({ top: getStopY(targetIdx), left: 0, behavior: "instant" });
        syncHeaderTheme();
        bookmarkTimer = setTimeout(() => {
          bookmarkTimer = null;
          isProgrammaticScroll = false;
        }, 120);
      } else {
        smoothScrollTo(getStopY(targetIdx), dur);
      }
    } else {
      applyBeat(3);
      smoothScrollTo(getStopY(targetIdx), dur);
    }
  }

  function normalizeWheelDeltaY(e) {
    let dy = e.deltaY;
    if (e.deltaMode === 1) dy *= 34;
    else if (e.deltaMode === 2) dy *= window.innerHeight * 0.85;
    return Math.max(-280, Math.min(280, dy));
  }

  // Native scrollbar / touch / mobile sync
  function handleNativeScrollSync() {
    if (isProgrammaticScroll) return;
    const y = window.scrollY || 0;
    syncHeaderTheme();
    v1Sections?.sync();

    const nearest = findNearestStopForY(y);
    if (nearest !== 0) cancelAutoBeat();
    currentStopIdx = nearest;
    if (nearest < HERO_STOP_COUNT) {
      showHeroStop(nearest);
    } else {
      applyBeat(3);
    }
  }

  window.addEventListener("scroll", handleNativeScrollSync, { passive: true });
  window.addEventListener(
    "resize",
    () => {
      v1Sections?.onResize();
      if (!isProgrammaticScroll && isDesktopChoreographed()) {
        window.scrollTo({ top: getStopY(currentStopIdx), left: 0, behavior: "instant" });
      }
      syncHeaderTheme();
    },
    { passive: true }
  );

  // Unified Responsive Gesture-Accumulating + Inertia-Rejecting Section-Lock Wheel Controller
  window.addEventListener(
    "wheel",
    (e) => {
      if (!isDesktopChoreographed() || e.ctrlKey || e.target.closest?.("#smallNav")) return;
      const dy = normalizeWheelDeltaY(e);
      const absDelta = Math.abs(dy);
      if (absDelta < 1.5) return;
      const dir = dy > 0 ? 1 : -1;
      const now = performance.now();

      e.preventDefault();

      const timeSinceLast = now - lastWheelAt;
      const sameDir = dir === lastWheelDir;
      const prevAbs = lastWheelAbsDelta;
      lastWheelAt = now;
      lastWheelAbsDelta = absDelta;
      lastWheelDir = dir;

      // Reset accumulator on pause or direction reversal
      if (timeSinceLast > 150 || !sameDir) {
        wheelAccum = 0;
      }

      if (now < wheelLockUntil) return;

      // Only reject decaying Mac trackpad momentum tails right after a transition finishes
      const justUnlocked = now - wheelLockUntil < 420;
      const isInertiaTail = justUnlocked && sameDir && timeSinceLast < 95 && absDelta <= prevAbs + 1.5 && absDelta < 34;
      if (isInertiaTail) return;

      wheelAccum += dy;
      if (Math.abs(wheelAccum) < 10) return;

      const stepDir = wheelAccum > 0 ? 1 : -1;
      wheelAccum = 0;
      if (isStage1ForwardHeld(stepDir)) return;
      const nextIdx = currentStopIdx + stepDir;
      if (nextIdx >= 0 && nextIdx < PAGE_STOPS.length) {
        goToStop(nextIdx);
      }
    },
    { passive: false }
  );

  // Keyboard navigation aligned 1:1 to every locked stop
  window.addEventListener("keydown", (e) => {
    if (e.defaultPrevented) return;
    if (!isDesktopChoreographed()) return;
    if (e.target && (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || (e.key === " " && e.target.closest("button,a")))) return;

    const isDown = e.key === "ArrowDown" || e.key === "PageDown" || e.key === " ";
    const isUp = e.key === "ArrowUp" || e.key === "PageUp";

    if (isDown) {
      e.preventDefault();
      if (performance.now() < wheelLockUntil - 100) return;
      if (isStage1ForwardHeld(1)) return;
      if (currentStopIdx < PAGE_STOPS.length - 1) goToStop(currentStopIdx + 1);
    } else if (isUp) {
      e.preventDefault();
      if (performance.now() < wheelLockUntil - 100) return;
      if (currentStopIdx > 0) goToStop(currentStopIdx - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      goToStop(0, 740);
    } else if (e.key === "End") {
      e.preventDefault();
      goToStop(PAGE_STOPS.length - 1, 780);
    }
  });

  // Helper to jump cleanly to any target Y and keep locked stop index synced
  function scrollToFreeY(targetY, duration = 740) {
    const nearest = findNearestStopForY(targetY);
    currentStopIdx = nearest;
    if (nearest < HERO_STOP_COUNT) {
      showHeroStop(nearest);
    } else {
      applyBeat(3);
    }
    wheelLockUntil = performance.now() + duration + 140;
    smoothScrollTo(targetY, duration);
  }

  // Initialize Home v1 #expertise & #solutions interactive controllers
  v1Sections = initV1Sections(scrollToFreeY);

  // Wire Home icon & Toss The Coin logo to always return cleanly to Beat 0 (Opening Screen immediately)
  document.querySelectorAll(".nav-home-link, .brand-mark").forEach((link) => {
    link.addEventListener("click", (e) => {
      const href = link.getAttribute("href") || "";
      if (href === "./index.html" || href === "index.html" || href === "#" || href === "#hv2-ocean") {
        e.preventDefault();
        if (window.location.hash) {
          history.replaceState(null, "", window.location.pathname + window.location.search);
        }
        stages.oceanStage?.setBeat(0, { immediate: true });
        goToStop(0, 680);
      }
    });
  });

  // Wire top-nav Solutions direct link smoothly if anchored locally
  document.querySelectorAll("[data-nav-solutions]").forEach((link) => {
    link.addEventListener("click", (e) => {
      if (!v1Sections?.solutionsTrackEl) return;
      const href = link.getAttribute("href") || "";
      if (!href.startsWith("#")) return;
      e.preventDefault();
      const solStartIdx = PAGE_STOPS.findIndex((s) => s.type === "solutions");
      if (solStartIdx >= 0) goToStop(solStartIdx, 820);
    });
  });

  railLabel?.addEventListener("click", () => {
    if (currentStopIdx < PAGE_STOPS.length - 1) goToStop(currentStopIdx + 1);
  });

  for (const selector of ["#work", "#expertise", "#solutions", "#contact"]) {
    document.querySelectorAll('a[href="' + selector + '"]:not([data-nav-solutions])').forEach((link) => {
      link.addEventListener("click", (e) => {
        const stopIdx = PAGE_STOPS.findIndex((s) => s.id === selector || (selector === "#expertise" && s.type === "expertise") || (selector === "#solutions" && s.type === "solutions"));
        if (stopIdx < 0) return;
        e.preventDefault();
        goToStop(stopIdx, 820);
      });
    });
  }

  // Clickable audience beat buttons
  jumpButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const beat = Number(btn.getAttribute("data-jump-beat"));
      const idx = HERO_BEATS.indexOf(beat);
      if (idx >= 0) goToStop(idx);
    });
  });

  // Mount interactive Section 2 bioluminescent jellyfish over 100B2B.webp
  const manifestSectionEl = document.getElementById("hv2-split-water");
  const manifestCanvasEl = document.getElementById("hv2ManifestJellyCanvas");
  if (manifestSectionEl && manifestCanvasEl) {
    const manifestJelly = createManifestJellyfish({
      sectionEl: manifestSectionEl,
      canvasEl: manifestCanvasEl,
    });
    if (manifestJelly) {
      const mjObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => manifestJelly.setActive(entry.isIntersecting));
        },
        { rootMargin: "200px 0px" }
      );
      mjObserver.observe(manifestSectionEl);
    }
  }

  // Always start cleanly at Beat 0 (Opening Dark Ocean) on page load / refresh unless explicit section hash is provided
  const hash = window.location.hash;
  const hashStopIdx = hash
    ? PAGE_STOPS.findIndex((s) => s.id === hash || (hash === "#expertise" && s.type === "expertise") || (hash === "#solutions" && s.type === "solutions"))
    : -1;

  if (hashStopIdx >= 0) {
    currentStopIdx = hashStopIdx;
    applyBeat(2);
    requestAnimationFrame(() => {
      smoothScrollTo(getStopY(hashStopIdx), 760);
    });
  } else {
    const forceOpening = (allowAuto = false) => {
      if (!allowAuto && currentStopIdx !== 0) return;
      isProgrammaticScroll = true;
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      currentStopIdx = 0;
      showHeroStop(0);
      syncHeaderTheme();
      v1Sections?.sync();
      setTimeout(() => {
        isProgrammaticScroll = false;
      }, 100);
      if (allowAuto) scheduleAutoBeatToOne();
    };
    forceOpening(true);
    requestAnimationFrame(() => forceOpening(false));
    window.addEventListener("load", () => forceOpening(false), { once: true });
    window.addEventListener("pageshow", (e) => {
      if (e.persisted) forceOpening(true);
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  initDropdownNav();
  let heroCopyReady = false;
  let heroCopyReadyAt = 0;
  const stages = initVisualStages((ready) => {
    heroCopyReady = Boolean(ready);
    heroCopyReadyAt = ready ? performance.now() : 0;
  });
  stages.getHeroCopyState = () => ({ ready: heroCopyReady, readyAt: heroCopyReadyAt });
  initScrollEngine(stages);
});

// Extract warm light once, leaving the fine white lines and face neutral.
// Syncs .portrait canvas AND .speak-accent ("TECH. AND HUMAN.") to the exact same frame!
function visor() {
  const img = document.querySelector(".portrait img");
  if (!img || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  function build() {
    const mask = document.createElement("canvas");
    mask.width = img.naturalWidth;
    mask.height = Math.ceil(img.naturalHeight * 0.42);
    const ctx = mask.getContext("2d");
    ctx.drawImage(img, 0, 0);
    const pixels = ctx.getImageData(0, 0, mask.width, mask.height),
      d = pixels.data;
    for (let i = 0; i < d.length; i += 4) {
      const warm = Math.min(d[i] - d[i + 1], d[i] - d[i + 2]);
      d[i + 3] *= Math.max(0, Math.min(1, (warm - 6) / 38));
    }
    ctx.putImageData(pixels, 0, 0);
    img.after(mask);
    const human = img.closest(".human");
    // Attach animation class to BOTH canvas and .speak-accent on the exact same frame
    human.classList.add("is-visor-synced");
    const observer = new IntersectionObserver(
      ([entry]) => human.classList.toggle("is-in-view", entry.isIntersecting),
      { threshold: 0.08 }
    );
    observer.observe(human);
  }
  if (img.naturalWidth) build();
  else img.addEventListener("load", build, { once: true });
}
visor();
