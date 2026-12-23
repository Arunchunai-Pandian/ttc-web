/**
 * Solutions Page — Dropdown Navigation, Header Theme Sync & Smooth Jump Pills
 */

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

function initHeaderAndJumpSync() {
  const siteHeader = document.getElementById("siteHeader");
  const themedSections = Array.from(document.querySelectorAll("[data-header-theme]"));
  const jumpPills = Array.from(document.querySelectorAll("[data-sol-jump]"));
  const solutionRows = Array.from(document.querySelectorAll(".sol-row[id]"));

  function syncHeaderTheme() {
    const probeY = 48;
    let onLight = true;
    for (let i = 0; i < themedSections.length; i++) {
      const sec = themedSections[i];
      const rect = sec.getBoundingClientRect();
      if (rect.top <= probeY && rect.bottom > probeY) {
        onLight = sec.getAttribute("data-header-theme") === "light";
        break;
      }
    }
    siteHeader?.classList.toggle("is-on-light", onLight);
  }

  jumpPills.forEach((pill) => {
    pill.addEventListener("click", (e) => {
      const targetId = pill.getAttribute("data-sol-jump");
      const targetEl = targetId ? document.getElementById(targetId) : null;
      if (!targetEl) return;
      e.preventDefault();
      jumpPills.forEach((p) => p.classList.toggle("is-active", p === pill));
      targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  if (solutionRows.length && jumpPills.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          jumpPills.forEach((p) => p.classList.toggle("is-active", p.getAttribute("data-sol-jump") === id));
        });
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: 0.01 }
    );
    solutionRows.forEach((row) => io.observe(row));
  }

  window.addEventListener("scroll", syncHeaderTheme, { passive: true });
  window.addEventListener("resize", syncHeaderTheme, { passive: true });
  syncHeaderTheme();
}

function initPrismHeroBridge() {
  const track = document.getElementById("solHeroTrack");
  const hero = document.querySelector(".sol-hero");
  const frame = document.getElementById("solPrismFrame");
  if (!hero || !frame) return;

  const smoothstep = (a, b, x) => {
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };

  let lastSpread = -1;
  function syncPrismScroll(immediate = false) {
    if (!frame.contentWindow) return;
    let spread = 1;
    if (track) {
      const rect = track.getBoundingClientRect();
      const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, -rect.top / maxScroll));
      // Hold 1 (0 -> 0.45): pieces pop out smoothly from regular portrait (0 -> 1)
      // Hold 2 (0.45 -> 1.0): pieces stay out, floating & animating before releasing
      spread = p <= 0.02 ? 0 : smoothstep(0.02, 0.45, p);
    }
    if (!immediate && Math.abs(spread - lastSpread) < 0.002) return;
    lastSpread = spread;
    frame.contentWindow.postMessage(
      { type: "ttc-prism-scroll", spread, immediate },
      "*"
    );
  }

  frame.addEventListener("load", () => syncPrismScroll(true));
  window.addEventListener("scroll", () => syncPrismScroll(false), { passive: true });
  window.addEventListener("resize", () => syncPrismScroll(true), { passive: true });
  syncPrismScroll(true);

  hero.addEventListener(
    "pointermove",
    (e) => {
      if (!frame.contentWindow) return;
      const rect = frame.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      frame.contentWindow.postMessage(
        {
          type: "ttc-prism-pointer",
          nx: (e.clientX - rect.left) / rect.width,
          ny: (e.clientY - rect.top) / rect.height,
        },
        "*"
      );
    },
    { passive: true }
  );

  hero.addEventListener("pointerleave", () => {
    frame.contentWindow?.postMessage({ type: "ttc-prism-leave" }, "*");
  });
}

