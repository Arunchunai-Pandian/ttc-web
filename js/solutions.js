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
  const hero = document.querySelector(".sol-hero");
  const frame = document.getElementById("solPrismFrame");
  if (!hero || !frame) return;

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

document.addEventListener("DOMContentLoaded", () => {
  initDropdownNav();
  initHeaderAndJumpSync();
  initPrismHeroBridge();
});
