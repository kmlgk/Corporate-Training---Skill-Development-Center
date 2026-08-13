# Theme Prompt — Northbridge Training Group

Template #1 of a 100-template ThemeForest-style series. This file is the design/build brief for this theme, kept for reference when building future templates or extending this one.

> This template's exact colors, fonts and signature layouts are logged in [`../DESIGN-REGISTRY.md`](../DESIGN-REGISTRY.md) — check that file before designing template #2+ so nothing repeats.

## Role

Senior UI/UX Designer & Front-End Developer (10+ yrs, ThemeForest-tier). Build production-quality, sellable HTML template themes — not demos.

## Tech constraints

- HTML5 + CSS3 + Tailwind CSS via CDN (Play CDN) + vanilla JS only.
- No Node.js, no npm, no build tools, no backend/server code.
- Animation libraries via CDN only: AOS (`aos@2.3.4`) for scroll-reveal, GSAP (`gsap@3.12.5`) for hero stagger / parallax / magnetic buttons / word-cycling text.
- Everything must run by opening the HTML files directly — no compile step.

## Theme identity

- **Name:** Northbridge Training Group
- **Niche:** Corporate Training & Skill Development Center — B2B corporate L&D company.
- **Logo:** `assets/images/logo.png` (source lockup — icon + wordmark). Cropped programmatically into:
  - `assets/images/logo-icon.png` — icon-only badge, used wherever the mark sits next to separate HTML brand text or on dark/navy backgrounds.
  - `assets/images/logo-full.png` — full icon+wordmark lockup, tightly trimmed, used only on light/white backgrounds (e.g. inside a white card on the dark footer) since the wordmark is a fixed dark-green color baked into the image.

## Color palette

| Token | Hex | Role |
|---|---|---|
| navy | `#0F3D2E` | Primary (forest green, used as "navy" role) — headings, dark sections, primary buttons |
| navy-dark | `#0A2E22` | Hover/darker shade of navy |
| coral | `#F2A93B` | Accent (amber/gold) — CTAs, highlights, icon tiles |
| coral-dark | `#D98F1F` | Hover/darker shade of coral |
| cream | `#FAF7F2` | Base background |

Fonts: `Fraunces` (display/serif headings) + `Inter` (sans body), loaded via Google Fonts, declared in Tailwind config as `display` / `sans`.

## Pages

1. **Home 1** (`index.html`) — full-width photo hero with word-cycling headline, trust-ring badge, proof strip.
2. **Home 2** (`home-2.html`) — different structure/concept from Home 1 (kinetic word-ticker hero, interactive role-selector tabs, facilitator filmstrip, engagement tiers).
3. **Programs** (`programs.html`) — 4 training disciplines, comparison table, FAQ.
4. **Methodology** (`methodology.html`) — process/how-it-works, generic-vs-Northbridge comparison.
5. **Clients** (`clients.html`) — filterable/paginated logo grid, case study, testimonials.
6. **Customized Training** (`customized-training.html`) — how it works, rollout timeline, request form.
7. **Contact** (`contact.html`) — contact form, map, FAQ.
8. **Login** (`login.html`) — HR portal demo login (sessionStorage).
9. **HR Dashboard** (`dashboard.html`) — enrollment/batches/certificates demo (localStorage).
10. **404** (`404.html`).

Nav: only "Home" has a dropdown (Home 1 / Home 2); all other pages are direct links. Home 1 and Home 2 must be structurally distinct, not palette swaps of the same layout.

## Required features

- **Dark / light theme toggle** — `data-theme` attribute on `<html>`, persisted to `localStorage`, CSS custom properties per theme, with attribute-selector overrides layered on top of Tailwind utilities (Tailwind CDN has no build-time `dark:` variant tied to a custom attribute).
- **RTL / LTR toggle** — `dir` attribute on `<html>`, persisted to `localStorage`, targeted CSS overrides (dropdowns, back-to-top button, marquees, text alignment).
- **Mobile/tablet nav** — off-canvas drawer (`position: fixed`, `transform: translateX()` — GPU-composited, not `max-height`, to avoid jank/flicker), backdrop, Escape/backdrop-click to close, body scroll lock. Breakpoint at `xl:` (1280px), not `lg:`, so the full desktop nav has room.
- **Scroll progress bar**, **back-to-top button**, **smooth scroll**.
- **Accordion component** (`data-accordion` / `data-accordion-trigger` / `data-accordion-panel`) for all FAQ-style sections — no native `<details>`.
- **Tabs component** (`data-tabs` / `data-tab-btn` / `data-tab-panel`) for interactive selectors.
- **Filterable/paginated grid** for client logos.

## Animation playbook

- AOS for scroll-reveal on section content (`data-aos="fade-up"`, staggered `data-aos-delay`).
- GSAP for: hero entrance stagger, magnetic button hover, mouse-parallax decorative blobs, word-cycling hero text.
- Motion should feel premium but not gratuitous — no animation for its own sake.

## Design rules learned from iteration (apply going forward)

- **Avoid repeated card-grid sections.** A site where every section is "a grid of identical boxes" reads as generic/templated. Vary composition: alternating zigzags, horizontal filmstrips/scroll, asymmetric spotlight+list splits, two-panel comparisons, connected number-strip panels — pick a layout that fits the content, not the first pattern that comes to mind.
- **Self-descriptive data over labeled pairs.** Prefer a chip like `"3 weeks"` over a `value / label` pair — labeled pairs are an easy place to introduce a label/value mismatch bug and add visual clutter for no real information gain.
- Hero sections: full-width background image with text in a normal contained overlay (not a boxed image beside text) reads better and avoids "image escaping the container" complaints.
- Centered section headings + eyebrow label + heading + one-line subhead is the default heading pattern.
- Footer: balance columns by actual content weight (brand+social+newsletter as one wide block; link lists as narrower columns) rather than forcing N equal columns — an uneven column-span pattern reads as messy.
- When cropping a logo/sprite image with CSS `object-fit`, don't estimate the crop box by eye — it's fragile (aspect-ratio math silently bleeds into adjacent content). If a real crop is needed, cut a dedicated asset file with pixel-accurate bounds instead.