function mountSolutionGlyphs() {
  const rows = Array.from(document.querySelectorAll(".sol-row"));
  if (!rows.length) return;

  const motifs = [
    // Half-moons + circles (official TTC glyph set)
    '<svg class="sol-row-glyph" xmlns="http://www.w3.org/2000/svg" viewBox="362 484 490 246" aria-hidden="true">' +
      '<path d="M479.28,726.89l-18.15-1.85c-54.61-11.25-95.68-59.9-95.68-118.22s41.07-106.97,95.68-118.22l18.15-1.84V726.89Z" fill="none" stroke="currentColor" stroke-width="1.8" />' +
      '<path d="M602.21,726.89l-18.15-1.85c-54.61-11.25-95.69-59.9-95.69-118.22s41.08-106.97,95.69-118.22l18.15-1.84V726.89Z" fill="none" stroke="currentColor" stroke-width="1.8" />' +
      '<circle cx="668.89" cy="546.03" r="57.75" fill="none" stroke="currentColor" stroke-width="1.8" />' +
      '<circle cx="789.42" cy="546.03" r="57.75" fill="none" stroke="currentColor" stroke-width="1.8" />' +
      '<circle cx="668.89" cy="669.13" r="57.75" fill="none" stroke="currentColor" stroke-width="1.8" />' +
      '<circle cx="789.42" cy="669.13" r="57.75" fill="none" stroke="currentColor" stroke-width="1.8" />' +
    '</svg>',
    // 2x2 diagonal arrows (official TTC glyph set — square 1:1 viewBox)
    '<svg class="sol-row-glyph sol-row-glyph-square" xmlns="http://www.w3.org/2000/svg" viewBox="861 485 248 246" aria-hidden="true">' +
      '<path d="M970.64,488.28h-86.56c-5.77,0-9.62,3.85-9.62,9.62s3.85,9.61,9.62,9.61h63.48l-79.83,79.83c-3.85,3.85-3.85,9.62,0,13.47,1.92,1.92,3.85,2.88,6.73,2.88s4.81-.96,6.74-2.88l79.82-79.83v63.48c0,5.77,3.85,9.61,9.62,9.61s9.62-3.84,9.62-9.61v-86.56C980.26,492.13,976.41,488.28,970.64,488.28" fill="none" stroke="currentColor" stroke-width="1.8" />' +
      '<path d="M1095.36,488.28h-86.56c-5.77,0-9.62,3.85-9.62,9.62s3.85,9.61,9.62,9.61h63.47l-79.82,79.83c-3.85,3.85-3.85,9.62,0,13.47,1.92,1.92,3.84,2.88,6.73,2.88s4.81-.96,6.73-2.88l79.83-79.83v63.48c0,5.77,3.85,9.61,9.62,9.61s9.61-3.84,9.61-9.61v-86.56C1104.97,492.13,1101.13,488.28,1095.36,488.28" fill="none" stroke="currentColor" stroke-width="1.8" />' +
      '<path d="M970.64,611.38h-86.56c-5.77,0-9.62,3.85-9.62,9.62s3.85,9.61,9.62,9.61h63.48l-79.83,79.83c-3.85,3.85-3.85,9.62,0,13.47,1.92,1.92,3.85,2.88,6.73,2.88s4.81-.96,6.74-2.88l79.82-79.83v63.48c0,5.77,3.85,9.61,9.62,9.61s9.62-3.84,9.62-9.61v-86.56C980.26,615.23,976.41,611.38,970.64,611.38" fill="none" stroke="currentColor" stroke-width="1.8" />' +
      '<path d="M1095.36,611.38h-86.56c-5.77,0-9.62,3.85-9.62,9.62s3.85,9.61,9.62,9.61h63.47l-79.82,79.83c-3.85,3.85-3.85,9.62,0,13.47,1.92,1.92,3.84,2.88,6.73,2.88s4.81-.96,6.73-2.88l79.83-79.83v63.48c0,5.77,3.85,9.61,9.62,9.61s9.61-3.84,9.61-9.61v-86.56C1104.97,615.23,1101.13,611.38,1095.36,611.38" fill="none" stroke="currentColor" stroke-width="1.8" />' +
    '</svg>',
    // Circles + arrows pair
    '<svg class="sol-row-glyph" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 850 410" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">' +
      '<circle cx="102" cy="102" r="99" />' +
      '<circle cx="307" cy="102" r="99" />' +
      '<circle cx="102" cy="307" r="99" />' +
      '<circle cx="307" cy="307" r="99" />' +
      '<path d="M431 174L568 37H456a16 16 0 0 1 0-32h151q16 0 16 16v151a16 16 0 0 1-32 0V60L454 197a16 16 0 0 1-23-23Z" />' +
      '<path d="M641 174L778 37H666a16 16 0 0 1 0-32h151q16 0 16 16v151a16 16 0 0 1-32 0V60L664 197a16 16 0 0 1-23-23Z" />' +
      '<path d="M431 379L568 242H456a16 16 0 0 1 0-32h151q16 0 16 16v151a16 16 0 0 1-32 0V265L454 402a16 16 0 0 1-23-23Z" />' +
      '<path d="M641 379L778 242H666a16 16 0 0 1 0-32h151q16 0 16 16v151a16 16 0 0 1-32 0V265L664 402a16 16 0 0 1-23-23Z" />' +
    '</svg>',
  ];

  rows.forEach((row, i) => {
    if (row.querySelector(".sol-row-glyph")) return;
    row.insertAdjacentHTML("afterbegin", motifs[i % motifs.length]);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initDropdownNav();
  initHeaderAndJumpSync();
  mountSolutionGlyphs();
  initPrismHeroBridge();
});
