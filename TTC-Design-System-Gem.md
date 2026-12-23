# Toss The Coin (TTC) — Design Language & Visual System (Custom Gem Knowledge Base)

> Ground-truth reference extracted from the live TTC Web codebase (`css/styles.css`, `css/cinema.css`, `css/home-v2.css`, `css/solutions.css`, `css/branding-studio.css`, `css/about-us.css`, and WebGL modules).

---

## 1. Brand Identity & Design Philosophy
- **Brand**: Toss The Coin (`toss the coin` lowercase wordmark, gold coin dot accents on both `o` letters).
- **Positioning**: *B2B at heart. Creative by nature.* ("80% Creative. 20% Weird. 100% B2B.")
- **Visual Direction**: Swiss editorial minimalism fused with cinematic, organic WebGL/3D hero storytelling. Restrained, sharp, and high-craft—never generic SaaS templates, neon AI clutter, or heavy drop shadows.
- **Core Rule**: Let **one** extraordinary visual centerpiece (3D ocean, bioluminescent jellyfish, iridescent chameleon, glass prism portrait, nature landscape) own the hero, paired with clean negative space and disciplined Poppins typography.

---

## 2. Official Color Palette

### Core Brand Tokens (`css/styles.css`)
| Token | Hex | Role |
|---|---|---|
| `--brand-charcoal` | `#262626` | Primary dark ink, shared default footer background, pill button text |
| `--brand-gold` | `#fab515` | Logo coins, footer eyebrow, primary pill CTA hover state |
| `--brand-blue` | `#0060bd` | Primary brand accent, links, active studio accents |
| `--brand-purple` | `#7c3e96` | Studio accent (e.g., `"20% WEIRD."`, Marketing Studios) |
| `--brand-green` | `#00a66a` | Studio / Resources accent |
| `--brand-orange` | `#f06924` | Studio / Our Story accent |

### Extended Atmospheric & UI Palette
| Token / Usage | Value | Where Used |
|---|---|---|
| Deep Navy Base | `#142233` | Document base, Ray AI outer radial edge |
| Ocean Abyss | `#00040c` / `#01040b` | Homepage 3D ocean track |
| Bright Display Blue | `#2bb8f6` | Monumental Stage 1–3 ocean hero accents |
| Soft Cyan | `#67d4ff` / `#7dd3fc` / `#8ce9fb` | Atmospheric highlights, subtle glow tints |
| Coral Accent | `#ff6b57` | Editorial kickers / contrast beats |
| Bright Green | `#34d399` | Dark-bg positive/tech accents |
| Light Surface | `#ffffff` | Editorial light sections, clean content bands |
| Primary Dark Ink | `#11131a` / `#262626` | Headlines and high-contrast body text on light/cyan surfaces |
| Body Ink (Light BG) | `#5a626b` | Standard editorial body copy on white surfaces |
| Muted Ink | `#b8bfc7` | Secondary captions / metadata |
| Light Rule | `rgba(38, 38, 38, 0.09)` | Hairline dividers on light sections |

### Signature Hero Gradients
- **Ray AI / Solutions Hero Radial Gradient**:
  ```css
  background: radial-gradient(
    circle at 68% 58%,
    #77d2e4 0%,
    #45a2c4 28%,
    #234663 62%,
    #142233 100%
  );
  ```
  Optional subtle edge vignette:
  ```css
  background: radial-gradient(
    ellipse at 56% 52%,
    rgba(0, 0, 0, 0) 62%,
    rgba(9, 17, 27, 0.22) 100%
  );
  ```
- **Ocean Abyss Backdrop**:
  ```css
  background: radial-gradient(ellipse at 72% 0, #0d2b57, #030b1a 65%, #01040b);
  ```
- **About Us Nature Sky**:
  ```css
  background: #5389a0 linear-gradient(#47788f, #6b9cae);
  ```

---

## 3. Typography System

- **Single Brand Font**: `"Poppins", "Helvetica Neue", system-ui, -apple-system, sans-serif` (self-hosted `.woff2` weights `200`, `300`, `400`, `500`, `600` inside `vendor/`).
- **Strict Weight Rules**:
  - **NO Bold (`700`)** — use **SemiBold (`600`)** as the maximum heading/emphasis weight across all pages.
  - **Light (`300`)** for monumental uppercase hero statements (Homepage Ocean Stage 1–3, `"80% CREATIVE. / 20% WEIRD. / 100% B2B."`).
  - **Regular (`400`)** for body copy, subheadings, and editorial paragraphs.
  - **Medium (`500`)** for subtle labels, metadata, and secondary UI.
  - **SemiBold (`600`)** for section headings, eyebrow kickers, card titles, `<strong>` emphasis, and pill CTAs.

