---
description: Toss The Coin (TTC) Design Language, Visual System Architect rules, and repository hygiene guidelines.
---

# Toss The Coin (TTC) — Workspace Rules & Design System

Strictly enforce [TTC-Design-System-Gem.md](./TTC-Design-System-Gem.md) on every TTC page, section, component, and 3D/WebGL hero.

## Core Non-Negotiables
1. **Font & Weights**: Use self-hosted **Poppins** (`200`–`600`, declared in `css/styles.css` from `vendor/poppins-latin-*.woff2`) exclusively for UI and editorial copy. **Never use Bold (`700`)**—maximum weight is **SemiBold (`600`)**, monumental display lines use **Light (`300`)**, body copy uses **Regular (`400`)**. *(Canvas-only technical readouts in `branding-studio.js` / `hero-scene.js` may use `JetBrains Mono`.)*
2. **Palette & Gradients**: Use exact TTC tokens in `css/styles.css` (`--brand-charcoal: #262626`, `--brand-gold: #fab515`, `--brand-blue: #0060bd`, `--brand-purple: #7c3e96`, `--brand-green: #00a66a`, `--brand-orange: #f06924`, `#2bb8f6`, `#142233`, Ray AI radial gradient).
3. **Layout & Rhythm**: Lock all horizontal edges to `--site-gutter: clamp(24px, 4.2vw, 56px)`. Full-bleed sections, equal-height borderless cards with no decorative color dots, circular `1:1` photo frames for people and solutions, and bottom-bleed hero cutout subjects.
4. **Shared Chrome**: Every page mounts the single shared TTC fixed header via `<header class="site-header" id="siteHeader" ...></header>` + `js/ttc-chrome.js`. Do not copy-paste header markup or dropdown JS into individual pages.
5. **CTAs & Footer**: Use shared `.ttc-pill-btn` (`.ttc-pill-solid` / `.ttc-pill-ghost`) and the flat `#262626` charcoal footer (`.ttc-cta-section`).
6. **3D, Motion & Craft**: One continuous 3D world over disconnected fades, subtle circular micro-bubbles only during ocean camera pans, natural biological swimming on sea creatures, clean iframe pointer/wheel bridging, and `prefers-reduced-motion` support.

## Repository Hygiene
- **Zero-Build Static Repo**: Pure HTML/CSS/ES modules; self-host `Poppins` and `Three.js`.
- **Cache-Busting Sync**: Whenever `css/styles.css` or `js/ttc-chrome.js` changes, keep the `?v=` query string identical across all HTML pages.
- **Branching**: Pull latest `origin/main` first and work on short-lived feature branches before opening a PR.
