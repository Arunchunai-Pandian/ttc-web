import * as THREE from "three";

/**
 * Interactive Three.js Hero — Real to Digital Portrait (Head & Collar, Style A)
 * --------------------------------------------------------------------------
 * - Razor-clean Hero.webp silhouette (zero excess bleed outside her outline)
 * - Matte black turtleneck & shoulders remain 100% crisp real photography
 * - Above the turtleneck collar: feature-preserving digital code matrix &
 *   internal horizontal light-sheen bands (warm amber-gold left, electric cyan right)
 *   keeping her eyes, eyebrows, nose bridge, and smile unmistakably clear & natural
 * - Mode A localized hover + Bottom-Center REAL -> DIGITAL slider
 */

const HERO_URL = "./Hero.webp";
const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const TRAIL_COUNT = 12;

const siteHeader = document.getElementById("siteHeader");
const heroTrackEl = document.getElementById("home");
const workflowsTrackEl = document.getElementById("services");
const wfTitleBtns = Array.from(document.querySelectorAll(".wf-title-btn"));
const wfPointsList = document.getElementById("wfPointsList");
const wfBgGlyphs = document.getElementById("wfBgGlyphs");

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
const expGlyphLeft = document.getElementById("expGlyphLeft");
const expGlyphRight = document.getElementById("expGlyphRight");

const rayaiRibbonEl = document.getElementById("rayaiRibbon");
const rayaiPillParticles = document.getElementById("rayaiPillParticles");
const rayaiCounter = document.getElementById("rayaiCounter");
const rayaiSlides = Array.from(document.querySelectorAll("[data-ray-slide]"));
const rayaiDots = Array.from(document.querySelectorAll("[data-ray-dot]"));
const rayaiNextBtn = document.getElementById("rayaiNextBtn");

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
const solTravelGlyphSvg = document.getElementById("solTravelGlyphSvg");
const solutionsVideo = document.getElementById("solutionsVideo");
const solSvgLeftText = document.getElementById("solSvgLeftText");
const solSvgRightText = document.getElementById("solSvgRightText");
const solCirclePortal = document.getElementById("solCirclePortal");
const ctaSectionEl = document.getElementById("contact");

const container = document.getElementById("heroCanvasWrap");
const sliderWrap = document.getElementById("morphSliderWrap");
const sliderPrompt = document.getElementById("sliderPrompt");
const sliderInput = document.getElementById("digitalSlider");
const sliderFill = document.getElementById("sliderFill");
const labelHuman = document.getElementById("labelHuman");
const labelAi = document.getElementById("labelAi");
const sliderHumanPct = document.getElementById("sliderHumanPct");
const sliderAiPct = document.getElementById("sliderAiPct");
const sweetMarker = document.getElementById("sweetMarker");

const introSequenceEl = document.getElementById("introSequence");
const introSlides = Array.from(document.querySelectorAll(".intro-slide"));
const introDots = Array.from(document.querySelectorAll(".intro-dot"));
const heroTitleOverlay = document.getElementById("heroTitleOverlay");
const navTriggers = Array.from(document.querySelectorAll("[data-nav]"));

const heroWingLeft = document.getElementById("heroWingLeft");
const heroWingRight = document.getElementById("heroWingRight");
const humanBigPct = document.getElementById("humanBigPct");
const aiBigPct = document.getElementById("aiBigPct");
const wingCopyBlock = document.getElementById("wingCopyBlock");
const spTag = document.getElementById("spTag");
const spHeading = document.getElementById("spHeading");
const spDesc = document.getElementById("spDesc");
const spCta = document.getElementById("spCta");
const spKeepList = document.getElementById("spKeepList");
const spLoseList = document.getElementById("spLoseList");

/* ==========================================================================
   Human <-> AI Spectrum Content (5 Threshold Bands from tossthe.co.in)
   ========================================================================== */
const SPECTRUM_BANDS = [
  {
    id: "human-full",
    maxAi: 11,
    tone: "human",
    tag: "100% Human · the agency way",
    heading: "fully creative, no scale.",
    desc: "Senior talent and real taste, every time. It’s also slow, pricey, and capped at how many hours a human has. A senior B2B hire runs $150K a year, before the first brief.",
    keep: ["creativity", "originality", "judgement", "taste"],
    lose: ["speed", "scale", "cost"],
    isSweet: false,
  },
  {
    id: "human-heavy",
    maxAi: 39,
    tone: "human",
    tag: "Human-heavy",
    heading: "great work. eventually.",
    desc: "More hands help, but the bottleneck is still human. Quality holds, throughput doesn’t, and the invoice grows with every extra head you add.",
    keep: ["craft", "creativity", "control"],
    lose: ["speed", "margin"],
    isSweet: false,
  },
  {
    id: "sweet-spot",
    maxAi: 60,
    tone: "sweet",
    tag: "The Marketeroid · the sweet spot",
    heading: "human-led. ai-scaled.",
    desc: "Creative judgement stays with the marketer. Research, scaffolding and production run on RayAI. One deployable unit that goes to market at speed, at scale, and at a fraction of the cost. This is the Marketeroid.",
    keep: ["taste", "speed", "scale", "cost"],
    lose: ["the compromise"],
    isSweet: true,
  },
  {
    id: "ai-heavy",
    maxAi: 87,
    tone: "ai",
    tag: "AI-heavy",
    heading: "fast. and forgettable.",
    desc: "Volume goes up, distinctiveness goes down. With no human holding the standard, the work drifts toward average and your brand stops sounding like itself.",
    keep: ["speed", "volume"],
    lose: ["creativity", "taste"],
    isSweet: false,
  },
  {
    id: "ai-full",
    maxAi: 100,
    tone: "ai",
    tag: "100% AI · the tool way",
    heading: "all scale, no creativity.",
    desc: "It’s cheap and instant, and it’s also generic, ungrounded, and confidently wrong. 87% of marketers already run AI in a workflow. Most of it reads like it. That’s the slop.",
    keep: ["speed", "cost", "volume"],
    lose: ["creativity", "originality", "trust"],
    isSweet: false,
  },
];

function getSpectrumBand(aiPercent) {
  for (const band of SPECTRUM_BANDS) {
    if (aiPercent <= band.maxAi) return band;
  }
  return SPECTRUM_BANDS[SPECTRUM_BANDS.length - 1];
}

/* ==========================================================================
   Section 2: "What it can run" — 5 Workflow Categories (Verbatim tossthe.co.in)
   Paired with Toss The Coin's 5 Official Brand Palette Accents
   ========================================================================== */
const WORKFLOW_CATEGORIES = [
  {
    title: "Strategy & Intelligence",
    accent: "#0060bd",
    hoverColor: "#0060bd",
    points: [
      "Brand discovery",
      "Buyer persona",
      "Messaging & positioning",
      "Competitor & category intelligence",
      "Campaign strategy",
    ],
  },
  {
    title: "Content & Creative",
    accent: "#7c3e96",
    hoverColor: "#7c3e96",
    points: [
      "LinkedIn content",
      "Thought leadership",
      "Blog, eBook & whitepaper",
      "Case study & proof-point",
      "Creative campaign concept",
    ],
  },
  {
    title: "Design & Brand",
    accent: "#f06924",
    hoverColor: "#f06924",
    points: [
      "Social media design",
      "Carousel & visual storytelling",
      "Campaign visual direction",
      "Sales deck & presentation",
      "Brand consistency & creative QA",
    ],
  },
  {
    title: "Website & AEO",
    accent: "#00a66a",
    hoverColor: "#00a66a",
    points: [
      "Website audit",
      "Website content",
      "Landing page",
      "SEO content",
      "AEO / Answer Engine Optimization",
    ],
  },
  {
    title: "Demand Gen & Sales Enablement",
    accent: "#fab515",
    hoverColor: "#c98b00",
    points: [
      "Email campaign",
      "LinkedIn ads & SEM",
      "ABM & cold outreach",
      "Sales enablement",
      "Analytics & optimization",
    ],
  },
];

/* ==========================================================================
   Section 3: "Our Expertise" — 6 Studios (Verbatim tossthe.co.in)
   Paired with Toss The Coin Brand Palette Accents & Local Assets
   ========================================================================== */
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
    url: "https://www.tossthe.co.in/marketing-studio/ray-ai-studio/",
    accent: "#0060bd",
  },
  {
    name: "Experience Studio",
    brief:
      "Designing seamless customer journeys, digital touchpoints, and interactive brand experiences that turn attention into trust.",
    url: "https://www.tossthe.co.in/marketing-studio/cx-branding/",
    accent: "#7c3e96",
  },
  {
    name: "Creative Content Studio",
    brief:
      "Combining senior B2B storytelling with AI-structured playbooks to ship thought leadership, campaigns, and high-impact content at scale.",
    url: "https://www.tossthe.co.in/marketing-studio/creative-content/",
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
    url: "https://www.tossthe.co.in/marketing-studio/ai-seo/",
    accent: "#0060bd",
  },
];

/* ==========================================================================
   Section 5: "Solutions" — 6 Official Solutions from tossthe.co.in
   ========================================================================== */
const SOLUTIONS_ITEMS = [
  {
    title: "Creative Strategy Office",
    brief:
      "The strategic layer between business ambition and market action—translating complex B2B offers into clear buyer value and aligned campaigns.",
    url: "https://www.tossthe.co.in/solutions/creative-strategy-office/",
  },
  {
    title: "CMO",
    brief:
      "A shared CMO on demand backed by an embedded team of specialists—giving growing B2B teams strategic direction and execution at scale.",
    url: "https://www.tossthe.co.in/solutions/cmo/",
  },
  {
    title: "GMO for PE",
    brief:
      "A dedicated offshore marketing pod for PE-backed IT services firms—cutting marketing SG&A by 65% without compromising pipeline or velocity.",
    url: "https://www.tossthe.co.in/solutions/gmo-for-pe/",
  },
  {
    title: "GTM for Manufacturing",
    brief:
      "Turns your brand, website, and sales narrative into an industrial growth engine—proving technical depth early to attract higher-value RFQs.",
    url: "https://www.tossthe.co.in/solutions/manufacturing/",
  },
  {
    title: "Leadership Branding",
    brief:
      "Executive LinkedIn branding through etch—building authentic thought leadership and influence with a dedicated team and zero password sharing.",
    url: "https://etch.tossthe.co.in/",
  },
  {
    title: "Branding Before the Bell",
    brief:
      "Structured, SEBI-aligned IPO marketing readiness—building investor-grade websites, financial PR, founder capital, and trust ahead of listing.",
    url: "https://www.tossthe.co.in/branding-before-the-bell/",
  },
];

/* ==========================================================================
   Simple Top-Left Text Navigation + Stepped TTC Shade Dropdowns + Brand Logo
   (Homepage: no menu item is highlighted as active; dropdowns open on hover/click)
   ========================================================================== */
function initNavigation(onNavigate) {
  navTriggers.forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const target = link.getAttribute("data-nav");
      if (typeof onNavigate === "function") {
        onNavigate(target);
      }
    });
  });

  const dropdownItems = Array.from(document.querySelectorAll(".nav-item.has-dropdown"));

  function closeAllDropdowns(exceptItem = null) {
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
      closeAllDropdowns(willOpen ? item : null);
      item.classList.toggle("is-open", willOpen);
      trigger.setAttribute("aria-expanded", String(willOpen));
    });

    item.addEventListener("mouseenter", () => {
      closeAllDropdowns(item);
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
      closeAllDropdowns();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeAllDropdowns();
      if (document.activeElement?.closest?.(".nav-item.has-dropdown")) {
        document.activeElement.blur();
      }
    }
  });
}

/* ==========================================================================
   Utility: Load Image
   ========================================================================== */
function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/* ==========================================================================
   High-DPI 8x2 Vertical Data-Matrix & Binary Glyph Atlas (16 Crisp Glyphs)
   ========================================================================== */