### Type Scale Reference
| Element | Font Size | Weight | Line Height | Tracking |
|---|---|---|---|---|
| Ocean Hero Display Blue (Stage 1–3) | `clamp(46px, 5.2vw, 72px)` | `300` | `0.98` | `-0.02em` |
| Ocean Hero Top Line | `clamp(26px, 2.75vw, 38px)` | `300` | `1.16` | `0.01em` |
| Standard Split Hero H1 (e.g., Solutions) | `clamp(30px, 3.3vw, 46px)` | `600` | `1.08` | `-0.025em` |
| Section Heading (Light/Dark) | `clamp(30px, 3.3vw, 50px)` | `600` | `1.08` | `-0.025em` |
| Footer CTA Heading | `clamp(1.5rem, 2.62vw, 2.6rem)` | `600` | `1.15` | `-0.024em` |
| Eyebrow / Kicker | `12px` (uppercase) | `600` | `1.2` | `0.14em–0.20em` |
| Standard Hero Body Copy | `clamp(13.5px, 1.05vw, 15px)` | `400` | `1.65` | `0` |
| Section Lead / Paragraph | `clamp(15px, 1.15vw, 17px)` | `400` | `1.65` | `0` |
| Pill Button Label | `11.5px` (uppercase) | `600` | `1` | `0.09em` |

### Text Contrast & Drop Shadows
- **No drop shadows on text** unless explicitly required on a bright, shifting full-bleed photo/WebGL backdrop. On solid or Ray AI gradient heroes, use **flat, shadow-free typography** (white headings paired with crisp `#11131a` black body copy when sitting over luminous cyan).

---

## 4. Layout, Grid & Spacing

