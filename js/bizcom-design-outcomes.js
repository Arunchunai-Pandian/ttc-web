/**
 * Bizcom Studio — Design Outcomes Interactive Module
 * Vanilla JS port of DesignOutcomes-v1-deck-faithful (below the hero):
 * - Header theme sync (.is-on-light over light sections, dark over hero/charcoal/slate)
 * - Scroll-linked reveals for Problem pains & Proof rotating stats
 * - Sticky Services morph bar active-section sync
 * - Service level tabs (Express / Craft / Impact)
 * - Before / After drag comparison slider
 * - Testimonial prev / next carousel
 */

function initHeaderThemeSync() {
  const header = document.getElementById("siteHeader");
  if (!header) return;
  const themed = Array.from(document.querySelectorAll("[data-header-theme]"));
  if (!themed.length) return;

  function sync() {
    const probeY = 36;
    const pastHero = window.scrollY > window.innerHeight - 80;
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

function initProofScroll() {
  const pin = document.getElementById("doProofPin");
  if (!pin) return;
  const arts = Array.from(pin.querySelectorAll(".do-proof-art"));
  const stats = Array.from(pin.querySelectorAll(".do-proof-stat"));
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function setStep(step) {
    arts.forEach((el, i) => el.classList.toggle("is-on", i === step));
    stats.forEach((el, i) => el.classList.toggle("is-on", i === step));
  }

  function update() {
    if (reduced || window.innerWidth < 900) {
      setStep(0);
      return;
    }
    const r = pin.getBoundingClientRect();
    const scrollable = Math.max(1, r.height - window.innerHeight);
    const progress = Math.max(0, Math.min(1, -r.top / scrollable));
    const step = Math.min(2, Math.floor(progress * 3));
    setStep(step);
  }

  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update, { passive: true });
  update();
}

function initServicesBarAndTabs() {
  const barLinks = Array.from(document.querySelectorAll("[data-do-bar-link]"));
  const blocks = Array.from(document.querySelectorAll(".do-svc-block[id]"));

  if (barLinks.length && blocks.length && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          barLinks.forEach((link) => {
            const active = link.getAttribute("data-do-bar-link") === id;
            link.classList.toggle("is-active", active);
            if (active) link.setAttribute("aria-current", "true");
            else link.removeAttribute("aria-current");
          });
        });
      },
      { rootMargin: "-42% 0px -50% 0px" }
    );
    blocks.forEach((b) => io.observe(b));
  }

  document.querySelectorAll("[data-do-tabs]").forEach((group) => {
    const svcId = group.getAttribute("data-do-tabs");
    const tabs = Array.from(group.querySelectorAll("[role='tab']"));
    const panels = Array.from(document.querySelectorAll(`[data-do-panel-group='${svcId}']`));
    tabs.forEach((tab, idx) => {
      tab.addEventListener("click", () => {
        tabs.forEach((t, i) => {
          const on = i === idx;
          t.classList.toggle("is-active", on);
          t.setAttribute("aria-selected", String(on));
        });
        panels.forEach((p, i) => p.classList.toggle("is-active", i === idx));
      });
    });
  });

  document.querySelectorAll(".do-compare").forEach((fig) => {
    const range = fig.querySelector(".do-compare-range");
    if (!range) return;
    range.addEventListener("input", () => {
      fig.style.setProperty("--pos", `${range.value}%`);
    });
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
    initServicesBarAndTabs();
    initTestimonials();
  });
