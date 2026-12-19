# Browse by Category — Design

## Intent

Restyle the homepage `CategoriesSection` to match the supplied `Downloads/Browse by category.png` reference while keeping the section functional, responsive, and consistent with the site's localization and brand colors.

## Goals

- Recreate the reference's warm editorial introduction, category-card grid, and centered call to action.
- Use cropped decorative artwork from the user-provided reference for the hero and six category cards; do not render the screenshot as a single flat page image.
- Preserve existing category names, localized descriptions, category routes, and Newest / Best sellers links.
- Keep semantic text and links interactive and accessible; artwork is decorative.
- Keep the layout responsive: stacked introduction and one-column cards on small screens, two columns at medium widths, three columns on desktop.

## Non-goals

- Changing the homepage section order, catalog data, category definitions, templates, or destination routes.
- Generating or downloading external art, adding runtime dependencies, or changing the rest of the homepage.

## Approaches considered

1. **Crop the provided reference artwork — selected.** Extract the laptop/plant hero image and the six category illustrations into local assets, then implement the layout with normal responsive HTML. This is the closest visual match and uses no external service; crop boundaries and background blending need care.
2. **Redraw all illustrations with vector/CSS artwork.** Crisp and flexible, but materially less faithful to the supplied image and larger in implementation scope.
3. **Display the supplied screenshot as one image.** Rejected because its text and controls would not be responsive or interactive.

## Interaction and presentation

- On wide screens, place the badge, large editorial headline, and short subtitle on the left, with the cropped laptop/plant illustration on the right. Stack them at narrow widths.
- Show six compact category cards in a three-column desktop grid (two columns at medium widths, one on small screens). Each card has a title, description, top-right arrow, decorative category art, and the existing Newest / Best sellers links.
- The reference card art replaces the current row of three live template-thumbnail links. **Builder call:** the category title and arrow will lead to the category-filtered template list, while Newest / Best sellers remain available. This removes direct per-template shortcuts from this section but preserves category navigation.
- Finish with the centered dark-to-orange “View all categories” action and divider lines; it continues to link to `/templates`.
- Use the existing site palette, spacing, responsive conventions, and language resources. Add a localized category subtitle in English, French, and Arabic; preserve all existing localized labels and descriptions.

## Constraints and implementation calls

- Primary component: `src/components/CategoriesSection.tsx`; the homepage includes it through the built-in `categories` section in `src/routes/index.tsx`.
- The six category names and existing descriptions/links already exist in `src/i18n/locales/{en,fr,ar}.ts`.
- Store extracted derivatives under `public/category-art/`; use no external image/model service or added dependency.
- Keep cards and links keyboard accessible with visible focus. Mark the cropped illustrations decorative (`alt=""` / `aria-hidden`).
- The builder may choose exact crop bounds and card heights, but must keep the reference's text/art balance and avoid clipping.

## Acceptance checks

- The section resembles the reference's warm palette, editorial headline, hero art, six illustrated cards, and centered CTA.
- All six category cards retain the correct category-filtered destinations; Newest, Best sellers, and View all routes still work.
- English, French, and Arabic retain localized category content, including the new subtitle.
- Existing loading/data work is not required for decorative art; no product thumbnails are rendered in the category cards.
- Tests, typecheck, lint, and build pass. Render and verify at 390px and 1024px; `document.documentElement.scrollWidth - document.documentElement.clientWidth` is `0` at both widths.
