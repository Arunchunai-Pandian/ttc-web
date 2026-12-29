/**
 * Bizcom Studio — Design Outcomes Interactive Module
 * - Header theme sync (.is-on-light over light sections, dark over hero/charcoal/slate)
 * - Section 2: Apple-style monolinear cursive "hello." stroke-draw intro -> copy reveal
 * - Section 3: Full-bleed 3-stage interactive "ONE SYSTEM. THREE SERVICES." accordion
 *   (Overview stack -> Expanded Levels/What-we-do -> Slide toggle to What-we-create)
 * - Scroll-linked reveals & Testimonial prev/next carousel
 */

function initHeaderThemeSync() {
  const header = document.getElementById("siteHeader");
  if (!header) return;
  const themed = Array.from(document.querySelectorAll("[data-header-theme]"));
  const heroTrack = document.getElementById("bzHeroTrack");
  if (!themed.length) return;

  function sync() {
    const probeY = 36;
    const pastHero = heroTrack
      ? heroTrack.getBoundingClientRect().bottom <= 80
      : window.scrollY > window.innerHeight - 80;
    header.classList.toggle("is-past-hero", pastHero);
    let onLight = false;
    for (let i = 0; i < themed.length; i++) {
      const el = themed[i];
      const r = el.getBoundingClientRect();
      if (r.top <= probeY && r.bottom > probeY) {
        onLight = el.getAttribute("data-header-theme") === "light";
        break;
      }
    }
    header.classList.toggle("is-on-light", onLight);
  }

  window.addEventListener("scroll", sync, { passive: true });
  window.addEventListener("resize", sync, { passive: true });
  sync();
}

function initReveals() {
  const root = document.getElementById("bzDesignOutcomes");
  if (!root) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const items = Array.from(root.querySelectorAll("[data-do-reveal]"));
  if (reduced || !("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-revealed"));
    return;
  }
  root.classList.add("is-motion");
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-revealed");
        io.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  items.forEach((el) => io.observe(el));
}

function initAnswerHello() {
  const section = document.getElementById("doAnswerSection");
  const stroke = document.getElementById("doHelloStroke");
  if (!section || !stroke) return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) {
    section.classList.add("is-hello-done");
    return;
  }

  // Exact SVG path length for silky Apple stroke-dashoffset pen writing
  const len = Math.ceil(stroke.getTotalLength ? stroke.getTotalLength() : 2400);
  stroke.style.strokeDasharray = `${len}`;
  stroke.style.strokeDashoffset = `${len}`;

  let played = false;
  function playSequence() {
    if (played) return;
    played = true;
    // Trigger write-on next frame so browser picks up initial dashoffset cleanly
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        section.classList.add("is-hello-drawing");
      });
    });
    // Keep big Apple "hello." permanently visible; cascade editorial copy cleanly below it
    window.setTimeout(() => {
      section.classList.add("is-hello-done");
    }, 1450);
  }

  if (!("IntersectionObserver" in window)) {
    playSequence();
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          playSequence();
          io.unobserve(section);
        }
      });
    },
    { threshold: 0.34 }
  );
  io.observe(section);
}