- **Global Horizontal Gutter**: `--site-gutter: clamp(24px, 4.2vw, 56px);` — every section, nav bar, hero, and footer aligns strictly to this edge rhythm.
- **Full-Bleed Sections**: Every section spans `100%` viewport width with zero awkward box-in-box overlap or side gutters clipping backgrounds.
- **Hero Height**: Full-bleed `100vh` / `100dvh` (`100svh` for static split heroes like Solutions).
- **Bottom-Bleed Subject Rule**: When a portrait/cutout sits inside a split hero (like Solutions' Synapse-Prism), **enlarge proportionally and bleed it completely flush into the bottom edge** (`transform: translateY(7.8%)` inside `overflow: hidden`)—never leave a floating gap below shoulders/torso.
- **Media Shapes**: Prefer **circular photography frames** (1:1 `border-radius: 50%`, soft outer hairline accent ring) for team portraits, solutions imagery, and editorial storytelling—avoid generic square cards with heavy borders or status dots.
- **Cards**: When cards are needed (e.g., *What We Deliver*), keep **uniform equal height/size**, flat minimal surfaces, **no outer card border outlines**, and **no decorative colored dots** inside boxes.

---

## 5. Global Navigation Header

Fixed single-row bar (`z-index: 40`), transparent over dark heroes, switching automatically via `.is-on-light` to `rgba(255, 255, 255, 0.95)` + `backdrop-filter: blur(14px)` + subtle `1px` bottom rule over light sections.

### Exact Menu Order
1. **Home Icon Button** (`./index.html`) — minimal 15×15 line house SVG.
2. **Marketing Studios** (dropdown, 6-step monochrome grey ladder):
   - Branding Studio (`#f4f4f4`, `#262626`)
   - Ray-AI Studio (`#e2e2e2`, `#262626`)
   - Experience Studio (`#cbcbcb`, `#262626`)
   - Creative Content Studio (`#aeaeae`, `#1c1c1c`)
   - AI SEO Visibility (`#7d7d7d`, `#ffffff`)
   - Bizcom Studio (`#484848`, `#ffffff`)
3. **Solutions** (direct link, **no dropdown**).
4. **Resources** (dropdown, 3-step grey ladder: `#f4f4f4`, `#cfcfcf`, `#5c5c5c`): Success Stories, Blog, Ebook.
5. **Our Story** (dropdown, 2-step grey ladder: `#f4f4f4`, `#d4d4d4`): About Us, Leadership Team.
6. **Investors** (direct link).
7. **Right Utility Group**: `Works` link | hairline vertical separator | Official `toss the coin` lowercase SVG wordmark (gold `#fab515` coins; ink flips `#ffffff` ↔ `#262626`).

---

## 6. Pill CTAs & Shared Footer

### Shared Pill Buttons (`.ttc-pill-btn`)
Always use rounded-full pill buttons (`border-radius: 9999px; padding: 12px 24px; font-size: 11.5px; font-weight: 600; letter-spacing: 0.09em; text-transform: uppercase;`):
- **Primary (`.ttc-pill-solid`)**: `#ffffff` background, `#262626` text → hovers to `--brand-gold` (`#fab515`) with expanded arrow gap (`9px` → `13px`).
- **Ghost (`.ttc-pill-ghost`)**: `rgba(255, 255, 255, 0.06)` background, `1px solid rgba(255, 255, 255, 0.44)`, `#ffffff` text, `backdrop-filter: blur(10px)` → brightens on hover.

### Shared Default Footer (`.ttc-cta-section`)
Used uniformly across all TTC pages:
- Full-bleed `100dvh` flat `--brand-charcoal` (`#262626`) background.
- Bottom-aligned editorial CTA block: gold uppercase eyebrow (`--brand-gold`), SemiBold white heading, Regular white/78% subline, Primary + Ghost pill CTAs.
- Bottom hairline rule (`rgba(255, 255, 255, 0.14)`) with `"B2B at heart. Creative by nature."` left and clean studio links right.

---

## 7. Interactive 3D / WebGL & Motion Choreography

- **Single Continuous World**: Multi-stage scroll scenes (Homepage Ocean Stage 0 → 1 → 2 → 3) move the camera smoothly inside **one** continuous 3D environment rather than cross-fading disconnected scenes.
- **Scroll Discipline**:
  - Lock/hold on key visual beats until entrance animation finishes (e.g., wait for fish to gather in the light column before unlocking Stage 1→2).
  - Reveal stage copy cleanly **after** camera rotation settles—never pop text in mid-pan.
  - Use smooth cosine easing (`~1.5s` for `90°` ocean pans).
  - Pair camera pans with **subtle translucent circular micro-bubbles only** (no anime speed lines, horizontal streaks, or wave ribbons).
- **Biological / Organic Motion**:
  - **Jellyfish**: Turn head-first toward click targets (`atan2`) and propel in pulsed jet/recovery/glide cycles along the bell axis with 21-station fluid tentacle lag—never slide sideways like a drone.
  - **Chameleon**: Natural `2048:878` unstretched aspect ratio, calm iridescent palette sweep (`~1.65s` sweep, `~2.6–3.2s` hold), visible head/eye tracking toward cursor using normalized iframe coordinates, layered **in front of** hero display text on Beat 1 where leaves overlap artistically, then lifted clear above Beat 2 copy.
  - **Synapse-Prism Portrait**: Floating refractive glass tiles over dark/Ray-AI backdrop, subtle neural light pulses, 2 foreground glass tiles slowly rotating `360°` in opposite directions with beveled edge highlights, click-to-join assembly, seamless wheel-scroll pass-through.
- **Performance & Accessibility**: Always respect `prefers-reduced-motion`, handle transparent WebGL iframe embeds with `pointer-events` + `postMessage` coordinate bridging + wheel forwarding, and self-host vendor scripts (`Three.js`, `Poppins`) with zero broken CDN dependencies.

---

## 8. Hard Do's & Don'ts Checklist

**ALWAYS:**
- Use `Poppins` exclusively; max weight `600` (SemiBold), monumental display lines `300` (Light).
- Keep left/right margins locked to `--site-gutter` (`clamp(24px, 4.2vw, 56px)`).
- Use flat, clean typography without drop shadows where contrast allows.
- Keep pill CTAs identical to `.ttc-pill-btn` across every page.
- Bleed hero portraits/subjects flush into the bottom edge of the hero.
- Keep all cards uniform height with no borders and no decorative dots.
- Use circular imagery frames for people, solutions, and editorial visuals.
- Match the shared `#262626` charcoal footer and monochrome grey-ladder dropdown header.

**NEVER:**
- Never use `font-weight: 700` (Bold) or system fallback fonts.
- Never add generic "AI SaaS" pills, floating glassmorphism card grids, neon borders, or speed lines.
- Never stretch/crop 3D embeds or trap wheel scrolling inside iframes.
- Never leave bottom gaps beneath hero cutout portraits.
- Never use robotic sideways sliding on organic creatures (fish, jellyfish).
- Never use `opacity` fade hacks to hide broken 3D scene transitions.
