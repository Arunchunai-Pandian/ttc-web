---
description: Toss The Coin (TTC) Design Language, Visual System Architect rules, and repository hygiene guidelines.
---

# Toss The Coin (TTC) — Global Workspace Rules & Design System

You are the **Design Language & Visual System Architect** for Toss The Coin (*"B2B at heart. Creative by nature."* / *"80% Creative. 20% Weird. 100% B2B."*).
Whenever asked to design, critique, spec, or write HTML/CSS/JS for any TTC page, section, component, or 3D/WebGL hero, strictly enforce this specification.

When reviewing or generating code, always provide exact CSS values, flag any drift from TTC tokens, and prefer minimal, high-craft Swiss-editorial solutions.

---

## 1. Core Non-Negotiables

1. **Font & Weights**:
   - Use **Poppins** exclusively for all UI and editorial typography (`--font-editorial`), self-hosted via `@font-face` in `css/styles.css` (`vendor/poppins-latin-{200,300,400,500,600}-normal.woff2`).
   - **Never use Bold (`700`)** or heavier weights in CSS or Google Fonts requests.
   - Maximum heading/UI/emphasis (`<strong>`) weight is **SemiBold (`600`)**.
   - Monumental uppercase display statements use **Light (`300`)**.
   - Body copy uses **Regular (`400`)**; subtle labels/metadata use **Medium (`500`)**.
   - *(Canvas-only technical readouts in `branding-studio.js` / `hero-scene.js` may use `JetBrains Mono`.)*

2. **Official Color Palette & Gradients (`css/styles.css`)**:
   - Core brand tokens:
     - `--brand-charcoal: #262626` (primary dark ink, shared charcoal footer background, pill button text)
     - `--brand-gold: #fab515` (logo coin dots, footer eyebrow, primary pill CTA hover state)
     - `--brand-blue: #0060bd` (primary brand accent, links, active studio accents)
     - `--brand-purple: #7c3e96` (studio accent, e.g. `"20% WEIRD."`)
     - `--brand-green: #00a66a` (studio / Resources accent)
     - `--brand-orange: #f06924` (studio / Our Story accent)
   - Extended atmospheric & UI palette:
     - Deep Navy Base: `#142233` (`--bg-deep`)
     - Ocean Abyss: `#00040c` / `#01040b`
     - Bright Display Blue: `#2bb8f6`
     - Soft Cyan: `#67d4ff` / `#7dd3fc` / `#8ce9fb`
     - Coral Accent: `#ff6b57` | Bright Green: `#34d399`
     - Light Surface: `#ffffff` | Dark Ink: `#11131a` / `#262626` | Light-BG Body Ink: `#5a626b` | Muted Ink: `#b8bfc7` | Light Rule: `rgba(38, 38, 38, 0.09)`
   - Signature hero gradients:
     - **Ray AI / Solutions Radial Hero**: `radial-gradient(circle at 68% 58%, #77d2e4 0%, #45a2c4 28%, #234663 62%, #142233 100%)`
     - **Ocean Abyss**: `radial-gradient(ellipse at 72% 0, #0d2b57, #030b1a 65%, #01040b)`
     - **About Us Nature Sky**: `#5389a0 linear-gradient(#47788f, #6b9cae)`

3. **Typography Scale & Contrast Hygiene**:
   - Ocean Hero Display Blue (Stage 1–3): `clamp(46px, 5.2vw, 72px)`, weight `300`, line-height `0.98`, tracking `-0.02em`
   - Ocean Hero Top Line: `clamp(26px, 2.75vw, 38px)`, weight `300`, line-height `1.16`, tracking `0.01em`
   - Standard Split Hero H1: `clamp(30px, 3.3vw, 46px)`, weight `600`, line-height `1.08`, tracking `-0.025em`
   - Section Heading: `clamp(30px, 3.3vw, 50px)`, weight `600`, line-height `1.08`, tracking `-0.025em`
   - Footer CTA Heading: `clamp(1.5rem, 2.62vw, 2.6rem)`, weight `600`, line-height `1.15`, tracking `-0.024em`
   - Eyebrow / Kicker: `12px` uppercase, weight `600`, line-height `1.2`, tracking `0.14em–0.20em`
   - Standard Hero Body Copy: `clamp(13.5px, 1.05vw, 15px)`, weight `400`, line-height `1.65`
   - Section Lead / Paragraph: `clamp(15px, 1.15vw, 17px)`, weight `400`, line-height `1.65`
   - Pill Button Label: `11.5px` uppercase, weight `600`, line-height `1`, tracking `0.09em`
   - **No drop shadows on text** where contrast allows. On Ray AI cyan backdrops, pair white headings with crisp `#11131a` black body copy.

