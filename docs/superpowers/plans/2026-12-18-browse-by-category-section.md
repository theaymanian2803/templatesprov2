# Browse by Category Section Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Recreate the supplied warm editorial “Browse by category” design on the homepage while preserving category navigation and localization.

**Architecture:** Keep `CategoriesSection` as the existing homepage section and replace its live product-thumbnail row with seven local decorative crops from the supplied reference image: one hero illustration and six category illustrations. Reuse the existing category data and routes, add localized subtitle copy, and lay the section out with responsive HTML/Tailwind.

**Tech Stack:** React, TypeScript, TanStack Router, Tailwind CSS, react-i18next, Vitest, Testing Library, Python Pillow (already available; asset preparation only).

**Spec:** `docs/superpowers/specs/2026-12-18-browse-by-category-section-design.md`

## Global Constraints

- The reference is `C:\Users\PC\Downloads\Browse by category.png` (1672 × 941); do not copy the full composite into the website.
- Store only extracted decorative derivatives under `public/category-art/`; do not use external image/model services or add runtime dependencies.
- Preserve the six existing category names and descriptions, existing category destinations, Newest / Best sellers links, and View all route.
- Replace the old three per-card product-thumbnail links with category art. The title/arrow navigates to the category-filtered template list.
- Support English, French, and Arabic; preserve RTL layout behavior.
- Target three cards per row on desktop, two at medium widths, one at small widths; no horizontal overflow at 390px or 1024px.
- Stay on `main` and leave unrelated `opencode.jsonc` unchanged, per the user's workspace instruction.

## Review Focus

- **Crop bounds must not include neighboring copy or clipped art.** Inspect all seven generated crops at their rendered size and verify their source and output dimensions.
- **A category label with punctuation or non-Latin text must still navigate correctly.** Test the E-Commerce category query after URL encoding, and verify Arabic category links render under RTL.
- **Cards must remain understandable without hover, artwork must stay decorative, and small links must meet AA contrast.** Test category links and image attributes, compute link-to-card contrast, and inspect focus states in the rendered page.
- **Responsive rearrangement must not hide the hero illustration or CTA.** Render at 390px and 1024px and measure horizontal overflow at both widths.
- **Loading/catalog latency must not leave the section waiting on product thumbnails.** Verify the new presentation renders independently of `useTemplates` data.

---

### Task 1: Prepare artwork and rebuild CategoriesSection

**Files:**
- Create: `public/category-art/hero-laptop-plant.webp`
- Create: `public/category-art/saas-cloud.webp`
- Create: `public/category-art/portfolio-sites.webp`
- Create: `public/category-art/business-growth.webp`
- Create: `public/category-art/agency-team.webp`
- Create: `public/category-art/ecommerce-bag.webp`
- Create: `public/category-art/blogging-layout.webp`
- Modify: `src/components/CategoriesSection.tsx`
- Test: `src/components/CategoriesSection.test.tsx`
- Modify: `src/i18n/locales/en.ts`
- Modify: `src/i18n/locales/fr.ts`
- Modify: `src/i18n/locales/ar.ts`

**Interfaces:**
- Keep `CategoriesSection` as the default export; the homepage route already registers it under the `categories` key.
- Category title and arrow link to `/templates?category=${encodeURIComponent(category.title)}`.
- Newest and Best sellers retain their existing query destinations; View all remains `/templates`.
- Each artwork crop is rendered as decorative imagery with empty alt text and `aria-hidden="true"`.
- Add `categories.subtitle` to all three locale resources. English: “Selected solutions and resources to create, launch, and grow your digital projects.” French: “Des solutions et ressources sélectionnées pour créer, lancer et développer vos projets digitaux.” Arabic: “حلول وموارد مختارة لإنشاء مشاريعك الرقمية وإطلاقها وتطويرها.”

- [x] **Step 1: Write failing component tests** named `shows the translated category introduction and subtitle`, `starts the emphasized headline phrase on a new desktop line`, `renders all six categories with filtered-list links`, `preserves newest bestseller and view-all destinations`, `marks local artwork as decorative`, `moves decorative category art to the opposite side in RTL layouts`, `uses warm cream surfaces that blend with the cropped artwork`, `reserves mobile bottom space so the CTA clears fixed assistant controls`, and `keeps small category navigation links at AA text contrast`. Mock the router `Link` boundary as an anchor; use a test-only immediate `IntersectionObserver` shim for the existing Framer Motion reveal.
- [x] **Step 2: Run the focused component test and verify it fails on the missing subtitle/category navigation/artwork behavior.**

  Run: `npm test -- src/components/CategoriesSection.test.tsx`

  Expected: new assertions fail against the existing thumbnail-oriented layout.
- [x] **Step 3: Crop the seven local artwork assets from the user-provided PNG with the already-installed Pillow library.** Use tight crops: hero laptop/plant from the upper-right illustration; the six card illustrations from the right-hand side of each card. Save as WebP quality 90 with no new dependency, then verify every output is decodable and non-empty.
- [x] **Step 4: Add the localized subtitle to `en.ts`, `fr.ts`, and `ar.ts`; retain the existing category titles and descriptions.** Run the existing i18n parity test.

  Run: `npm test -- src/test/i18n-parity.test.ts`

  Expected: PASS with matching English/French keys and no missing Arabic keys.
- [x] **Step 5: Rebuild `CategoriesSection.tsx`.** Add the split editorial header and hero crop, replace six thumbnail grids with compact illustrated cards in the supplied order, keep category/newest/bestseller navigation, and add the dark-to-orange centered CTA with divider lines. Remove the now-unneeded per-category `useTemplates` requests.
- [x] **Step 6: Run the focused category component test and confirm it passes.**

  Run: `npm test -- src/components/CategoriesSection.test.tsx`

  Expected: PASS.

### Task 2: Regression and rendered verification

**Files:**
- Verify: `src/components/CategoriesSection.test.tsx`
- Verify: `src/i18n/locales/{en,fr,ar}.ts`
- Verify: `src/routes/index.tsx`

- [x] **Step 1: Run the full test suite and typecheck.**

  Run: `npm test`

  Expected: PASS.

  Run: `npm run typecheck`

  Expected: PASS.
- [x] **Step 2: Run lint and build sequentially** (the previous task showed parallel lint/build can race while ESLint scans generated `.output`).

  Run: `npm run lint`

  Expected: zero errors; report any existing warnings.

  Run: `npm run build`

  Expected: PASS.
- [x] **Step 3: Verify the homepage section in the running Perch preview at 390px and 1024px.** Check heading and card wrapping, artwork fit, keyboard-visible category links, image loading, and `document.documentElement.scrollWidth - document.documentElement.clientWidth === 0` at both widths. Leave the user's dev server running.

- [x] **Step 4: Review the final change and record all remaining concerns.** A fresh reviewer identified below-AA contrast on the small category filters; an AA contrast regression test was added and the text color changed to `#a83217` (6.42:1 on `#fef9f7`). The full suite, typecheck, lint, and build were rerun afterward.