function initSystemAccordion() {
  const sec = document.getElementById("doSystemSection");
  if (!sec) return;
  const bands = Array.from(sec.querySelectorAll(".do-sys-band"));
  if (!bands.length) return;

  let activeIdx = -1;

  function syncLevelVideos() {
    bands.forEach((band, idx) => {
      const vid = band.querySelector(".do-lvl-video");
      if (!vid) return;
      const isOpen = idx === activeIdx;
      const inLevels = band.getAttribute("data-view") === "levels";
      const activeMedia = band.querySelector(".do-pres-media.is-active .do-lvl-video");
      if (isOpen && inLevels && activeMedia === vid) {
        vid.play().catch(() => {});
      } else {
        vid.pause();
      }
    });
  }

  function setBandView(band, view) {
    if (band.hasAttribute("data-single-stage")) return;
    band.setAttribute("data-view", view);
    const label = band.querySelector("[data-toggle-label]");
    if (label) {
      label.textContent = view === "levels" ? "What we create" : "Levels 1–3";
    }
    band.querySelectorAll("[data-view-btn]").forEach((btn) => {
      const isCur = btn.getAttribute("data-view-btn") === view;
      btn.classList.toggle("is-active", isCur);
      btn.setAttribute("aria-pressed", String(isCur));
    });
    syncLevelVideos();
  }

  function setBandLevel(band, lvlKey) {
    const tabs = Array.from(band.querySelectorAll(".do-pres-tab[data-lvl]"));
    const medias = Array.from(band.querySelectorAll("[data-lvl-media]"));
    const panels = Array.from(band.querySelectorAll("[data-lvl-panel]"));

    tabs.forEach((t) => {
      const selected = t.getAttribute("data-lvl") === lvlKey;
      t.classList.toggle("is-selected", selected);
      t.setAttribute("aria-selected", String(selected));
    });

    medias.forEach((m) => {
      m.classList.toggle("is-active", m.getAttribute("data-lvl-media") === lvlKey);
    });

    panels.forEach((p) => {
      p.classList.toggle("is-active", p.getAttribute("data-lvl-panel") === lvlKey);
    });

    syncLevelVideos();
  }

  function setActiveService(nextIdx) {
    activeIdx = nextIdx;
    sec.setAttribute("data-active", activeIdx < 0 ? "none" : String(activeIdx));

    bands.forEach((band, idx) => {
      const isOpen = idx === activeIdx;
      const isDocked = activeIdx >= 0 && !isOpen;
      band.classList.toggle("is-open", isOpen);
      band.classList.toggle("is-docked", isDocked);

      const head = band.querySelector(".do-band-head");
      const body = band.querySelector(".do-band-body");
      if (head) head.setAttribute("aria-expanded", String(isOpen));
      if (body) body.setAttribute("aria-hidden", String(!isOpen));

      // Presentation always opens to "What we create" first (Level 1 preselected on Stage 2)
      if (isOpen && !band.hasAttribute("data-single-stage")) {
        setBandView(band, "create");
        setBandLevel(band, "0");
      }
    });

    if (activeIdx >= 0) {
      const rect = sec.getBoundingClientRect();
      if (Math.abs(rect.top) > 40) {
        sec.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
    syncLevelVideos();
  }

  bands.forEach((band, idx) => {
    const head = band.querySelector(".do-band-head");
    const closeBtn = band.querySelector("[data-sys-close]");
    const slideToggle = band.querySelector("[data-slide-toggle]");
    const tabBtns = Array.from(band.querySelectorAll(".do-pres-tab[data-lvl]"));

    if (head) {
      head.addEventListener("click", (e) => {
        if (e.target.closest("[data-sys-close]")) return;
        if (activeIdx !== idx) setActiveService(idx);
      });
      head.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          if (activeIdx !== idx) setActiveService(idx);
        }
      });
    }

    if (closeBtn) {
      closeBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        setActiveService(-1);
      });
    }

    if (slideToggle) {
      slideToggle.addEventListener("click", () => {
        const cur = band.getAttribute("data-view") || "create";
        setBandView(band, cur === "levels" ? "create" : "levels");
      });
    }

    band.querySelectorAll("[data-view-btn]").forEach((btn) => {
      btn.addEventListener("click", () => {
        setBandView(band, btn.getAttribute("data-view-btn"));
      });
    });

    tabBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        setBandLevel(band, btn.getAttribute("data-lvl"));
      });
    });
  });

  // Escape key returns smoothly to Stage 1 Overview
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && activeIdx >= 0) {
      setActiveService(-1);
    }
  });
}

function initTestimonials() {
  const quotes = Array.from(document.querySelectorAll(".do-quote"));
  if (quotes.length < 2) return;
  const counter = document.getElementById("doQuoteCounter");
  const prevBtn = document.getElementById("doQuotePrev");
  const nextBtn = document.getElementById("doQuoteNext");
  let idx = 0;

  function show(nextIdx) {
    idx = (nextIdx + quotes.length) % quotes.length;
    quotes.forEach((q, i) => q.classList.toggle("is-active", i === idx));
    if (counter) counter.textContent = `${idx + 1} / ${quotes.length}`;
  }

  prevBtn?.addEventListener("click", () => show(idx - 1));
  nextBtn?.addEventListener("click", () => show(idx + 1));
}

document.addEventListener("DOMContentLoaded", () => {
  initHeaderThemeSync();
  initReveals();
  initAnswerHello();
  initSystemAccordion();
  initTestimonials();
});