function createCodeMatrixAtlas() {
  const cell = 128;
  const cols = 8;
  const rows = 2;
  const canvas = document.createElement("canvas");
  canvas.width = cell * cols;
  canvas.height = cell * rows;
  const ctx = canvas.getContext("2d");

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const drawGlyph = (idx, cx, cy) => {
    ctx.save();
    ctx.translate(cx, cy);

    switch (idx) {
      case 0:
        ctx.font = '700 84px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillText("0", 0, 3);
        break;
      case 1:
        ctx.font = '700 84px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillText("1", 0, 3);
        break;
      case 2:
        ctx.scale(0.72, 1.08);
        ctx.font = '600 86px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillText("0", 0, 2);
        break;
      case 3:
        ctx.scale(0.75, 1.08);
        ctx.font = '600 86px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillText("1", 0, 2);
        break;
      case 4:
        ctx.font = '700 48px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillText("0", 0, -24);
        ctx.fillText("1", 0, 26);
        break;
      case 5:
        ctx.font = '700 48px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillText("1", 0, -24);
        ctx.fillText("0", 0, 26);
        break;
      case 6:
        ctx.font = '700 46px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillText("0", 0, -24);
        ctx.fillText("0", 0, 26);
        break;
      case 7:
        ctx.lineWidth = 8;
        ctx.strokeRect(-22, -38, 44, 76);
        break;
      case 8:
        ctx.fillRect(-5, -42, 10, 56);
        ctx.fillRect(-5, 24, 10, 16);
        break;
      case 9:
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(14, -38);
        ctx.lineTo(-14, -38);
        ctx.lineTo(-14, 38);
        ctx.lineTo(14, 38);
        ctx.stroke();
        break;
      case 10:
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(-14, -38);
        ctx.lineTo(14, -38);
        ctx.lineTo(14, 38);
        ctx.lineTo(-14, 38);
        ctx.stroke();
        break;
      case 11:
        ctx.fillRect(-26, -24, 52, 9);
        ctx.fillRect(-26, 2, 34, 9);
        ctx.fillRect(-26, 24, 52, 9);
        break;
      case 12:
        ctx.fillRect(-18, -32, 36, 36);
        ctx.fillRect(-18, 16, 36, 12);
        break;
      case 13:
        ctx.fillRect(-16, -38, 9, 76);
        ctx.fillRect(7, -38, 9, 76);
        break;
      case 14:
        ctx.lineWidth = 7;
        ctx.strokeRect(-18, -28, 36, 36);
        ctx.fillRect(-4, 18, 8, 22);
        break;
      case 15:
        ctx.font = '700 72px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillText("0", 0, -4);
        ctx.fillRect(-24, 34, 48, 7);
        break;
    }

    ctx.restore();
  };

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      drawGlyph(idx, c * cell + cell * 0.5, r * cell + cell * 0.5);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

/* ==========================================================================
   Main Three.js Scene
   ========================================================================== */
async function initHeroScene() {
  const heroImg = await loadImage(HERO_URL);
  const imgW = heroImg.naturalWidth || 2752;
  const imgH = heroImg.naturalHeight || 1536;
  const imgAspect = imgW / imgH;

  // Offscreen alpha map for Mode A head hover hit-testing
  const sampleW = 320;
  const sampleH = Math.round(sampleW / imgAspect);
  const sampleCanvas = document.createElement("canvas");
  sampleCanvas.width = sampleW;
  sampleCanvas.height = sampleH;
  const sCtx = sampleCanvas.getContext("2d", { willReadFrequently: true });
  sCtx.drawImage(heroImg, 0, 0, sampleW, sampleH);
  const alphaData = sCtx.getImageData(0, 0, sampleW, sampleH).data;

  // Renderer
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

  // Scene & Perspective Camera
  const scene = new THREE.Scene();
  const baseCamZ = 10.0;
  const fov = 34;
  const camera = new THREE.PerspectiveCamera(
    fov,
    window.innerWidth / window.innerHeight,
    0.1,
    80
  );
  camera.position.set(0, 0, baseCamZ);

  // High-res original Hero.webp texture
  const heroTex = new THREE.Texture(heroImg);
  heroTex.colorSpace = THREE.NoColorSpace;
  heroTex.minFilter = THREE.LinearMipmapLinearFilter;
  heroTex.magFilter = THREE.LinearFilter;
  heroTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  heroTex.generateMipmaps = true;
  heroTex.needsUpdate = true;

  const codeAtlas = createCodeMatrixAtlas();

  /* ------------------------------------------------------------------------
     Responsive Layout: Centered horizontally, bleeding cleanly to bottom
     ------------------------------------------------------------------------ */
  function getHeroLayout() {
    const aspect = window.innerWidth / window.innerHeight;
    const visH = 2 * Math.tan(THREE.MathUtils.degToRad(fov) * 0.5) * baseCamZ;
    const visW = visH * aspect;

    let planeH = visH * (aspect < 0.75 ? 0.88 : 0.96);
    let planeW = planeH * imgAspect;

    if (aspect < 0.85) {
      const maxW = visW * 2.15;
      if (planeW > maxW) {
        planeW = maxW;
        planeH = planeW / imgAspect;
      }
    }

    const bottomBleed = visH * 0.04;
    const centerY = -visH * 0.5 + planeH * 0.5 - bottomBleed;
    return { visW, visH, planeW, planeH, centerY };
  }

  let layout = getHeroLayout();

  /* ------------------------------------------------------------------------
     LAYER 0: Seamless Navy-to-Cyan Studio Gradient Backdrop (z = -12)
     ------------------------------------------------------------------------ */
  const bgUniforms = {
    uTime: { value: 0 },
    uSlider: { value: 0 },
    uMouse: { value: new THREE.Vector2(0, 0) },
    uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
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
      uniform float uSlider;
      uniform vec2 uMouse;
      uniform vec2 uResolution;
      varying vec2 vUv;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      void main() {
        vec2 uv = vUv;

        vec2 lightPos = vec2(0.68 + uMouse.x * 0.032, 0.44 + uMouse.y * 0.022);
        float aspect = uResolution.x / max(uResolution.y, 1.0);
        vec2 d = (uv - lightPos) * vec2(min(aspect, 1.85), 1.0);
        float dist = length(d);

        vec3 deepNavy = vec3(0.086, 0.149, 0.216);
        vec3 midSlate = vec3(0.149, 0.259, 0.365);
        vec3 studioTeal = vec3(0.259, 0.631, 0.773);
        vec3 keyCyan = vec3(0.573, 0.871, 0.906);

        float horiz = smoothstep(0.08, 0.82, uv.x);
        vec3 col = mix(deepNavy, midSlate, horiz * 0.85);

        float breath = 1.0 + sin(uTime * 0.5) * 0.02;
        float glowOuter = exp(-dist * dist * 1.45) * breath;
        float glowCore = exp(-dist * dist * 4.35) * breath;

        col = mix(col, studioTeal, clamp(glowOuter * 0.90, 0.0, 1.0));
        col = mix(col, keyCyan, clamp(glowCore * 0.80, 0.0, 1.0));

        float topRightFalloff = smoothstep(0.55, 1.05, uv.y) * smoothstep(0.65, 1.05, uv.x);
        col = mix(col, vec3(0.10, 0.45, 0.59), topRightFalloff * 0.40);

        // Subtle atmospheric mood shift behind her head as Digital reaches 100%
        float headAura = exp(-length((uv - vec2(0.50, 0.58)) * vec2(1.6, 1.1)) * 1.9);
        col *= mix(1.0, 0.88 - headAura * 0.08, uSlider);

        float grain = (hash21(gl_FragCoord.xy + fract(uTime)) - 0.5) * 0.012;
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
    const h = 2 * Math.tan(THREE.MathUtils.degToRad(fov) * 0.5) * dist * 1.35;
    const w = h * (window.innerWidth / window.innerHeight);
    bgPlane.scale.set(w, h, 1);
  }
  updateBackdropScale();

  /* ------------------------------------------------------------------------
     LAYER 0.35: Very Mild Floating Atmospheric Studio Micro-Particles
     - Strictly behind the Marketeroid portrait (z = -5.6 .. -1.9) for genuine 3D parallax
     - Hidden (0% opacity) during Beats 1-3; gently blooms in with uReveal on Beat 4
     - Ultra-fine, slow meditative upward drift with warm-left / cyan-right studio tint
     ------------------------------------------------------------------------ */
  const PARTICLE_COUNT = 82;
  const particleGeo = new THREE.BufferGeometry();
  const pPositions = new Float32Array(PARTICLE_COUNT * 3);
  const pScales = new Float32Array(PARTICLE_COUNT);
  const pPhases = new Float32Array(PARTICLE_COUNT);
  const pSpeeds = new Float32Array(PARTICLE_COUNT);

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    // Spread across the wide studio backdrop frustum at multiple 3D depths
    const rx = (Math.random() - 0.5) * 18.5;
    const ry = (Math.random() - 0.5) * 8.4;
    const rz = -1.9 - Math.random() * 3.7;
    pPositions[i * 3 + 0] = rx;
    pPositions[i * 3 + 1] = ry;
    pPositions[i * 3 + 2] = rz;
    pScales[i] = 0.55 + Math.random() * 1.15;
    pPhases[i] = Math.random() * Math.PI * 2;
    pSpeeds[i] = 0.065 + Math.random() * 0.115;
  }

  particleGeo.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
  particleGeo.setAttribute("aScale", new THREE.BufferAttribute(pScales, 1));
  particleGeo.setAttribute("aPhase", new THREE.BufferAttribute(pPhases, 1));
  particleGeo.setAttribute("aSpeed", new THREE.BufferAttribute(pSpeeds, 1));

  const particleUniforms = {
    uTime: { value: 0 },
    uReveal: { value: 0 },
    uSlider: { value: 0 },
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
      varying float vSide;

      void main() {
        vec3 pos = position;

        if (uReducedMotion < 0.5) {
          // Very slow, calm upward studio drift wrapping seamlessly top <-> bottom
          float spanY = 8.4;
          float driftedY = mod(pos.y + uTime * aSpeed + spanY * 0.5, spanY) - spanY * 0.5;
          pos.y = driftedY;
          pos.x += sin(uTime * (0.22 + aSpeed * 0.8) + aPhase) * 0.16;
        }

        // Soft vertical edge fade so particles never pop in/out at top or bottom
        float edgeFade = smoothstep(4.2, 2.7, abs(pos.y));
        // Gentle breathing shimmer
        float twinkle = 0.68 + 0.32 * sin(uTime * (0.65 + aSpeed * 2.2) + aPhase * 1.7);
        // Slightly calmer behind the left/right editorial copy zones so typography stays crisp
        float wingSoften = mix(1.0, 0.72, smoothstep(2.6, 5.8, abs(pos.x)));

        vSide = smoothstep(-5.5, 5.5, pos.x);
        vAlpha = edgeFade * twinkle * wingSoften * smoothstep(0.12, 1.0, uReveal);

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mvPosition;

        // Perspective-scaled delicate micro-mote size (~2.2px to 6.8px)
        float distScale = 34.0 / max(1.0, -mvPosition.z);
        gl_PointSize = clamp(aScale * distScale * uDpr, 2.2 * uDpr, 6.8 * uDpr);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uSlider;
      varying float vAlpha;
      varying float vSide;

      void main() {
        if (vAlpha < 0.004) discard;
        vec2 c = gl_PointCoord - vec2(0.5);
        float d = length(c);
        if (d > 0.5) discard;

        // Feather-soft circular bokeh dot with delicate luminous center
        float halo = smoothstep(0.5, 0.04, d);
        float core = smoothstep(0.26, 0.0, d);
        float shape = halo * 0.52 + core * 0.58;

        // Warm ivory-amber left rim <-> luminous crisp studio white-cyan right key
        vec3 warmMote = mix(vec3(1.0, 0.94, 0.86), vec3(1.0, 0.82, 0.52), uSlider * 0.65);
        vec3 cyanMote = mix(vec3(0.92, 0.98, 1.0), vec3(0.58, 0.94, 1.0), uSlider * 0.65);
        vec3 col = mix(warmMote, cyanMote, vSide);

        float alpha = shape * vAlpha * mix(0.44, 0.58, uSlider);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });

  const bgParticlesPoints = new THREE.Points(particleGeo, particleMaterial);
  bgParticlesPoints.frustumCulled = false;
  scene.add(bgParticlesPoints);

  /* ------------------------------------------------------------------------
     LAYER 0.5: Subtle 3D Architectural TTC Brand Glyphs Behind Portrait
     Exact verbatim 2x2 Circles (left) + 2x2 Diagonal Arrows (right) from assets/Gliphs.svg
     - 30% more compact scale so Left & Right editorial texts stay 100% clear (zero overlap!)
     - Independent true-3D planes with mild orbital tilt, depth breathing & mouse parallax
     ------------------------------------------------------------------------ */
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

  function createGlyphShaderMaterial(tex, isRightSide) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTex: { value: tex },
        uReveal: { value: 0 },
        uSlider: { value: 0 },
        uIsRight: { value: isRightSide ? 1.0 : 0.0 },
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
        uniform float uSlider;
        uniform float uIsRight;
        varying vec2 vUv;

        void main() {
          vec4 s = texture2D(uTex, vUv);
          if (s.a < 0.01 || uReveal < 0.005) discard;

          float sideWeight = mix(
            mix(1.06, 0.80, uSlider),
            mix(0.84, 1.12, uSlider),
            uIsRight
          );

          float alpha = s.a * 0.34 * sideWeight * uReveal;
          gl_FragColor = vec4(vec3(1.0), alpha);
        }
      `,
    });
  }

  const circlesTex = createSvgCanvasTexture(HERO_CIRCLES_SVG, 1024, 1032);
  const arrowsTex = createSvgCanvasTexture(HERO_ARROWS_SVG, 1044, 1032);

  const circlesMat = createGlyphShaderMaterial(circlesTex, false);
  const arrowsMat = createGlyphShaderMaterial(arrowsTex, true);

  const circlesBaseZ = -1.95;
  const arrowsBaseZ = -2.10;
  const glyphCirclesMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), circlesMat);
  const glyphArrowsMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), arrowsMat);
  scene.add(glyphCirclesMesh);
  scene.add(glyphArrowsMesh);

  let circlesBaseX = 0;
  let arrowsBaseX = 0;
  let circlesBaseY = 0;
  let arrowsBaseY = 0;

  function updateGlyphLayout() {
    // 30% reduced size (0.343 vs previous 0.49) — cleanly tucked behind her head with zero text overlap!
    const baseHeightAtZero = layout.planeH * 0.343;
    const gapAtZero = baseHeightAtZero * 0.055;

    const pfLeft = (baseCamZ - circlesBaseZ) / baseCamZ;
    const hLeft = baseHeightAtZero * pfLeft;
    const wLeft = hLeft * (243 / 245);
    circlesBaseX = -(gapAtZero * 0.5 * pfLeft + wLeft * 0.5);
    circlesBaseY = (layout.centerY + layout.planeH * 0.10) * pfLeft;
    glyphCirclesMesh.scale.set(wLeft, hLeft, 1);
    glyphCirclesMesh.position.set(circlesBaseX, circlesBaseY, circlesBaseZ);

    const pfRight = (baseCamZ - arrowsBaseZ) / baseCamZ;
    const hRight = baseHeightAtZero * pfRight;
    const wRight = hRight * (248 / 245);
    arrowsBaseX = gapAtZero * 0.5 * pfRight + wRight * 0.5;
    arrowsBaseY = (layout.centerY + layout.planeH * 0.10) * pfRight;
    glyphArrowsMesh.scale.set(wRight, hRight, 1);
    glyphArrowsMesh.position.set(arrowsBaseX, arrowsBaseY, arrowsBaseZ);
  }
  updateGlyphLayout();

  /* ------------------------------------------------------------------------
     LAYER 1: Hero Portrait Plane — Option 1 (Head & Collar) + Style A (Razor-Clean Silhouette)
     Feature-Preserving Digital Beauty Shader:
       - Keeps eyes, eyebrows, nose bridge, and smile unmistakably clear & attractive
       - Zero horizontal bleed outside Hero.webp's crisp hair/head silhouette
       - Matte black turtleneck stays 100% untouched real photography
     ------------------------------------------------------------------------ */
  const trailUniformArray = [];
  for (let i = 0; i < TRAIL_COUNT; i++) {
    trailUniformArray.push(new THREE.Vector4(999, 999, 0, 0.85));
  }

  const portraitGeo = new THREE.PlaneGeometry(1, 1, 96, 64);

  const portraitUniforms = {
    uHeroTex: { value: heroTex },
    uCodeAtlas: { value: codeAtlas },
    uTime: { value: 0 },
    uSlider: { value: 0 },
    uReveal: { value: 0 }, // 0 during Beats 1-3 text intro, smoothly eases -> 1 on Beat 4 reveal
    uHeroScale: { value: new THREE.Vector2(layout.planeW, layout.planeH) },
    uMouse: { value: new THREE.Vector2(0, 0) },
    uTrail: { value: trailUniformArray },
  };

  const portraitMaterial = new THREE.ShaderMaterial({
    uniforms: portraitUniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      uniform sampler2D uHeroTex;
      uniform float uTime;
      uniform float uSlider;
      uniform vec2 uHeroScale;

      varying vec2 vUv;
      varying vec2 vLocalXY;

      float portraitDepth(vec2 uv, float alphaVal, float luma) {
        vec2 f = (uv - vec2(0.50, 0.65)) / vec2(0.12, 0.24);
        float faceDome = exp(-dot(f, f) * 1.15);

        vec2 n = (uv - vec2(0.50, 0.64)) / vec2(0.045, 0.12);
        float nosePeak = exp(-dot(n, n) * 1.35) * 0.26;

        float sx = (uv.x - 0.50) / 0.26;
        float shoulderBlend = clamp((0.46 - uv.y) / 0.24, 0.0, 1.0);
        float torsoCurve = max(0.0, 1.0 - sx * sx) * 0.34 * shoulderBlend;

        return (faceDome * 0.60 + nosePeak + torsoCurve + luma * 0.14) * pow(alphaVal, 0.65);
      }

      void main() {
        vUv = uv;
        vLocalXY = position.xy * uHeroScale;

        vec4 tex = texture2D(uHeroTex, uv);
        float luma = dot(tex.rgb, vec3(0.299, 0.587, 0.114));

        float zRelief = portraitDepth(uv, tex.a, luma) * (0.48 + uSlider * 0.18);
        float breath = sin(uTime * 1.1) * 0.014 * tex.a;

        vec3 pos = position;
        pos.z += zRelief + breath;

        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uHeroTex;
      uniform sampler2D uCodeAtlas;
      uniform float uTime;
      uniform float uSlider;
      uniform float uReveal;
      uniform vec2 uMouse;
      uniform vec4 uTrail[${TRAIL_COUNT}];

      varying vec2 vUv;
      varying vec2 vLocalXY;

      /* ---------------- Procedural Noise & Hash Helpers ---------------- */
      float hash11(float p) {
        p = fract(p * 0.1031);
        p *= p + 33.33;
        p *= p + p;
        return fract(p);
      }

      float hash21(vec2 p) {
        vec3 p3 = fract(vec3(p.xyx) * 0.1031);
        p3 += dot(p3, p3.yzx + 33.33);
        return fract((p3.x + p3.y) * p3.z);
      }

      float noise2(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash21(i + vec2(0.0, 0.0)), hash21(i + vec2(1.0, 0.0)), u.x),
          mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise2(p);
          p *= 2.05;
          a *= 0.5;
        }
        return v;
      }

      /* ---------------- Sample Crisp Glyph from 8x2 Atlas ---------------- */
      float sampleGlyph(vec2 cellUv, float glyphIndex) {
        float idx = mod(floor(glyphIndex), 16.0);
        float col = mod(idx, 8.0);
        float row = floor(idx / 8.0);
        vec2 atlasUv = vec2((col + cellUv.x) / 8.0, 1.0 - (row + (1.0 - cellUv.y)) / 2.0);
        return texture2D(uCodeAtlas, atlasUv).a;
      }

      /* ---------------- Option 1: Head & Neck above Turtleneck Collar ---------------- */
      float computeHeadAboveCollarMask(vec2 uv) {
        float dx = uv.x - 0.50;
        float collarY = 0.365 + dx * dx * 3.8;
        return smoothstep(collarY - 0.014, collarY + 0.018, uv.y);
      }

      /* ---------------- 3D Anatomical Head Heightfield & Surface Normal ----------------
         Models her ovoid head, brow, cheekbones, nose ridge, jaw & neck so the projected
         binary code wraps genuinely around her 3D facial curvature (while leaving her
         underlying real photographic face 100% undistorted!).
      */
      float headHalfWidth(float y) {
        // Widest at temples/cheeks (~0.105), gently tapering at crown, jaw & neck (~0.068)
        float crownTaper = 1.0 - smoothstep(0.74, 0.92, y) * 0.32;
        float jawTaper = mix(0.68, 1.02, smoothstep(0.42, 0.64, y));
        float neckNarrow = mix(0.64, 1.0, smoothstep(0.37, 0.46, y));
        return 0.106 * crownTaper * jawTaper * neckNarrow;
      }

      float evalHeadHeight(vec2 uv) {
        float hw = headHalfWidth(uv.y);
        float dx = clamp((uv.x - 0.50) / max(hw, 0.03), -1.0, 1.0);
        // Smooth cylindrical/ovoid cross-section across the head & neck
        float cyl = sqrt(max(0.0, 1.0 - dx * dx));

        // Vertical head dome curve (crown -> forehead -> face -> chin -> neck)
        float dyHead = (uv.y - 0.635) / 0.275;
        float dome = sqrt(max(0.0, 1.0 - clamp(dyHead * dyHead, 0.0, 1.0)));
        float neckCyl = cyl * 0.62 * (1.0 - smoothstep(0.38, 0.48, uv.y));
        float baseHead = max(cyl * mix(0.45, 1.0, dome), neckCyl);

        // Subtle anatomical facial contours (nose ridge, cheekbones, brow, chin, eye sockets)
        vec2 noseP = (uv - vec2(0.500, 0.600)) / vec2(0.020, 0.068);
        float noseRidge = exp(-dot(noseP, noseP) * 1.35) * 0.22;

        vec2 lCheek = (uv - vec2(0.452, 0.578)) / vec2(0.032, 0.038);
        vec2 rCheek = (uv - vec2(0.548, 0.578)) / vec2(0.032, 0.038);
        float cheeks = (exp(-dot(lCheek, lCheek) * 1.4) + exp(-dot(rCheek, rCheek) * 1.4)) * 0.10;

        vec2 browP = (uv - vec2(0.500, 0.685)) / vec2(0.068, 0.026);
        float browRidge = exp(-dot(browP, browP) * 1.5) * 0.08;

        vec2 chinP = (uv - vec2(0.500, 0.455)) / vec2(0.036, 0.032);
        float chinBump = exp(-dot(chinP, chinP) * 1.5) * 0.09;

        vec2 lSocket = (uv - vec2(0.460, 0.646)) / vec2(0.028, 0.024);
        vec2 rSocket = (uv - vec2(0.540, 0.646)) / vec2(0.028, 0.024);
        float sockets = (exp(-dot(lSocket, lSocket) * 1.6) + exp(-dot(rSocket, rSocket) * 1.6)) * 0.08;

        return clamp(baseHead * 0.85 + noseRidge + cheeks + browRidge + chinBump - sockets, 0.0, 1.15);
      }

      vec3 evalHeadNormal(vec2 uv) {
        vec2 e = vec2(0.0045, 0.0065);
        float hL = evalHeadHeight(uv - vec2(e.x, 0.0));
        float hR = evalHeadHeight(uv + vec2(e.x, 0.0));
        float hD = evalHeadHeight(uv - vec2(0.0, e.y));
        float hU = evalHeadHeight(uv + vec2(0.0, e.y));
        return normalize(vec3((hL - hR) * 1.85, (hD - hU) * 1.45, 0.42));
      }

      // Curvature-mapped UV for projecting binary code smoothly around her 3D head
      vec2 projectCurvedCodeUv(vec2 uv, float h, vec3 N, vec2 parallaxShift, float wrapStrength) {
        float hw = headHalfWidth(uv.y);
        float nx = clamp((uv.x - 0.50) / max(hw, 0.03), -0.96, 0.96);

        // Cylindrical arc-length foreshortening: straight across nose/center, curving &
        // gently compressing toward temples, cheekbones, jawline & neck!
        float arcX = asin(nx) / 1.5707963;
        float curvedX = 0.50 + mix(nx, arcX, wrapStrength) * hw;

        // Subtle vertical contour wrap following dome & cheek relief
        float curvedY = uv.y + (1.0 - sqrt(max(0.0, 1.0 - nx * nx))) * (uv.y - 0.62) * 0.085 * wrapStrength;

        // Gentle normal surface projection + parallax depth offset
        vec2 projected = vec2(curvedX, curvedY) + N.xy * (0.0065 * wrapStrength) + parallaxShift;
        return projected;
      }

      /* ---------------- Feature Clarity Mask (Eyes, Nose Bridge, Smile) ----------------
         Protects her core beauty features from heavy glitch/dark bars so she stays
         gorgeous, expressive, and unmistakably recognizable even at 100% Digital!
      */
      float computeFeatureClarity(vec2 uv) {
        // Left & right eyes + eyebrows (v ~ 0.645, u ~ 0.460 & 0.540)
        vec2 leftEye = (uv - vec2(0.460, 0.648)) / vec2(0.036, 0.038);
        vec2 rightEye = (uv - vec2(0.540, 0.648)) / vec2(0.036, 0.038);
        float eyes = max(exp(-dot(leftEye, leftEye) * 1.45), exp(-dot(rightEye, rightEye) * 1.45));

        // Nose bridge & tip (v ~ 0.585, u ~ 0.500)
        vec2 nose = (uv - vec2(0.500, 0.585)) / vec2(0.024, 0.052);
        float noseZone = exp(-dot(nose, nose) * 1.4);

        // Lips & serene smile (v ~ 0.495, u ~ 0.500)
        vec2 lips = (uv - vec2(0.500, 0.496)) / vec2(0.044, 0.030);
        float lipsZone = exp(-dot(lips, lips) * 1.5);

        // Soft inner-face beauty glow linking eyes -> nose -> lips
        vec2 innerFace = (uv - vec2(0.500, 0.585)) / vec2(0.064, 0.125);
        float innerSoft = exp(-dot(innerFace, innerFace) * 1.25) * 0.42;

        return clamp(max(max(eyes, lipsZone), max(noseZone * 0.85, innerSoft)), 0.0, 1.0);
      }

      /* ---------------- Mode A Localized Hover Brush Field ---------------- */
      float computeHoverBrush(vec2 localXY, float rowStreak) {
        float maxInf = 0.0;
        float horizWarp = (rowStreak - 0.5) * 0.24;

        for (int i = 0; i < ${TRAIL_COUNT}; i++) {
          vec4 pt = uTrail[i];
          if (pt.z > 0.004) {
            vec2 delta = localXY - pt.xy;
            float dist = length(vec2(delta.x * 0.88, delta.y * 1.08)) + horizWarp;
            float inf = (1.0 - smoothstep(pt.w * 0.20, pt.w, dist)) * pt.z;
            maxInf = max(maxInf, inf);
          }
        }
        return clamp(maxInf, 0.0, 1.0);
      }

      void main() {
        if (uReveal < 0.002) discard;

        vec2 uv = vUv;
        vec4 realPhoto = texture2D(uHeroTex, uv);

        // Style A: Razor-clean Hero.webp silhouette — ZERO excess bleed outside her outline!
        if (realPhoto.a < 0.01) discard;

        // Per-row horizontal sheen bands (confined strictly inside her silhouette!)
        float fineRow = floor(uv.y * 180.0);
        float medRow = floor(uv.y * 64.0);
        float boldRow = floor(uv.y * 28.0);

        float rFine = hash11(fineRow + 11.7);
        float rMed = hash11(medRow + 43.1);
        float rBold = hash11(boldRow + 89.3);
        float rowStreak = rFine * 0.40 + rMed * 0.36 + rBold * 0.24;

        // Option 1 Mask: Head, Face, Hair & Neck cleanly above the turtleneck collar
        float headMask = computeHeadAboveCollarMask(uv);

        // 1. Slider Sweep calibrated strictly to her actual head/face width (u in [0.402, 0.598])
        //    so even 5%-20% AI immediately shows 3D digital code sweeping across her right cheek,
        //    50% hits dead-center down her nose bridge (0.500), and 100% covers her full head!
        float sliderMix = 0.0;
        if (uSlider > 0.001) {
          float sweepFront = mix(0.602, 0.398, uSlider);
          float streakJitter = (rowStreak - 0.5) * 0.028 + (fbm(vec2(uv.x * 7.0, uv.y * 24.0)) - 0.5) * 0.018;
          float wave = smoothstep(sweepFront - 0.022, sweepFront + 0.024, uv.x + streakJitter);
          float startFade = smoothstep(0.0, 0.025, uSlider);
          float endLock = smoothstep(0.96, 1.0, uSlider);
          sliderMix = clamp(max(wave * startFade, endLock), 0.0, 1.0);
        }

        // 2. Mode A Localized Hover Influence
        float hoverMix = computeHoverBrush(vLocalXY, rowStreak);

        float rawDigital = clamp(max(sliderMix, hoverMix), 0.0, 1.0);
        float digitalMix = rawDigital * headMask;

        // Whisper-soft ambient rim glow cast onto the very top lip of the real black turtleneck collar
        float dxC = uv.x - 0.50;
        float collarLine = 0.365 + dxC * dxC * 3.8;
        float collarRimBand = smoothstep(collarLine - 0.050, collarLine, uv.y)
                            * (1.0 - smoothstep(collarLine, collarLine + 0.020, uv.y))
                            * rawDigital;

        if (digitalMix < 0.004) {
          vec3 restedRgb = realPhoto.rgb;
          if (collarRimBand > 0.002) {
            float side = smoothstep(0.44, 0.56, uv.x);
            vec3 rimTint = mix(vec3(0.95, 0.72, 0.46), vec3(0.18, 0.84, 0.96), side);
            restedRgb += rimTint * collarRimBand * 0.14;
          }
          gl_FragColor = vec4(restedRgb, realPhoto.a * uReveal);
          return;
        }

        /* ==================================================================
           FEATURE-PRESERVING DIGITAL PORTRAIT SHADER (Style A: Clean Silhouette)
           ================================================================== */

        float featureClarity = computeFeatureClarity(uv);

        // Internal horizontal light-smear sampling (ZERO displacement over eyes/lips;
        // subtle painterly sheen along hair, temples, cheeks & neck — never leaking outside alpha!)
        float internalSmearAmp = (0.006 + pow(rowStreak, 1.8) * 0.022) * (1.0 - featureClarity * 0.85) * digitalMix;
        vec3 smearCol = vec3(0.0);
        float wSum = 0.0;
        for (int i = -3; i <= 3; i++) {
          float fi = float(i) / 3.0;
          vec2 sUv = vec2(clamp(uv.x + fi * internalSmearAmp, 0.001, 0.999), uv.y);
          vec4 sTex = texture2D(uHeroTex, sUv);
          float w = exp(-fi * fi * 1.6) * sTex.a;
          smearCol += sTex.rgb * w;
          wSum += w;
        }
        vec3 internalSmearRgb = wSum > 0.001 ? smearCol / wSum : realPhoto.rgb;

        // Crisp photographic beauty base (untouched eyes/brows/nose/lips, softly blended with internal sheen on edges)
        vec3 cleanBeauty = mix(internalSmearRgb, realPhoto.rgb, 0.55 + featureClarity * 0.45);
        float lum = dot(cleanBeauty, vec3(0.299, 0.587, 0.114));

        // Fine local facial edge highlight (eyelashes, brow arch, lips, golden hair strands)
        float lLeft = dot(texture2D(uHeroTex, uv - vec2(0.0028, 0.0)).rgb, vec3(0.299, 0.587, 0.114));
        float lRight = dot(texture2D(uHeroTex, uv + vec2(0.0028, 0.0)).rgb, vec3(0.299, 0.587, 0.114));
        float lUp = dot(texture2D(uHeroTex, uv + vec2(0.0, 0.0045)).rgb, vec3(0.299, 0.587, 0.114));
        float lDown = dot(texture2D(uHeroTex, uv - vec2(0.0, 0.0045)).rgb, vec3(0.299, 0.587, 0.114));
        float edgeGrad = clamp(length(vec2(lRight - lLeft, lUp - lDown)) * 4.2, 0.0, 1.0);

        // ---------------- Refined Split Lighting Grade (Warm Gold Left + Cobalt/Cyan Right) ----------------
        float warmth = clamp((cleanBeauty.r - cleanBeauty.b) * 3.0 + (0.50 - uv.x) * 2.2, 0.0, 1.0);
        float coolness = clamp((cleanBeauty.b - cleanBeauty.r) * 2.8 + (uv.x - 0.46) * 2.4, 0.0, 1.0);
        float splitBlend = smoothstep(0.43, 0.57, uv.x + (coolness - warmth) * 0.14);

        vec3 deepObsidian = vec3(0.045, 0.075, 0.120);
        vec3 warmAmber = vec3(0.955, 0.720, 0.465);
        vec3 ivoryWhite = vec3(0.980, 0.968, 0.952);
        vec3 royalCobalt = vec3(0.095, 0.285, 0.665);
        vec3 electricCyan = vec3(0.145, 0.825, 0.955);

        // Gentle shadow lift on her face so BOTH eyes & smile look luminous & clear
        float faceLift = pow(clamp(lum * 1.48 + 0.03, 0.0, 1.0), 0.86);

        vec3 warmGrade = mix(deepObsidian, warmAmber, smoothstep(0.08, 0.65, faceLift));
        warmGrade = mix(warmGrade, ivoryWhite, smoothstep(0.55, 0.96, faceLift));

        vec3 coolGrade = mix(deepObsidian, royalCobalt, smoothstep(0.06, 0.48, faceLift));
        coolGrade = mix(coolGrade, electricCyan, smoothstep(0.32, 0.82, faceLift));
        coolGrade = mix(coolGrade, vec3(0.86, 0.98, 1.0), smoothstep(0.78, 1.0, faceLift));

        vec3 splitGrade = mix(warmGrade, coolGrade, splitBlend);

        // Preserve rich, authentic natural studio skin tones from Hero.webp (~62% outer face -> ~82% core features)
        // while keeping a subtle warm-amber / cool-cyan digital undertone underneath the 3D curved binary code!
        vec3 naturalPhoto = cleanBeauty * 1.03;
        vec3 digitalBase = mix(splitGrade, naturalPhoto, 0.62 + featureClarity * 0.20);

        // ---------------- 3D Facial Curvature, Normals & Holographic Depth ----------------
        float headH = evalHeadHeight(uv);
        vec3 N = evalHeadNormal(uv);
        vec3 V = normalize(vec3(uMouse.x * 0.48, uMouse.y * 0.28, 1.0));
        float ndotv = clamp(dot(N, V), 0.0, 1.0);
        float fresnel = pow(1.0 - ndotv, 2.35);

        // Dual-layer holographic parallax shifts (front surface glides slightly forward;
        // deep inner code recedes inside her head for unmistakable 3D glass-like depth!)
        vec2 viewShift = vec2(uMouse.x * 0.016, uMouse.y * 0.012);
        vec2 surfaceCodeUv = projectCurvedCodeUv(uv, headH, N, viewShift * (0.35 + headH * 0.65), 0.56);
        vec2 deepCodeUv = projectCurvedCodeUv(uv, headH, N, -viewShift * (1.05 + headH * 0.85), 0.36);

        // ---------------- 2-Layer Curved Vertical Binary & Data-Code Columns ----------------
        // Deep Interior Layer (receding subtly inside the head — dimmer, finer, soft depth feel)
        vec2 deepGrid = vec2(215.0, 126.0);
        vec2 dCell = floor(deepCodeUv * deepGrid);
        vec2 dLocal = fract(deepCodeUv * deepGrid);
        float dColSeed = hash11(dCell.x * 17.9 + 9.4);
        float dScroll = floor(uTime * (0.65 + dColSeed * 1.1) + dColSeed * 43.0);
        float dGlyphId = floor(hash21(vec2(dCell.x, dCell.y + dScroll)) * 16.0);
        float dColActive = step(0.28, hash11(dCell.x * 9.3 + floor(deepCodeUv.y * 10.0) * 4.7));
        float deepGlyph = sampleGlyph(dLocal, dGlyphId) * dColActive;

        // Front Curved Surface Layer 1: Ultra-fine delicate vertical binary code wrapping her 3D face
        vec2 fineGrid = vec2(172.0, 100.0);
        vec2 fCell = floor(surfaceCodeUv * fineGrid);
        vec2 fLocal = fract(surfaceCodeUv * fineGrid);
        float fColSeed = hash11(fCell.x * 13.37 + 5.1);
        float fScroll = floor(uTime * (1.0 + fColSeed * 1.7) + fColSeed * 50.0);
        float fGlyphId = floor(hash21(vec2(fCell.x, fCell.y + fScroll)) * 16.0);
        float fColActive = step(0.18, hash11(fCell.x * 7.13 + floor(surfaceCodeUv.y * 12.0) * 3.1));
        float fineGlyph = sampleGlyph(fLocal, fGlyphId) * fColActive;

        // Front Curved Surface Layer 2: Crisp accent vertical binary columns (wrapping temples,
        // hair crown, cheekbones, jawline & neck; gently faded off eyes & lips!)
        vec2 boldGrid = vec2(84.0, 48.0);
        vec2 bCell = floor(surfaceCodeUv * boldGrid);
        vec2 bLocal = fract(surfaceCodeUv * boldGrid);
        float bColSeed = hash11(bCell.x * 29.7 + 17.3);
        float bScroll = floor(uTime * (0.75 + bColSeed * 1.35) + bColSeed * 31.0);
        float bColumnGate = step(0.66, hash11(bCell.x * 19.1 + floor(bCell.y * 0.28) * 7.7));
        float bGlyphId = floor(hash21(vec2(bCell.x, bCell.y + bScroll)) * 8.0);
        float boldGlyph = sampleGlyph(bLocal, bGlyphId) * bColumnGate * (1.0 - featureClarity * 0.88);

        // Curved internal horizontal light-sheen bands (gently bending along her 3D brow/cheek contours)
        float curvedRow = floor(surfaceCodeUv.y * 74.0);
        float curvedStreak = hash11(curvedRow + 27.3) * 0.55 + rowStreak * 0.45;
        float sheenBand = smoothstep(0.58, 0.94, curvedStreak)
                        * smoothstep(0.08, 0.58, lum + edgeGrad * 0.3)
                        * (1.0 - featureClarity * 0.72);
        vec3 sheenCol = mix(warmAmber, electricCyan, splitBlend);

        // ---------------- Studio-Matched 3D Shading (Seamless with Navy-to-Cyan Backdrop!) ----------------
        // Light directions matched strictly to Hero.webp's real studio key (right cyan) & subtle warm rim (left)
        vec3 L_cyan = normalize(vec3(0.78 + uMouse.x * 0.24, 0.20 + uMouse.y * 0.14, 0.65));
        vec3 L_warm = normalize(vec3(-0.80 + uMouse.x * 0.18, 0.38 + uMouse.y * 0.12, 0.42));

        vec3 H_cyan = normalize(L_cyan + V);
        vec3 H_warm = normalize(L_warm + V);

        // Specular sheen gated by real photo luminance so dark hair/shadows NEVER get a fake glowing crust
        float litMask = smoothstep(0.10, 0.46, lum);
        float specCyan = pow(max(dot(N, H_cyan), 0.0), 22.0) * splitBlend * litMask;
        float specWarm = pow(max(dot(N, H_warm), 0.0), 20.0) * (1.0 - splitBlend) * litMask;

        // Subtle sculptural 3D curvature falloff: gently deepens curved sides so center face reads 3D
        float curvatureShade = mix(0.84, 1.04, smoothstep(0.20, 0.95, ndotv));

        // Background-harmonized studio tones (no neon cutout outline!)
        vec3 studioLeftEdge = vec3(0.14, 0.24, 0.34);   // Matches left navy-slate backdrop
        vec3 studioRightEdge = vec3(0.38, 0.78, 0.88);  // Matches right studio cyan backdrop
        vec3 softCyanSpec = vec3(0.56, 0.88, 0.94);     // Natural studio softbox highlight
        vec3 softWarmSpec = vec3(0.92, 0.76, 0.56);     // Natural warm rim bounce

        // Luminous code colors (+20% crisper & brighter for laptop displays while preserving natural skin!)
        vec3 deepCodeCol = mix(vec3(0.62, 0.48, 0.34), vec3(0.18, 0.60, 0.86), splitBlend);
        vec3 fineCodeCol = mix(mix(warmAmber, electricCyan, splitBlend), vec3(1.0), 0.46 + faceLift * 0.44);
        vec3 boldCodeCol = mix(mix(warmAmber, electricCyan, splitBlend), vec3(1.0), 0.68);

        // Softly taper digital code right at outermost hair-wisp alpha so Hero.webp's real hair
        // edges merge 100% seamlessly into the navy-to-cyan background (zero odd edge line!)
        float interiorMask = smoothstep(0.15, 0.82, realPhoto.a);

        float deepStrength = clamp(mix(0.40, 0.12, featureClarity) * (0.45 + 0.55 * headH) * interiorMask, 0.0, 1.0);
        float fineStrength = clamp(mix(0.76, 0.30, featureClarity) * (0.52 + 0.48 * max(faceLift, edgeGrad)) * interiorMask, 0.0, 1.0);
        float boldStrength = clamp(mix(0.84, 0.16, featureClarity) * (0.55 + 0.45 * max(faceLift, edgeGrad)) * interiorMask, 0.0, 1.0);

        // Compose 3D Volumetric Digital Head with natural studio edge harmony:
        vec3 digitalCol = digitalBase * mix(curvatureShade, 1.0, featureClarity * 0.55);
        digitalCol *= mix(0.88, 1.0, featureClarity);

        // Layer 1: Deep interior parallax code
        digitalCol = mix(digitalCol, deepCodeCol, deepGlyph * deepStrength);

        // Layer 2: Curved surface binary code + subtle luminous self-glow strictly on glyph strokes
        digitalCol = mix(digitalCol, fineCodeCol, fineGlyph * fineStrength);
        digitalCol = mix(digitalCol, boldCodeCol, boldGlyph * boldStrength);
        digitalCol += fineCodeCol * fineGlyph * fineStrength * 0.16;
        digitalCol += boldCodeCol * boldGlyph * boldStrength * 0.22;

        // Subtle curved internal horizontal light-sheen ribbons (dialed back so natural skin breathes cleanly)
        digitalCol += sheenCol * sheenBand * 0.065 * interiorMask;

        // Whisper-subtle studio specular sheen (reduced ~65% so skin stays velvety & natural, never shiny/washed out)
        digitalCol += softCyanSpec * specCyan * (0.032 + fineGlyph * 0.06);
        digitalCol += softWarmSpec * specWarm * (0.025 + fineGlyph * 0.05);

        // Ultra-light backdrop edge harmony (keeps natural skin & hair contrast rich)
        vec3 backdropWrapCol = mix(studioLeftEdge, studioRightEdge, splitBlend);
        digitalCol = mix(digitalCol, backdropWrapCol, fresnel * 0.09 * (1.0 - featureClarity * 0.8) * interiorMask);

        // Keep Hero.webp's natural real photographic hair-wisp anti-aliased fringe intact at the very edge
        digitalCol = mix(realPhoto.rgb, digitalCol, interiorMask);

        // Subtle luminous vertical data wave right at the moving slider edge
        if (uSlider > 0.01 && uSlider < 0.98) {
          float frontier = smoothstep(0.15, 0.5, sliderMix) * (1.0 - smoothstep(0.5, 0.92, sliderMix));
          digitalCol += mix(warmAmber, electricCyan, splitBlend) * frontier * (0.28 + fineGlyph * 0.35);
        }

        // ---------------- Final Clean Blend (Strictly Inside Hero.webp Silhouette!) ----------------
        vec3 finalRgb = mix(realPhoto.rgb, digitalCol, digitalMix);
        if (collarRimBand > 0.002) {
          float side = smoothstep(0.44, 0.56, uv.x);
          vec3 rimTint = mix(vec3(0.95, 0.72, 0.46), vec3(0.18, 0.84, 0.96), side);
          finalRgb += rimTint * collarRimBand * 0.14;
        }

        gl_FragColor = vec4(finalRgb, realPhoto.a * uReveal);
      }
    `,
  });

  const portraitMesh = new THREE.Mesh(portraitGeo, portraitMaterial);
  portraitMesh.position.set(0, layout.centerY - 0.55, 0);
  portraitMesh.scale.set(layout.planeW, layout.planeH, 1);
  scene.add(portraitMesh);

  /* ------------------------------------------------------------------------
     State Shared Across Beats 1-4, Scroll-Driven Hero Slider & Section 2
     ------------------------------------------------------------------------ */
  const AUTO_ADVANCE_MS = 5000;
  const SCROLL_COOLDOWN_MS = 750;
  const HERO_SWEEP_START = 0.03; // Scroll fraction where 0% AI begins sweeping
  const HERO_SWEEP_END = 0.84;   // Scroll fraction where 100% AI finishes (0.84-1.00 = clean resting hold)
  const WF_SWEEP_END = 0.84;     // Section 2 5-title sweep completes at 84% (84-100% = clean resting hold)
  const EXP_SWEEP_END = 0.88;    // Section 4 6-studio glide completes at 88% (88-100% = clean resting hold)
  const SOL_SWEEP_END = 0.86;    // Section 5 6-solution sweep completes at 86% (86-100% = clean resting hold)
  const INTRO_HOLD_MIN_MS = 950; // Minimum hold on Beat 4A Marketeroid Intro before deliberate scroll unlocks
  const SECTION_HOLD_MS = 700;   // Crisp tactile break-scroll hold after every section & on section lock

  let currentStep = 0;
  let revealTarget = 0;
  let revealCurrent = 0;
  let autoTimer = null;
  let lastStepAt = 0;
  let touchStartY = null;

  let sliderTarget = 0; // shader aiFraction: 0 = 100% Real Human, 1 = 100% Digital AI
  let sliderCurrent = 0;
  let isInteractingWithSlider = false;
  let hasTouchedSlider = false;
  let activeBandId = "";
  let swapTimeout = null;
  let isSyncingScrollFromSlider = false;
  let isHeroVisible = true;
  let isSection2Visible = false;
  let isSection3Visible = false;
  let isSection4Visible = false;
  let isSection5Visible = false;
  let wfScrollProgress = 0;
  let expScrollProgress = 0;
  let solScrollProgress = 0;

  let activeWorkflowIdx = -1;
  let wfClickLockUntil = 0;

  let activeSolutionIdx = -1;
  let solClickLockUntil = 0;
  let solBriefSwapTimer = null;
  let solGlyphGlideTimer = null;

  let activeExpertiseIdx = -1;
  let expBriefSwapTimer = null;
  let expItemCenters = [];
  let expStartTx = 0;
  let expEndTx = 0;
  let expTargetTx = 0;
  let expCurrentTx = 0;
  let expMeasured = false;

  /* ------------------------------------------------------------------------
     Unified Gesture-Choreographed Scroll Engine (Desktop > 860px)
     ------------------------------------------------------------------------
     Replaces fighting native momentum + timer freezes with one deterministic
     state machine of 23 clean editorial stops:
       [0]     Hero Beat 4A ("Introducing Marketeroid" — firm intro hold)
       [1..5]  Hero Beat 4B Human <-> AI Spectrum (0%, 25%, 50%, 75%, 100% AI)
       [6..10] Section 2 "What it can run" (Top 70%) + RayAI CTA Band (Bottom 30%)
       [11..16] Section 3 "Our expertise" (Studios 1..6 centered on circle)
       [17..22] Section 4 "Solutions" (Solutions 1..6 — arrow glides 2 <-> 3)
     ------------------------------------------------------------------------ */
  const PAGE_STOPS = [
    { section: "hero", type: "hero-intro", aiPct: 0, holdMs: 850 },
    { section: "hero", type: "hero-band", aiPct: 0, holdMs: 420 },
    { section: "hero", type: "hero-band", aiPct: 25, holdMs: 360 },
    { section: "hero", type: "hero-band", aiPct: 50, holdMs: 420 },
    { section: "hero", type: "hero-band", aiPct: 75, holdMs: 360 },
    { section: "hero", type: "hero-band", aiPct: 100, holdMs: 560 },
    ...WORKFLOW_CATEGORIES.map((_, i) => ({
      section: "services",
      type: "workflow",
      idx: i,
      holdMs: i === WORKFLOW_CATEGORIES.length - 1 ? 560 : 380,
    })),
    ...(expertiseTrackEl
      ? EXPERTISE_STUDIOS.map((_, i) => ({
          section: "expertise",
          type: "expertise",
          idx: i,
          holdMs: i === EXPERTISE_STUDIOS.length - 1 ? 560 : 440,
        }))
      : []),
    ...(solutionsTrackEl
      ? SOLUTIONS_ITEMS.map((_, i) => ({
          section: "solutions",
          type: "solution",
          idx: i,
          holdMs: i === 2 || i === 3 ? 520 : 380,
        }))
      : []),
    { section: "contact", type: "contact", holdMs: 620 },
  ];

  const STOP_IDX_HERO_INTRO = 0;
  const STOP_IDX_HERO_BAND0 = 1;
  const STOP_IDX_WF_START = 6;
  const STOP_IDX_EXP_START = STOP_IDX_WF_START + WORKFLOW_CATEGORIES.length; // 11
  const STOP_IDX_SOL_START = STOP_IDX_EXP_START + EXPERTISE_STUDIOS.length; // 17

  let currentStopIdx = 0;
  let smoothScrollRafId = null;
  let scrollSettleTimer = null;
  let isProgrammaticScroll = false;
  let lastScrollY = 0;
  let scrollDir = 1;

  // Inertia-rejecting wheel gesture classifier
  let wheelLockUntil = 0;
  let lastWheelAt = 0;
  let lastWheelAbsDelta = 0;
  let lastWheelDir = 0;

  function isDesktopChoreographed() {
    return window.innerWidth > 860 && !REDUCED_MOTION;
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

  function scheduleScrollRelease(onDone = null, delayMs = 90) {
    if (scrollSettleTimer !== null) clearTimeout(scrollSettleTimer);
    scrollSettleTimer = setTimeout(() => {
      scrollSettleTimer = null;
      isProgrammaticScroll = false;
      if (typeof onDone === "function") onDone();
    }, delayMs);
  }

  /* Atomic single-frame scroll sync for pinned sticky stops (ZERO 1px sticky jitter!) */
  function snapScrollAtomic(targetY, onDone = null) {
    const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const destY = Math.max(0, Math.min(maxY, Math.round(targetY)));
    cancelSmoothScroll();
    isProgrammaticScroll = true;
    window.scrollTo({ top: destY, behavior: "instant" });
    scheduleScrollRelease(onDone, 90);
  }

  function smoothScrollTo(targetY, durationMs = 640, onDone = null) {
    const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const destY = Math.max(0, Math.min(maxY, Math.round(targetY)));
    const startY = window.scrollY;
    const dist = destY - startY;

    cancelSmoothScroll();
    if (Math.abs(dist) < 2 || REDUCED_MOTION) {
      isProgrammaticScroll = true;
      window.scrollTo({ top: destY, behavior: "instant" });
      scheduleScrollRelease(onDone, 90);
      return;
    }

    isProgrammaticScroll = true;
    const startTime = performance.now();

    function step(now) {
      const t = Math.min(1, (now - startTime) / durationMs);
      // Silky easeOutQuart deceleration
      const eased = 1 - Math.pow(1 - t, 4);
      window.scrollTo({ top: startY + dist * eased, behavior: "instant" });

      if (t < 1) {
        smoothScrollRafId = requestAnimationFrame(step);
      } else {
        smoothScrollRafId = null;
        scheduleScrollRelease(onDone, 90);
      }
    }

    smoothScrollRafId = requestAnimationFrame(step);
  }

  function getDocTop(el) {
    return el ? Math.round(el.getBoundingClientRect().top + window.scrollY) : 0;
  }

  function computeStopScrollY(stop) {
    const vh = window.innerHeight;
    if (stop.type === "hero-intro") return 0;

    if (stop.type === "hero-band" && heroTrackEl) {
      const heroSpan = Math.max(1, heroTrackEl.offsetHeight - vh);
      const frac =
        HERO_SWEEP_START + (stop.aiPct / 100) * (HERO_SWEEP_END - HERO_SWEEP_START);
      return Math.round(frac * heroSpan);
    }

    if (stop.type === "workflow" && workflowsTrackEl) {
      const wfTop = getDocTop(workflowsTrackEl);
      const wfSpan = Math.max(1, workflowsTrackEl.offsetHeight - vh);
      const frac = ((stop.idx + 0.25) / WORKFLOW_CATEGORIES.length) * WF_SWEEP_END;
      return Math.round(wfTop + frac * wfSpan);
    }

    if (stop.type === "expertise" && expertiseTrackEl) {
      const expTop = getDocTop(expertiseTrackEl);
      const expSpan = Math.max(1, expertiseTrackEl.offsetHeight - vh);
      if (expMeasured && expItemCenters.length > 1) {
        const totalSpanPx = Math.max(
          1,
          expItemCenters[expItemCenters.length - 1] - expItemCenters[0]
        );
        const frac =
          ((expItemCenters[stop.idx] - expItemCenters[0]) / totalSpanPx) * EXP_SWEEP_END;
        return Math.round(expTop + frac * expSpan);
      }
      return Math.round(
        expTop + (stop.idx / Math.max(1, EXPERTISE_STUDIOS.length - 1)) * EXP_SWEEP_END * expSpan
      );
    }

    if (stop.type === "solution" && solutionsTrackEl) {
      const solTop = getDocTop(solutionsTrackEl);
      const solSpan = Math.max(1, solutionsTrackEl.offsetHeight - vh);
      const frac = ((stop.idx + 0.25) / SOLUTIONS_ITEMS.length) * SOL_SWEEP_END;
      return Math.round(solTop + frac * solSpan);
    }

    if (stop.type === "contact" && ctaSectionEl) {
      return getDocTop(ctaSectionEl);
    }

    return window.scrollY;
  }

  function restoreHeroIntroState() {
    hasTouchedSlider = false;
    setAiPercent(0, false, false);
    heroTitleOverlay?.classList.remove("is-dismissed");
    heroTitleOverlay?.classList.add("is-visible");
    heroTitleOverlay?.setAttribute("aria-hidden", "false");
    heroWingLeft?.classList.remove("is-visible");
    heroWingLeft?.setAttribute("aria-hidden", "true");
    heroWingRight?.classList.remove("is-visible");
    heroWingRight?.setAttribute("aria-hidden", "true");
  }

  function goToPageStop(nextIdx, customDuration = null) {
    if (currentStep !== 3) return;
    const targetIdx = Math.max(0, Math.min(PAGE_STOPS.length - 1, nextIdx));
    const prevStop = PAGE_STOPS[currentStopIdx] || PAGE_STOPS[0];
    const stop = PAGE_STOPS[targetIdx];
    const sectionChanged = prevStop.section !== stop.section;
    currentStopIdx = targetIdx;

    // Determine silky transition duration & clean gesture lock
    const isSolCrossHalf =
      stop.type === "solution" &&
      prevStop.type === "solution" &&
      (prevStop.idx < 3) !== (stop.idx < 3);

    const scrollDuration =
      customDuration !== null
        ? customDuration
        : sectionChanged
          ? 740
          : stop.type === "expertise"
            ? 560
            : isSolCrossHalf
              ? 520
              : 420;

    const lockDuration = sectionChanged
      ? Math.max(scrollDuration + 120, stop.holdMs + 160)
      : isSolCrossHalf
        ? 580
        : stop.holdMs;

    wheelLockUntil = performance.now() + lockDuration;

    // Immediately drive target section's visual state so transitions feel instantaneous & crisp
    if (stop.type === "hero-intro") {
      restoreHeroIntroState();
      siteHeader?.classList.remove("is-on-light");
    } else if (stop.type === "hero-band") {
      activateSpectrumMode();
      setAiPercent(stop.aiPct, true, false);
      siteHeader?.classList.remove("is-on-light");
    } else if (stop.type === "workflow") {
      activateSpectrumMode();
      setAiPercent(100, false, false);
      wfClickLockUntil = performance.now() + scrollDuration + 120;
      renderWorkflowCategory(stop.idx);
      siteHeader?.classList.add("is-on-light");
    } else if (stop.type === "expertise") {
      siteHeader?.classList.add("is-on-light");
      if (expMeasured && expItemCenters.length > stop.idx) {
        expTargetTx = window.innerWidth * 0.5 - expItemCenters[stop.idx];
        if (REDUCED_MOTION) {
          expCurrentTx = expTargetTx;
          applyExpertiseTrackX(expCurrentTx);
          setActiveExpertise(stop.idx);
        }
      } else {
        setActiveExpertise(stop.idx);
      }
    } else if (stop.type === "solution") {
      siteHeader?.classList.remove("is-on-light");
      solClickLockUntil = performance.now() + scrollDuration + 120;
      renderSolution(stop.idx, true);
    } else if (stop.type === "contact") {
      activateSpectrumMode();
      siteHeader?.classList.remove("is-on-light");
    }

    const destY = computeStopScrollY(stop);
    if (sectionChanged) {
      smoothScrollTo(destY, scrollDuration);
    } else {
      // Inside a pinned sticky section, update scrollY in one atomic frame so
      // position: sticky stays razor-still with ZERO 1px compositor jitter!
      snapScrollAtomic(destY);
    }
  }

  /* ------------------------------------------------------------------------
     Section 2: "What it can run" — Grey -> Black Scroll & Click Controller
     Matches user mockup: stacked ALL-CAPS left titles + 01-05 inline hairline list
     ------------------------------------------------------------------------ */
  function renderWorkflowCategory(index) {
    const clamped = Math.max(0, Math.min(WORKFLOW_CATEGORIES.length - 1, index));
    if (clamped === activeWorkflowIdx) return;
    activeWorkflowIdx = clamped;

    const cat = WORKFLOW_CATEGORIES[clamped];

    wfTitleBtns.forEach((btn, idx) => {
      const isActive = idx === clamped;
      btn.classList.toggle("is-active", isActive);
      btn.setAttribute("aria-selected", String(isActive));
    });

    if (wfPointsList) {
      wfPointsList.innerHTML = "";
      cat.points.forEach((label, i) => {
        const li = document.createElement("li");
        li.className = "wf-point-row";
        if (!REDUCED_MOTION) {
          li.style.animationDelay = `${i * 42}ms`;
        }

        const numSpan = document.createElement("span");
        numSpan.className = "wf-point-num";
        numSpan.textContent = `0${i + 1}`;

        const textSpan = document.createElement("span");
        textSpan.className = "wf-point-label";
        textSpan.textContent = label;

        li.appendChild(numSpan);
        li.appendChild(textSpan);
        wfPointsList.appendChild(li);
      });
    }
  }

  // Initialize Section 2 with Category 01 active
  renderWorkflowCategory(0);

  // Direct click on any of the 5 left titles highlights & jumps cleanly to its choreographed stop
  wfTitleBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = parseInt(btn.getAttribute("data-wf") || "0", 10);
      if (isDesktopChoreographed() && currentStep === 3) {
        goToPageStop(STOP_IDX_WF_START + idx, 420);
      } else {
        renderWorkflowCategory(idx);
      }
    });
  });

  /* ------------------------------------------------------------------------
     Section 4: "Our Expertise" — Tuesday.me Circular-Mask Scroll & Live Swap
     Measures exact center of each studio title so Branding Studio starts dead-center,
     glides smoothly through all 6 studios, swaps the circular photo & centered brief!
     ------------------------------------------------------------------------ */
  function setActiveExpertise(index) {
    const clamped = Math.max(0, Math.min(EXPERTISE_STUDIOS.length - 1, index));
    if (clamped === activeExpertiseIdx) return;
    const isInitial = activeExpertiseIdx === -1;
    activeExpertiseIdx = clamped;

    const studio = EXPERTISE_STUDIOS[clamped];

    expCircleImgs.forEach((img, idx) => {
      img.classList.toggle("is-active", idx === clamped);
    });
    expBackItems.forEach((item, idx) => {
      item.classList.toggle("is-active", idx === clamped);
    });
    expFrontItems.forEach((item, idx) => {
      item.classList.toggle("is-active", idx === clamped);
    });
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
    if (expExploreLabel) {
      expExploreLabel.textContent = `Explore ${studio.name}`;
    }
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

  function measureExpertiseTrack(snapCurrent = false) {
    if (!expTrackBack || !expBackItems.length) return;
    expItemCenters = expBackItems.map((el) => el.offsetLeft + el.offsetWidth * 0.5);
    const halfW = window.innerWidth * 0.5;
    expStartTx = halfW - expItemCenters[0];
    expEndTx = halfW - expItemCenters[expItemCenters.length - 1];
    expTargetTx = expStartTx + expScrollProgress * (expEndTx - expStartTx);
    if (!expMeasured || snapCurrent || REDUCED_MOTION) {
      expCurrentTx = expTargetTx;
      expMeasured = true;
      applyExpertiseTrackX(expCurrentTx);
      updateExpertiseOverlapForTx(expCurrentTx);
    }
  }

  // Initialize Section 3 cleanly on Branding Studio & re-measure once web fonts load
  setActiveExpertise(0);
  measureExpertiseTrack(true);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => measureExpertiseTrack(true));
  }

  // Direct click on bottom indicator dots smoothly glides that studio onto the circle
  expDots.forEach((dot) => {
    dot.addEventListener("click", () => {
      const idx = parseInt(dot.getAttribute("data-exp-dot") || "0", 10);
      if (isDesktopChoreographed() && currentStep === 3) {
        goToPageStop(STOP_IDX_EXP_START + idx, 560);
      } else {
        setActiveExpertise(idx);
      }
    });
  });

  /* ------------------------------------------------------------------------
     Section 4: "RayAI · The Intelligence Layer" — 3s Auto-Advance + Next Button
     Starts on Heading Only (Slide 0), automatically advances every 3 seconds
     once Section 4 is in view, and supports instant manual Next / dot jumps
     ------------------------------------------------------------------------ */
  const RAY_AUTO_MS = 3000;
  let raySlideIdx = 0;
  let rayAutoTimer = null;

  function stopRayAutoAdvance() {
    if (rayAutoTimer) {
      clearInterval(rayAutoTimer);
      rayAutoTimer = null;
    }
  }

  function startRayAutoAdvance() {
    stopRayAutoAdvance();
    if (rayaiSlides.length < 2) return;
    rayAutoTimer = setInterval(() => {
      goToRaySlide((raySlideIdx + 1) % rayaiSlides.length, true);
    }, RAY_AUTO_MS);
  }

  function goToRaySlide(nextIndex, isAuto = false) {
    if (!rayaiSlides.length) return;
    const target = ((nextIndex % rayaiSlides.length) + rayaiSlides.length) % rayaiSlides.length;
    if (target === raySlideIdx && isAuto) return;

    const prev = raySlideIdx;
    raySlideIdx = target;

    rayaiSlides.forEach((slide, idx) => {
      slide.classList.remove("is-active", "is-exiting");
      if (idx === target) {
        slide.classList.add("is-active");
      } else if (idx === prev && prev !== target) {
        slide.classList.add("is-exiting");
      }
    });

    rayaiDots.forEach((dot, idx) => {
      dot.classList.remove("is-active");
      dot.setAttribute("aria-selected", String(idx === target));
      if (idx === target) {
        // Force clean restart of the 3s CSS progress animation
        void dot.offsetWidth;
        dot.classList.add("is-active");
      }
    });

    if (rayaiCounter) {
      rayaiCounter.textContent = `0${target + 1} / 0${rayaiSlides.length}`;
    }

    if (!isAuto && isSection2Visible) {
      startRayAutoAdvance();
    }
  }

  rayaiNextBtn?.addEventListener("click", () => {
    goToRaySlide(raySlideIdx + 1, false);
  });

  rayaiDots.forEach((dot) => {
    dot.addEventListener("click", () => {
      const idx = parseInt(dot.getAttribute("data-ray-dot") || "0", 10);
      goToRaySlide(idx, false);
    });
  });

  /* ------------------------------------------------------------------------
     Section 3 Pill Hover-Only Exact Hero Effect (Mode A Localized Code Matrix)
     Replicates the Hero portrait's exact vertical binary/data-code matrix,
     horizontal light-sheen bands, warm amber-gold (left) -> electric cyan (right)
     split grade, and soft fading Mode A cursor brush trail — ZERO bouncing or
     pointer-attracted dots! Strictly active ONLY while hovering the pill box.
     ------------------------------------------------------------------------ */
  function initRayaiPillParticles() {
    if (!rayaiRibbonEl || !rayaiPillParticles || REDUCED_MOTION) return;
    const ctx = rayaiPillParticles.getContext("2d");
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let hovering = false;
    let rafId = null;
    let fadeStopTimer = null;
    let lastFrameAt = 0;

    // Exact Hero Mode A fading brush trail (12 soft circular reveal stamps)
    const PILL_TRAIL_COUNT = 12;
    const trail = Array.from({ length: PILL_TRAIL_COUNT }, () => ({
      x: -999,
      y: -999,
      strength: 0,
      radius: 96,
    }));
    let trailHeadIdx = 1;
    let prevPx = -999;
    let prevPy = -999;
    let stampAccum = 0;

    const glyphs = ["0", "1", "0", "1", "0", "1", "0", "1", "|", "[", "]"];
    let fineCols = [];
    let boldCols = [];
    let sheenRows = [];

    function hash11(n) {
      const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
      return s - Math.floor(s);
    }

    function resizePillCanvas() {
      const rect = rayaiRibbonEl.getBoundingClientRect();
      w = Math.max(1, Math.round(rect.width));
      h = Math.max(1, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      rayaiPillParticles.width = Math.round(w * dpr);
      rayaiPillParticles.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Fine vertical binary columns (matches Hero fineGrid)
      const fineStep = 10;
      fineCols = Array.from({ length: Math.ceil(w / fineStep) }, (_, i) => ({
        x: i * fineStep + 5,
        seed: hash11(i * 13.37 + 5.1),
        speed: 1.0 + hash11(i * 7.13 + 2.3) * 1.65,
        active: hash11(i * 9.41 + 1.7) > 0.16,
      }));

      // Crisp accent bold binary columns (matches Hero boldGrid)
      const boldStep = 22;
      boldCols = Array.from({ length: Math.ceil(w / boldStep) }, (_, i) => ({
        x: i * boldStep + 11,
        seed: hash11(i * 29.7 + 17.3),
        speed: 0.72 + hash11(i * 19.1 + 4.2) * 1.25,
        active: hash11(i * 11.9 + 3.1) > 0.56,
      }));

      // Subtle internal horizontal light-sheen bands (matches Hero sheenBand)
      const rowStep = 6;
      sheenRows = Array.from({ length: Math.ceil(h / rowStep) }, (_, i) => ({
        y: i * rowStep,
        weight: hash11(i + 27.3),
      }));
    }

    function sampleTrailMask(x, y) {
      let maxVal = 0;
      for (let i = 0; i < PILL_TRAIL_COUNT; i++) {
        const pt = trail[i];
        if (pt.strength <= 0.004) continue;
        const d = Math.hypot(x - pt.x, y - pt.y);
        if (d < pt.radius) {
          const t = 1 - d / pt.radius;
          // Smoothstep radial falloff matching Hero shader
          const falloff = t * t * (3 - 2 * t) * pt.strength;
          if (falloff > maxVal) maxVal = falloff;
        }
      }
      return Math.min(1, maxVal);
    }

    function drawFrame(now) {
      const dt = Math.min(0.05, lastFrameAt ? (now - lastFrameAt) / 1000 : 0.016);
      lastFrameAt = now;
      const elapsed = now * 0.001;

      // Update Mode A trail decay (head follows pointer smoothly, tail stamps fade cleanly)
      const head = trail[0];
      if (hovering && prevPx > -100) {
        if (head.strength < 0.02) {
          head.x = prevPx;
          head.y = prevPy;
        } else {
          const follow = Math.min(1, dt * 16);
          head.x += (prevPx - head.x) * follow;
          head.y += (prevPy - head.y) * follow;
        }
        head.strength += (1 - head.strength) * Math.min(1, dt * 10);
        head.radius = Math.max(88, h * 0.62);
      } else {
        head.strength *= Math.exp(-dt * 4.2);
        if (head.strength < 0.004) head.strength = 0;
      }

      const decay = Math.exp(-dt * 2.4);
      let anyActive = head.strength > 0.004;
      for (let i = 1; i < PILL_TRAIL_COUNT; i++) {
        const pt = trail[i];
        if (pt.strength > 0.004) {
          pt.strength *= decay;
          pt.radius *= 1 - dt * 0.08;
          anyActive = true;
        } else {
          pt.strength = 0;
        }
      }

      ctx.clearRect(0, 0, w, h);

      if (!anyActive && !hovering) {
        rafId = null;
        return;
      }

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      // 1. Subtle horizontal light-sheen ribbons strictly inside the fading Mode A brush trail
      for (let r = 0; r < sheenRows.length; r++) {
        const row = sheenRows[r];
        if (row.weight < 0.62) continue;
        for (let i = 0; i < PILL_TRAIL_COUNT; i++) {
          const pt = trail[i];
          if (pt.strength <= 0.015) continue;
          const dy = Math.abs(row.y - pt.y);
          if (dy >= pt.radius) continue;
          const span = Math.sqrt(Math.max(0, pt.radius * pt.radius - dy * dy));
          const u = Math.max(0, Math.min(1, pt.x / Math.max(1, w)));
          const alpha = ((1 - dy / pt.radius) * pt.strength * (row.weight - 0.58) * 0.34).toFixed(3);
          ctx.fillStyle =
            u < 0.48
              ? `rgba(246, 178, 86, ${alpha})`
              : `rgba(56, 214, 248, ${alpha})`;
          ctx.fillRect(pt.x - span * 0.85, row.y, span * 1.7, 1.5);
        }
      }

      // 2. Fine vertical scrolling binary matrix (strictly revealed inside Mode A hover trail!)
      const fineRowH = 12;
      const fineRowCount = Math.ceil(h / fineRowH);
      ctx.font = '600 9.5px "JetBrains Mono", ui-monospace, monospace';

      for (let c = 0; c < fineCols.length; c++) {
        const col = fineCols[c];
        if (!col.active) continue;
        const scrollTick = Math.floor(elapsed * col.speed + col.seed * 50);
        const u = col.x / Math.max(1, w);

        for (let r = 0; r < fineRowCount; r++) {
          const gy = r * fineRowH + 6;
          const mask = sampleTrailMask(col.x, gy);
          if (mask <= 0.04) continue;

          const gIdx = Math.floor(hash11(c * 31.7 + (r + scrollTick) * 17.3) * glyphs.length);
          const alpha = Math.min(0.92, mask * 0.82);

          if (mask > 0.68) {
            ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(2)})`;
          } else if (u < 0.48) {
            ctx.fillStyle = `rgba(248, 184, 88, ${alpha.toFixed(2)})`;
          } else {
            ctx.fillStyle = `rgba(62, 218, 250, ${alpha.toFixed(2)})`;
          }
          ctx.fillText(glyphs[gIdx], col.x, gy);
        }
      }

      // 3. Crisp accent vertical binary columns (matches Hero boldGlyph layer)
      const boldRowH = 18;
      const boldRowCount = Math.ceil(h / boldRowH);
      ctx.font = '700 13px "JetBrains Mono", ui-monospace, monospace';

      for (let c = 0; c < boldCols.length; c++) {
        const col = boldCols[c];
        if (!col.active) continue;
        const scrollTick = Math.floor(elapsed * col.speed + col.seed * 31);
        const u = col.x / Math.max(1, w);

        for (let r = 0; r < boldRowCount; r++) {
          const gy = r * boldRowH + 9;
          const mask = sampleTrailMask(col.x, gy);
          if (mask <= 0.14) continue;

          const gIdx = Math.floor(hash11(c * 19.3 + (r + scrollTick) * 11.1) * 8);
          const alpha = Math.min(0.95, mask * 0.88);
          ctx.fillStyle =
            mask > 0.55
              ? `rgba(255, 255, 255, ${alpha.toFixed(2)})`
              : u < 0.48
                ? `rgba(250, 196, 112, ${alpha.toFixed(2)})`
                : `rgba(110, 232, 255, ${alpha.toFixed(2)})`;
          ctx.fillText(glyphs[gIdx], col.x, gy);
        }
      }

      if (hovering || anyActive) {
        rafId = requestAnimationFrame(drawFrame);
      } else {
        rafId = null;
        ctx.clearRect(0, 0, w, h);
      }
    }

    function startLoop() {
      if (fadeStopTimer) {
        clearTimeout(fadeStopTimer);
        fadeStopTimer = null;
      }
      if (!w || !h) resizePillCanvas();
      if (rafId === null) {
        lastFrameAt = 0;
        rafId = requestAnimationFrame(drawFrame);
      }
    }

    rayaiRibbonEl.addEventListener("pointerenter", (e) => {
      resizePillCanvas();
      const rect = rayaiRibbonEl.getBoundingClientRect();
      prevPx = e.clientX - rect.left;
      prevPy = e.clientY - rect.top;
      stampAccum = 0;
      hovering = true;
      rayaiRibbonEl.classList.add("is-hovering");
      startLoop();
    });

    rayaiRibbonEl.addEventListener("pointermove", (e) => {
      if (!hovering) return;
      const rect = rayaiRibbonEl.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;

      if (prevPx > -100) {
        stampAccum += Math.hypot(px - prevPx, py - prevPy);
        if (stampAccum > 24) {
          stampAccum = 0;
          const slot = trail[trailHeadIdx];
          slot.x = px;
          slot.y = py;
          slot.strength = 0.92;
          slot.radius = Math.max(76, h * 0.52);
          trailHeadIdx++;
          if (trailHeadIdx >= PILL_TRAIL_COUNT) trailHeadIdx = 1;
        }
      }
      prevPx = px;
      prevPy = py;
    });

    rayaiRibbonEl.addEventListener("pointerleave", () => {
      hovering = false;
      prevPx = -999;
      prevPy = -999;
      rayaiRibbonEl.classList.remove("is-hovering");
      fadeStopTimer = setTimeout(() => {
        if (!hovering && rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
          for (let i = 0; i < PILL_TRAIL_COUNT; i++) trail[i].strength = 0;
          ctx.clearRect(0, 0, w, h);
        }
      }, 480);
    });

    window.addEventListener("resize", () => {
      if (hovering) resizePillCanvas();
    });
  }

  initRayaiPillParticles();

  /* ------------------------------------------------------------------------
     Section 5: "Solutions" — Video-Masked "Soluti[O]ns" + Circular Portal + Swap
     - Top 3 solutions show Short Brief Top-Right & Mild TTC Glyphs Bottom-Right
     - Bottom 3 solutions swap Short Brief to Bottom-Right & move Glyphs UP to Top-Right
     - Calibrates exact optical spacing between "Soluti", circular "O", and "ns"
     ------------------------------------------------------------------------ */
  function calibrateSolutionsWordmark() {
    if (!solSvgLeftText || !solSvgRightText || !solCirclePortal) return;
    const leftLen = solSvgLeftText.getComputedTextLength();
    const rightLen = solSvgRightText.getComputedTextLength();
    if (!leftLen || leftLen < 100 || !rightLen) return;

    // Span the entire 1200px SVG width edge-to-edge: "Soluti" flush left, "ns" flush right,
    // and oversized circular "O" portal centered cleanly between them!
    const leftEnd = -4 + leftLen;
    const rightStart = 1200 - rightLen;
    const availableSpace = rightStart - leftEnd;
    const opticalGap = 14;
    const circleDiam = Math.max(255, Math.min(304, availableSpace - opticalGap * 2));
    const circleCenterX = leftEnd + availableSpace * 0.5;

    solSvgRightText.setAttribute("x", rightStart.toFixed(1));
    solCirclePortal.style.left = `${((circleCenterX / 1200) * 100).toFixed(3)}%`;
    solCirclePortal.style.width = `${((circleDiam / 1200) * 100).toFixed(3)}%`;

    // Sync the traveling arrow glyph's exact horizontal center, exact circle width,
    // and clean vertical Top & Bottom positions (strictly clear of the circle & wordmark mask!)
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
        const maxTopY = stageTop - glyphHeight * 0.5 - 6;
        const topY = Math.min(idealTopY, maxTopY);

        const idealBottomY = bottomBandRect
          ? bottomBandRect.top - containerRect.top + bottomBandRect.height * 0.5
          : stageBottom + glyphHeight * 0.5 + 10;
        const minBottomY = stageBottom + glyphHeight * 0.5 + 6;
        const bottomY = Math.max(idealBottomY, minBottomY);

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

    solPortalImgs.forEach((img, idx) => {
      img.classList.toggle("is-active", idx === clamped);
    });

    if (solutionsStickyEl) {
      solutionsStickyEl.classList.toggle("is-top-active", isTopHalf);
      solutionsStickyEl.classList.toggle("is-bottom-active", !isTopHalf);
    }

    // Trigger mild glide transit animation whenever the traveling arrow glyph crosses Bottom <-> Top
    if (solTravelGlyphWrap && !sameHalf && animateSwap && !REDUCED_MOTION) {
      if (solGlyphGlideTimer) clearTimeout(solGlyphGlideTimer);
      solTravelGlyphWrap.classList.remove("is-gliding-up", "is-gliding-down");
      void solTravelGlyphWrap.offsetWidth;
      solTravelGlyphWrap.classList.add(isTopHalf ? "is-gliding-down" : "is-gliding-up");
      solGlyphGlideTimer = setTimeout(() => {
        solTravelGlyphWrap.classList.remove("is-gliding-up", "is-gliding-down");
      }, 940);
    }

    // Only fade-swap in place when switching inside the same half; crossing Top <-> Bottom slides quadrants cleanly!
    applySolutionBrief(item, isTopHalf, animateSwap && sameHalf);
  }

  // Initialize Section 5 cleanly on Creative Strategy Office & calibrate SVG wordmark after fonts load
  renderSolution(0, false);
  calibrateSolutionsWordmark();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => calibrateSolutionsWordmark());
  }

  // Direct click on any of the 6 Solution titles highlights it & glides cleanly to its stop
  solTitleBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = parseInt(btn.getAttribute("data-sol") || "0", 10);
      if (isDesktopChoreographed() && currentStep === 3) {
        goToPageStop(STOP_IDX_SOL_START + idx, 480);
      } else {
        renderSolution(idx, true);
      }
    });
  });

  /* ------------------------------------------------------------------------
     Bottom-Center Human (Left) -> AI (Right) Spectrum Slider + Editorial Wings
     ------------------------------------------------------------------------ */
  function activateSpectrumMode() {
    if (hasTouchedSlider || currentStep !== 3) return;
    hasTouchedSlider = true;
    if (currentStopIdx === STOP_IDX_HERO_INTRO) {
      currentStopIdx = STOP_IDX_HERO_BAND0;
    }

    heroTitleOverlay?.classList.remove("is-visible");
    heroTitleOverlay?.classList.add("is-dismissed");
    heroTitleOverlay?.setAttribute("aria-hidden", "true");

    heroWingLeft?.classList.add("is-visible");
    heroWingLeft?.setAttribute("aria-hidden", "false");
    heroWingRight?.classList.add("is-visible");
    heroWingRight?.setAttribute("aria-hidden", "false");
  }

  function renderLedgerList(listEl, items, variant) {
    if (!listEl) return;
    listEl.innerHTML = "";
    items.forEach((label) => {
      const li = document.createElement("li");
      li.className = `ledger-item ledger-item-${variant}`;
      li.textContent = label;
      listEl.appendChild(li);
    });
  }

  function applyBandContent(band, animateSwap) {
    const updateDom = () => {
      if (spTag) {
        spTag.textContent = band.tag;
        spTag.classList.toggle("is-sweet", band.tone === "sweet");
        spTag.classList.toggle("is-ai", band.tone === "ai");
      }
      if (spHeading) spHeading.textContent = band.heading;
      if (spDesc) spDesc.textContent = band.desc;
      if (spCta) {
        spCta.classList.toggle("is-shown", band.isSweet);
        spCta.setAttribute("tabindex", band.isSweet ? "0" : "-1");
      }
      renderLedgerList(spKeepList, band.keep, "keep");
      renderLedgerList(spLoseList, band.lose, "lose");
    };

    if (!animateSwap || REDUCED_MOTION) {
      updateDom();
      return;
    }

    if (swapTimeout) clearTimeout(swapTimeout);
    wingCopyBlock?.classList.add("is-swapping");
    spKeepList?.classList.add("is-swapping");
    spLoseList?.classList.add("is-swapping");

    swapTimeout = setTimeout(() => {
      updateDom();
      wingCopyBlock?.classList.remove("is-swapping");
      spKeepList?.classList.remove("is-swapping");
      spLoseList?.classList.remove("is-swapping");
    }, 150);
  }

  function syncSliderUI(aiFraction, animateSwap = true) {
    const aiPct = Math.round(aiFraction * 100);
    const humanPct = 100 - aiPct;
    const band = getSpectrumBand(aiPct);

    // Slide Left -> Right: fill width = aiPct (0% on left = 100% Human, 100% on right = 100% AI)
    if (sliderFill) sliderFill.style.width = `${aiPct}%`;
    if (sliderHumanPct) sliderHumanPct.textContent = `${humanPct}%`;
    if (sliderAiPct) sliderAiPct.textContent = `${aiPct}%`;
    if (humanBigPct) humanBigPct.textContent = `${humanPct}%`;
    if (aiBigPct) aiBigPct.textContent = `${aiPct}%`;

    labelHuman?.classList.toggle("is-active", humanPct >= 50);
    labelAi?.classList.toggle("is-active", aiPct >= 50);
    sliderWrap?.classList.toggle("is-sweet", band.isSweet);
    sliderWrap?.classList.toggle("is-ai-dominant", aiPct > 60);

    if (band.id !== activeBandId) {
      const isInitial = activeBandId === "";
      activeBandId = band.id;
      applyBandContent(band, animateSwap && !isInitial);
    }
  }

  function syncScrollToAiPercent(aiPct) {
    if (currentStep !== 3 || !heroTrackEl) return;
    const heroSpan = Math.max(1, heroTrackEl.offsetHeight - window.innerHeight);
    if (window.scrollY > heroSpan + 24) return;

    const targetFrac =
      HERO_SWEEP_START + (aiPct / 100) * (HERO_SWEEP_END - HERO_SWEEP_START);
    const targetY = Math.round(targetFrac * heroSpan);

    isSyncingScrollFromSlider = true;
    window.scrollTo({ top: targetY, behavior: "instant" });
    requestAnimationFrame(() => {
      isSyncingScrollFromSlider = false;
    });
  }

  function setAiPercent(aiPct, animateSwap = true, syncScroll = false) {
    const clampedAi = Math.max(0, Math.min(100, Math.round(aiPct)));
    sliderTarget = clampedAi / 100;
    if (sliderInput) sliderInput.value = String(clampedAi);
    syncSliderUI(sliderTarget, animateSwap);
    if (syncScroll) {
      syncScrollToAiPercent(clampedAi);
    }
  }

  // Initialize cleanly at 100% Human / 0% AI (thumb at Left end so user slides Left -> Right!)
  setAiPercent(0, false, false);

  function syncHeroStopFromAiPct(aiPct) {
    const bandStops = [0, 25, 50, 75, 100];
    let best = 0;
    let bestD = Infinity;
    for (let i = 0; i < bandStops.length; i++) {
      const d = Math.abs(aiPct - bandStops[i]);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    }
    currentStopIdx = STOP_IDX_HERO_BAND0 + best;
  }

  sliderInput?.addEventListener("pointerdown", () => {
    activateSpectrumMode();
  });

  sliderInput?.addEventListener("input", () => {
    activateSpectrumMode();
    const aiPct = parseFloat(sliderInput.value);
    setAiPercent(aiPct, true, true);
    syncHeroStopFromAiPct(aiPct);
  });

  // Gentle magnetic snap to 50/50 Marketeroid sweet spot on release within 42%-58%
  sliderInput?.addEventListener("change", () => {
    const aiPct = parseFloat(sliderInput.value);
    if (aiPct >= 42 && aiPct <= 58 && aiPct !== 50) {
      setAiPercent(50, true, true);
      syncHeroStopFromAiPct(50);
    }
  });

  sliderWrap?.addEventListener("pointerenter", () => {
    isInteractingWithSlider = true;
  });
  sliderWrap?.addEventListener("pointerleave", () => {
    isInteractingWithSlider = false;
  });
  sliderWrap?.addEventListener("pointerdown", (e) => {
    isInteractingWithSlider = true;
    activateSpectrumMode();
    e.stopPropagation();
  });
  window.addEventListener("pointerup", () => {
    isInteractingWithSlider = false;
  });

  labelAi?.addEventListener("click", () => {
    activateSpectrumMode();
    setAiPercent(100, true, true);
    syncHeroStopFromAiPct(100);
  });
  labelHuman?.addEventListener("click", () => {
    activateSpectrumMode();
    setAiPercent(0, true, true);
    syncHeroStopFromAiPct(0);
  });
  sweetMarker?.addEventListener("click", () => {
    activateSpectrumMode();
    setAiPercent(50, true, true);
    syncHeroStopFromAiPct(50);
  });

  // Hero "Hire a Marketeroid ->" CTA scrolls smoothly into Section 2 ("What it can run")
  spCta?.addEventListener("click", (e) => {
    if (!workflowsTrackEl) return;
    e.preventDefault();
    if (isDesktopChoreographed() && currentStep === 3) {
      goToPageStop(STOP_IDX_WF_START, 740);
    } else {
      smoothScrollTo(getDocTop(workflowsTrackEl), 740);
    }
  });

  /* ------------------------------------------------------------------------
     4-Beat Hero Narrative Sequencer (Auto-advance 5s OR Scroll / Touch / Keys)
     Step 0: "65% of CMOs know AI will reshape marketing."
     Step 1: "Only 6% have actually figured it out."
     Step 2: "We built the other 94% a solution."
     Step 3: Reveal Hero Portrait + Split Intro -> Unlocks Native Sticky Scroll
     ------------------------------------------------------------------------ */
  function scheduleAutoAdvance() {
    if (autoTimer) {
      clearTimeout(autoTimer);
      autoTimer = null;
    }
    if (currentStep < 3) {
      autoTimer = setTimeout(() => {
        goToStep(currentStep + 1, true);
      }, AUTO_ADVANCE_MS);
    }
  }

  function goToStep(nextStep, isAuto = false) {
    const clamped = Math.max(0, Math.min(3, nextStep));
    const now = performance.now();
    if (!isAuto && clamped === currentStep) return;
    if (!isAuto && now - lastStepAt < SCROLL_COOLDOWN_MS) return;

    const prevStep = currentStep;
    currentStep = clamped;
    lastStepAt = now;

    // Update intro text slides
    introSlides.forEach((slide, idx) => {
      slide.classList.remove("is-active", "is-exiting");
      if (idx === currentStep && currentStep < 3) {
        slide.classList.add("is-active");
      } else if (idx === prevStep && prevStep < 3 && currentStep > prevStep) {
        slide.classList.add("is-exiting");
      }
    });

    // Update step progress dots
    introDots.forEach((dot, idx) => {
      dot.classList.toggle("is-active", idx === currentStep);
    });

    const isHeroRevealed = currentStep === 3;
    revealTarget = isHeroRevealed ? 1 : 0;

    // Unlock native smooth page scrolling once Beat 4 arrives
    document.body.classList.toggle("is-intro-locked", !isHeroRevealed);

    introSequenceEl?.classList.toggle("is-complete", isHeroRevealed);
    sliderWrap?.classList.toggle("is-visible", isHeroRevealed);
    sliderWrap?.setAttribute("aria-hidden", String(!isHeroRevealed));
    sliderPrompt?.classList.toggle("is-visible", isHeroRevealed);
    sliderPrompt?.setAttribute("aria-hidden", String(!isHeroRevealed));

    if (!isHeroRevealed) {
      hasTouchedSlider = false;
      currentStopIdx = STOP_IDX_HERO_INTRO;
      wheelLockUntil = 0;
      window.scrollTo({ top: 0, behavior: "instant" });
      siteHeader?.classList.remove("is-on-light");

      heroTitleOverlay?.classList.remove("is-visible", "is-dismissed");
      heroTitleOverlay?.setAttribute("aria-hidden", "true");
      heroWingLeft?.classList.remove("is-visible");
      heroWingLeft?.setAttribute("aria-hidden", "true");
      heroWingRight?.classList.remove("is-visible");
      heroWingRight?.setAttribute("aria-hidden", "true");
      setAiPercent(0, false, false);
    } else {
      cancelSmoothScroll();
      window.scrollTo({ top: 0, behavior: "instant" });
      lastScrollY = 0;

      // Marketeroid Intro Hold: lock firmly on Stop 0 (Beat 4A) for 850ms so
      // scrolling NEVER slips straight into the slider!
      currentStopIdx = hasTouchedSlider ? STOP_IDX_HERO_BAND0 : STOP_IDX_HERO_INTRO;
      wheelLockUntil = performance.now() + (hasTouchedSlider ? 450 : INTRO_HOLD_MIN_MS);

      const showIntro = !hasTouchedSlider;
      heroTitleOverlay?.classList.toggle("is-visible", showIntro);
      heroTitleOverlay?.classList.toggle("is-dismissed", !showIntro);
      heroTitleOverlay?.setAttribute("aria-hidden", String(!showIntro));

      heroWingLeft?.classList.toggle("is-visible", hasTouchedSlider);
      heroWingLeft?.setAttribute("aria-hidden", String(!hasTouchedSlider));
      heroWingRight?.classList.toggle("is-visible", hasTouchedSlider);
      heroWingRight?.setAttribute("aria-hidden", String(!hasTouchedSlider));
      measureExpertiseTrack(true);
      handlePageScroll();
    }

    scheduleAutoAdvance();
  }

  /* ------------------------------------------------------------------------
     Unified Scroll Synchronizer:
     Keeps header dark/light polarity, Section 3 iris bloom & auto-advance,
     Section 5 video playback, and direct scrollbar drags 100% in sync!
     ------------------------------------------------------------------------ */
  function handlePageScroll() {
    const curY = window.scrollY;
    if (curY !== lastScrollY) {
      scrollDir = curY > lastScrollY ? 1 : -1;
      lastScrollY = curY;
    }

    if (heroTrackEl) {
      const heroRect = heroTrackEl.getBoundingClientRect();
      isHeroVisible = heroRect.bottom > -20;
    }

    if (currentStep !== 3) return;

    const vh = window.innerHeight;
    const isManualNativeScroll = !isProgrammaticScroll && !isSyncingScrollFromSlider;

    // 1. Hero Spectrum Sync (when manually dragging browser scrollbar)
    if (heroTrackEl && isManualNativeScroll) {
      const heroSpan = Math.max(1, heroTrackEl.offsetHeight - vh);
      const heroProgress = Math.max(0, Math.min(1, curY / heroSpan));

      if (curY > 18) {
        activateSpectrumMode();
        const rawT = Math.max(
          0,
          Math.min(1, (heroProgress - HERO_SWEEP_START) / (HERO_SWEEP_END - HERO_SWEEP_START))
        );
        const aiPct = Math.round(rawT * 100);
        if (Math.round(sliderTarget * 100) !== aiPct) {
          setAiPercent(aiPct, true, false);
        }
        if (curY < heroSpan) {
          syncHeroStopFromAiPct(aiPct);
        }
      } else if (hasTouchedSlider && Math.round(sliderTarget * 100) !== 0) {
        setAiPercent(0, true, false);
      }
    }

    // 2. Section 2 ("What it can run" Top 70% + "RayAI" CTA Band Bottom 30%):
    // adaptive header polarity, 3s RayAI stat auto-advance, and direct scrollbar sync
    const inSolutionsDarkHeader = solutionsTrackEl
      ? solutionsTrackEl.getBoundingClientRect().top <= 72
      : false;
    const inContactDarkHeader = ctaSectionEl
      ? ctaSectionEl.getBoundingClientRect().top <= 72
      : false;

    if (workflowsTrackEl) {
      const wfRect = workflowsTrackEl.getBoundingClientRect();
      const nowSec2Visible = wfRect.top < vh * 0.85 && wfRect.bottom > vh * 0.15;
      isSection2Visible = wfRect.top < vh && wfRect.bottom > 0;

      if (nowSec2Visible && !isSection4Visible) {
        isSection4Visible = true;
        startRayAutoAdvance();
      } else if (!nowSec2Visible && isSection4Visible) {
        isSection4Visible = false;
        stopRayAutoAdvance();
      }

      const onLight = wfRect.top < vh * 0.92 && !inSolutionsDarkHeader && !inContactDarkHeader;
      siteHeader?.classList.toggle("is-on-light", onLight);

      if (
        isManualNativeScroll &&
        window.innerWidth > 860 &&
        wfRect.top <= vh * 0.5 &&
        wfRect.bottom > 0
      ) {
        const wfSpan = Math.max(1, workflowsTrackEl.offsetHeight - vh);
        wfScrollProgress = Math.max(0, Math.min(1, -wfRect.top / wfSpan));
        const wfBandProgress = Math.min(1, wfScrollProgress / WF_SWEEP_END);

        if (performance.now() > wfClickLockUntil) {
          const catIdx = Math.min(
            WORKFLOW_CATEGORIES.length - 1,
            Math.floor(wfBandProgress * WORKFLOW_CATEGORIES.length)
          );
          renderWorkflowCategory(catIdx);
          if (wfRect.top <= 10 && wfRect.bottom >= vh - 10) {
            currentStopIdx = STOP_IDX_WF_START + catIdx;
          }
        }
      }
    }

    // 4. Section 4 ("Our Expertise"): studio track glide + direct scrollbar sync
    if (expertiseTrackEl) {
      const expRect = expertiseTrackEl.getBoundingClientRect();
      isSection3Visible = expRect.top < vh && expRect.bottom > 0;
      const expSpan = Math.max(1, expertiseTrackEl.offsetHeight - vh);
      expScrollProgress = Math.max(0, Math.min(1, -expRect.top / expSpan));

      if (expMeasured && isManualNativeScroll) {
        const expGlideT = Math.min(1, expScrollProgress / EXP_SWEEP_END);
        expTargetTx = expStartTx + expGlideT * (expEndTx - expStartTx);
        if (REDUCED_MOTION) {
          expCurrentTx = expTargetTx;
          applyExpertiseTrackX(expCurrentTx);
          updateExpertiseOverlapForTx(expCurrentTx);
        }
        if (expRect.top <= 10 && expRect.bottom >= vh - 10) {
          currentStopIdx = STOP_IDX_EXP_START + Math.max(0, activeExpertiseIdx);
        }
      }
    }

    // 5. Section 5 ("Solutions"): rotated video play/pause + direct scrollbar sync
    if (solutionsTrackEl) {
      const solRect = solutionsTrackEl.getBoundingClientRect();
      const nowSolVisible = solRect.top < vh && solRect.bottom > 0;
      if (nowSolVisible !== isSection5Visible) {
        isSection5Visible = nowSolVisible;
        if (solutionsVideo && !REDUCED_MOTION) {
          if (nowSolVisible) {
            solutionsVideo.play().catch(() => {});
          } else {
            solutionsVideo.pause();
          }
        }
      }

      if (
        isManualNativeScroll &&
        window.innerWidth > 860 &&
        solRect.top <= vh * 0.5 &&
        solRect.bottom > 0
      ) {
        const solSpan = Math.max(1, solutionsTrackEl.offsetHeight - vh);
        solScrollProgress = Math.max(0, Math.min(1, -solRect.top / solSpan));
        const solBandProgress = Math.min(1, solScrollProgress / SOL_SWEEP_END);

        if (performance.now() > solClickLockUntil) {
          const solIdx = Math.min(
            SOLUTIONS_ITEMS.length - 1,
            Math.floor(solBandProgress * SOLUTIONS_ITEMS.length)
          );
          renderSolution(solIdx, true);
          if (solRect.top <= 10 && solRect.bottom >= vh - 10) {
            currentStopIdx = STOP_IDX_SOL_START + solIdx;
          }
        }
      }
    }

    if (ctaSectionEl && isManualNativeScroll) {
      const ctaRect = ctaSectionEl.getBoundingClientRect();
      if (ctaRect.top <= vh * 0.45) {
        currentStopIdx = PAGE_STOPS.length - 1;
      }
    }
  }

  window.addEventListener("scroll", handlePageScroll, { passive: true });

  // Clickable dots for instant navigation between intro beats
  introDots.forEach((dot) => {
    dot.addEventListener("click", () => {
      const target = parseInt(dot.getAttribute("data-jump") || "0", 10);
      lastStepAt = 0;
      goToStep(target);
    });
  });

  // Unified Gesture-Aware Wheel Controller (Trackpad + Mouse Safe):
  // Distinguishes a fresh deliberate flick from trailing macOS trackpad inertia so
  // 1 deliberate flick = EXACTLY 1 clean stop (never skips titles, never fights momentum!)
  window.addEventListener(
    "wheel",
    (e) => {
      const absDelta = Math.abs(e.deltaY);
      if (absDelta < 4) return;
      const dir = e.deltaY > 0 ? 1 : -1;
      const now = performance.now();

      // Beats 1-3 intro narrative
      if (currentStep < 3) {
        e.preventDefault();
        if (absDelta < 16) return;
        if (dir > 0) {
          goToStep(currentStep + 1);
        } else if (dir < 0 && currentStep > 0) {
          goToStep(currentStep - 1);
        }
        return;
      }

      // Desktop Choreographed State Machine (> 860px)
      if (!isDesktopChoreographed()) return;
      if (isInteractingWithSlider) return;

      e.preventDefault();

      const timeSinceLast = now - lastWheelAt;
      const sameDir = dir === lastWheelDir;
      const prevAbs = lastWheelAbsDelta;
      lastWheelAt = now;
      lastWheelAbsDelta = absDelta;
      lastWheelDir = dir;

      // 1) Still inside transition / break hold window -> absorb cleanly
      if (now < wheelLockUntil) {
        return;
      }

      // 2) Reject trailing macOS trackpad inertia tail from the previous flick
      const isInertiaTail =
        sameDir && timeSinceLast < 120 && absDelta <= prevAbs + 2 && absDelta < 52;
      if (isInertiaTail) {
        return;
      }

      // 3) Require a crisp deliberate gesture threshold
      if (absDelta < 14 && timeSinceLast < 160) {
        return;
      }

      // Advance exactly 1 choreographed stop!
      const nextIdx = currentStopIdx + dir;
      if (nextIdx >= 0 && nextIdx < PAGE_STOPS.length) {
        goToPageStop(nextIdx);
      }
    },
    { passive: false }
  );

  // Touch swipe navigation during Beats 1-3 + Beat 4A Marketeroid Intro Hold
  window.addEventListener(
    "touchstart",
    (e) => {
      if (isProgrammaticScroll) {
        cancelSmoothScroll();
      }
      const inIntroHold = currentStep === 3 && currentStopIdx === STOP_IDX_HERO_INTRO && !hasTouchedSlider;
      if ((currentStep < 3 || inIntroHold) && e.touches.length === 1 && !isInteractingWithSlider) {
        touchStartY = e.touches[0].clientY;
      }
    },
    { passive: true }
  );
  window.addEventListener(
    "touchmove",
    (e) => {
      const inIntroHold = currentStep === 3 && currentStopIdx === STOP_IDX_HERO_INTRO && !hasTouchedSlider;
      if (inIntroHold && !isInteractingWithSlider) {
        e.preventDefault();
      }
    },
    { passive: false }
  );
  window.addEventListener(
    "touchend",
    (e) => {
      if (touchStartY === null || isInteractingWithSlider) return;
      const dy = touchStartY - e.changedTouches[0].clientY;
      touchStartY = null;
      const inIntroHold = currentStep === 3 && currentStopIdx === STOP_IDX_HERO_INTRO && !hasTouchedSlider;
      if (inIntroHold) {
        if (dy > 36 && performance.now() >= wheelLockUntil) {
          goToPageStop(STOP_IDX_HERO_BAND0, 420);
        }
        return;
      }
      if (currentStep >= 3) return;
      if (Math.abs(dy) > 36) {
        if (dy > 0) goToStep(currentStep + 1);
        else if (dy < 0 && currentStep > 0) goToStep(currentStep - 1);
      }
    },
    { passive: true }
  );

  // Keyboard navigation aligned to the exact same 1-step choreography
  window.addEventListener("keydown", (e) => {
    if (document.activeElement === sliderInput) return;
    const isDown = e.key === "ArrowDown" || e.key === "PageDown" || e.key === " ";
    const isUp = e.key === "ArrowUp" || e.key === "PageUp";

    if (currentStep < 3) {
      if (isDown) {
        e.preventDefault();
        goToStep(currentStep + 1);
      } else if (isUp && currentStep > 0) {
        e.preventDefault();
        goToStep(currentStep - 1);
      }
      return;
    }

    if (!isDesktopChoreographed()) return;

    if (isDown) {
      e.preventDefault();
      if (performance.now() >= wheelLockUntil - 120) {
        goToPageStop(currentStopIdx + 1);
      }
    } else if (isUp) {
      e.preventDefault();
      if (performance.now() >= wheelLockUntil - 120) {
        goToPageStop(currentStopIdx - 1);
      }
    } else if (e.key === "Home") {
      e.preventDefault();
      goToPageStop(STOP_IDX_HERO_INTRO, 720);
    } else if (e.key === "End") {
      e.preventDefault();
      goToPageStop(PAGE_STOPS.length - 1, 760);
    }
  });

  // Start the 5-second auto-advance timer from Beat 1
  scheduleAutoAdvance();

  // Wire Top-Right Brand Logo + Home & Solutions Links & Default Footer Jumps
  initNavigation((target) => {
    if (target === "home") {
      if (currentStep === 3 && (window.scrollY > 40 || currentStopIdx > 0)) {
        goToPageStop(STOP_IDX_HERO_INTRO, 760);
      } else {
        lastStepAt = 0;
        goToStep(0);
      }
    }
  });

  function jumpToPageStop(idx) {
    if (currentStep < 3) goToStep(3);
    activateSpectrumMode();
    if (isDesktopChoreographed()) {
      goToPageStop(idx, 760);
    } else {
      const stop = PAGE_STOPS[idx];
      const map = {
        hero: heroTrackEl,
        services: workflowsTrackEl,
        expertise: expertiseTrackEl,
        solutions: solutionsTrackEl,
        contact: ctaSectionEl,
      };
      map[stop?.section]?.scrollIntoView({ behavior: "smooth" });
    }
  }

  document.querySelectorAll("[data-jump-stop]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = parseInt(btn.getAttribute("data-jump-stop") || "0", 10);
      jumpToPageStop(idx);
    });
  });

  document.querySelectorAll("[data-nav-solutions]").forEach((link) => {
    link.addEventListener("click", (e) => {
      if (!solutionsTrackEl) return;
      e.preventDefault();
      jumpToPageStop(STOP_IDX_SOL_START);
    });
  });

  if (window.location.hash === "#solutions" && solutionsTrackEl) {
    requestAnimationFrame(() => jumpToPageStop(STOP_IDX_SOL_START));
  }

  /* ------------------------------------------------------------------------
     Pointer / Mode A Localized Hover Trail (Head & Neck Above Collar Only)
     ------------------------------------------------------------------------ */
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2(0, 0);
  const smoothMouse = new THREE.Vector2(0, 0);
  const hitPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const hitPoint = new THREE.Vector3();

  const currentLocal = new THREE.Vector2(999, 999);
  const prevLocal = new THREE.Vector2(999, 999);

  let pointerInside = false;
  let pointerOnHead = false;
  let trailHead = 1;
  let lastStampDist = 0;

  function samplePortraitAlphaAtUv(u, v) {
    if (u < 0 || u > 1 || v < 0 || v > 1) return 0;
    const cx = Math.min(sampleW - 1, Math.max(0, Math.round(u * (sampleW - 1))));
    const cy = Math.min(sampleH - 1, Math.max(0, Math.round((1 - v) * (sampleH - 1))));
    return alphaData[(cy * sampleW + cx) * 4 + 3] / 255;
  }

  function isInHeadRegion(u, v) {
    if (samplePortraitAlphaAtUv(u, v) <= 0.06) return false;
    const dx = u - 0.5;
    const collarY = 0.365 + dx * dx * 3.8;
    return v >= collarY - 0.015;
  }

  function updatePointer(clientX, clientY) {
    const nx = (clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    const ny = -((clientY / Math.max(1, window.innerHeight)) * 2 - 1);
    pointerNdc.set(nx, ny);
    pointerInside = true;

    if (!isHeroVisible || isInteractingWithSlider || revealCurrent < 0.65) {
      pointerOnHead = false;
      return;
    }

    raycaster.setFromCamera(pointerNdc, camera);
    if (raycaster.ray.intersectPlane(hitPlane, hitPoint)) {
      const lx = hitPoint.x - portraitMesh.position.x;
      const ly = hitPoint.y - portraitMesh.position.y;
      const u = lx / layout.planeW + 0.5;
      const v = ly / layout.planeH + 0.5;

      const onHead = isInHeadRegion(u, v);
      pointerOnHead = onHead;

      if (prevLocal.x < 500) {
        const stepDist = Math.hypot(lx - prevLocal.x, ly - prevLocal.y);
        lastStampDist += stepDist;
        if (onHead && lastStampDist > 0.12) {
          lastStampDist = 0;
          const r = layout.planeH * 0.135;
          trailUniformArray[trailHead].set(lx, ly, 0.92, r);
          trailHead++;
          if (trailHead >= TRAIL_COUNT) trailHead = 1;
        }
      }

      prevLocal.set(lx, ly);
      currentLocal.set(lx, ly);
    }
  }

  window.addEventListener("pointermove", (e) => updatePointer(e.clientX, e.clientY));
  window.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "touch" && !isInteractingWithSlider) {
      updatePointer(e.clientX, e.clientY);
    }
  });
  window.addEventListener("pointerleave", () => {
    pointerInside = false;
    pointerOnHead = false;
    prevLocal.set(999, 999);
  });

  /* ------------------------------------------------------------------------
     Responsive Resize
     ------------------------------------------------------------------------ */
  function onResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);

    layout = getHeroLayout();
    portraitMesh.position.set(0, layout.centerY, 0);
    portraitMesh.scale.set(layout.planeW, layout.planeH, 1);
    portraitUniforms.uHeroScale.value.set(layout.planeW, layout.planeH);

    bgUniforms.uResolution.value.set(w, h);
    updateBackdropScale();
    updateGlyphLayout();
    measureExpertiseTrack(true);
    calibrateSolutionsWordmark();
    if (isDesktopChoreographed() && currentStep === 3) {
      snapScrollAtomic(computeStopScrollY(PAGE_STOPS[currentStopIdx]));
    }
    handlePageScroll();
  }
  window.addEventListener("resize", onResize);

  /* ------------------------------------------------------------------------
     Render Loop (Pauses WebGL draw cleanly when scrolled past the Hero)
     ------------------------------------------------------------------------ */
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.getElapsedTime();

    const damp = REDUCED_MOTION ? 0.03 : 0.065;
    smoothMouse.x += (pointerNdc.x - smoothMouse.x) * damp;
    smoothMouse.y += (pointerNdc.y - smoothMouse.y) * damp;

    // Mild 3D ambient + cursor + scroll motion on Section 2 top-right TTC glyphs
    if (wfBgGlyphs && isSection2Visible && !REDUCED_MOTION) {
      const driftX = -wfScrollProgress * 22 - smoothMouse.x * 7 + Math.sin(elapsed * 0.42) * 3.5;
      const floatY = Math.cos(elapsed * 0.36) * 4.5 + smoothMouse.y * 5;
      const rotY = Math.sin(elapsed * 0.38) * 4.2 + smoothMouse.x * 4.8;
      const rotX = Math.cos(elapsed * 0.32) * 2.8 - smoothMouse.y * 3.2;
      const rotZ = Math.sin(elapsed * 0.28) * 0.9;
      wfBgGlyphs.style.transform = `perspective(920px) translate3d(${driftX.toFixed(1)}px, ${floatY.toFixed(1)}px, 0) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg)`;
    }

    // Section 3 ("Our Expertise"): silky dual-layer horizontal text sync + live circle overlap + mild 3D flanking glyphs
    if (isSection3Visible && expMeasured) {
      const diff = expTargetTx - expCurrentTx;
      if (Math.abs(diff) > 0.12) {
        expCurrentTx += diff * Math.min(1, dt * 11.5);
        if (Math.abs(expTargetTx - expCurrentTx) <= 0.15) expCurrentTx = expTargetTx;
        applyExpertiseTrackX(expCurrentTx);
        updateExpertiseOverlapForTx(expCurrentTx);
      }

      if (!REDUCED_MOTION) {
        if (expGlyphLeft) {
          const lx = -expScrollProgress * 16 - smoothMouse.x * 6 + Math.sin(elapsed * 0.44) * 3.5;
          const ly = Math.cos(elapsed * 0.38) * 5 + smoothMouse.y * 5;
          const lRotY = 3.5 + Math.sin(elapsed * 0.40) * 4.5 + smoothMouse.x * 5;
          const lRotX = Math.cos(elapsed * 0.34) * 3.0 - smoothMouse.y * 3.5;
          const lRotZ = Math.sin(elapsed * 0.27) * 1.1;
          expGlyphLeft.style.transform = `perspective(920px) translate3d(${lx.toFixed(1)}px, calc(-50% + ${ly.toFixed(1)}px), 0) rotateX(${lRotX.toFixed(2)}deg) rotateY(${lRotY.toFixed(2)}deg) rotateZ(${lRotZ.toFixed(2)}deg)`;
        }
        if (expGlyphRight) {
          const rx = expScrollProgress * 16 - smoothMouse.x * 6 + Math.cos(elapsed * 0.41 + 0.9) * 3.5;
          const ry = Math.sin(elapsed * 0.35 + 0.7) * 5 + smoothMouse.y * 5;
          const rRotY = -3.5 + Math.cos(elapsed * 0.39 + 1.1) * 4.5 + smoothMouse.x * 5;
          const rRotX = Math.sin(elapsed * 0.33 + 0.6) * 3.0 - smoothMouse.y * 3.5;
          const rRotZ = Math.cos(elapsed * 0.26 + 0.4) * 1.1;
          expGlyphRight.style.transform = `perspective(920px) translate3d(${rx.toFixed(1)}px, calc(-50% + ${ry.toFixed(1)}px), 0) rotateX(${rRotX.toFixed(2)}deg) rotateY(${rRotY.toFixed(2)}deg) rotateZ(${rRotZ.toFixed(2)}deg)`;
        }
      }
    }

    // Mild 3D ambient + cursor tilt on Section 5 traveling arrow glyph SVG (inner node so CSS top glide stays silky)
    if (solTravelGlyphSvg && isSection5Visible && !REDUCED_MOTION) {
      const sx = -smoothMouse.x * 6 + Math.sin(elapsed * 0.39) * 3.0;
      const sy = Math.cos(elapsed * 0.33) * 3.5 + smoothMouse.y * 3.5;
      const sRotY = Math.sin(elapsed * 0.37) * 3.8 + smoothMouse.x * 4.2;
      const sRotX = Math.cos(elapsed * 0.31) * 2.4 - smoothMouse.y * 2.6;
      const sRotZ = Math.sin(elapsed * 0.24) * 0.7;
      solTravelGlyphSvg.style.transform = `perspective(920px) translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) rotateX(${sRotX.toFixed(2)}deg) rotateY(${sRotY.toFixed(2)}deg) rotateZ(${sRotZ.toFixed(2)}deg)`;
    }

    if (!isHeroVisible) return;

    sliderCurrent += (sliderTarget - sliderCurrent) * Math.min(1, dt * 8.5);
    if (Math.abs(sliderTarget - sliderCurrent) < 0.0005) sliderCurrent = sliderTarget;

    // Smooth cinematic Hero Portrait entrance on Beat 4
    const revealSpeed = revealTarget > revealCurrent ? 2.6 : 4.2;
    revealCurrent += (revealTarget - revealCurrent) * Math.min(1, dt * revealSpeed);
    if (Math.abs(revealTarget - revealCurrent) < 0.0008) revealCurrent = revealTarget;

    const easeReveal = 1.0 - Math.pow(1.0 - revealCurrent, 3.0);
    portraitMesh.position.y = layout.centerY - (1.0 - easeReveal) * 0.45;

    const brushRadius = layout.planeH * 0.15;
    const head = trailUniformArray[0];
    if (
      pointerInside &&
      pointerOnHead &&
      !isInteractingWithSlider &&
      revealCurrent > 0.65
    ) {
      if (head.z < 0.02) {
        head.x = currentLocal.x;
        head.y = currentLocal.y;
      } else {
        head.x += (currentLocal.x - head.x) * Math.min(1, dt * 16);
        head.y += (currentLocal.y - head.y) * Math.min(1, dt * 16);
      }
      head.z += (1.0 - head.z) * Math.min(1, dt * 10);
      head.w = brushRadius;
    } else {
      head.z *= Math.exp(-dt * 4.2);
      if (head.z < 0.004) head.z = 0;
    }

    const decay = Math.exp(-dt * 2.5);
    for (let i = 1; i < TRAIL_COUNT; i++) {
      const pt = trailUniformArray[i];
      if (pt.z > 0.004) {
        pt.z *= decay;
        pt.w *= 1.0 - dt * 0.10;
      } else {
        pt.z = 0;
      }
    }

    const revealLift = (1.0 - easeReveal) * 0.25;
    if (!REDUCED_MOTION) {
      const targetCamX = smoothMouse.x * 0.72;
      const targetCamY = smoothMouse.y * 0.34;
      camera.position.x += (targetCamX - camera.position.x) * 0.07;
      camera.position.y += (targetCamY - camera.position.y) * 0.07;
      camera.lookAt(smoothMouse.x * 0.12, -0.04 + smoothMouse.y * 0.06, 0);

      portraitMesh.rotation.y = smoothMouse.x * 0.06;
      portraitMesh.rotation.x = -smoothMouse.y * 0.032;

      // Mild, living 3D motion on Left (2x2 Circles) & Right (2x2 Diagonal Arrows)
      const cBobY = Math.sin(elapsed * 0.55) * 0.045;
      const cDepth = Math.cos(elapsed * 0.44) * 0.14 - sliderCurrent * 0.14;
      glyphCirclesMesh.position.set(
        circlesBaseX - smoothMouse.x * 0.12,
        circlesBaseY - revealLift + cBobY - smoothMouse.y * 0.05,
        circlesBaseZ + cDepth
      );
      glyphCirclesMesh.rotation.set(
        Math.sin(elapsed * 0.38) * 0.055 - smoothMouse.y * 0.055,
        0.045 + Math.cos(elapsed * 0.48) * 0.085 + smoothMouse.x * 0.075,
        Math.sin(elapsed * 0.31) * 0.018
      );

      const aBobY = Math.cos(elapsed * 0.50 + 1.1) * 0.045;
      const aDepth = Math.sin(elapsed * 0.42 + 0.8) * 0.15 + sliderCurrent * 0.18;
      glyphArrowsMesh.position.set(
        arrowsBaseX - smoothMouse.x * 0.15,
        arrowsBaseY - revealLift + aBobY - smoothMouse.y * 0.06,
        arrowsBaseZ + aDepth
      );
      glyphArrowsMesh.rotation.set(
        Math.cos(elapsed * 0.35 + 0.7) * 0.055 - smoothMouse.y * 0.06,
        -0.045 + Math.sin(elapsed * 0.46 + 1.2) * 0.09 + smoothMouse.x * 0.08,
        Math.cos(elapsed * 0.29 + 0.5) * 0.018
      );
    } else {
      glyphCirclesMesh.position.set(circlesBaseX, circlesBaseY - revealLift, circlesBaseZ);
      glyphArrowsMesh.position.set(arrowsBaseX, arrowsBaseY - revealLift, arrowsBaseZ);
    }

    bgUniforms.uTime.value = elapsed;
    bgUniforms.uSlider.value = sliderCurrent * revealCurrent;
    bgUniforms.uMouse.value.copy(smoothMouse);

    particleUniforms.uTime.value = elapsed;
    particleUniforms.uReveal.value = easeReveal;
    particleUniforms.uSlider.value = sliderCurrent;

    circlesMat.uniforms.uReveal.value = easeReveal;
    circlesMat.uniforms.uSlider.value = sliderCurrent;
    arrowsMat.uniforms.uReveal.value = easeReveal;
    arrowsMat.uniforms.uSlider.value = sliderCurrent;

    portraitUniforms.uTime.value = elapsed;
    portraitUniforms.uSlider.value = sliderCurrent;
    portraitUniforms.uReveal.value = easeReveal;
    portraitUniforms.uMouse.value.copy(smoothMouse);

    renderer.render(scene, camera);
  }

  animate();
}

initHeroScene().catch((err) => {
  console.error("Failed to initialize Hero Scene:", err);
});
