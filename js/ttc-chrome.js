/* ==========================================================================
   Toss The Coin (TTC) — Shared Global Header Mount
   Single source of truth for the official TTC fixed navigation bar,
   monochrome grey-ladder dropdowns, and lowercase SVG wordmark across all pages.
   Runs synchronously at parse time so page modules find #siteHeader immediately
   with zero layout shift or FOUC.
   ========================================================================== */
(function () {
  var header = document.getElementById("siteHeader");
  if (!header) return;

  var file = (window.location.pathname.split("/").pop() || "index.html").toLowerCase();
  if (!file || file.indexOf(".html") === -1) file = "index.html";

  var STUDIO_FILES = [
    "branding-studio.html",
    "ray-ai-studio.html",
    "experience-studio.html",
    "creative-content-studio.html",
    "ai-seo-visibility.html",
    "bizcom-studio.html",
  ];
  var RESOURCE_FILES = ["headsup.html", "case-studies.html", "events.html"];
  var STORY_FILES = ["about-us.html", "leadership.html"];

  var isStudio = STUDIO_FILES.indexOf(file) !== -1;
  var isResource = RESOURCE_FILES.indexOf(file) !== -1;
  var isStory = STORY_FILES.indexOf(file) !== -1;

  function activeCls(target) {
    return file === target ? " is-active" : "";
  }
  function currentAttr(target) {
    return file === target ? ' aria-current="page"' : "";
  }

  header.innerHTML =
    '<nav class="top-text-nav" aria-label="Primary Navigation">' +
      '<ul class="nav-list">' +
        '<li class="nav-item nav-home-item">' +
          '<a href="./index.html" class="nav-link nav-home-link' + activeCls("index.html") + '" aria-label="Home" title="Home"' + currentAttr("index.html") + '>' +
            '<svg class="nav-home-icon" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
              '<path d="M3 10.5L12 3l9 7.5" />' +
              '<path d="M5.5 9.5V20h13V9.5" />' +
              '<path d="M9.5 20v-6h5v6" />' +
            '</svg>' +
          '</a>' +
        '</li>' +

        '<li class="nav-item has-dropdown" data-dropdown="marketing-studio">' +
          '<button type="button" class="nav-link nav-dropdown-trigger' + (isStudio ? " is-active" : "") + '" aria-expanded="false" aria-haspopup="true" aria-controls="ddMarketingStudio">' +
            '<span>Marketing Studios</span>' +
            '<svg class="nav-caret" viewBox="0 0 10 6" width="8" height="5" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" /></svg>' +
          '</button>' +
          '<div class="nav-dropdown nav-dd-purple" id="ddMarketingStudio" role="menu">' +
            '<a href="./branding-studio.html" class="nav-dd-link' + activeCls("branding-studio.html") + '" role="menuitem"' + currentAttr("branding-studio.html") + '><span>Branding Studio</span><span class="nav-dd-arrow" aria-hidden="true">&rarr;</span></a>' +
            '<a href="./ray-ai-studio.html" class="nav-dd-link' + activeCls("ray-ai-studio.html") + '" role="menuitem"' + currentAttr("ray-ai-studio.html") + '><span>Ray-AI Studio</span><span class="nav-dd-arrow" aria-hidden="true">&rarr;</span></a>' +
            '<a href="./experience-studio.html" class="nav-dd-link' + activeCls("experience-studio.html") + '" role="menuitem"' + currentAttr("experience-studio.html") + '><span>Experience Studio</span><span class="nav-dd-arrow" aria-hidden="true">&rarr;</span></a>' +
            '<a href="./creative-content-studio.html" class="nav-dd-link' + activeCls("creative-content-studio.html") + '" role="menuitem"' + currentAttr("creative-content-studio.html") + '><span>Creative Content Studio</span><span class="nav-dd-arrow" aria-hidden="true">&rarr;</span></a>' +
            '<a href="./ai-seo-visibility.html" class="nav-dd-link' + activeCls("ai-seo-visibility.html") + '" role="menuitem"' + currentAttr("ai-seo-visibility.html") + '><span>AI SEO Visibility</span><span class="nav-dd-arrow" aria-hidden="true">&rarr;</span></a>' +
            '<a href="./bizcom-studio.html" class="nav-dd-link' + activeCls("bizcom-studio.html") + '" role="menuitem"' + currentAttr("bizcom-studio.html") + '><span>Bizcom Studio</span><span class="nav-dd-arrow" aria-hidden="true">&rarr;</span></a>' +
          '</div>' +
        '</li>' +

        '<li class="nav-item">' +
          '<a href="./solutions.html" class="nav-link' + activeCls("solutions.html") + '"' + currentAttr("solutions.html") + '>Solutions</a>' +
        '</li>' +

        '<li class="nav-item has-dropdown" data-dropdown="resources">' +
          '<button type="button" class="nav-link nav-dropdown-trigger' + (isResource ? " is-active" : "") + '" aria-expanded="false" aria-haspopup="true" aria-controls="ddResources">' +
            '<span>Resources</span>' +
            '<svg class="nav-caret" viewBox="0 0 10 6" width="8" height="5" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" /></svg>' +
          '</button>' +
          '<div class="nav-dropdown nav-dd-green" id="ddResources" role="menu">' +
            '<a href="./headsup.html" class="nav-dd-link' + activeCls("headsup.html") + '" role="menuitem"' + currentAttr("headsup.html") + '><span>Heads Up</span><span class="nav-dd-arrow" aria-hidden="true">&rarr;</span></a>' +
            '<a href="./case-studies.html" class="nav-dd-link' + activeCls("case-studies.html") + '" role="menuitem"' + currentAttr("case-studies.html") + '><span>Case Studies</span><span class="nav-dd-arrow" aria-hidden="true">&rarr;</span></a>' +
            '<a href="./events.html" class="nav-dd-link' + activeCls("events.html") + '" role="menuitem"' + currentAttr("events.html") + '><span>Events</span><span class="nav-dd-arrow" aria-hidden="true">&rarr;</span></a>' +
          '</div>' +
        '</li>' +

        '<li class="nav-item has-dropdown" data-dropdown="our-story">' +
          '<button type="button" class="nav-link nav-dropdown-trigger' + (isStory ? " is-active" : "") + '" aria-expanded="false" aria-haspopup="true" aria-controls="ddOurStory">' +
            '<span>Our Story</span>' +
            '<svg class="nav-caret" viewBox="0 0 10 6" width="8" height="5" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" /></svg>' +
          '</button>' +
          '<div class="nav-dropdown nav-dd-orange" id="ddOurStory" role="menu">' +
            '<a href="./about-us.html" class="nav-dd-link' + activeCls("about-us.html") + '" role="menuitem"' + currentAttr("about-us.html") + '><span>About Us</span><span class="nav-dd-arrow" aria-hidden="true">&rarr;</span></a>' +
            '<a href="./leadership.html" class="nav-dd-link' + activeCls("leadership.html") + '" role="menuitem"' + currentAttr("leadership.html") + '><span>Leadership Team</span><span class="nav-dd-arrow" aria-hidden="true">&rarr;</span></a>' +
          '</div>' +
        '</li>' +

        '<li class="nav-item">' +
          '<a href="./investors.html" class="nav-link' + activeCls("investors.html") + '"' + currentAttr("investors.html") + '>Investors</a>' +
        '</li>' +

        '<li class="nav-item">' +
          '<a href="./contact.html" class="nav-link' + activeCls("contact.html") + '"' + currentAttr("contact.html") + '>Contact</a>' +
        '</li>' +
      '</ul>' +
    '</nav>' +

    '<div class="header-right">' +
      '<a href="./experience-studio.html#works" class="nav-link nav-works-link">Works</a>' +
      '<span class="header-right-sep" aria-hidden="true"></span>' +
      '<a href="./index.html" class="site-logo" aria-label="Toss The Coin — Home">' +
        '<svg class="ttc-logo-svg" xmlns="http://www.w3.org/2000/svg" viewBox="175 55 524 73" role="img" aria-hidden="true">' +
          '<polygon class="ttc-ink" points="186.65 57.91 186.65 75.78 177.94 75.78 177.94 81.28 186.65 81.28 186.65 124.82 193.07 124.82 193.07 81.28 202.69 81.28 202.69 75.78 193.07 75.78 193.07 57.91 186.65 57.91" />' +
          '<path class="ttc-coin" d="M230.43,79.45c5.89,0,10.77,2.19,14.64,6.56,3.52,3.99,5.28,8.71,5.28,14.16s-1.86,10.26-5.58,14.36c-2.29,2.52-4.62,3.75-5.09,4-4.3,2.29-8.33,2.21-9.99,2.15-1.55-.05-4.93-.21-8.63-2.2-.46-.24-2.75-1.46-5.01-3.95-3.72-4.1-5.58-8.88-5.58-14.36s1.76-10.14,5.28-14.13c3.87-4.4,8.76-6.6,14.67-6.6" />' +
          '<path class="ttc-ink" d="M230.9,74.21c7.5,0,13.72,2.72,18.65,8.15,4.48,4.95,6.72,10.82,6.72,17.59s-2.37,12.75-7.1,17.84c-4.74,5.09-10.83,7.63-18.27,7.63s-13.58-2.54-18.32-7.63c-4.74-5.09-7.1-11.03-7.1-17.84s2.24-12.59,6.72-17.54c4.93-5.46,11.16-8.19,18.7-8.19M230.87,80.34c-5.21,0-9.69,1.92-13.43,5.77-3.74,3.85-5.61,8.5-5.61,13.96,0,3.52.85,6.8,2.56,9.85,1.71,3.04,4.01,5.39,6.92,7.05,2.9,1.66,6.09,2.48,9.57,2.48s6.66-.83,9.57-2.48c2.9-1.66,5.21-4.01,6.92-7.05,1.71-3.04,2.56-6.32,2.56-9.85,0-5.46-1.88-10.12-5.64-13.96-3.76-3.85-8.23-5.77-13.41-5.77" />' +
          '<polygon class="ttc-ink" points="186.41 58.91 192.67 58.91 192.67 77 202.61 77 202.61 82.41 192.67 82.41 192.67 125.69 186.41 125.69 186.41 82.41 177.86 82.41 177.86 77 186.41 77 186.41 58.91" />' +
          '<path class="ttc-ink" d="M288.7,80.92l-4.03,4.16c-3.35-3.25-6.63-4.88-9.83-4.88-2.03,0-3.78.67-5.23,2.01-1.45,1.34-2.18,2.91-2.18,4.7,0,1.58.6,3.09,1.79,4.52,1.2,1.46,3.71,3.18,7.54,5.15,4.66,2.42,7.83,4.74,9.51,6.98,1.64,2.27,2.47,4.82,2.47,7.65,0,4-1.4,7.39-4.21,10.16-2.81,2.77-6.32,4.16-10.53,4.16-2.81,0-5.49-.61-8.05-1.84-2.55-1.22-4.67-2.91-6.34-5.06l3.94-4.48c3.2,3.61,6.59,5.42,10.18,5.42,2.51,0,4.65-.81,6.41-2.42,1.76-1.61,2.65-3.51,2.65-5.68,0-1.79-.58-3.39-1.75-4.79-1.17-1.37-3.8-3.1-7.89-5.19-4.4-2.27-7.39-4.51-8.97-6.71-1.58-2.21-2.38-4.73-2.38-7.56,0-3.7,1.26-6.77,3.79-9.22,2.53-2.45,5.72-3.67,9.57-3.67,4.48,0,8.99,2.19,13.54,6.58" />' +
          '<path class="ttc-ink" d="M324.32,80.88l-4.03,4.16c-3.35-3.25-6.63-4.88-9.83-4.88-2.03,0-3.78.67-5.23,2.01-1.45,1.34-2.18,2.91-2.18,4.7,0,1.58.6,3.09,1.79,4.52,1.2,1.46,3.71,3.18,7.54,5.15,4.66,2.42,7.83,4.74,9.51,6.98,1.64,2.27,2.47,4.82,2.47,7.65,0,4-1.4,7.39-4.21,10.16-2.81,2.77-6.32,4.16-10.53,4.16-2.81,0-5.49-.61-8.05-1.84-2.55-1.22-4.67-2.91-6.34-5.06l3.94-4.48c3.2,3.61,6.59,5.42,10.18,5.42,2.51,0,4.65-.81,6.41-2.42,1.76-1.61,2.65-3.51,2.65-5.68,0-1.79-.58-3.39-1.75-4.79-1.17-1.37-3.8-3.1-7.89-5.19-4.4-2.27-7.39-4.51-8.97-6.71-1.58-2.21-2.38-4.73-2.38-7.56,0-3.7,1.26-6.77,3.79-9.22,2.53-2.45,5.72-3.67,9.57-3.67,4.48,0,8.99,2.19,13.54,6.58" />' +
          '<polygon class="ttc-ink" points="363.55 58.79 369.81 58.79 369.81 76.88 379.75 76.88 379.75 82.29 369.81 82.29 369.81 125.57 363.55 125.57 363.55 82.29 355 82.29 355 76.88 363.55 76.88 363.55 58.79" />' +
          '<path class="ttc-ink" d="M388.7,58.22h6.27v27.52c2.53-3.34,5.32-5.84,8.37-7.5,3.04-1.66,6.34-2.48,9.89-2.48s6.87.92,9.69,2.78c2.82,1.85,4.9,4.33,6.24,7.45,1.34,3.12,2.01,8.01,2.01,14.66v25.06h-6.27v-23.23c0-5.61-.22-9.35-.67-11.23-.78-3.22-2.19-5.65-4.23-7.27-2.04-1.63-4.72-2.44-8.03-2.44-3.79,0-7.18,1.25-10.18,3.76-3,2.51-4.98,5.61-5.93,9.31-.6,2.39-.9,6.8-.9,13.25v17.86h-6.27V58.22Z" />' +
          '<path class="ttc-ink" d="M480.82,108.19l5.28,2.78c-1.73,3.4-3.73,6.15-6,8.24-2.27,2.09-4.82,3.68-7.66,4.77-2.84,1.09-6.05,1.63-9.63,1.63-7.94,0-14.16-2.6-18.64-7.81-4.48-5.21-6.72-11.09-6.72-17.66,0-6.18,1.9-11.68,5.69-16.51,4.81-6.15,11.24-9.22,19.31-9.22s14.93,3.15,19.89,9.44c3.52,4.44,5.32,10,5.38,16.65h-43.82c.12,5.66,1.93,10.29,5.42,13.91,3.49,3.62,7.81,5.43,12.95,5.43,2.48,0,4.89-.43,7.24-1.29,2.34-.86,4.34-2.01,5.98-3.43,1.64-1.43,3.42-3.73,5.33-6.91M480.82,95.07c-.84-3.34-2.05-6.01-3.65-8.01-1.6-2-3.71-3.61-6.34-4.83-2.63-1.22-5.39-1.84-8.29-1.84-4.78,0-8.89,1.54-12.32,4.61-2.51,2.24-4.41,5.59-5.69,10.07h36.3Z" />' +
          '<path class="ttc-ink" d="M570.2,85.73l-4.97,3.09c-4.29-5.7-10.15-8.55-17.57-8.55-5.93,0-10.85,1.91-14.77,5.72-3.92,3.81-5.88,8.45-5.88,13.9,0,3.55.9,6.89,2.7,10.01,1.8,3.13,4.28,5.56,7.42,7.29,3.14,1.73,6.67,2.59,10.57,2.59,7.15,0,12.99-2.85,17.52-8.55l4.97,3.27c-2.33,3.51-5.45,6.22-9.38,8.16-3.93,1.93-8.39,2.9-13.41,2.9-7.7,0-14.08-2.45-19.15-7.34-5.07-4.89-7.61-10.85-7.61-17.86,0-4.71,1.19-9.09,3.56-13.14,2.37-4.04,5.63-7.2,9.78-9.47,4.15-2.27,8.79-3.4,13.92-3.4,3.22,0,6.33.49,9.33,1.48,3,.98,5.54,2.27,7.63,3.85,2.09,1.58,3.86,3.6,5.33,6.04" />' +
          '<path class="ttc-coin" d="M599.63,79.56c5.89,0,10.77,2.19,14.64,6.56,3.52,3.99,5.28,8.71,5.28,14.16s-1.86,10.26-5.58,14.36c-2.29,2.52-4.62,3.75-5.09,4-4.3,2.29-8.33,2.21-9.99,2.15-1.55-.05-4.93-.21-8.63-2.2-.46-.24-2.75-1.46-5.01-3.95-3.72-4.1-5.58-8.88-5.58-14.36s1.76-10.14,5.28-14.13c3.87-4.4,8.76-6.6,14.67-6.6" />' +
          '<path class="ttc-ink" d="M599.92,74.37c7.5,0,13.72,2.72,18.65,8.15,4.48,4.95,6.72,10.82,6.72,17.59s-2.37,12.75-7.1,17.84c-4.74,5.09-10.83,7.63-18.27,7.63s-13.58-2.54-18.32-7.63c-4.74-5.09-7.1-11.03-7.1-17.84s2.24-12.59,6.72-17.54c4.93-5.46,11.16-8.19,18.7-8.19M599.89,80.5c-5.21,0-9.69,1.92-13.43,5.77-3.74,3.85-5.61,8.5-5.61,13.96,0,3.52.85,6.8,2.56,9.85,1.71,3.04,4.01,5.39,6.92,7.05,2.9,1.66,6.09,2.48,9.57,2.48s6.66-.83,9.57-2.48c2.9-1.66,5.21-4.01,6.92-7.05,1.71-3.04,2.56-6.32,2.56-9.85,0-5.46-1.88-10.12-5.64-13.96-3.76-3.85-8.23-5.77-13.41-5.77" />' +
          '<path class="ttc-ink" d="M635.62,57.11c1.43,0,2.64.51,3.65,1.52,1.01,1.01,1.52,2.24,1.52,3.67s-.51,2.61-1.52,3.63c-1.01,1.01-2.23,1.52-3.65,1.52s-2.6-.51-3.61-1.52c-1.01-1.01-1.51-2.22-1.51-3.63s.5-2.66,1.51-3.67,2.21-1.52,3.61-1.52M632.51,77.16h6.27v48.69h-6.27v-48.69Z" />' +
          '<path class="ttc-ink" d="M651.57,76.75h6.27v8.73c2.51-3.34,5.28-5.84,8.32-7.5,3.04-1.66,6.36-2.48,9.94-2.48s6.87.92,9.69,2.78c2.82,1.85,4.9,4.34,6.24,7.47,1.34,3.13,2.01,8.01,2.01,14.64v25.06h-6.27v-23.23c0-5.61-.23-9.35-.7-11.23-.73-3.22-2.12-5.65-4.18-7.27-2.06-1.63-4.74-2.44-8.06-2.44-3.79,0-7.18,1.25-10.18,3.76-3,2.5-4.98,5.61-5.93,9.31-.6,2.42-.9,6.83-.9,13.25v17.86h-6.27v-48.69Z" />' +
        '</svg>' +
      '</a>' +
    '</div>';
  if (header) {
    // existing header mount stays untouched; footer mount runs below on DOMContentLoaded
  }
})();