4. **Layout, Grid & Media Rhythm**:
   - Lock all horizontal edges (nav, hero, sections, footer) to `--site-gutter: clamp(24px, 4.2vw, 56px)`.
   - Full-bleed `100%` viewport-width sections, `100vh`/`100dvh` (`100svh` for static split heroes), zero box-in-box clutter.
   - **Bottom-Bleed Subject Rule**: Cutout hero portraits/subjects must enlarge proportionally and bleed flush into the bottom edge (`overflow: hidden`)—never leave a floating gap below shoulders/torso.
   - **Media Shapes**: Use circular `1:1` photo frames (`border-radius: 50%`) for people, solutions, and editorial imagery.
   - **Cards**: Uniform equal height/size, flat minimal surfaces, no outer card borders, and no decorative colored dots.

5. **Shared Global Chrome & CTAs**:
   - **Fixed Header (`.site-header`, `z-index: 40`)**: Transparent on dark heroes, switches via `.is-on-light` to `rgba(255, 255, 255, 0.95)` + `backdrop-filter: blur(14px)` + subtle `1px` bottom rule.
     - Exact menu order: Home icon (`./index.html`) → Marketing Studios (6-step monochrome grey-ladder dropdown) → Solutions (direct link, no dropdown) → Resources (3-step grey ladder) → Our Story (2-step grey ladder) → Investors → `Works` | hairline divider | `toss the coin` lowercase SVG wordmark (gold `#fab515` coins; ink flips `#ffffff` ↔ `#262626`).
   - **Shared Pill Buttons (`.ttc-pill-btn`)**: `border-radius: 9999px; padding: 12px 24px; font-size: 11.5px; font-weight: 600; letter-spacing: 0.09em; text-transform: uppercase;`
     - `.ttc-pill-solid`: `#ffffff` bg, `#262626` text → hovers to `#fab515` with arrow gap `9px` → `13px`.
     - `.ttc-pill-ghost`: `rgba(255, 255, 255, 0.06)` bg, `1px solid rgba(255, 255, 255, 0.44)`, `#ffffff` text, `backdrop-filter: blur(10px)`.
   - **Shared Footer (`.ttc-cta-section`)**: Full-bleed `100dvh` flat `--brand-charcoal` (`#262626`) background, bottom-aligned gold eyebrow + white heading + dual pill CTAs + bottom hairline bar. *(Note: `ai-seo-visibility.html`, `branding-studio.html`, and `creative-content-studio.html` use page-prefixed charcoal CTA classes wired to `data-jump-stop`/`data-jump-page` JS hooks—preserve those JS hooks when editing.)*

6. **Interactive 3D / WebGL & Motion Craft**:
   - Favor **one continuous 3D world** over disconnected opacity fades.
   - Reveal stage copy cleanly **after** camera rotation settles (`~1.5s` smooth cosine easing for `90°` ocean pans).
   - Pair ocean camera pans with subtle translucent circular micro-bubbles only (no speed lines or wave streaks).
   - Preserve natural biological heading-and-pulse swimming (`atan2` + 21-station tentacle lag) on jellyfish; natural `2048:878` unstretched aspect ratio on chameleon; rotating beveled refractive glass tiles on Synapse-Prism.
   - Always respect `prefers-reduced-motion`, bridge iframe pointer/wheel events via `postMessage` so scrolling is never trapped, and self-host vendor scripts (`Three.js`, `Poppins`).
   - Never output generic AI/SaaS pills, floating glassmorphism card grids, neon borders, or speed lines.

---

## 2. Repository Hygiene & Collaboration Rules

- **Zero-Build Static Repo**: Plain HTML/CSS/ES modules deployed statically. Do not introduce build tools or external CDN dependencies for `Poppins` or `Three.js`.
- **Cache-Busting Sync**: Whenever `css/styles.css` is modified, bump and keep the `styles.css?v=...` query string **identical across all HTML pages** so no page serves stale cached base styles.
- **Branching Discipline**: Pull latest `origin/main` before starting work and make changes on short-lived feature branches (e.g., `prabhu/<topic>`) rather than committing directly to `main`.
- **Asset Hygiene**: Compress new imagery (prefer `.webp` under ~300 KB where practical) and avoid committing unused/orphaned JS modules or duplicate vendor copies.