/* ==========================================================================
   Toss The Coin (TTC) — Shared Editorial Video-Masked Footer
   Upgrades every .ttc-cta-section to the 2-column layout with footervideo_2.mp4
   rotated 90deg, greyscale, 30% opacity on charcoal clipped inside "Worth Experiencing."
   ========================================================================== */
(function () {
  function mountSharedFooter() {
    var sections = document.querySelectorAll(".ttc-cta-section");
    if (!sections.length) return;

    var logoMarkup =
      '<svg class="ttc-ft-wordmark" xmlns="http://www.w3.org/2000/svg" viewBox="175 55 524 73" role="img" aria-label="toss the coin">' +
        '<polygon fill="#ffffff" points="186.65 57.91 186.65 75.78 177.94 75.78 177.94 81.28 186.65 81.28 186.65 124.82 193.07 124.82 193.07 81.28 202.69 81.28 202.69 75.78 193.07 75.78 193.07 57.91 186.65 57.91" />' +
        '<path fill="#fab515" d="M230.43,79.45c5.89,0,10.77,2.19,14.64,6.56,3.52,3.99,5.28,8.71,5.28,14.16s-1.86,10.26-5.58,14.36c-2.29,2.52-4.62,3.75-5.09,4-4.3,2.29-8.33,2.21-9.99,2.15-1.55-.05-4.93-.21-8.63-2.2-.46-.24-2.75-1.46-5.01-3.95-3.72-4.1-5.58-8.88-5.58-14.36s1.76-10.14,5.28-14.13c3.87-4.4,8.76-6.6,14.67-6.6" />' +
        '<path fill="#ffffff" d="M230.9,74.21c7.5,0,13.72,2.72,18.65,8.15,4.48,4.95,6.72,10.82,6.72,17.59s-2.37,12.75-7.1,17.84c-4.74,5.09-10.83,7.63-18.27,7.63s-13.58-2.54-18.32-7.63c-4.74-5.09-7.1-11.03-7.1-17.84s2.24-12.59,6.72-17.54c4.93-5.46,11.16-8.19,18.7-8.19M230.87,80.34c-5.21,0-9.69,1.92-13.43,5.77-3.74,3.85-5.61,8.5-5.61,13.96,0,3.52.85,6.8,2.56,9.85,1.71,3.04,4.01,5.39,6.92,7.05,2.9,1.66,6.09,2.48,9.57,2.48s6.66-.83,9.57-2.48c2.9-1.66,5.21-4.01,6.92-7.05,1.71-3.04,2.56-6.32,2.56-9.85,0-5.46-1.88-10.12-5.64-13.96-3.76-3.85-8.23-5.77-13.41-5.77" />' +
        '<polygon fill="#ffffff" points="186.41 58.91 192.67 58.91 192.67 77 202.61 77 202.61 82.41 192.67 82.41 192.67 125.69 186.41 125.69 186.41 82.41 177.86 82.41 177.86 77 186.41 77 186.41 58.91" />' +
        '<path fill="#ffffff" d="M288.7,80.92l-4.03,4.16c-3.35-3.25-6.63-4.88-9.83-4.88-2.03,0-3.78.67-5.23,2.01-1.45,1.34-2.18,2.91-2.18,4.7,0,1.58.6,3.09,1.79,4.52,1.2,1.46,3.71,3.18,7.54,5.15,4.66,2.42,7.83,4.74,9.51,6.98,1.64,2.27,2.47,4.82,2.47,7.65,0,4-1.4,7.39-4.21,10.16-2.81,2.77-6.32,4.16-10.53,4.16-2.81,0-5.49-.61-8.05-1.84-2.55-1.22-4.67-2.91-6.34-5.06l3.94-4.48c3.2,3.61,6.59,5.42,10.18,5.42,2.51,0,4.65-.81,6.41-2.42,1.76-1.61,2.65-3.51,2.65-5.68,0-1.79-.58-3.39-1.75-4.79-1.17-1.37-3.8-3.1-7.89-5.19-4.4-2.27-7.39-4.51-8.97-6.71-1.58-2.21-2.38-4.73-2.38-7.56,0-3.7,1.26-6.77,3.79-9.22,2.53-2.45,5.72-3.67,9.57-3.67,4.48,0,8.99,2.19,13.54,6.58" />' +
        '<path fill="#ffffff" d="M324.32,80.88l-4.03,4.16c-3.35-3.25-6.63-4.88-9.83-4.88-2.03,0-3.78.67-5.23,2.01-1.45,1.34-2.18,2.91-2.18,4.7,0,1.58.6,3.09,1.79,4.52,1.2,1.46,3.71,3.18,7.54,5.15,4.66,2.42,7.83,4.74,9.51,6.98,1.64,2.27,2.47,4.82,2.47,7.65,0,4-1.4,7.39-4.21,10.16-2.81,2.77-6.32,4.16-10.53,4.16-2.81,0-5.49-.61-8.05-1.84-2.55-1.22-4.67-2.91-6.34-5.06l3.94-4.48c3.2,3.61,6.59,5.42,10.18,5.42,2.51,0,4.65-.81,6.41-2.42,1.76-1.61,2.65-3.51,2.65-5.68,0-1.79-.58-3.39-1.75-4.79-1.17-1.37-3.8-3.1-7.89-5.19-4.4-2.27-7.39-4.51-8.97-6.71-1.58-2.21-2.38-4.73-2.38-7.56,0-3.7,1.26-6.77,3.79-9.22,2.53-2.45,5.72-3.67,9.57-3.67,4.48,0,8.99,2.19,13.54,6.58" />' +
        '<polygon fill="#ffffff" points="363.55 58.79 369.81 58.79 369.81 76.88 379.75 76.88 379.75 82.29 369.81 82.29 369.81 125.57 363.55 125.57 363.55 82.29 355 82.29 355 76.88 363.55 76.88 363.55 58.79" />' +
        '<path fill="#ffffff" d="M388.7,58.22h6.27v27.52c2.53-3.34,5.32-5.84,8.37-7.5,3.04-1.66,6.34-2.48,9.89-2.48s6.87.92,9.69,2.78c2.82,1.85,4.9,4.33,6.24,7.45,1.34,3.12,2.01,8.01,2.01,14.66v25.06h-6.27v-23.23c0-5.61-.22-9.35-.67-11.23-.78-3.22-2.19-5.65-4.23-7.27-2.04-1.63-4.72-2.44-8.03-2.44-3.79,0-7.18,1.25-10.18,3.76-3,2.51-4.98,5.61-5.93,9.31-.6,2.39-.9,6.8-.9,13.25v17.86h-6.27V58.22Z" />' +
        '<path fill="#ffffff" d="M480.82,108.19l5.28,2.78c-1.73,3.4-3.73,6.15-6,8.24-2.27,2.09-4.82,3.68-7.66,4.77-2.84,1.09-6.05,1.63-9.63,1.63-7.94,0-14.16-2.6-18.64-7.81-4.48-5.21-6.72-11.09-6.72-17.66,0-6.18,1.9-11.68,5.69-16.51,4.81-6.15,11.24-9.22,19.31-9.22s14.93,3.15,19.89,9.44c3.52,4.44,5.32,10,5.38,16.65h-43.82c.12,5.66,1.93,10.29,5.42,13.91,3.49,3.62,7.81,5.43,12.95,5.43,2.48,0,4.89-.43,7.24-1.29,2.34-.86,4.34-2.01,5.98-3.43,1.64-1.43,3.42-3.73,5.33-6.91M480.82,95.07c-.84-3.34-2.05-6.01-3.65-8.01-1.6-2-3.71-3.61-6.34-4.83-2.63-1.22-5.39-1.84-8.29-1.84-4.78,0-8.89,1.54-12.32,4.61-2.51,2.24-4.41,5.59-5.69,10.07h36.3Z" />' +
        '<path fill="#ffffff" d="M570.2,85.73l-4.97,3.09c-4.29-5.7-10.15-8.55-17.57-8.55-5.93,0-10.85,1.91-14.77,5.72-3.92,3.81-5.88,8.45-5.88,13.9,0,3.55.9,6.89,2.7,10.01,1.8,3.13,4.28,5.56,7.42,7.29,3.14,1.73,6.67,2.59,10.57,2.59,7.15,0,12.99-2.85,17.52-8.55l4.97,3.27c-2.33,3.51-5.45,6.22-9.38,8.16-3.93,1.93-8.39,2.9-13.41,2.9-7.7,0-14.08-2.45-19.15-7.34-5.07-4.89-7.61-10.85-7.61-17.86,0-4.71,1.19-9.09,3.56-13.14,2.37-4.04,5.63-7.2,9.78-9.47,4.15-2.27,8.79-3.4,13.92-3.4,3.22,0,6.33.49,9.33,1.48,3,.98,5.54,2.27,7.63,3.85,2.09,1.58,3.86,3.6,5.33,6.04" />' +
        '<path fill="#fab515" d="M599.63,79.56c5.89,0,10.77,2.19,14.64,6.56,3.52,3.99,5.28,8.71,5.28,14.16s-1.86,10.26-5.58,14.36c-2.29,2.52-4.62,3.75-5.09,4-4.3,2.29-8.33,2.21-9.99,2.15-1.55-.05-4.93-.21-8.63-2.2-.46-.24-2.75-1.46-5.01-3.95-3.72-4.1-5.58-8.88-5.58-14.36s1.76-10.14,5.28-14.13c3.87-4.4,8.76-6.6,14.67-6.6" />' +
        '<path fill="#ffffff" d="M599.92,74.37c7.5,0,13.72,2.72,18.65,8.15,4.48,4.95,6.72,10.82,6.72,17.59s-2.37,12.75-7.1,17.84c-4.74,5.09-10.83,7.63-18.27,7.63s-13.58-2.54-18.32-7.63c-4.74-5.09-7.1-11.03-7.1-17.84s2.24-12.59,6.72-17.54c4.93-5.46,11.16-8.19,18.7-8.19M599.89,80.5c-5.21,0-9.69,1.92-13.43,5.77-3.74,3.85-5.61,8.5-5.61,13.96,0,3.52.85,6.8,2.56,9.85,1.71,3.04,4.01,5.39,6.92,7.05,2.9,1.66,6.09,2.48,9.57,2.48s6.66-.83,9.57-2.48c2.9-1.66,5.21-4.01,6.92-7.05,1.71-3.04,2.56-6.32,2.56-9.85,0-5.46-1.88-10.12-5.64-13.96-3.76-3.85-8.23-5.77-13.41-5.77" />' +
        '<path fill="#ffffff" d="M635.62,57.11c1.43,0,2.64.51,3.65,1.52,1.01,1.01,1.52,2.24,1.52,3.67s-.51,2.61-1.52,3.63c-1.01,1.01-2.23,1.52-3.65,1.52s-2.6-.51-3.61-1.52c-1.01-1.01-1.51-2.22-1.51-3.63s.5-2.66,1.51-3.67,2.21-1.52,3.61-1.52M632.51,77.16h6.27v48.69h-6.27v-48.69Z" />' +
        '<path fill="#ffffff" d="M651.57,76.75h6.27v8.73c2.51-3.34,5.28-5.84,8.32-7.5,3.04-1.66,6.36-2.48,9.94-2.48s6.87.92,9.69,2.78c2.82,1.85,4.9,4.34,6.24,7.47,1.34,3.13,2.01,8.01,2.01,14.64v25.06h-6.27v-23.23c0-5.61-.23-9.35-.7-11.23-.73-3.22-2.12-5.65-4.18-7.27-2.06-1.63-4.74-2.44-8.06-2.44-3.79,0-7.18,1.25-10.18,3.76-3,2.5-4.98,5.61-5.93,9.31-.6,2.42-.9,6.83-.9,13.25v17.86h-6.27v-48.69Z" />' +
      '</svg>';

    var glyphMarkup =
      '<svg class="ttc-ft-glyph" viewBox="0 0 850 410" fill="none" stroke="rgba(255,255,255,0.15)" stroke-width="2" aria-hidden="true">' +
        '<g id="ttcFtRow">' +
          '<circle cx="102" cy="102" r="99" />' +
          '<circle cx="307" cy="102" r="99" />' +
          '<path id="ttcFtArrow" d="M431 174L568 37H456a16 16 0 0 1 0-32h151q16 0 16 16v151a16 16 0 0 1-32 0V60L454 197a16 16 0 0 1-23-23Z" />' +
          '<use href="#ttcFtArrow" x="210" />' +
        '</g>' +
        '<use href="#ttcFtRow" y="205" />' +
      '</svg>';

    sections.forEach(function (sec, idx) {
      if (sec.classList.contains("ttc-ft-upgraded")) return;
      sec.classList.add("ttc-ft-upgraded");
      var maskId = "ttcFooterMask" + idx;

      sec.innerHTML =
        '<div class="ttc-ft-layout">' +
          '<div class="ttc-ft-left">' +
            '<p class="ttc-ft-lead">Let\u2019s make your brand</p>' +
            '<div class="ttc-ft-mask-stage">' +
              '<video class="ttc-ft-video" src="./assets/footervideo_2.mp4" autoplay muted loop playsinline preload="metadata" aria-hidden="true"></video>' +
              '<svg class="ttc-ft-mask-svg" viewBox="0 0 820 555" preserveAspectRatio="xMinYMax slice" role="img" aria-label="Worth Experiencing.">' +
                '<defs>' +
                  '<mask id="' + maskId + '">' +
                    '<rect x="-2" y="-2" width="824" height="559" fill="#ffffff" />' +
                    '<text class="ttc-ft-mask-text" x="-12" y="168">Worth</text>' +
                    '<text class="ttc-ft-mask-text" x="-12" y="346">Experi</text>' +
                    '<text class="ttc-ft-mask-text" x="-12" y="524">encing.</text>' +
                  '</mask>' +
                '</defs>' +
                '<rect x="-2" y="-2" width="824" height="559" fill="#262626" mask="url(#' + maskId + ')" />' +
              '</svg>' +
            '</div>' +
          '</div>' +
          '<div class="ttc-ft-right">' +
            glyphMarkup +
            '<div class="ttc-ft-brand">' + logoMarkup + '</div>' +
            '<p class="ttc-ft-copy">Have a brand challenge, a complicated story, or a marketing function that needs a creative rethink?</p>' +
            '<div class="ttc-ft-actions">' +
              '<a href="./contact.html" class="ttc-ft-btn"><span>Let\u2019s Talk</span><span aria-hidden="true">&rarr;</span></a>' +
              '<a href="./solutions.html" class="ttc-ft-btn"><span>Explore Solutions</span></a>' +
            '</div>' +
          '</div>' +
        '</div>';

      var ftVideo = sec.querySelector(".ttc-ft-video");
      if (ftVideo) {
        var applySlowMo = function () {
          ftVideo.defaultPlaybackRate = 0.35;
          ftVideo.playbackRate = 0.35;
        };
        applySlowMo();
        ftVideo.addEventListener("loadedmetadata", applySlowMo);
        ftVideo.addEventListener("play", applySlowMo);
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountSharedFooter);
  } else {
    mountSharedFooter();
  }
})();
